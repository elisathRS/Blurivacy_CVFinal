# HTTP caching (Cache-Control)

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control · https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/http/reference/headers/cache-control/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/http/guides/caching/index.md

## What MDN says

- `no-cache` "indicates that the response can be stored in caches, but the response must be validated with the origin server before each reuse". "Note that `no-cache` does not mean 'don't cache'."
- "Content that never changes should be given a long `max-age` by using cache busting — that is, by including a version number, hash value, etc., in the request URL." "When the user reloads, a revalidation request is sent even though the server knows that the content is immutable. To prevent that, the `immutable` directive can be used." Example: `Cache-Control: public, max-age=31536000, immutable`.
- Cache busting: "for resources that *do* change, it is a common best practice to change the URL each time the content changes."

## For Blurivacy

| Path | Cache-Control | Why |
|---|---|---|
| `/vendor/opencv/4.13.0/*`, `/models/opencv-4.13.0/*` | `public, max-age=31536000, immutable` | Version in the URL = cache busting; 10 MB loaded once |
| `/`, `/index.html`, `/cv-worker.js` | `public, max-age=0, must-revalidate` | A deploy must be picked up on the next load |
| `/js/*`, `/css/*` | Netlify default (⚠ verify: expected `public, max-age=0, must-revalidate`) | Unversioned; revalidated each load |

The Haar XML additionally lives in the Cache API (`blurivacy-models-opencv-4.13.0`, owned by the IndexedDB expert). That is a second layer, not a replacement for the HTTP headers.
