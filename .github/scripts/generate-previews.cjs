#!/usr/bin/env node
/**
 * Automatic Telegram / Open Graph previews for mini-projects.
 *
 *   node generate-previews.cjs plan       list the projects that need work
 *   node generate-previews.cjs generate   update <head> metadata + preview.png
 *   node generate-previews.cjs verify     check the published pages (after deploy)
 *
 * Options / environment (all optional):
 *   --all | SCOPE=all          process every project instead of only changed ones
 *   --folders="a|b"            process exactly these folders (local testing)
 *   BEFORE_SHA                 `before` commit of the push (fallback change base)
 *   SITE_ROOT                  public base URL of mini-projects/
 *   VERIFY_ROOT                fetch pages from here instead of SITE_ROOT (testing)
 *   PREVIEW_RESULTS            where the JSON results are written / read
 *
 * What it may change: only the permitted <head> tags (description, og:*,
 * twitter:*, an existing canonical) of the entry HTML file, and preview.png.
 * Everything else is verified byte-for-byte before a file is written.
 */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");

/* ------------------------------------------------------------------ config */

const PROJECTS_DIR = "mini-projects";
const FALLBACK_REPOSITORY = "mohamadrezarajabi/Javascript-learning";
const [OWNER, REPO] = (process.env.GITHUB_REPOSITORY || FALLBACK_REPOSITORY).split("/");
const SITE_ROOT = (
  process.env.SITE_ROOT || `https://${OWNER.toLowerCase()}.github.io/${REPO}/${PROJECTS_DIR}/`
).replace(/\/*$/, "/");
const RESULTS_FILE =
  process.env.PREVIEW_RESULTS || path.join(process.env.RUNNER_TEMP || os.tmpdir(), "preview-results.json");
const IMAGE_NAME = "preview.png";
const IMAGE_WIDTH = 1200;
const IMAGE_HEIGHT = 630;
const COMMIT_SUBJECT = "Generate Telegram previews for changed projects";
const MARKER_TRAILER = "Processed-Up-To";
const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/* --------------------------------------------------------------------- misc */

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const norm = (value) => String(value || "").toLowerCase().replace(/\s+/g, " ").trim();
const squash = (value) => String(value || "").replace(/\s+/g, " ").trim();
const encodeSegments = (value) => value.split("/").map(encodeURIComponent).join("/");

function git(args, { allowFail = false } = {}) {
  try {
    return execFileSync("git", args, {
      encoding: "utf8",
      maxBuffer: 256 * 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (error) {
    if (allowFail) return null;
    throw error;
  }
}

function setOutput(name, value) {
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
}

function annotate(level, message) {
  console.log(process.env.GITHUB_ACTIONS ? `::${level}::${message.replace(/\r?\n/g, " ")}` : `${level.toUpperCase()}: ${message}`);
}

/* ------------------------------------------------------------- HTML helpers */

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
    if (entity[0] === "#") {
      const code = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
      try {
        return String.fromCodePoint(code);
      } catch {
        return match;
      }
    }
    const value = ENTITIES[entity.toLowerCase()];
    return value === undefined ? match : value;
  });
}

const escapeAttr = (text) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const escapeText = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function plainText(fragment) {
  return squash(
    decodeEntities(
      fragment
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, "")
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<[^>]*>/g, "")
    )
  );
}

/**
 * Tokens the head scanner cares about. Comments and script/style/noscript/
 * template/title blocks are matched whole so that anything inside them is
 * never mistaken for a tag. Quoted attribute values may contain ">".
 */
const TOKEN_SOURCE =
  "<!--[\\s\\S]*?-->" +
  "|<(script|style|noscript|template|title)\\b(?:\"[^\"]*\"|'[^']*'|[^'\">])*>[\\s\\S]*?<\\/\\1\\s*>" +
  "|<(meta|link)\\b(?:\"[^\"]*\"|'[^']*'|[^'\">])*>" +
  "|<\\/head\\s*>";

function parseAttrs(tagText) {
  const attrs = {};
  const inner = tagText.replace(/^<\w+/, "").replace(/\/?>$/, "");
  const pattern = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let match;
  while ((match = pattern.exec(inner))) {
    const key = match[1].toLowerCase();
    if (!(key in attrs)) attrs[key] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? "");
  }
  return attrs;
}

