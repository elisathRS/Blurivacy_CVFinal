# Blurivacy deploy configuration and release checklist

The tested files are in `../examples/ex01-headers-parse/` (`netlify.toml`, `_headers`). Copy `netlify.toml` to the repo root.

## Release checklist

1. `public/vendor/opencv/4.13.0/opencv.js` and `public/models/opencv-4.13.0/haarcascade_frontalface_default.xml` are committed, with a manifest:

```bash
node knowledge/netlify-deployment-engineer/examples/ex02-vendor-manifest/vendor-manifest.mjs verify public
```

2. Headers parse with no errors and no overlapping `Cache-Control` (ex01 check).
3. The privacy egress audit is clean (privacy-security-reviewer ex02):

```bash
node knowledge/privacy-security-reviewer/examples/ex02-egress-audit/egress-grep.mjs public
```

4. On the deploy preview, all verifier checks pass (ex03): types, immutable vs must-revalidate, 404 for missing files (no SPA fallback), security headers.
5. Second load in Chrome DevTools → Network shows opencv.js from `(disk cache)`.

## ⚠ verify on the first real deploy (could not be read from Netlify's docs)

| Claim | Command |
|---|---|
| Default `Cache-Control` for unlisted files is `public, max-age=0, must-revalidate` | `curl -sI https://SITE/js/app.js \| grep -i cache-control` |
| Text responses are compressed (gzip/br) | `curl -sI -H 'Accept-Encoding: br, gzip' https://SITE/vendor/opencv/4.13.0/opencv.js \| grep -i content-encoding` |
| `.wasm` would be served as `application/wasm` | only relevant for a split build |
| `/` gets the `/` rule (not only `/index.html`) | `curl -sI https://SITE/ \| grep -i cache-control` |
