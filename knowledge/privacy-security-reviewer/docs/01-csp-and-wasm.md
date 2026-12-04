# Content-Security-Policy and WebAssembly

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy · https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src · https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/http/reference/headers/content-security-policy/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/http/reference/headers/content-security-policy/script-src/index.md · https://github.com/OWASP/CheatSheetSeries/blob/a35ce33e406f6e7fe9053ea95c9de56b2a7fbdbe/cheatsheets/Content_Security_Policy_Cheat_Sheet.md

## What the docs say

- MDN, `'unsafe-eval'`: "By default, if a CSP contains a `default-src` or a `script-src` directive, then JavaScript functions which evaluate their arguments as JavaScript are disabled. This includes `eval()`, the `code` argument to `setTimeout()`, or the `Function()` constructor." "Developers should avoid `'unsafe-eval'`, because it defeats much of the purpose of having a CSP."
- MDN, `'wasm-unsafe-eval'`: "By default, if a CSP contains a `default-src` or a `script-src` directive, then a page won't be allowed to compile WebAssembly … The `wasm-unsafe-eval` keyword can be used to undo this protection. This is a much safer alternative to `'unsafe-eval'`, since it does not enable general evaluation of JavaScript."
- MDN `script-src`: "`'wasm-unsafe-eval'` … is more specific than `'unsafe-eval'` which permits both compilation (and instantiation) of WebAssembly and, for example, the use of the `eval` operation in JavaScript."
- OWASP: "A strong CSP provides an effective **second layer** of protection against various types of vulnerabilities, especially XSS." "CSP **should not** be relied upon as the only defensive mechanism against XSS."

## Measured (examples/ex03, opencv.js single-file build 4.12.0, Chromium)

| `script-src` | `connect-src` | Result |
|---|---|---|
| `'self'` | `'self'` | ✗ `EvalError` |
| `'self' 'wasm-unsafe-eval'` | `'self'` | ✗ `EvalError` (Embind glue uses `new Function`) |
| `'self' 'unsafe-eval'` | `'self'` | ✓ works |
| `'self' 'wasm-unsafe-eval' 'unsafe-eval'` | `'self'` | ✓ works, but a `connect-src` violation for `data:` (the build fetches its embedded Wasm from a data: URL, then falls back) |
| `'self' 'wasm-unsafe-eval' 'unsafe-eval'` | `'self' data:` | ✓ works, **0 violations** |

## For Blurivacy

A CSP is optional for a static site with no user-generated HTML, but if one is added, this is the tested minimum:

```text
default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'unsafe-eval'; connect-src 'self' data:;
img-src 'self' blob: data:; media-src 'self' blob:; worker-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
```

- `'unsafe-eval'` is a known, accepted risk for OpenCV.js. Record it in `docs/decisions.md`, and re-test when the 4.13.0 file is vendored (the result above is for the 4.12.0 build).
- `connect-src` allows **no other origin**. That is the privacy promise enforced by the browser.
- No inline scripts (no `'unsafe-inline'`); everything is an external same-origin file.
