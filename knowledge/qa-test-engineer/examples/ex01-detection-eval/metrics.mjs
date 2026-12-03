// Detection metrics for the final report: IoU, greedy one-to-one matching, precision / recall / F1.
export function iou(a, b) {
  const x1 = Math.max(a.x, b.x), y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.width, b.x + b.width), y2 = Math.min(a.y + a.height, b.y + b.height);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  return inter / (a.width * a.height + b.width * b.height - inter);
}
// Each prediction may match at most one ground-truth box (highest IoU first), at IoU ≥ threshold.
export function match(preds, truths, threshold = 0.5) {
  const pairs = [];
  preds.forEach((p, i) => truths.forEach((t, j) => { const v = iou(p, t); if (v >= threshold) pairs.push({ i, j, v }); }));
  pairs.sort((a, b) => b.v - a.v);
  const usedP = new Set(), usedT = new Set(), matched = [];
  for (const { i, j, v } of pairs) if (!usedP.has(i) && !usedT.has(j)) { usedP.add(i); usedT.add(j); matched.push({ i, j, iou: v }); }
  return { tp: matched.length, fp: preds.length - matched.length, fn: truths.length - matched.length, matched };
}
export function summarize(perImage) {
  const t = perImage.reduce((s, r) => ({ tp: s.tp + r.tp, fp: s.fp + r.fp, fn: s.fn + r.fn }), { tp: 0, fp: 0, fn: 0 });
  const precision = t.tp + t.fp ? t.tp / (t.tp + t.fp) : 1, recall = t.tp + t.fn ? t.tp / (t.tp + t.fn) : 1;
  return { ...t, precision, recall, f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0 };
}
