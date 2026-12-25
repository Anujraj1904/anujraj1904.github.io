# Anuj Raj — GitHub Pages portfolio

This static version retains the Engineer’s Notebook theme, original assets, projects, credentials and gallery simulator. It uses separate folder-based routes and an email-first contact page. No build step, Node.js, Cloudflare Worker, database, admin login, Turnstile or API is required. The original Cloudflare archive is not modified.

## Publish
1. Sign into GitHub as Anujraj1904 (confirm your username).
2. Create a public repository named `Anujraj1904.github.io` (use your actual username if different).
3. Extract this ZIP. Upload **all contents** of the extracted folder directly to the repository root, including the hidden `.nojekyll` file. Do not nest them inside another folder.
4. Commit to main. In Settings → Pages, set Source to Deploy from a branch, branch main and folder /(root), then Save.
5. Wait for GitHub Pages to publish. Open https://anujraj1904.github.io/ (or your actual username URL).

Docs: https://docs.github.com/en/pages/quickstart

## Preview with VS Code Live Server
1. Extract all folders and files to a fresh folder.
2. Open that folder using File → Open Folder in VS Code.
3. Right-click the root index.html and select Open with Live Server.
4. Navigate using the navbar. Local page links explicitly point to index.html files, e.g. /about/index.html and /projects/myprofunnels/index.html. No rewrite rules or SPA fallback are required.
5. If the old site is open, stop Live Server, close the old workspace, reopen the new folder and hard-refresh (Ctrl+F5).

GitHub Pages uses clean /about/ and /projects/myprofunnels/ URLs when JavaScript is enabled. Explicit index.html routes work on GitHub Pages too. Both root deployments and repository subfolders are supported.

## Preview locally with Python
From the extracted folder, run `python -m http.server 8000` and visit http://localhost:8000/. Opening via file:// does not support JSON fetches in most browsers.

## Edit
- Each page lives in its own folder with index.html.
- Shared style.css and script.js retain the original design and effects.
- Edit content.json for project listings, certificates and gallery items. Project slugs match the corresponding folders in projects/; update their index.html when editing case studies.
- Add gallery photos/videos through content.json and the assets directory.
- The static content is taken from the supplied seed file; live database changes are not included.
- Contact uses a mailto link, copy email, LinkedIn, GitHub and résumé instead of server-side message collection. No private data or inbox is published.

Check the résumé and credential links before publication, because the website and its files will be public.

## Mobile/tablet and performance update
- Responsive refinements are scoped to 1100px and below; desktop CSS, original content, and all previous URLs are retained.
- Size-specific WebP hero/portrait/prototype images reduce downloads; full-size originals remain available.
- Project/credential/gallery data is fetched only on pages that need it. Canvas sizes are allocated when sections become visible, and pointer tilt is scheduled once per frame.
- For device review, use Chrome DevTools responsive mode at 320, 360, 390, 414, 600, 768, 820, 950, 1024 and 1100 px (also landscape). This release was checked through Live Server HTTP and JavaScript logic simulations; final device rendering must be checked after deployment.
