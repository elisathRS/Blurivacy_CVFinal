---
name: technical-writing
description: "Write Blurivacy's user help, troubleshooting guide, decision records and the computer vision final-project report, and keep docs/ accurate. Use for any documentation, README, help text, or report writing."
---

# Technical writing

Documents:
- `README.md` (repo root): what Blurivacy is, the live URL, how to run it locally, the privacy promise, and a link to docs.
- `docs/help.md`: user help covering upload, camera, review and adjusting boxes, the library, storage, and privacy. Plain language.
- `docs/troubleshooting.md`: a user-facing version of doc 05. Symptom → steps (including DevTools Clear site data), with a warning that the library will be deleted.
- `docs/decisions.md`: short decision records (context, decision, consequences).
- `docs/reports/final-report.md`, the CV final project report: problem and motivation; Viola-Jones / Haar cascade theory (integral images, AdaBoost, attentional cascade); Gaussian blur theory (kernel, sigma, why it anonymizes); system architecture (Wasm, worker, IndexedDB, Cache API, Netlify); implementation; evaluation (from `detection-quality-evaluation`: precision, recall, timings); limitations and ethics; future work (DNN detectors); references.

Style:
- Short sentences, active voice, sentence-case headings. Tables for comparisons, code blocks for commands.
- State facts with their source. Mark anything unverified. Don't overclaim detection accuracy.
- When the project decision changes, update every doc that contradicts it. The roster's decision wins over older docs.
