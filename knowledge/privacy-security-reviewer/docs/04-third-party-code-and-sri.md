# Third-party code and Subresource Integrity

- **Official pages:** https://cheatsheetseries.owasp.org/cheatsheets/Third_Party_Javascript_Management_Cheat_Sheet.html · https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity
- **Read from:** https://github.com/OWASP/CheatSheetSeries/blob/a35ce33e406f6e7fe9053ea95c9de56b2a7fbdbe/cheatsheets/Third_Party_Javascript_Management_Cheat_Sheet.md

## What the docs say

- OWASP: "The invocation of third-party JS code in a web application requires consideration for 3 risks in particular: 1. The loss of control over changes to the client application, 2. The execution of arbitrary code on client systems, 3. The disclosure or leakage of sensitive information to 3rd parties."
- "Subresource Integrity will ensure that only the code that has been reviewed is executed." "Vendor updates can invalidate existing integrity hashes. Follow a controlled update process rather than removing … SRI protection."

## For Blurivacy

- **No third-party code at runtime.** opencv.js and the XML are vendored under versioned paths on our own origin. No CDNs, analytics, fonts or error trackers.
- SRI on a same-origin file adds little; the equivalent control is the deploy engineer's **SHA-256 manifest** of `public/vendor` and `public/models`, checked in CI and after deploy (netlify-deployment-engineer ex02).
- The egress audit (ex02) runs on `public/` in CI: any `fetch('https://…')`, beacon, WebSocket or external `<script>` fails the build.
