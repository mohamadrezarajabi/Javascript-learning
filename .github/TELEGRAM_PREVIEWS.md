# Automatic Telegram link previews

Create a folder in `mini-projects/`, push it, share its GitHub Pages URL. Nothing else.

## What happens on a push

`.github/workflows/telegram-preview.yml` runs `.github/scripts/generate-previews.cjs`:

1. **plan** – finds the projects changed since the last processed commit (new, edited, renamed). Deleted projects need no work. The base is the `Processed-Up-To:` trailer of the last generator commit, so cancelled or superseded runs lose nothing. If nothing changed, no browser is installed.
2. **generate** – for each project, in its entry HTML (`index.html`, or `Index.html`/the first `.html` file):
   - picks a title (`<title>` → `<h1>` → folder name) and a description (meta description → `og:description` → generated from the title),
   - saves `preview.png` (1200×630) next to it,
   - adds/updates only these `<head>` tags: `description`, `og:type|title|description|url|image`, `twitter:card|title|description|image`, and an *existing* `canonical` link.
3. The bot commits the result to the same branch (`Generate Telegram previews for changed projects`). GitHub Pages' normal branch deployment publishes it. Bot commits never start another run.
4. **verify** (default branch only) – waits for Pages and checks that each page serves the expected tags and that the image is a public 1200×630 PNG. A mismatch fails the run.

Run **Actions → Telegram Link Previews → Run workflow** with `scope: all` to (re)generate every project.

## Copied projects

New projects are copies of old ones, so copied values are never trusted. A title, description or page body that is identical to one in an *earlier-numbered* project, a title that is a bare number (`<title>028</title>`) or names another project's number, and placeholders such as "Lorem ipsum" are ignored. Copied `og:url`, `og:image` and `canonical` values are always replaced.

## The image is honest

`preview.png` is a real screenshot of the rendered page **only if** the page body differs from every earlier project, the page loads without missing CSS/JS, the preloader finishes and the result is not blank. Otherwise a clearly typographic title card (title + description) is generated instead and a workflow warning explains why. Fix the project and push again to get a real screenshot. Missing images/fonts and external-network failures only produce warnings.

The image URL carries `?v=<hash>` so Telegram sees a new image whenever the picture changes. Telegram caches *pages* for a while; to refresh an already-shared link, send it to `@WebpageBot`.

## Source preservation

Only the tags above are written, inside `<head>`. Before any file is saved the script checks that everything before `<head>`, everything from `</head>` on (the whole body, scripts, styles) and every other head tag is unchanged; otherwise it refuses and reports the project as failed. `<title>` is never modified, so a stale `<title>` stays as written (the preview ignores it).

## Limits

- Only the first screen (1200×630) is captured; pages that need interaction show their initial state.
- A copied description is only recognised while the earlier project still contains it.
- `Index.html` (capital I) is not served as a directory index by GitHub Pages; the preview URL for such a project points at the file itself.
