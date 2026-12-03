# Privacy and security reviewer — reference notes

MDN (`mdn/content` @ `2d85764`) for the headers and browser rules; the OWASP Cheat Sheet Series
(`OWASP/CheatSheetSeries` @ `a35ce33`) for recommended configurations. Each note gives the official page, then the source.

| Note | Covers |
|---|---|
| [01-csp-and-wasm.md](01-csp-and-wasm.md) | CSP `script-src`, `'unsafe-eval'`, `'wasm-unsafe-eval'`, what OpenCV.js really needs (measured) |
| [02-permissions-referrer-nosniff.md](02-permissions-referrer-nosniff.md) | `Permissions-Policy` (camera), `Referrer-Policy`, `X-Content-Type-Options` |
| [03-secure-contexts.md](03-secure-contexts.md) | Which features need HTTPS, localhost |
| [04-third-party-code-and-sri.md](04-third-party-code-and-sri.md) | OWASP third-party JavaScript risks, SRI, self-hosting |
| [05-image-metadata.md](05-image-metadata.md) | EXIF/GPS in photos and how the canvas re-encode removes it |
| [06-review-checklist.md](06-review-checklist.md) | The Blurivacy privacy and security checklist, each item with its proof |