/** Locate <head>, its meta/link tags and the position of </head>. */
function scanHead(html) {
  const open = /<head\b(?:"[^"]*"|'[^']*'|[^'">])*>/i.exec(html);
  if (!open) return null;
  const openEnd = open.index + open[0].length;
  const pattern = new RegExp(TOKEN_SOURCE, "gi");
  pattern.lastIndex = openEnd;
  const tags = [];
  let titleText = null;
  let closeIdx = -1;
  let match;
  while ((match = pattern.exec(html))) {
    if (/^<\/head/i.test(match[0])) {
      closeIdx = match.index;
      break;
    }
    if (match[2]) {
      tags.push({
        kind: match[2].toLowerCase(),
        start: match.index,
        end: match.index + match[0].length,
        attrs: parseAttrs(match[0]),
      });
    } else if (match[1] && match[1].toLowerCase() === "title" && titleText === null) {
      titleText = match[0].replace(/^<title\b[^>]*>/i, "").replace(/<\/title\s*>$/i, "");
    }
  }
  if (closeIdx === -1) {
    // </head> may legally be omitted: the head then ends where <body> starts.
    const body = html.slice(openEnd).search(/<body\b/i);
    if (body === -1) return null;
    closeIdx = openEnd + body;
    while (tags.length && tags[tags.length - 1].start >= closeIdx) tags.pop();
  }
  return { openEnd, closeIdx, tags, titleText };
}

function bodyHtml(html, head) {
  const from = head ? head.closeIdx : 0;
  const match = /<body\b[^>]*>([\s\S]*?)(?:<\/body\s*>|$)/i.exec(html.slice(from));
  return match ? match[1] : html.slice(from);
}

/** Static body without comments/scripts/styles, used to detect copied bodies. */
function bodyFingerprint(body) {
  const cleaned = squash(
    body.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, "")
  );
  return cleaned ? crypto.createHash("sha1").update(cleaned).digest("hex") : null;
}

/* ------------------------------------------------- managed <head> metadata */

const MANAGED = [
  { key: "description", attr: "name", nameOnly: true },
  { key: "og:type", attr: "property", preserve: true },
  { key: "og:title", attr: "property" },
  { key: "og:description", attr: "property" },
  { key: "og:url", attr: "property" },
  { key: "og:image", attr: "property" },
  { key: "twitter:card", attr: "name" },
  { key: "twitter:title", attr: "name" },
  { key: "twitter:description", attr: "name" },
  { key: "twitter:image", attr: "name" },
];

const metaTag = (attr, key, value) => `<meta ${attr}="${key}" content="${escapeAttr(value)}" />`;
const canonicalTag = (url) => `<link rel="canonical" href="${escapeAttr(url)}" />`;

function matchesKey(tag, spec) {
  if (tag.kind !== "meta") return false;
  const name = (tag.attrs.name || "").toLowerCase();
  const property = (tag.attrs.property || "").toLowerCase();
  return name === spec.key || (!spec.nameOnly && property === spec.key);
}

const isCanonical = (tag) =>
  tag.kind === "link" && (tag.attrs.rel || "").toLowerCase().split(/\s+/).includes("canonical");

function removalRange(html, start, end) {
  let from = start;
  while (from > 0 && (html[from - 1] === " " || html[from - 1] === "\t")) from--;
  let to = end;
  while (to < html.length && (html[to] === " " || html[to] === "\t")) to++;
  const lineStart = from === 0 || html[from - 1] === "\n";
  const lineEnd = to >= html.length || html[to] === "\n" || html[to] === "\r";
  if (lineStart && lineEnd) {
    if (html[to] === "\r") to++;
    if (html[to] === "\n") to++;
    return { start: from, end: to, text: "" };
  }
  return { start, end, text: "" };
}

function detectIndent(html, head, closeLineStart) {
  for (let i = head.tags.length - 1; i >= 0; i--) {
    const tag = head.tags[i];
    const lineStart = html.lastIndexOf("\n", tag.start - 1) + 1;
    const prefix = html.slice(lineStart, tag.start);
    if (/^[ \t]*$/.test(prefix)) return prefix;
  }
  const closePrefix = html.slice(closeLineStart, head.closeIdx);
  return /^[ \t]*$/.test(closePrefix) ? closePrefix + "  " : "  ";
}

