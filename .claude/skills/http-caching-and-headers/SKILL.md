---
name: http-caching-and-headers
description: "Netlify response headers for Blurivacy \u2014 immutable caching for versioned vendor/model files, must-revalidate for the app shell, MIME types, avoiding overlapping rules, verifying with curl. Use when editing netlify.toml/_headers or diagnosing stale or slow assets."
---

# HTTP caching and headers (Netlify)

Netlify syntax (from Netlify's headers parser): `[[headers]]` + `for = "/path"` + `[headers.values]`, or a `_headers` file with path lines followed by indented `Name: value` lines. `/dir/*` matches everything below `dir`.

```toml
[[headers]]
  for = "/vendor/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
[[headers]]
  for = "/vendor/opencv/4.13.0/opencv.js"
  [headers.values]
    Content-Type = "text/javascript; charset=utf-8"
[[headers]]
  for = "/models/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
    Content-Type = "application/xml; charset=utf-8"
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
```

Rules:
- `for = "/index.html"` does **not** match a request for `/` (verified with `@netlify/headers-parser`), so the root needs its own rule.
- Long `immutable` caching **only** on versioned paths (`4.13.0`). A version bump means a new path.
- The app shell and JS modules use `must-revalidate`, or fingerprinted filenames if you want them cached long.
- Don't set the same header in overlapping rules (for example `/*` and `/vendor/*`), because the values can combine.
- Don't force a `Content-Type` on a whole folder that could later hold a `.wasm`. A split build's `.wasm` needs `application/wasm`.
- Don't upload `.gz` files or set `Content-Encoding`: Netlify compresses responses (verify `content-encoding: br/gzip`).

Verify:
```bash
curl -sI https://SITE.netlify.app/vendor/opencv/4.13.0/opencv.js | grep -iE 'content-type|cache-control|content-encoding'
```
Netlify defaults (`max-age=0, must-revalidate` + ETag, automatic compression) are unverified from the docs, so confirm them with curl.
