# 04 — Deploying on Netlify as a static site: opencv.js, Wasm, Haar XML (size, MIME types, caching)

> Topic (4) of the research brief. Sources:
> - **Verified**: OpenCV 4.13.0 build files (single-file Wasm, memory flags). File sizes measured from
>   real artifacts. Netlify's open-source header parser (`netlify/build` → `packages/headers-parser`)
>   for `_headers` / `netlify.toml` syntax and path matching. MDN on `instantiateStreaming` / CSP.
> - **Not readable from the research sandbox**: `docs.netlify.com` was blocked by the network policy.
>   Statements about Netlify's *default* behaviour (default `Cache-Control`, automatic compression,
>   built-in MIME map, file size limits) come from general knowledge of the platform and are marked
>   **⚠ verify**. §6 has the `curl` commands to verify them on the live deploy in a minute.

---

## 1. What is being deployed

| File | Size (measured) | Gzip | Changes when? |
|---|---|---|---|
| `opencv.js` 4.x (single file, Wasm embedded as base64) | ≈ **10.4 MiB** (10,872,779 B for 4.12.0) | ≈ 3.4 MiB | Only on an OpenCV upgrade |
| `haarcascade_frontalface_default.xml` (4.13.0) | **908 KiB** (930,127 B) | ≈ 130 KiB | Only on an OpenCV upgrade |
| optional `haarcascade_profileface.xml` | 809 KiB | — | idem |
| `index.html`, `app.js`, `cv-worker.js`, CSS | small | — | Every deploy |
| `opencv_js.wasm` | — | — | **Only** if you self-build with `--disable_single_file` |

No build step is required. The app is plain HTML, CSS and JS. Commit `opencv.js` and the XML to the
repo. 10 MB is fine for git. GitHub warns at 50 MB and rejects files over 100 MB.

### Recommended layout

```text
/ (repo root)
├── netlify.toml
├── docs/                       ← this research (not published)
└── public/                     ← Netlify "publish" directory
    ├── index.html
    ├── _headers                (optional: or put headers in netlify.toml, not both for the same path)
    ├── css/app.css
    ├── js/app.js  js/db.js  js/cv-client.js
    ├── cv-worker.js            (classic worker; at root path so its relative URLs are simple)
    ├── vendor/opencv/4.13.0/opencv.js
    └── models/opencv-4.13.0/haarcascade_frontalface_default.xml
```

**Versioned directory names** (`4.13.0`) are what make aggressive caching safe. When OpenCV is
upgraded the URL changes, so no user can be stuck with a stale copy.

---

## 2. `netlify.toml`

Syntax as defined by Netlify's header parser: `[[headers]]` with `for = "<path>"` and a
`[headers.values]` table. Paths start with `/`. `*` is a wildcard: a standalone `*` segment matches
everything below that point (the parser turns `/segment/*` into a catch-all regex).

```toml
[build]
  publish = "public"
  # no build command: static files only

# Big, immutable, versioned vendor assets: cache for a year, never revalidate
[[headers]]
  for = "/vendor/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
    # no Content-Type here: it would also apply to a .wasm file in the same folder

[[headers]]
  for = "/vendor/opencv/4.13.0/opencv.js"
  [headers.values]
    Content-Type = "text/javascript; charset=utf-8"

[[headers]]
  for = "/models/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
    Content-Type = "application/xml; charset=utf-8"

# Only needed for a self-built split build (opencv_js.wasm): required for streaming compilation
# (it lives under /vendor/*, so it already gets the immutable Cache-Control above)
[[headers]]
  for = "/vendor/opencv/4.13.0/opencv_js.wasm"
  [headers.values]
    Content-Type = "application/wasm"

# App shell: always revalidate so a new deploy is picked up immediately.
# "/index.html" does not match a request for "/", so the root gets its own rule.
[[headers]]
  for = "/"
  [headers.values]
    Cache-Control = "public, max-age=0, must-revalidate"
[[headers]]
  for = "/index.html"
  [headers.values]
    Cache-Control = "public, max-age=0, must-revalidate"
[[headers]]
  for = "/cv-worker.js"
  [headers.values]
    Cache-Control = "public, max-age=0, must-revalidate"

# Sensible security headers that do NOT break OpenCV.js
[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "no-referrer"
    Permissions-Policy = "camera=(self), microphone=(), geolocation=()"
```

