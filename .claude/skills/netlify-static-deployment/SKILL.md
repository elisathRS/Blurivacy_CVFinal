---
name: netlify-static-deployment
description: "Deploy Blurivacy to Netlify as a pure static site \u2014 repo layout, netlify.toml, publish dir, no build command, deploy previews, and no SPA fallback. Use when setting up or changing deployment, or when a deploy misbehaves."
---

# Netlify static deployment

`netlify.toml` (repo root):
```toml
[build]
  publish = "public"          # no build command: static files only
```
- Connect the GitHub repo in Netlify (Import from Git). Pushes to `main` deploy to production, and PRs get **deploy previews**. Previews are separate origins with separate IndexedDB and Cache API data.
- Commit `opencv.js` (about 10.4 MiB) and the XML. Both are well under GitHub's 50 MB warning and 100 MB limit, and need no LFS.
- **No `/* /index.html 200` redirect.** A single page needs no SPA fallback, and a fallback would return HTML for missing `.js` or `.xml` files with status 200.
- HTTPS is automatic, which is required for the camera, `crypto.randomUUID`, the Cache API and `storage.persist`.
- No secrets, environment variables, functions or forms: this is a browser-only app.

Local preview:
- `npx serve public`, or `python3 -m http.server -d public`, or `netlify dev` (which applies the headers).
- `file://` does not work: workers and fetch are blocked there.

Post-deploy checks (on the live URL):
- `opencv.js` and the XML return 200 with the right `content-type`.
- A made-up path returns **404**.
- The second load serves opencv.js from the disk cache.
- The core flow works in Chrome, Firefox and Safari.

Headers: skill `http-caching-and-headers`. Details: `docs/04-netlify-deployment.md`.
