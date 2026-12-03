import { runPage, assert } from '../../../_shared/tools/browser.mjs';
const { result, logs } = await runPage('knowledge/opencvjs-expert/examples/ex02-face-blur-pipeline/index.html');
console.log(JSON.stringify(result, null, 2));
if (!result.ok) { console.log(logs.join('\n')); }
assert(result.ok, 'pipeline ran without error');
assert(result.type === 'CV_8UC4', 'cv.imread returned an RGBA CV_8UC4 Mat');
assert(result.faces.length === 1, 'exactly one face found in the single-face portrait');
const f = result.faces[0];
assert(f.x > 100 && f.x + f.width < 360 && f.y >= 0 && f.y + f.height < 300, `face box ${JSON.stringify([f.x, f.y, f.width, f.height])} is on the face (upper middle of the 512×512 image)`);
assert(f.kernel % 2 === 1, `Gaussian kernel ${f.kernel} is odd`);
assert(f.sharpAfter < 0.05 * f.sharpBefore, `blur removed >95 % of fine detail: Laplacian variance ${f.sharpBefore} → ${f.sharpAfter}`);
assert(result.cornerUnchanged, 'pixels outside the face box are unchanged');