/** Returns the new HTML. Only managed tags inside <head> are touched. */
function applyHeadEdits(html, desired, canonicalUrl) {
  const head = scanHead(html);
  if (!head) throw new Error("no <head> element found");
  const newline = html.includes("\r\n") ? "\r\n" : "\n";
  const edits = [];
  const additions = [];

  for (const spec of MANAGED) {
    const found = head.tags.filter((tag) => matchesKey(tag, spec));
    let wanted = desired[spec.key];
    if (spec.preserve && found.length && squash(found[0].attrs.content)) wanted = found[0].attrs.content;
    if (!found.length) {
      additions.push(metaTag(spec.attr, spec.key, wanted));
      continue;
    }
    const [first, ...duplicates] = found;
    if (first.attrs.content !== wanted) {
      const attr = (first.attrs.name || "").toLowerCase() === spec.key ? "name" : "property";
      edits.push({ start: first.start, end: first.end, text: metaTag(attr, spec.key, wanted) });
    }
    for (const duplicate of duplicates) edits.push(removalRange(html, duplicate.start, duplicate.end));
  }

  // A canonical link is corrected (or de-duplicated) when present, never added.
  const canonicals = head.tags.filter(isCanonical);
  if (canonicals.length) {
    const [first, ...duplicates] = canonicals;
    if (first.attrs.href !== canonicalUrl) {
      edits.push({ start: first.start, end: first.end, text: canonicalTag(canonicalUrl) });
    }
    for (const duplicate of duplicates) edits.push(removalRange(html, duplicate.start, duplicate.end));
  }

  if (additions.length) {
    const lineStart = html.lastIndexOf("\n", head.closeIdx - 1) + 1;
    const ownLine = /^[ \t]*$/.test(html.slice(lineStart, head.closeIdx));
    const indent = detectIndent(html, head, lineStart);
    if (ownLine) {
      edits.push({ start: lineStart, end: lineStart, text: additions.map((tag) => indent + tag + newline).join("") });
    } else {
      edits.push({
        start: head.closeIdx,
        end: head.closeIdx,
        text: additions.map((tag) => newline + indent + tag).join("") + newline,
      });
    }
  }

  edits.sort((a, b) => b.start - a.start);
  let result = html;
  for (const edit of edits) result = result.slice(0, edit.start) + edit.text + result.slice(edit.end);
  assertPreserved(html, result);
  return result;
}

/** Head content with every managed tag removed and whitespace dropped. */
function headWithoutManaged(html, head) {
  const remove = head.tags.filter((tag) => isCanonical(tag) || MANAGED.some((spec) => matchesKey(tag, spec)));
  let text = html.slice(head.openEnd, head.closeIdx);
  for (const tag of [...remove].sort((a, b) => b.start - a.start)) {
    text = text.slice(0, tag.start - head.openEnd) + text.slice(tag.end - head.openEnd);
  }
  return text.replace(/\s+/g, "");
}

/** Safety net: refuse to write anything that touches more than permitted tags. */
function assertPreserved(before, after) {
  const a = scanHead(before);
  const b = scanHead(after);
  if (!a || !b) throw new Error("preservation check: <head> not found");
  if (after.slice(0, a.openEnd) !== before.slice(0, a.openEnd)) throw new Error("preservation check: content before <head> changed");
  if (after.slice(b.closeIdx) !== before.slice(a.closeIdx)) throw new Error("preservation check: content from </head> onwards changed");
  if (headWithoutManaged(before, a) !== headWithoutManaged(after, b)) throw new Error("preservation check: non-metadata <head> content changed");
}

/* ----------------------------------------------------------- project model */

const PLACEHOLDER_TITLE =
  /^(untitled|untitled document|document|index|project|new project|my project|test|home|page|template|app|web ?app|react app|vite app|hello world)$/i;
const PLACEHOLDER_DESCRIPTION =
  /lorem ipsum|description here|your description|add (a )?description|^(description|desc|todo|test|tbd)\.?$/i;
// Text this tool generates itself (and the one the previous version generated)
// is never treated as a "real" description, so it follows the project title.
const GENERATED_DESCRIPTION =
  /^Explore .+, an interactive web project built (for the browser|with HTML, CSS and JavaScript)\.?$/;

function folderNumber(folder) {
  const match = /^\s*(\d+)/.exec(folder);
  return match ? parseInt(match[1], 10) : null;
}

function titleFromFolder(folder) {
  const words = folder
    .replace(/^\s*\d+\s*[-_.:]*\s*/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!words) {
    const number = folderNumber(folder);
    return number === null ? "Web Project" : `Mini Project ${String(number).padStart(3, "0")}`;
  }
  return words.replace(/\S+/g, (word) => (word === word.toLowerCase() ? word[0].toUpperCase() + word.slice(1) : word));
}

function findEntry(dir) {
  const files = fs.readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.html?$/i.test(entry.name))
    .map((entry) => entry.name)
    .sort(collator.compare);
  return (
    files.find((file) => file === "index.html") ||
    files.find((file) => /^index\.html?$/i.test(file)) ||
    files[0] ||
    null
  );
}

function readProject(folder) {
  const dir = path.join(PROJECTS_DIR, folder);
  const entry = findEntry(dir);
  const project = { folder, dir, entry, number: folderNumber(folder) };
  if (!entry) return project;
  project.entryPath = path.join(dir, entry);
  project.html = fs.readFileSync(project.entryPath, "utf8");
  const head = scanHead(project.html);
  project.hasHead = Boolean(head);
  const body = bodyHtml(project.html, head);
  const metaContent = (key, nameOnly) => {
    const tag = head && head.tags.find((t) => matchesKey(t, { key, nameOnly }));
    return tag ? squash(tag.attrs.content) : "";
  };
  const h1 = /<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/i.exec(body.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, ""));
  project.raw = {
    title: head && head.titleText ? plainText(head.titleText) : "",
    h1: h1 ? plainText(h1[1]) : "",
    description: metaContent("description", true),
    ogDescription: metaContent("og:description", false),
  };
  project.bodyHash = bodyFingerprint(body);
  return project;
}

