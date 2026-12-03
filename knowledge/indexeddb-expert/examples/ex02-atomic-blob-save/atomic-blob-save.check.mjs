// Write in one page load, then reload and read in the same browser profile: data must survive.
import { createRequire } from 'node:module';
import { startServer } from '../../../_shared/tools/static-server.mjs';
import { REPO } from '../../../_shared/tools/assets.mjs';
import { assert } from '../../../_shared/tools/browser.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await startServer({ root: REPO });
const browser = await chromium.launch();
try {
  const page = await (await browser.newContext()).newPage();
  const base = `${srv.url}/knowledge/indexeddb-expert/examples/ex02-atomic-blob-save/index.html`;
  const run = async (phase) => { await page.goto(`${base}?phase=${phase}`); await page.waitForFunction(() => window.__result, null, { timeout: 20_000 }); return page.evaluate(() => window.__result); };
  const w = await run('write'); console.log(JSON.stringify(w));
  assert(w.savedBytes > 0 && w.photos === 1 && w.historyAfterDuplicate === 1, 'photo Blob and its history row saved in one readwrite transaction over two stores');
  assert(w.duplicate === 'ConstraintError' && w.historyAfterDuplicate === 1, 'a failing add() aborts the whole transaction: no orphan history row (still 1)');
  assert(w.swallowed === 'committed' && w.history === 2, 'pitfall: preventDefault() on the error event cancels the abort, so the history row commits without its photo');
  const r = await run('read'); console.log(JSON.stringify(r));
  assert(r.read.isBlob && r.read.type === 'image/jpeg' && r.read.size === w.savedBytes, 'after a reload the value is still a Blob of the same type and size');
  assert(r.read.w === 64 && r.read.h === 48, 'the stored Blob decodes with createImageBitmap (64×48)');
} finally { await browser.close(); await srv.close(); }
