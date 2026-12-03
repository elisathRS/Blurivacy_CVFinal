# Detection evaluation (IoU, precision, recall)

- **Official sources:** The PASCAL Visual Object Classes (VOC) Challenge, Everingham et al., IJCV 2010 — https://doi.org/10.1007/s11263-009-0275-4 (defines a detection as correct when the overlap ratio area(Bp ∩ Bgt) / area(Bp ∪ Bgt) exceeds 50 %, and counts duplicate detections of one object as false positives); OpenCV 4.13.0 *Cascade Classifier* tutorial for what the detector returns — https://docs.opencv.org/4.13.0/db/d28/tutorial_cascade_classifier.html
- **Read from:** https://github.com/opencv/opencv/blob/4.13.0/doc/tutorials/others/cascade_classifier.markdown (the VOC paper is cited from its published abstract and definition; it was not available as a source file in the sandbox)

## Definitions (implemented and unit-tested in examples/ex01/metrics.mjs)

- **IoU** = area of intersection / area of union. Identical boxes → 1, disjoint → 0, two half-overlapping squares → 50/150.
- **Matching:** each prediction matches at most one ground-truth face, highest IoU first, only at IoU ≥ 0.5. Unmatched predictions are false positives (FP), unmatched faces are false negatives (FN).
- **Precision** = TP / (TP + FP): of the boxes we blurred, how many were faces.
- **Recall** = TP / (TP + FN): of the faces, how many we blurred. **For privacy, recall matters most.** A missed face is a privacy failure; a false positive only blurs a bit of background.

## Measured (examples/ex01, real pipeline, padded boxes)

| Image | Faces | Found | IoU |
|---|---|---|---|
| original 512² | 1 | 1 | 0.68 |
| mirrored | 1 | 1 | 0.64 |
| two side by side (1024×512) | 2 | 2 | 0.65, 0.64 |
| blank gray | 0 | 0 | — |

Precision 1.00, recall 1.00 on this small set. The returned boxes include 15 % padding, so IoU against a tight label sits around 0.65 by design.

## For the final report

- Label 30–50 consented or public-domain photos covering: frontal, profile, small faces, groups, glasses, dark and bright lighting, rotated faces. Report recall per category.
- Expect the frontal Haar cascade to miss profiles and strongly rotated faces. That is why the app offers manual **Add Face**, and the report should say so.
