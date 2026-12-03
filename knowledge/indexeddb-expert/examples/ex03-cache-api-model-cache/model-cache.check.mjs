import { runPage, assert } from '../../../_shared/tools/browser.mjs';
const { result: r } = await runPage('knowledge/indexeddb-expert/examples/ex03-cache-api-model-cache/index.html', { timeout: 30_000 });
console.log(JSON.stringify(r, null, 2));
assert(r.first.from === 'network' && r.first.bytes === 930127, 'first load: network, 930,127-byte cascade validated and cached');
assert(r.second.from === 'cache' && r.netCallsAfterTwo === 1, 'second load: served from the Cache API, no network request');
assert(r.afterCorruption.from === 'network' && r.afterCorruption.bytes === 930127, 'a corrupt cached entry is detected, deleted and refetched');
assert(/not an OpenCV cascade/.test(r.html) && r.htmlCached === false, 'an HTML 200 response is rejected and never cached');
assert(r.removed.join() === 'blurivacy-models-opencv-4.12.0' && r.cachesNow.join() === 'blurivacy-models-opencv-4.13.0', 'old versioned model caches are deleted; only the 4.13.0 cache remains');
