import { runPage, assert } from '../../../_shared/tools/browser.mjs';
const { result: r } = await runPage('knowledge/frontend-engineer/examples/ex03-template-and-object-urls/index.html');
console.log(JSON.stringify(r));
assert(r.templateRendered === 0, '<template> content is not rendered (no <li> in the document before cloning)');
assert(r.afterRender.tiles === 3 && r.afterRender.urls === 3 && r.afterRender.loaded, '3 tiles cloned from the template, each showing its thumbnail through its own blob: URL');
assert(r.xss.injectedImgs === 3 && r.xss.alt.startsWith('Blurred photo: <img'), 'a hostile photo name stays text (set via attributes, not innerHTML): no extra <img> injected');
assert(r.removedFetchableBefore && !r.afterDelete.removedFetchable && r.afterDelete.keptFetchable, 'deleting a photo revokes its URL (fetch now fails) while the others still work');
assert(r.afterDelete.tiles === 2 && r.afterClear.tiles === 0 && r.afterClear.urls === 0, 'clearing the grid leaves no tiles and no live object URLs (no leaked Blobs)');
