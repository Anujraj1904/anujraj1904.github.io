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
- New WebP hero and featured artwork derived from the approved concept; project previews have since been replaced with live website screenshots.
- CSS floating effects and pointer-controlled 3D motion replace the full-page canvas animation. Touch effects and reduced-motion preferences are supported.
- Responsive layouts and optimized WebP assets avoid extra libraries and compilation.

## Visual refinement
- Professional AI-assisted portrait retouch derived from the supplied portrait, with responsive WebP variants. Review likeness before publishing.
- Added illustrative photography for web development, electronics and hosting; these are not photographs of personal equipment or live project screenshots.
- Removed the requested Winter Internship experience and its specific certificate from the website; other professional roles, credentials and the supplied résumé PDF are unchanged.
- Shared styles include responsive image cards, staggered viewport reveals, card depth, touch feedback and a scroll progress indicator. Animations respect reduced motion.

## Final QA and performance pass (26 December 2026)
- Retains the compact 4:3 portrait, existing design, animations, project pages, credentials and clean GitHub Pages routing.
- Adds six smaller WebP variants with responsive source selection; original high-resolution files remain available. The six smaller variants total 148,338 bytes versus 275,212 bytes for the corresponding previous smaller/default assets (46.1% reduction for this asset comparison, not a measured whole-page speed gain).
- Uses a single reveal observer, a precomputed project search index and a compositor-friendly scroll progress transform; updates the progress indicator when page height changes.
- Tightens contact and navigation spacing at narrow widths, fixes menu dismissal/keyboard focus and modal scrolling, and supports gallery media type handling for future images and videos.
- Local static audit: 21 pages, 510 local references, 16 authored image elements; no missing files, missing anchors, duplicate IDs, incorrect srcset widths or missing image dimensions found.
- JavaScript syntax checks passed. Simulated DOM interaction testing passed for all 21 pages with motion enabled and reduced-motion mode. Live browser rendering and Lighthouse measurements could not be completed in the available environment; please verify visually after deployment.

## Complete project archive and restored credential
- All 12 project cards are pre-rendered on Home and Projects. Search and details use bundled local project metadata, so the archive no longer depends on a successful content.json fetch. New visits reset the search and category filter, and a missed scroll-reveal event will not leave a project card hidden.
- All 12 project covers are actual desktop website screenshots captured on 26 December 2026. The featured cards and project archive use locally stored 400px and 640px WebP variants; individual project pages additionally offer a 1200px version. No external screenshot service or embedded live website is needed.
- Restored the original TavCorp Certificate of Completion entry and document link; the removed Winter Internship experience entry remains removed.
- To update the archive or credential list, maintain the HTML cards and embedded project metadata in the home and archive pages together with content.json. Add each new project's detail page and image variants separately. No Python tool is needed.

## Final audit
- Consolidated the latest routing, actual screenshots, gallery artwork and Japanese beginner label.
- Fixed small-screen spacing, caption overlap risks, featured image source sizes and redundant hidden mockup markup.
- Prioritized the main About and individual project screenshots while retaining lazy-loading for list images.
- The desktop live site was checked before this release; local simulated functionality tests and asset/route checks are separate from full browser visual testing.