function listFolders() {
  if (!fs.existsSync(PROJECTS_DIR)) return [];
  return fs.readdirSync(PROJECTS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort(collator.compare);
}

/**
 * Projects are numbered in creation order and new ones are made by copying an
 * earlier one. A title, description or body that is identical to one in an
 * EARLIER project is therefore inherited, not authored.
 */
function readAllProjects() {
  const projects = listFolders().map(readProject);
  const titles = new Set();
  const descriptions = new Set();
  const bodies = new Map();
  for (const project of projects) {
    if (!project.entry) continue;
    const { raw } = project;
    project.inherited = {
      title: Boolean(raw.title) && titles.has(norm(raw.title)),
      h1: Boolean(raw.h1) && titles.has(norm(raw.h1)),
      description: Boolean(raw.description) && descriptions.has(norm(raw.description)),
      ogDescription: Boolean(raw.ogDescription) && descriptions.has(norm(raw.ogDescription)),
      bodyOf: (project.bodyHash && bodies.get(project.bodyHash)) || null,
    };
    for (const value of [raw.title, raw.h1]) if (value) titles.add(norm(value));
    for (const value of [raw.description, raw.ogDescription]) if (value) descriptions.add(norm(value));
    if (project.bodyHash && !bodies.has(project.bodyHash)) bodies.set(project.bodyHash, project.folder);
  }
  return projects;
}

function titleProblem(value, inherited, number) {
  if (!value) return "empty";
  if (PLACEHOLDER_TITLE.test(value)) return "placeholder";
  if (/^#?\d+$/.test(value)) return "bare number";
  const lead = /^#?(\d{1,4})(?!\d)/.exec(value);
  if (lead && number !== null && parseInt(lead[1], 10) !== number) return `refers to project ${lead[1]}`;
  if (inherited) return "identical to an earlier project";
  return null;
}

function chooseTitle(project) {
  const rejected = [];
  const candidates = [
    ["<title>", project.raw.title, project.inherited.title],
    ["<h1>", project.raw.h1, project.inherited.h1],
  ];
  for (const [source, value, inherited] of candidates) {
    const problem = titleProblem(value, inherited, project.number);
    if (!problem && value.length <= 120) return { value, source, rejected };
    if (value) rejected.push(`${source} "${value}" (${problem || "too long"})`);
  }
  return { value: titleFromFolder(project.folder), source: "folder name", rejected };
}

function descriptionProblem(value, inherited) {
  if (!value) return "empty";
  if (PLACEHOLDER_DESCRIPTION.test(value)) return "placeholder";
  if (GENERATED_DESCRIPTION.test(value)) return "generated";
  if (inherited) return "identical to an earlier project";
  return null;
}

function chooseDescription(project, title) {
  const rejected = [];
  const candidates = [
    ["meta description", project.raw.description, project.inherited.description],
    ["og:description", project.raw.ogDescription, project.inherited.ogDescription],
  ];
  for (const [source, value, inherited] of candidates) {
    const problem = descriptionProblem(value, inherited);
    if (!problem) return { value, source, rejected };
    if (value && problem !== "generated") rejected.push(`${source} "${value}" (${problem})`);
  }
  return {
    value: `Explore ${title}, an interactive web project built with HTML, CSS and JavaScript.`,
    source: "generated from title",
    rejected,
  };
}

function projectUrls(project) {
  const base = SITE_ROOT + encodeSegments(project.folder) + "/";
  return {
    url: base + (project.entry === "index.html" ? "" : encodeURIComponent(project.entry)),
    imageBase: base + IMAGE_NAME,
  };
}

/* ------------------------------------------------------------ change plan */

function parseArgs(argv) {
  const options = { command: argv[2], all: process.env.SCOPE === "all", folders: null };
  for (const arg of argv.slice(3)) {
    if (arg === "--all") options.all = true;
    else if (arg.startsWith("--folders=")) options.folders = arg.slice(10).split("|").filter(Boolean);
  }
  return options;
}

const isCommit = (sha) => Boolean(sha) && git(["cat-file", "-e", `${sha}^{commit}`], { allowFail: true }) !== null;
const isAncestor = (sha) => git(["merge-base", "--is-ancestor", sha, "HEAD"], { allowFail: true }) !== null;

/** The commit up to which previews were already generated. */
function findBase() {
  const trailer = git(
    ["log", "-1", "-E", `--grep=^${MARKER_TRAILER}: [0-9a-f]{40}$`, "--format=%B", "HEAD"],
    { allowFail: true }
  );
  const processed = trailer && new RegExp(`^${MARKER_TRAILER}: ([0-9a-f]{40})$`, "m").exec(trailer);
  if (processed && isCommit(processed[1]) && isAncestor(processed[1])) return { sha: processed[1], why: "last generated run" };

  const legacy = (git(["log", "-1", `--grep=^${COMMIT_SUBJECT}`, "--format=%H", "HEAD"], { allowFail: true }) || "").trim();
  if (legacy) return { sha: legacy, why: "previous generator commit" };

  const before = process.env.BEFORE_SHA;
  if (before && !/^0+$/.test(before) && isCommit(before) && isAncestor(before)) return { sha: before, why: "push base" };

  const mergeBase = (git(["merge-base", "HEAD", "origin/main"], { allowFail: true }) || "").trim();
  if (mergeBase) return { sha: mergeBase, why: "merge base with main" };
  return null;
}

function planProjects(options) {
  const withEntry = (folder) => fs.existsSync(path.join(PROJECTS_DIR, folder)) && findEntry(path.join(PROJECTS_DIR, folder));
  if (options.folders) return { folders: options.folders.filter(withEntry), basis: "explicit folders" };
  if (options.all) return { folders: listFolders().filter(withEntry), basis: "all projects" };

  const base = findBase();
  if (!base) return { folders: [], basis: "no comparison base found" };
  // Files touched by people since the base; the generator's own commits are not "changes".
  const changed = (
    git([
      "log", "-z", "--name-only", "--format=", "--no-renames",
      `--grep=^${MARKER_TRAILER}: [0-9a-f]{40}$`, "-E", "--invert-grep",
      `${base.sha}..HEAD`, "--", PROJECTS_DIR,
    ]) || ""
  )
    .split("\0")
    .filter(Boolean);
  const folders = new Set();
  for (const file of changed) {
    const parts = file.split("/");
    // Ignore files directly in mini-projects/ and the generated image itself.
    if (parts.length < 3 || (parts.length === 3 && parts[2] === IMAGE_NAME)) continue;
    folders.add(parts[1]);
  }
  return {
    folders: [...folders].filter(withEntry).sort(collator.compare),
    basis: `changes since ${base.sha.slice(0, 7)} (${base.why})`,
  };
}

/* ----------------------------------------------------------- static server */

const MIME = {
  ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".avif": "image/avif", ".woff": "font/woff", ".woff2": "font/woff2",
  ".ttf": "font/ttf", ".otf": "font/otf", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".ogg": "audio/ogg",
  ".mp4": "video/mp4", ".webm": "video/webm", ".txt": "text/plain; charset=utf-8", ".wasm": "application/wasm",
};

/** Serves the repository like GitHub Pages does: exact-case paths, lowercase index.html only. */
function startServer() {
  const root = process.cwd();
  const server = http.createServer((request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    } catch {
      response.writeHead(400).end();
      return;
    }
    let file = path.resolve(root, "." + pathname);
    if (file !== root && !file.startsWith(root + path.sep)) {
      response.writeHead(403).end();
      return;
    }
    try {
      if (fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
      const data = fs.readFileSync(file);
      response.writeHead(200, {
        "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
        "cache-control": "no-store",
      });
      response.end(request.method === "HEAD" ? undefined : data);
    } catch {
      response.writeHead(404, { "content-type": "text/plain" }).end("Not found");
    }
  });
  return new Promise((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve({ server, base: `http://127.0.0.1:${server.address().port}` }))
  );
}

/* ------------------------------------------------------- rendering helpers */

function loadPlaywright() {
  try {
    return require("playwright");
  } catch {
    throw new Error("The 'playwright' package is not installed (npm install --no-save playwright).");
  }
}

function pngSize(buffer) {
  const signature = buffer.length > 24 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return signature ? { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) } : null;
}

/** Counts pixels that differ from the dominant colour (detects blank pages). */
async function nonBackgroundPixels(auxPage, png) {
  return auxPage.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    context.drawImage(bitmap, 0, 0);
    const pixels = new Uint32Array(context.getImageData(0, 0, canvas.width, canvas.height).data.buffer);
    const counts = new Map();
    let dominant = 0;
    for (const value of pixels) {
      const count = (counts.get(value) || 0) + 1;
      counts.set(value, count);
      if (count > dominant) dominant = count;
    }
    return pixels.length - dominant;
  }, png.toString("base64"));
}

