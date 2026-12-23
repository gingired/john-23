# John's birthday • private repository only

Upload the extracted files and folders to a new private GitHub repository. Keep package.json, index.html, api, public and src at the repository root. Import it in Vercel with the Vite preset, Node 24, npm run build and dist. No environment variables or database are needed. GitHub Pages and static-only hosting cannot run the PIN check.

Edit the first two constants in api/unlock.js to change the four-digit PIN or letter. Use double quotes and keep one string per paragraph. The signing key below them is private. Anyone with repository or ZIP access can read all three, including previous versions in Git history. Keep this repository private and never place the API file in public. Your Vercel website may still be publicly reachable. A four-digit PIN provides lightweight privacy. Sessions expire after an hour. Attempt limits and logout records apply to individual running server instances. A copied cookie may work elsewhere until expiry.

For local development use npm ci and npm run dev. Keep the server on localhost. Run npm test in another terminal with Chromium installed at /usr/bin/chromium or set CHROME to its executable path. The test checks the original wording against tests/digest and writes private screenshots to /tmp.

Replace both https://example.com occurrences in invitation.html with your final Vercel origin before copying the rendered email into Gmail.