The equivalent `public/_headers` file (same parser: a path line starting with `/`, then indented
`Name: value` lines. `#` starts a comment. A repeated header name under one path is joined with `", "`):

```text
/vendor/*
  Cache-Control: public, max-age=31536000, immutable
/models/*
  Cache-Control: public, max-age=31536000, immutable
/vendor/opencv/4.13.0/opencv_js.wasm
  Content-Type: application/wasm
```

**Gotcha: overlapping rules.** Avoid putting the same header (especially `Cache-Control`) in a
catch-all `/*` rule **and** a specific rule. When several rules match one path, Netlify combines their
values, and you can end up with a contradictory `Cache-Control: max-age=0, …, max-age=31536000`
(**⚠ verify** with `curl -I`, §6). Above, `/*` only sets headers no other rule sets.

**No SPA fallback.** Do **not** add `/* /index.html 200` redirects. This is a single page that needs no
client-side routing. With a fallback, a typo in the XML or opencv.js path returns `index.html` with
**200 OK**, and the failure surfaces as a confusing `CascadeClassifier.load()` failure or a JS syntax
error inside opencv.js (doc 05).

---

## 3. MIME types

| Extension | Must be | Why |
|---|---|---|
| `.js` (opencv.js, worker) | `text/javascript` (or `application/javascript`) | Worker scripts and `importScripts` with a wrong type are refused when `X-Content-Type-Options: nosniff` is set. |
| `.wasm` | **`application/wasm`**, exactly | `WebAssembly.instantiateStreaming` requires it. Chromium rejected `application/wasm; charset=utf-8` too (verified). Otherwise Emscripten logs `wasm streaming compile failed` and `falling back to ArrayBuffer instantiation` (slower, but it works). Not relevant for the single-file build. |
| `.xml` | `application/xml` or `text/xml` | We fetch it as `arrayBuffer()`, so the type doesn't affect parsing. Setting it explicitly avoids surprises. |

Netlify's CDN infers `Content-Type` from the extension and is expected to serve `.wasm` as
`application/wasm` already (**⚠ verify**). The explicit rules above make it deterministic either way.

---

## 4. Caching strategy

Netlify default (**⚠ verify**): every static file is served with
`Cache-Control: public, max-age=0, must-revalidate` plus an `ETag`. The browser revalidates on every
load and gets a cheap `304` if unchanged. Deploys are atomic, and the CDN cache is invalidated on each
deploy. That default is safe but costs a round-trip for the 10 MB file on every visit.

Our layered plan:

1. **HTTP cache, immutable, for versioned vendor assets** (`/vendor/*`, `/models/*`). After the first
   visit, opencv.js loads from disk cache with **zero** network round-trips, in the page and in a
   respawned worker. This is the most effective single optimisation.
2. **IndexedDB `assets` store for the Haar XML** (doc 03). It survives an HTTP-cache clear, makes
   classifier set-up instant after a worker restart, and fits the requirement to "cache the Haar Cascade
   XML file". Key it by OpenCV version so an upgrade re-fetches.
3. **App shell revalidated** (`max-age=0, must-revalidate`) so new deploys show up on the next
   load. If you want long caching for `app.js` too, fingerprint the filename (`app.3f9c1a.js`).
4. Optional and **not required**: a Service Worker + Cache API for full offline use. It adds a
   second cache layer that users must clear when it goes stale (doc 05). Skip it unless offline mode
   is a requirement.

Do **not** store opencv.js itself in IndexedDB. The HTTP cache already holds it, and the browser keeps
its own Wasm code cache. MDN lists "WebAssembly code caching" among the per-origin data browsers keep.

### Compression

Netlify compresses text responses (gzip / Brotli) automatically for clients that send
`Accept-Encoding` (**⚠ verify** in §6). For opencv.js that is ~10.4 MiB → ~3.4 MiB on the wire.
Don't upload pre-compressed `.gz` files and don't set `Content-Encoding` manually.

