# Secure contexts

- **Official page:** https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/security/defenses/secure_contexts/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/mediadevices/getusermedia/index.md

## What the docs say

- "Documents are secure contexts when their resources are delivered over an HTTPS connection, or are delivered from a loopback (local) address."
- Examples: `https://example.com` "✅ Secure (`https` URL)", `http://localhost` "✅ Secure (`localhost` URL)".
- `getUserMedia()` "is a powerful feature that can only be used in secure contexts; in insecure contexts, `navigator.mediaDevices` is `undefined`".

## For Blurivacy

- Netlify serves HTTPS on `*.netlify.app` and custom domains, so production and deploy previews are secure contexts. Local testing on `http://localhost` / `127.0.0.1` is secure too (frontend-engineer ex02 checks `isSecureContext`).
- Opening the app over plain HTTP on a LAN IP (e.g. testing on a phone at `http://192.168.x.x`) is **not** a secure context: the camera disappears. Use a deploy preview for phone tests.
