import { runPage, assert } from '../../../_shared/tools/browser.mjs';
const { result, logs } = await runPage('knowledge/opencvjs-expert/examples/ex03-memory-safe-batch/index.html', { timeout: 240_000 });
console.log(JSON.stringify(result));
if (!result.ok) console.log(logs.join('\n'));
assert(result.ok, 'batch ran without error');
const s = result.safe, l = result.leaky;
assert(s[s.length - 1] === s[2], `leak-free batch: heap plateaus after warm-up (${s[2]} MB → ${s[s.length - 1]} MB over ${s.length - 3} more photos)`);
assert(l[l.length - 1] - l[0] >= 100, `leaky batch: heap grows ${l[0]} MB → ${l[l.length - 1]} MB (≈16 MiB leaked per 2048×2048 photo)`);
