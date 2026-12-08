const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { chromium } = require("playwright");

const root = "mini-projects";
const siteRoot = "https://mohamadrezarajabi.github.io/Javascript-learning/";
const baseSha = process.env.BASE_SHA || "";
const headSha = process.env.HEAD_SHA || "HEAD";

function encodePath(value) {
  return value.split("/").map(encodeURIComponent).join("/");
}
function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
function escapeRegex(value) {
  return value.replace(/[.*+?^$()|[\]\\]/g, "\\$&");
}
function setMeta(html, attribute, key, content) {
  const pattern = new RegExp(
    "<meta\\b(?=[^>]*\\b" + attribute + "\\s*=\\s*['\"]" +
    escapeRegex(key) + "['\"])[^>]*>", "i"
  );
  const tag = '<meta ' + attribute + '="' + escapeHtml(key) +
    '" content="' + escapeHtml(content) + '" />';
  return pattern.test(html) ? html.replace(pattern, tag)
    : html.replace(/<\/head>/i, "  " + tag + "\n  </head>");
}
function setCanonical(html, url) {
  const pattern = /<link\b(?=[^>]*\brel\s*=\s*['"]canonical['"])[^>]*>/i;
  const tag = '<link rel="canonical" href="' + escapeHtml(url) + '" />';
  return pattern.test(html) ? html.replace(pattern, tag)
    : html.replace(/<\/head>/i, "  " + tag + "\n  </head>");
}
function getTitle(html, folder) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = match && match[1].replace(/<[^>]+>/g, "").trim();
  if (title && !/^(untitled|document|index|project)$/i.test(title)) return title;
  return folder.replace(/^\d+\s*[-_.]?\s*/, "").replace(/[-_]+/g, " ").trim() || "Web Project";
}
function getDescription(html, title) {
  const match = html.match(/<meta\b(?=[^>]*\bname\s*=\s*['"]description['"])[^>]*\bcontent\s*=\s*['"]([^'"]*)['"][^>]*>/i);
  const description = match && match[1].trim();
  if (description && !/lorem ipsum|description here|word counter/i.test(description)) return description;
  return "Explore " + title + ", an interactive web project built for the browser.";
}
function listProjects() {
  const entries = fs.readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => path.join(root, entry.name));
  if (!baseSha || /^0+$/.test(baseSha)) return entries;
  const changed = execFileSync("git", ["diff", "--name-only", baseSha, headSha], { encoding: "utf8" })
    .split(/\r?\n/).filter(file => file.startsWith(root + "/"));
  const folders = new Set(changed.map(file => file.split("/").slice(0, 2).join("/")));
  return entries.filter(folder => folders.has(folder));
}
function findEntry(folder) {
  const files = fs.readdirSync(folder).filter(file => /\.html?$/i.test(file)).sort();
  return files.find(file => file.toLowerCase() === "index.html") || files[0] || null;
}
async function main() {
  const projects = listProjects();
  if (!projects.length) {
    console.log("No changed project folders; nothing to generate.");
    return;
  }
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  try {
    for (const folder of projects) {
      const entry = findEntry(folder);
      if (!entry) {
        console.log("Skipping " + folder + ": no HTML entry file.");
        continue;
      }
      const htmlPath = path.join(folder, entry);
      let html = fs.readFileSync(htmlPath, "utf8");
      const title = getTitle(html, path.basename(folder));
      const description = getDescription(html, title);
      const relativeEntry = path.relative(root, htmlPath).split(path.sep).join("/");
      const isIndex = entry.toLowerCase() === "index.html";
      const projectUrl = siteRoot + encodePath(path.relative(root, folder).split(path.sep).join("/")) +
        (isIndex ? "/" : "/" + encodeURIComponent(entry));
      const imageUrl = siteRoot + encodePath(path.relative(root, folder).split(path.sep).join("/")) + "/preview.png";

      html = setCanonical(html, projectUrl);
      html = setMeta(html, "name", "description", description);
      html = setMeta(html, "property", "og:type", "website");
      html = setMeta(html, "property", "og:title", title);
      html = setMeta(html, "property", "og:description", description);
      html = setMeta(html, "property", "og:url", projectUrl);
      html = setMeta(html, "property", "og:image", imageUrl);
      html = setMeta(html, "property", "og:image:type", "image/png");
      html = setMeta(html, "property", "og:image:width", "1200");
      html = setMeta(html, "property", "og:image:height", "630");
      html = setMeta(html, "name", "twitter:card", "summary_large_image");
      html = setMeta(html, "name", "twitter:title", title);
      html = setMeta(html, "name", "twitter:description", description);
      html = setMeta(html, "name", "twitter:image", imageUrl);
      fs.writeFileSync(htmlPath, html);

      const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
      page.on("pageerror", error => errors.push(folder + ": " + error.message));
      const response = await page.goto("http://127.0.0.1:4173/" + root + "/" + encodePath(relativeEntry),
        { waitUntil: "networkidle", timeout: 60000 });
      if (!response || !response.ok()) {
        await page.close();
        throw new Error(folder + " returned HTTP " + (response ? response.status() : "no response"));
      }
      await page.evaluate(() => document.fonts.ready);
      try {
        await page.waitForFunction(() => {
          const loader = document.querySelector("#preloader");
          return !loader || loader.classList.contains("is-hidden") ||
            getComputedStyle(loader).display === "none" || getComputedStyle(loader).visibility === "hidden";
        }, { timeout: 12000 });
      } catch {
        console.log("Preloader wait timed out for " + folder + "; capturing current page.");
      }
      const imagePath = path.join(folder, "preview.png");
      await page.screenshot({ path: imagePath, type: "png", fullPage: false });
      const png = fs.readFileSync(imagePath);
      const width = png.readUInt32BE(16);
      const height = png.readUInt32BE(20);
      await page.close();
      if (width !== 1200 || height !== 630) throw new Error(folder + " generated " + width + "x" + height);
      console.log(JSON.stringify({ project: folder, entry: htmlPath, title, screenshot: imagePath,
        width, height, bytes: png.length }));
    }
  } finally {
    await browser.close();
  }
  if (errors.length) {
    console.log("Browser runtime errors detected:");
    for (const error of errors) console.log(error);
  }
}
main().catch(error => { console.error(error); process.exit(1); });