/** One attempt at screenshotting a project. Never throws for page problems. */
async function captureAttempt(browser, auxPage, baseUrl, project) {
  const context = await browser.newContext({ viewport: { width: IMAGE_WIDTH, height: IMAGE_HEIGHT }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const origin = new URL(baseUrl).origin;
  const problems = { fatal: [], warnings: [] };
  const sameOrigin = (url) => url.startsWith(origin);
  const critical = (type) => ["document", "stylesheet", "script"].includes(type);
  const describe = (url) => decodeURIComponent(url.replace(origin, ""));

  page.on("pageerror", (error) => problems.warnings.push(`uncaught error: ${error.message}`));
  page.on("response", (response) => {
    const request = response.request();
    if (!sameOrigin(response.url()) || response.status() < 400 || /\/favicon\.ico$/.test(response.url())) return;
    (critical(request.resourceType()) ? problems.fatal : problems.warnings).push(
      `HTTP ${response.status()} for ${describe(response.url())}`
    );
  });
  page.on("requestfailed", (request) => {
    if (!sameOrigin(request.url()) && !critical(request.resourceType())) return;
    const message = `request failed: ${describe(request.url())}`;
    (sameOrigin(request.url()) && critical(request.resourceType()) ? problems.fatal : problems.warnings).push(message);
  });

  try {
    const target = `${baseUrl}/${PROJECTS_DIR}/${encodeSegments(project.folder)}/${encodeURIComponent(project.entry)}`;
    const response = await page.goto(target, { waitUntil: "load", timeout: 30000 });
    if (!response || response.status() >= 400) {
      return { kind: "error", reason: `HTTP ${response ? response.status() : "no response"} for ${project.entry}` };
    }
    await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
    await page.evaluate(() => (document.fonts ? document.fonts.ready.then(() => true) : true)).catch(() => {});

    const preloaderDone = await page
      .waitForFunction(() => {
        const loader = document.querySelector("#preloader");
        if (!loader) return true;
        const style = getComputedStyle(loader);
        return loader.classList.contains("is-hidden") || style.display === "none" || style.visibility === "hidden" || style.opacity === "0";
      }, { timeout: 15000 })
      .then(() => true, () => false);
    await page.waitForTimeout(900);

    if (!preloaderDone) return { kind: "incomplete", reason: "the page's preloader never finished", problems };
    if (problems.fatal.length) return { kind: "incomplete", reason: problems.fatal.slice(0, 3).join("; "), problems };

    const png = await page.screenshot({ type: "png", fullPage: false });
    const size = pngSize(png);
    if (!size || size.width !== IMAGE_WIDTH || size.height !== IMAGE_HEIGHT) {
      return { kind: "error", reason: `screenshot had unexpected size ${size ? `${size.width}x${size.height}` : "(not a PNG)"}` };
    }
    if ((await nonBackgroundPixels(auxPage, png)) < 400) {
      return { kind: "incomplete", reason: "the rendered page is blank", problems };
    }
    return { kind: "ok", png, problems };
  } catch (error) {
    return { kind: "error", reason: error.message.split("\n")[0] };
  } finally {
    await context.close();
  }
}

function readFontData(name) {
  const file = path.join("assets", "fonts", name);
  return fs.existsSync(file) ? fs.readFileSync(file).toString("base64") : null;
}

function cardHtml({ title, description, number }) {
  const regular = readFontData("YekanBakh-Regular.ttf");
  const bold = readFontData("YekanBakh-Boldt.ttf");
  const face = (weight, data) =>
    // Yekan Bakh is used for Arabic/Persian script only: its Latin digits are drawn as Persian digits.
    data
      ? `@font-face{font-family:"Card";font-weight:${weight};unicode-range:U+0600-06FF,U+200C-200D,U+FB50-FDFF,U+FE70-FEFF;src:url(data:font/ttf;base64,${data}) format("truetype")}`
      : "";
  const titleSize = title.length > 50 ? 52 : title.length > 28 ? 66 : 84;
  const badge = number === null ? "MINI PROJECT" : `MINI PROJECT ${String(number).padStart(3, "0")}`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
${face(400, regular)}${face(700, bold)}
*{box-sizing:border-box}html,body{margin:0;width:${IMAGE_WIDTH}px;height:${IMAGE_HEIGHT}px}
body{font-family:"Card",system-ui,"Segoe UI",Arial,sans-serif;color:#f8fafc;
background:radial-gradient(900px 500px at 85% 0%,#3b3f9e 0%,rgba(59,63,158,0) 60%),linear-gradient(135deg,#0b1020,#151a3a);
display:flex;flex-direction:column;justify-content:space-between;padding:72px 80px}
.badge{align-self:flex-start;font-size:26px;letter-spacing:.18em;color:#a5b4fc;border:2px solid #4f56c9;border-radius:999px;padding:10px 26px}
h1{margin:0;font-size:${titleSize}px;line-height:1.12;font-weight:700;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
p{margin:26px 0 0;font-size:32px;line-height:1.45;color:#cbd5e1;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
.foot{font-size:26px;color:#94a3b8;display:flex;justify-content:space-between}
</style></head><body>
<div class="badge">${escapeText(badge)}</div>
<div><h1 dir="auto">${escapeText(title)}</h1><p dir="auto">${escapeText(description)}</p></div>
<div class="foot"><span>${escapeText(REPO)}</span><span>${escapeText(OWNER)}.github.io</span></div>
</body></html>`;
}

async function renderCard(browser, details) {
  const context = await browser.newContext({ viewport: { width: IMAGE_WIDTH, height: IMAGE_HEIGHT }, deviceScaleFactor: 1 });
  try {
    const page = await context.newPage();
    await page.setContent(cardHtml(details), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready).catch(() => {});
    return await page.screenshot({ type: "png", fullPage: false });
  } finally {
    await context.close();
  }
}

/* --------------------------------------------------------------- generate */

async function processProject(project, tools) {
  const { browser, auxPage, baseUrl } = tools;
  const result = { folder: project.folder, entry: project.entry, warnings: [] };
  if (!project.hasHead) throw new Error(`${project.entry} has no <head> element; nothing can be added safely`);

  const title = chooseTitle(project);
  const description = chooseDescription(project, title.value);
  Object.assign(result, {
    title: title.value, titleSource: title.source,
    description: description.value, descriptionSource: description.source,
  });
  for (const note of [...title.rejected, ...description.rejected]) result.warnings.push(`ignored copied/placeholder metadata: ${note}`);

  // Decide what the preview image will be.
  let png = null;
  let fallbackReason = null;
  if (project.inherited.bodyOf) {
    fallbackReason = `page body is identical to "${project.inherited.bodyOf}" (not customised yet)`;
  } else {
    let outcome;
    for (let attempt = 1; attempt <= 3; attempt++) {
      outcome = await captureAttempt(browser, auxPage, baseUrl, project);
      if (outcome.kind === "ok") break;
      if (attempt < 3) await sleep(1500 * attempt);
    }
    if (outcome.kind === "ok") {
      png = outcome.png;
      for (const warning of outcome.problems.warnings.slice(0, 5)) result.warnings.push(`page: ${warning}`);
    } else {
      fallbackReason = outcome.reason;
    }
  }
  if (png) {
    result.preview = "screenshot";
  } else {
    png = await renderCard(browser, { title: title.value, description: description.value, number: project.number });
    result.preview = "fallback-card";
    result.fallbackReason = fallbackReason;
    result.warnings.push(`preview is a title card, not a screenshot: ${fallbackReason}`);
  }

  // Write image (only when it really changed), then the <head> metadata.
  const imagePath = path.join(project.dir, IMAGE_NAME);
  const existing = fs.existsSync(imagePath) ? fs.readFileSync(imagePath) : null;
  if (!existing || !existing.equals(png)) fs.writeFileSync(imagePath, png);
  result.imageChanged = !existing || !existing.equals(png);

  const urls = projectUrls(project);
  const imageUrl = `${urls.imageBase}?v=${crypto.createHash("sha1").update(png).digest("hex").slice(0, 8)}`;
  const desired = {
    description: description.value,
    "og:type": "website",
    "og:title": title.value,
    "og:description": description.value,
    "og:url": urls.url,
    "og:image": imageUrl,
    "twitter:card": "summary_large_image",
    "twitter:title": title.value,
    "twitter:description": description.value,
    "twitter:image": imageUrl,
  };
  const updated = applyHeadEdits(project.html, desired, urls.url);
  result.htmlChanged = updated !== project.html;
  if (result.htmlChanged) fs.writeFileSync(project.entryPath, updated);
  result.url = urls.url;
  result.imageUrl = imageUrl;
  return result;
}

async function generate(options) {
  const plan = planProjects(options);
  console.log(`Plan: ${plan.folders.length} project(s) — ${plan.basis}`);
  const results = [];
  if (plan.folders.length) {
    const projects = new Map(readAllProjects().map((project) => [project.folder, project]));
    const { chromium } = loadPlaywright();
    const { server, base } = await startServer();
    const browser = await chromium.launch({ headless: true });
    try {
      const context = await browser.newContext();
      const auxPage = await context.newPage();
      for (const folder of plan.folders) {
        try {
          const result = await processProject(projects.get(folder), { browser, auxPage, baseUrl: base });
          results.push(result);
          console.log(JSON.stringify(result));
          for (const warning of result.warnings) annotate("warning", `${folder}: ${warning}`);
        } catch (error) {
          results.push({ folder, status: "failed", error: error.message });
          annotate("error", `${folder}: ${error.message}`);
        }
      }
    } finally {
      await browser.close();
      server.close();
    }
  }
  fs.writeFileSync(RESULTS_FILE, JSON.stringify(results, null, 2));
  const failed = results.filter((r) => r.status === "failed").length;
  setOutput("failed", failed);
  writeSummary("Preview generation", results);
  console.log(`Done: ${results.length - failed} processed, ${failed} failed.`);
}

function writeSummary(heading, results) {
  if (!process.env.GITHUB_STEP_SUMMARY) return;
  const rows = results.map((r) =>
    r.status === "failed"
      ? `| ${r.folder} | failed | ${r.error} |`
      : `| ${r.folder} | ${r.preview || r.status} | ${r.title ? `${r.title} (${r.titleSource})` : ""}${r.fallbackReason ? ` — ${r.fallbackReason}` : ""} |`
  );
  fs.appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `## ${heading}\n\n${rows.length ? `| Project | Result | Details |\n|---|---|---|\n${rows.join("\n")}` : "Nothing to do."}\n\n`
  );
}

/* ----------------------------------------------------------------- verify */

function managedValues(html) {
  const head = scanHead(html);
  const values = {};
  if (!head) return values;
  for (const spec of MANAGED) {
    const tag = head.tags.find((t) => matchesKey(t, spec));
    if (tag) values[spec.key] = tag.attrs.content ?? "";
  }
  return values;
}

async function fetchChecked(url, asBuffer) {
  const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return { response, body: asBuffer ? Buffer.from(await response.arrayBuffer()) : await response.text() };
}

async function checkPublished(result) {
  const mapped = (url) => (process.env.VERIFY_ROOT ? url.replace(SITE_ROOT, process.env.VERIFY_ROOT.replace(/\/*$/, "/")) : url);
  const expected = managedValues(fs.readFileSync(path.join(PROJECTS_DIR, result.folder, result.entry), "utf8"));
  const missing = MANAGED.filter((spec) => !(spec.key in expected)).map((spec) => spec.key);
  if (missing.length) throw new Error(`source file lacks ${missing.join(", ")}`);

  const { body: html } = await fetchChecked(mapped(result.url), false);
  const published = managedValues(html);
  for (const spec of MANAGED) {
    if (published[spec.key] !== expected[spec.key]) {
      throw new Error(`published ${spec.key} is ${JSON.stringify(published[spec.key])}, expected ${JSON.stringify(expected[spec.key])}`);
    }
  }
  if (published["og:url"] !== result.url) throw new Error(`og:url ${published["og:url"]} does not match ${result.url}`);

  const { response, body } = await fetchChecked(mapped(published["og:image"]), true);
  const type = response.headers.get("content-type") || "";
  const size = pngSize(body);
  if (!/^image\/png/i.test(type)) throw new Error(`og:image content-type is "${type}"`);
  if (!size || size.width !== IMAGE_WIDTH || size.height !== IMAGE_HEIGHT) {
    throw new Error(`og:image is ${size ? `${size.width}x${size.height}` : "not a valid PNG"}`);
  }
  if (body.length > 5 * 1024 * 1024) throw new Error("og:image is larger than 5 MB");
}

async function verify() {
  const targets = JSON.parse(fs.readFileSync(RESULTS_FILE, "utf8")).filter((r) => r.entry && r.preview);
  const timeout = Number(process.env.VERIFY_TIMEOUT_MS || 600000);
  const interval = Number(process.env.VERIFY_INTERVAL_MS || 15000);
  const outcomes = [];
  for (const result of targets) {
    const deadline = Date.now() + timeout;
    let error = null;
    for (;;) {
      try {
        await checkPublished(result);
        error = null;
        break;
      } catch (caught) {
        error = caught;
        if (Date.now() + interval > deadline) break;
        console.log(`${result.folder}: not ready yet (${caught.message}); retrying in ${interval / 1000}s`);
        await sleep(interval);
      }
    }
    outcomes.push({ folder: result.folder, status: error ? "failed" : "verified", error: error && error.message });
    if (error) annotate("error", `${result.folder}: ${error.message}`);
    else console.log(`${result.folder}: published metadata and image verified (${result.url})`);
  }
  writeSummary("Published page verification", outcomes.map((o) => ({ ...o, preview: o.status, title: o.status === "verified" ? "metadata and image OK" : "", titleSource: "published" })));
  const failed = outcomes.filter((o) => o.status === "failed").length;
  console.log(`Verified ${outcomes.length - failed}/${outcomes.length}.`);
  if (failed) process.exitCode = 1;
}

/* ------------------------------------------------------------------- main */

async function main() {
  const options = parseArgs(process.argv);
  if (options.command === "plan") {
    const plan = planProjects(options);
    console.log(`Projects to process (${plan.basis}): ${plan.folders.length ? plan.folders.join(" | ") : "none"}`);
    setOutput("count", plan.folders.length);
  } else if (options.command === "generate") {
    await generate(options);
  } else if (options.command === "verify") {
    await verify();
  } else {
    console.error("Usage: generate-previews.cjs <plan|generate|verify> [--all] [--folders=a|b]");
    process.exitCode = 2;
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

module.exports = { applyHeadEdits, scanHead, readProject, readAllProjects, chooseTitle, chooseDescription, pngSize };
