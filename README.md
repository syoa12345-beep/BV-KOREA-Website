# BV KOREA Website

A standalone GitHub Pages website. This project is intentionally separate from the existing BV-KOREA and BV_Player repositories.

## Files
- `index.html`: landing page
- `bv-player.html`, `bv-studio.html`, `bv-panseo.html`: individual product detail pages
- `admin.html`: administrator editor
- `site-data.json`: editable site content and links
- `assets/`: shared styles and public rendering script

## Publish
1. Create a **new** public repository named `BV-KOREA-Website` under `syoa12345-beep` (or update `OWNER` and `REPO` in `assets/site.js` and the defaults in `admin.html`).
2. Upload the contents of this folder to the repository root. Do not upload this folder as a nested directory.
3. In the new repository only: Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.
4. Wait for GitHub Pages to publish.

## Admin setup
1. Create a GitHub Fine-grained Personal Access Token.
2. Repository access: select **Only select repositories** and choose only `BV-KOREA-Website`.
3. Repository permissions: Contents = Read and write. No other permissions are required.
4. Open the website's `admin.html`, enter the GitHub username, repository name, and token, then load the content.
5. Edit links/text and save. The token is held only in page memory and is not saved to localStorage or site files.

**Never grant this token access to the existing `BV-KOREA`, `BV_Player`, or any other program repository.** If the token is exposed, revoke it immediately in GitHub settings.

## Important
- Download links are intentionally blank until the real release/download URLs are supplied.
- The public website reads `site-data.json` from this new repository's `main` branch.
- GitHub Pages deployment may take a short time after saving content.
- The administrator page is not a standalone password gate: write access is protected by the GitHub token. Keep the token private and scope it only to this new website repository.
