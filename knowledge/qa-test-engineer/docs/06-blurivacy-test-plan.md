# Blurivacy test plan ("done" = all of this passes)

| Area | Test | Example / pattern |
|---|---|---|
| Pipeline | Faces found and blurred (Laplacian variance drops > 90 % inside boxes; outside untouched) | opencvjs-expert ex02 |
| Detection | Precision / recall / IoU on the labelled set; blank image → 0 | qa ex01 |
| Memory | 12 photos at 2048² keep the heap flat | opencvjs-expert ex03 |
| Worker | Hung worker → watchdog → respawn → next photo works | webassembly-expert ex03 |
| Model loading | 404 / HTML / hang / offline → message + Try Again → recovers | qa ex02 |
| Persistence | Save → reload → same Blob; failed save leaves no orphan history | indexeddb-expert ex02 |
| Upgrades | Two tabs: v1 open, v2 deploy → banner, no hang; VersionError path | indexeddb-expert ex01 |
| Input | EXIF-rotated photo upright; webcam capture; camera denied message | frontend-engineer ex01, ex02 |
| Privacy | Saved JPEG has no EXIF/GPS; no request leaves the origin during a full run | privacy-security-reviewer ex01, ex02 |
| Accessibility | axe WCAG A/AA = 0 on every state, light and dark; keyboard-only flow | qa ex03, Wren ex02 |
| Visual prefs | Dark, more contrast, reduced transparency, reduced motion | Sable ex01, ex02 |
| Deploy | Headers parse, vendor hashes match, live `curl` checks | netlify-deployment-engineer ex01–03 |
