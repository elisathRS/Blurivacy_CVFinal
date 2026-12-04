# Blurivacy: face blur for privacy

Blurivacy blurs the faces in your photos before you share them. Upload a photo or take one with your
webcam. OpenCV.js finds the faces with a Haar cascade and hides each one with a Gaussian blur. The blurred
photo is saved in a library in your browser, so it survives a page refresh.

**Everything runs in your browser.** There is no server, no account and no upload. Images never leave
your device, and originals are never saved.

- How it works, in plain words: [`public/how-it-works.html`](public/how-it-works.html)
- Every link the project relies on: [`public/resources.html`](public/resources.html)
- Help: [`docs/help.md`](docs/help.md) · Troubleshooting: [`docs/troubleshooting.md`](docs/troubleshooting.md)

## How it is built

| Part | Technology | Files |
|---|---|---|
| Face detection and blur | OpenCV.js 4.13.0 (WebAssembly): `cvtColor` → `equalizeHist` → `CascadeClassifier.detectMultiScale` → `GaussianBlur` on each padded face box | `public/js/cv/face-blur.js` |
| No frozen page | One classic Web Worker loads opencv.js once and runs the pipeline; a watchdog restarts it if it hangs; every `cv.Mat` is deleted | `public/cv-worker.js`, `public/js/cv-client.js` |
| Photo library | IndexedDB `blurivacy` v1: `photos` (blurred JPEG Blob, thumbnail, name, date), `settings`, `history` | `public/js/db.js` |
| Face detector cache | Cache API `blurivacy-models-opencv-4.13.0` holds `haarcascade_frontalface_default.xml` | `public/js/model-cache.js` |
| App | Plain HTML, CSS and ES modules. No framework, no build step | `public/index.html`, `public/js/app.js`, `public/js/ui/`, `public/css/` |
| Hosting | Netlify static site | `netlify.toml` |

Vendored files (with SHA-256 and sources): [`public/vendor/README.md`](public/vendor/README.md).
Sample photos and their licenses: [`public/samples/SOURCE.md`](public/samples/SOURCE.md).
Design decisions: [`docs/decisions.md`](docs/decisions.md).

## Run it locally

You need any static file server. Serve the `public/` folder over `http://localhost` (not `file://`:
browsers block workers there).

Option 1, Node 18+ (applies the `netlify.toml` headers like Netlify does), then open http://127.0.0.1:8888/:

```bash
node tests/server.mjs 8888
```

Option 2, Python:

```bash
python3 -m http.server 8888 -d public
```

Option 3, Netlify CLI (applies `netlify.toml`):

```bash
npx netlify-cli dev --dir public
```

The camera needs a secure context: `http://localhost`/`127.0.0.1` works locally, and Netlify serves HTTPS.

## Test it

The end-to-end tests run in real headless Chromium with Playwright (install Playwright and its Chromium
first if you don't have them: `npm i -D playwright && npx playwright install chromium`).

```bash
node --test --test-concurrency=1 tests/*.test.mjs
```

They cover: the headers, MIME types, caching and 404s; the loading stages; upload, sample and camera
input; blur strength inside every face box; the library after a refresh; no EXIF in saved files; no
request leaving the origin; a flat Wasm heap over 12 photos; recovery from a broken model or opencv.js;
the worker watchdog; Reset app data blocked by another tab; and an axe WCAG 2.2 A/AA scan. The last
results are in [`docs/reports/test-report.md`](docs/reports/test-report.md). The accessibility test uses
`@axe-core/playwright`, installed by `node knowledge/_shared/tools/fetch-assets.mjs`.

## Deploy to Netlify

There is no build step. `netlify.toml` sets `publish = "public"` and all headers.

**From GitHub (recommended)**

1. Push this repository to GitHub (the `main` branch is production).
2. In Netlify: **Add new site → Import an existing project → GitHub**, then pick the repository.
3. Leave **Build command** empty. **Publish directory** is read from `netlify.toml` (`public`).
4. Click **Deploy**. Every push to `main` redeploys. Pull requests get deploy previews.

**From the command line**

Log in once:

```bash
npx netlify-cli login
```

Deploy a draft (preview URL):

```bash
npx netlify-cli deploy --dir public
```

Deploy to production:

```bash
npx netlify-cli deploy --dir public --prod
```

**Check the deploy** (replace `SITE`). opencv.js: expect 200, a JavaScript type and `public, max-age=31536000, immutable`:

```bash
curl -sI https://SITE/vendor/opencv/4.13.0/opencv.js
```

The face detector: expect 200, `application/xml` and `immutable`:

```bash
curl -sI https://SITE/models/opencv-4.13.0/haarcascade_frontalface_default.xml
```

The page: expect `must-revalidate`, the CSP and `camera=(self)`:

```bash
curl -sI https://SITE/
```

A missing file: expect 404 (there is no single-page-app fallback on purpose):

```bash
curl -sI https://SITE/no-such-file.js
```

Then open the site, wait for "Ready", try **Sample 2**, refresh, and check that the photo is still in the
Library. On a second visit, DevTools → Network should show `opencv.js` from the disk cache.

### Headers in `netlify.toml`

| Path | Header | Why |
|---|---|---|
| `/vendor/*`, `/models/*` | `Cache-Control: public, max-age=31536000, immutable` | Versioned paths (`4.13.0`) never change |
| `/models/*` | `Content-Type: application/xml` | The Haar cascade |
| `/*.wasm` | `Content-Type: application/wasm` | Needed for streaming compilation if a split `.wasm` build is ever used (today's opencv.js embeds its Wasm) |
| `/`, `/index.html`, `/cv-worker.js`, `/js/*`, `/css/*` | `Cache-Control: public, max-age=0, must-revalidate` | New deploys show up on the next load |
| `/*` | CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` | Same-origin only (`connect-src 'self'` blocks uploads); `'wasm-unsafe-eval' 'unsafe-eval'` are required by OpenCV.js |

## Privacy

- Photos are processed in a Web Worker on your device. Nothing is sent anywhere, and the CSP blocks other origins.
- Only the blurred, re-encoded JPEG is saved (no EXIF or GPS). If no face is found, nothing is saved unless you choose **Save Anyway**.
- **Reset app data** (bottom of the page) deletes the library, settings and cached detector.

Review: [`docs/reviews/privacy-security-review.md`](docs/reviews/privacy-security-review.md).

## Limits

The Haar cascade finds frontal faces. It can miss profiles, tilted, very small or dark faces, and it
sometimes blurs things that are not faces. Always check the result before you share.

## Project docs

Research: [`docs/README.md`](docs/README.md). Team of expert agents: [`docs/expert-roster.md`](docs/expert-roster.md) and `CLAUDE.md`.
