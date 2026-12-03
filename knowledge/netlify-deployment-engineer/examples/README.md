# Netlify deployment engineer — worked examples

| Example | Shows | Proven by its check |
|---|---|---|
| `ex01-headers-parse/` | The proposed `netlify.toml` and `_headers`, parsed with Netlify's own `@netlify/headers-parser`; `headers-lib.mjs` answers "which headers does this URL get?" | Both formats parse identically (6 rules, 0 errors); each asset gets the right caching and type; no URL gets two `Cache-Control` rules; an overlapping config and malformed lines are caught. Found: `/index.html` doesn't match `/` |
| `ex02-vendor-manifest/` | `vendor-manifest.mjs build|verify` (SHA-256 of `public/vendor` + `public/models`) | Detects a changed byte, an unlisted file and a missing file |
| `ex03-post-deploy-verify/` | `verify-deploy.mjs <url>`: the scripted `curl` checks | Passes on a local CDN stand-in that applies the parsed rules; catches an SPA fallback (even one labelled `application/xml`) and missing security headers |

Run them (`fetch-assets.mjs` installs the parser once):

```bash
node knowledge/_shared/tools/run-all.mjs netlify-deployment-engineer
```
