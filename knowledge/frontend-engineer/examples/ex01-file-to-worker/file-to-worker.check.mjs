import path from 'node:path';
import { runPage, assert } from '../../../_shared/tools/browser.mjs';
import { SHARED } from '../../../_shared/tools/assets.mjs';
const { result: r } = await runPage('knowledge/frontend-engineer/examples/ex01-file-to-worker/index.html', {
  setup: async (page) => { await page.waitForFunction(() => window.__ready); await page.setInputFiles('#file', path.join(SHARED, 'fixtures', 'exif-rotated.jpg')); },
});
console.log(JSON.stringify(r));
assert(r.sent.w === 32 && r.sent.h === 64, 'imageOrientation "from-image": EXIF Orientation 6 applied → 32×64 (portrait), as the camera intended');
assert(r.bitmapAfterTransfer.w === 0 && r.bitmapAfterTransfer.h === 0, 'after postMessage(…, [bitmap]) the page\'s ImageBitmap is detached (0×0): transferred, not copied');
const red = ([R, G, B]) => R > 150 && G < 60 && B < 60, blue = ([R, G, B]) => B > 150 && R < 60 && G < 60;
assert(r.reply.ok && red(r.reply.top) && blue(r.reply.bottom), `the worker sees the upright image: red on top ${r.reply.top}, blue below ${r.reply.bottom}`);
console.log(`  i imageOrientation "none" gave ${r.raw.w}×${r.raw.h} in this Chromium (MDN says it ignores EXIF → 64×32): browser-dependent, never rely on it`);
assert(r.reply.blob.type === 'image/jpeg' && r.reply.blob.soi.join() === '255,216', 'OffscreenCanvas.convertToBlob returned a real JPEG Blob (FF D8)');
