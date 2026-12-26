# Anuj Raj — GitHub Pages portfolio

This static version includes the approved ivory, teal and copper software/electronics redesign and retains the original projects, credentials and gallery simulator. It uses separate folder-based routes and an email-first contact page. No build step, Node.js, Cloudflare Worker, database, admin login, Turnstile or API is required. The original Cloudflare archive is not modified.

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
- Shared style.css and script.js provide the redesigned layout and interaction effects.
- Edit content.json for project listings, certificates and gallery items. Project slugs match the corresponding folders in projects/; update their index.html when editing case studies.
- Add gallery photos/videos through content.json and the assets directory.
- The static content is taken from the supplied seed file; live database changes are not included.
- Contact uses a mailto link, copy email, LinkedIn, GitHub and résumé instead of server-side message collection. No private data or inbox is published.

Check the résumé and credential links before publication, because the website and its files will be public.

## Responsive redesign
- All 21 HTML documents retain their original relative routes, including the legacy gallery.html and twelve case-study pages.
- New WebP hero and featured artwork derived from the approved concept; project previews are illustrative, not live screenshots.
- CSS floating effects and pointer-controlled 3D motion replace the full-page canvas animation. Touch effects and reduced-motion preferences are supported.
- Responsive layouts and optimized WebP assets avoid extra libraries and compilation.

## Visual refinement
- Professional AI-assisted portrait retouch derived from the supplied portrait, with responsive WebP variants. Review likeness before publishing.
- Added illustrative photography for web development, electronics and hosting; these are not photographs of personal equipment or live project screenshots.
- Removed the requested Winter Internship experience and its specific certificate from the website; other professional roles, credentials and the supplied résumé PDF are unchanged.
- Shared styles include responsive image cards, staggered viewport reveals, card depth, touch feedback and a scroll progress indicator. Animations respect reduced motion.