### File size

A 10 MB static asset is well within what Netlify serves from its CDN. No Large Media or LFS is needed
(Netlify Large Media is deprecated anyway). **⚠ verify** current per-file deploy limits in Netlify's
docs if you add bigger models.

---

## 5. Headers you should *not* add (and the one you might)

- **COOP/COEP (`Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`)**
  are needed only for a **threaded** OpenCV.js build (`SharedArrayBuffer`). The default prebuilt
  build is single-threaded. Adding COEP without need breaks any cross-origin resource (fonts, CDNs)
  that lacks CORP/CORS headers.
- **Content-Security-Policy**: if you add one, OpenCV.js needs
  `script-src 'self' 'wasm-unsafe-eval' 'unsafe-eval'`. `'wasm-unsafe-eval'` is needed to compile Wasm
  (MDN). `'unsafe-eval'` is needed because the Embind glue in opencv.js calls `new Function(...)`
  (verified in the build; with `'wasm-unsafe-eval'` alone the 4.12.0 build throws `EvalError`). Add
  `connect-src 'self' data:`: the single-file build fetches its embedded Wasm from a `data:` URL, and
  without `data:` every load logs a CSP violation (measured in
  `knowledge/privacy-security-reviewer/examples/ex03-csp-for-opencvjs`). Also allow `worker-src 'self'`, `img-src 'self' blob: data:` (object URLs for the
  library), and `media-src 'self' blob:` for webcam preview. Test it in the browser console before you
  ship it.
- **HTTPS** is automatic on Netlify (`*.netlify.app` and custom domains). That matters because
  `getUserMedia`, `crypto.randomUUID()`, `navigator.storage.persist()` and `OffscreenCanvas` all need a
  secure context.

---

## 6. Deploy and verify

Deploy: connect the GitHub repo in Netlify (*Add new site → Import from Git*). Leave the build command
empty and set the publish directory to `public`, or let `netlify.toml` set it. Every push to `main`
deploys, and PRs get deploy previews. Previews are **separate origins** with separate IndexedDB data.

Local testing: any static server works (`npx serve public`, `python3 -m http.server -d public`).
`netlify dev` (Netlify CLI) also applies `_headers`/`netlify.toml` rules locally. Opening
`index.html` from `file://` will **not** work: workers and `fetch` of local files are blocked.

Verify the live headers (replace the host):

```bash
curl -sI https://YOUR-SITE.netlify.app/vendor/opencv/4.13.0/opencv.js | grep -iE 'content-type|cache-control|content-length|etag'
```

```bash
curl -sI -H 'Accept-Encoding: br, gzip' https://YOUR-SITE.netlify.app/vendor/opencv/4.13.0/opencv.js | grep -iE 'content-encoding|content-length'
```

```bash
curl -sI https://YOUR-SITE.netlify.app/models/opencv-4.13.0/haarcascade_frontalface_default.xml | grep -iE 'content-type|cache-control'
```

```bash
curl -s -o /dev/null -w '%{http_code} %{content_type}\n' https://YOUR-SITE.netlify.app/models/does-not-exist.xml
```

The last command must print **404**, not `200 text/html`. A 200 means a fallback redirect is
swallowing missing files.

In Chrome DevTools → **Network** (with "Disable cache" off), a second load should show opencv.js as
`(disk cache)` / `(memory cache)` with no request to the server.

---

## 7. Checklist

- [ ] `public/` contains the app, `vendor/opencv/4.13.0/opencv.js`, and `models/opencv-4.13.0/*.xml`, all committed.
- [ ] `netlify.toml`: `publish = "public"`, immutable caching for versioned assets, `must-revalidate` for the shell and worker.
- [ ] No overlapping `Cache-Control` rules. No SPA fallback redirect.
- [ ] `.wasm` → `application/wasm` if a split build is ever used.
- [ ] No COOP/COEP. CSP only if tested with `'wasm-unsafe-eval' 'unsafe-eval'`.
- [ ] After deploy: run the `curl` checks. Confirm a 404 for a missing file. Confirm the second load hits the disk cache.
