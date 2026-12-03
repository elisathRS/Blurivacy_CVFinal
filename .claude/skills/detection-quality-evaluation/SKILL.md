---
name: detection-quality-evaluation
description: "Measure and document how well Haar face detection works \u2014 test photo set, true/false positives, missed faces, parameter choice, known limits. Use when tuning parameters, writing tests for detection, or reporting results in the final project report."
---

# Detection quality evaluation

Test set, stored in `tests/fixtures/faces/` with a `labels.json` of ground-truth boxes:
- Frontal single face, group photo (5+ faces), small or distant faces, profile and tilted faces, glasses or masks, dark or backlit photos, no faces (false-positive check), very large 12 MP+ photos.
- Use only images you have the right to use, such as your own or CC0 / public-domain images. Never real private people's photos without consent.

Metrics:
- Match a detection to a label when **IoU ≥ 0.3** (the padded blur box only needs to cover the face).
- Per image: TP, FP, FN. Overall: precision, recall, and the time per image in ms.
- **For privacy, recall matters most**: a missed face is a privacy failure, and a false positive only blurs some background.

Procedure:
1. Sweep `scaleFactor` {1.05, 1.1, 1.2} × `minNeighbors` {3, 4, 5, 6} × detection max side {640, 1024}.
2. Choose the defaults with the best recall that still runs in an acceptable time (target < 1.5 s per 12 MP photo on a laptop).
3. Record the results in a table. Report the limits honestly: profiles, small faces, occlusion.

Output goes in `docs/reports/detection-evaluation.md`, which feeds the final report.
