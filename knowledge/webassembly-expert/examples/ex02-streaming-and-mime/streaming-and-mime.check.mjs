import { runPage, assert } from '../../../_shared/tools/browser.mjs';
const P = '/knowledge/webassembly-expert/examples/ex02-streaming-and-mime/tiny.wasm';
const { result } = await runPage('knowledge/webassembly-expert/examples/ex02-streaming-and-mime/index.html', {
  server: { mimeOverrides: {
    [P + '?mime=correct']: 'application/wasm',
    [P + '?mime=octet']: 'application/octet-stream',
    [P + '?mime=charset']: 'application/wasm; charset=utf-8',
    [P + '?mime=empty-param']: 'application/wasm;',
  } },
});
console.log(JSON.stringify(result, null, 2));
const [correct, octet, charset, empty] = result.results;
assert(correct.ok && correct.exports.join() === 'memory,load,store', 'Content-Type: application/wasm → instantiateStreaming succeeds');
assert(!octet.ok && octet.error.startsWith('TypeError'), 'application/octet-stream → TypeError');
assert(!charset.ok && charset.error.startsWith('TypeError'), 'application/wasm; charset=utf-8 → TypeError (no parameters allowed)');
assert(!empty.ok && empty.error.startsWith('TypeError'), '"application/wasm;" (empty parameter) → TypeError');
assert(result.fallback.via === 'arrayBuffer fallback', 'the fetch → arrayBuffer → instantiate fallback still works with the wrong type (slower, no streaming compile)');
