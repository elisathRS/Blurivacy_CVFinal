// 1) Runtime: run the real pipeline (QA's evaluation page: opencv.js + Haar XML + 4 images) and record every request.
// 2) Static: grep the app-side example code for anything that could send data away.
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { startServer } from '../../../_shared/tools/static-server.mjs';
import { REPO } from '../../../_shared/tools/assets.mjs';
import { assert } from '../../../_shared/tools/browser.mjs';
import { audit } from './egress-grep.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await startServer({ root: REPO }); const browser = await chromium.launch();
const requests = [];
try {
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  ctx.on('request', (r) => requests.push({ url: r.url(), method: r.method(), body: r.postData(), type: r.resourceType() }));
  page.on('websocket', (w) => requests.push({ url: w.url(), method: 'WS' }));
  await page.goto(`${srv.url}/knowledge/qa-test-engineer/examples/ex01-detection-eval/index.html`);
  await page.waitForFunction(() => window.__result, null, { timeout: 180_000 });
  const faces = await page.evaluate(() => Object.values(window.__result).reduce((n, r) => n + r.boxes.length, 0));
  assert(faces === 4, 'the full pipeline ran (4 faces detected and blurred across the test images)');
} finally { await browser.close(); await srv.close(); }
const origin = new URL(srv.url).origin;
const foreign = requests.filter((r) => !r.url.startsWith(origin) && !r.url.startsWith('data:') && !r.url.startsWith('blob:'));
console.log(`  i ${requests.length} requests: ${[...new Set(requests.map((r) => new URL(r.url).pathname.split('/').pop()))].join(', ')}`);
assert(foreign.length === 0, `every request stayed on the app's own origin (${origin})`);
assert(requests.every((r) => r.method === 'GET' && !r.body), 'every request is a GET without a body: no image bytes were sent anywhere');
const here = path.dirname(fileURLToPath(import.meta.url)), K = path.resolve(here, '../../..');
const appSide = ['opencvjs-expert/examples', 'webassembly-expert/examples', 'indexeddb-expert/examples', 'frontend-engineer/examples', 'ux-designer-apple-hig/examples', 'ui-designer-apple-liquid-glass/examples'].map((d) => path.join(K, d));
const clean = audit(appSide);
assert(clean.length === 0, `static audit of the app-side example code: 0 findings${clean.map((f) => '\n    ' + f.file + ':' + f.line + ' ' + f.why).join('')}`);
const planted = audit([here]).filter((f) => f.file.endsWith('planted.fixture.js')).map((f) => f.why);
assert(['network call to an absolute external URL', 'request with a body', 'beacon (fire-and-forget upload)'].every((w) => planted.includes(w)), `the audit catches a planted leak: ${planted.join('; ')}`);
