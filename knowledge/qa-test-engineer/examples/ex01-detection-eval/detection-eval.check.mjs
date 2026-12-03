// Ground truth was labelled by hand on astronaut.png (forehead to chin, ear to ear): {x:175, y:70, width:100, height:110}.
// Derived images get transformed labels. A detection counts when IoU ≥ 0.5 (the usual PASCAL VOC criterion).
import { runPage, assert } from '../../../_shared/tools/browser.mjs';
import { iou, match, summarize } from './metrics.mjs';
// Unit checks of the metric code itself.
assert(iou({ x: 0, y: 0, width: 10, height: 10 }, { x: 0, y: 0, width: 10, height: 10 }) === 1 && iou({ x: 0, y: 0, width: 10, height: 10 }, { x: 20, y: 0, width: 5, height: 5 }) === 0, 'IoU is 1 for identical boxes and 0 for disjoint ones');
assert(Math.abs(iou({ x: 0, y: 0, width: 10, height: 10 }, { x: 5, y: 0, width: 10, height: 10 }) - 50 / 150) < 1e-12, 'IoU of half-overlapping squares is 50/150');
assert(match([{ x: 0, y: 0, width: 10, height: 10 }, { x: 1, y: 1, width: 10, height: 10 }], [{ x: 0, y: 0, width: 10, height: 10 }]).fp === 1, 'a duplicate detection of one face counts as a false positive');

const F = { x: 175, y: 70, width: 100, height: 110 };
const GT = { original: [F], mirrored: [{ ...F, x: 512 - F.x - F.width }], pair: [F, { ...F, x: F.x + 512 }], blank: [] };
const { result } = await runPage('knowledge/qa-test-engineer/examples/ex01-detection-eval/index.html', { timeout: 180_000 });
if (result.error) throw new Error(result.error);
const rows = Object.entries(GT).map(([name, truths]) => {
  const m = match(result[name].boxes, truths);
  return { image: name, truths: truths.length, found: result[name].boxes.length, tp: m.tp, fp: m.fp, fn: m.fn, iou: m.matched.map((x) => +x.iou.toFixed(2)).join(' '), ms: result[name].ms };
});
console.table(rows);
const s = summarize(rows);
console.log(`  precision ${s.precision.toFixed(2)} · recall ${s.recall.toFixed(2)} · F1 ${s.f1.toFixed(2)} (tp ${s.tp}, fp ${s.fp}, fn ${s.fn})`);
assert(rows.find((r) => r.image === 'blank').found === 0, 'no faces are reported on a blank image (no false alarms on empty input)');
assert(s.recall === 1, 'recall 1.0: every labelled face is found (IoU ≥ 0.5), including the mirrored and the side-by-side copies');
assert(s.precision >= 0.75, `precision ${s.precision.toFixed(2)} ≥ 0.75 on this set`);
assert(rows.every((r) => !r.iou || r.iou.split(' ').every((v) => +v >= 0.5)), 'every matched box overlaps its label with IoU ≥ 0.5');
