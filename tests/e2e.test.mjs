// Blurivacy end-to-end tests in real headless Chromium (owner: qa-test-engineer).
// Run: node --test --test-concurrency=1 tests/*.test.mjs      (Playwright + Chromium must be installed)
// The app is served from public/ by tests/server.mjs with the netlify.toml headers applied (incl. the CSP).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { startServer, REPO } from './server.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

let srv, browser;
const READY = 90_000;

before(async () => { srv = await startServer(); browser = await chromium.launch(); });
after(async () => { await browser?.close(); await srv?.close(); });

async function openApp(ctx, { log } = {}) {
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push(m.text()); });
  if (log) page.on('request', (r) => log.push(r.url()));
  await page.goto(srv.url + '/');
  return page;
}
const waitState = (page, s, timeout = READY) => page.locator(`#status[data-state="${s}"]`).waitFor({ timeout });
const statusText = (page) => page.locator('#status-text').textContent();

// Ground truth face centres (px) for the sample photos (see public/samples/SOURCE.md for how sample 2 was made).
const TRUTH = {
  'Sample 1': [[224, 113]],
  'Sample 2': [[226, 396], [712, 413], [1058, 337]],
};

// In-page helpers: Laplacian variance (fine detail) inside a box of a JPEG blob, and EXIF detection.
async function analyse(page, id, original) {
  return page.evaluate(async ({ id, original }) => {
    const db = await import('/js/db.js');
    const rec = await db.getPhoto(id);
    const lapVar = async (blob, b) => {
      const bmp = await createImageBitmap(blob);
      const c = new OffscreenCanvas(bmp.width, bmp.height); const x = c.getContext('2d'); x.drawImage(bmp, 0, 0);
      const d = x.getImageData(b.x, b.y, b.width, b.height).data; const w = b.width, h = b.height;
      const g = new Float32Array(w * h); for (let i = 0; i < w * h; i++) g[i] = 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2];
      let s = 0, s2 = 0, n = 0;
      for (let y = 1; y < h - 1; y++) for (let xx = 1; xx < w - 1; xx++) {
        const i = y * w + xx; const l = g[i - 1] + g[i + 1] + g[i - w] + g[i + w] - 4 * g[i]; s += l; s2 += l * l; n++;
      }
      return s2 / n - (s / n) ** 2;
    };
    const orig = await (await fetch(original)).blob();
    const boxes = [];
    for (const b of rec.faces) boxes.push({ ...b, before: await lapVar(orig, b), after: await lapVar(rec.blob, b) });
    const bytes = new Uint8Array(await rec.blob.arrayBuffer());
    const hasExif = new TextDecoder('latin1').decode(bytes.subarray(0, 65536)).includes('Exif\u0000');
    return { name: rec.name, createdAt: rec.createdAt, type: rec.blob.type, size: rec.blob.size, width: rec.width, height: rec.height,
             faces: rec.faces, boxes, hasExif, keys: Object.keys(rec) };
  }, { id, original });
}

test('deploy config: headers, MIME types, caching and 404 (served like Netlify)', async () => {
  const head = async (p) => { const r = await fetch(srv.url + p); await r.arrayBuffer(); return r; };
  const js = await head('/vendor/opencv/4.13.0/opencv.js');
  assert.equal(js.status, 200);
  assert.match(js.headers.get('content-type'), /javascript/);
  assert.equal(js.headers.get('cache-control'), 'public, max-age=31536000, immutable');
  const xml = await head('/models/opencv-4.13.0/haarcascade_frontalface_default.xml');
  assert.equal(xml.status, 200);
  assert.match(xml.headers.get('content-type'), /^application\/xml/);
  assert.equal(xml.headers.get('cache-control'), 'public, max-age=31536000, immutable');
  for (const p of ['/', '/index.html', '/cv-worker.js', '/js/app.js', '/css/app.css']) {
    assert.equal((await head(p)).headers.get('cache-control'), 'public, max-age=0, must-revalidate', p);
  }
  const home = await head('/');
  assert.match(home.headers.get('content-security-policy'), /connect-src 'self' data:/);
  assert.match(home.headers.get('content-security-policy'), /'wasm-unsafe-eval'/);
  assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(home.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(home.headers.get('permissions-policy'), 'camera=(self), microphone=(), geolocation=()');
  const missing = await head('/js/does-not-exist.js');
  assert.equal(missing.status, 404, 'missing files are real 404s (no SPA fallback)');
  const { loadConfig, headersFor } = await import('./server.mjs');
  const cfg = loadConfig();
  assert.equal(cfg.publish, 'public');
  assert.deepEqual(headersFor(cfg, '/vendor/opencv/4.13.0/opencv_js.wasm')['Content-Type'], ['application/wasm']);
  for (const p of ['/', '/vendor/opencv/4.13.0/opencv.js', '/models/opencv-4.13.0/x.xml', '/js/app.js', '/vendor/x.wasm']) {
    assert.ok((headersFor(cfg, p)['Cache-Control'] || []).length <= 1, `at most one Cache-Control rule matches ${p}`);
  }
  assert.ok(!fs.existsSync(path.join(REPO, 'public/_redirects')), 'no _redirects file');
});

test('startup shows both loading stages, then Ready; pages link to How it works and Resources', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const seen = [];
  await page.exposeFunction('__seen', (s) => seen.push(s));
  await page.addInitScript(() => {
    new MutationObserver(() => { const s = document.getElementById('status'); if (s) window.__seen(s.dataset.state); })
      .observe(document, { subtree: true, attributes: true, attributeFilter: ['data-state'] });
  });
  await page.goto(srv.url + '/');
  await waitState(page, 'ready');
  assert.ok(seen.includes('loading-detector'), `stages seen: ${seen.join(' → ')}`);
  assert.equal(await page.locator('#status').getAttribute('data-state'), 'ready');
  assert.match(await statusText(page), /^Ready/);
  assert.equal(await page.getByRole('button', { name: 'Upload Photo' }).isEnabled(), true);
  await page.getByRole('link', { name: 'How it works' }).first().click();
  await page.getByRole('heading', { level: 1, name: 'How it works' }).waitFor();
  for (const w of ['OpenCV.js', 'WebAssembly', 'IndexedDB']) assert.ok((await page.content()).includes(w), w);
  await page.getByRole('link', { name: 'Resources' }).first().click();
  await page.getByRole('heading', { level: 1, name: 'Resources' }).waitFor();
  const links = await page.locator('main a[href^="https://"]').evaluateAll((as) => as.map((a) => a.href));
  for (const must of ['https://docs.opencv.org/4.13.0/d5/d10/tutorial_js_root.html', 'https://github.com/elisathRS/Blurivacy_CVFinal',
                      'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API', 'https://webassembly.org/']) {
    assert.ok(links.includes(must), `Resources lists ${must}`);
  }
  await ctx.close();
});

test('upload → detect → blur → save; sample 2 via button; library survives a refresh; no request leaves the origin', async () => {
  const log = [];
  const ctx = await browser.newContext();
  const page = await openApp(ctx, { log });
  await waitState(page, 'ready');

  // 1) Upload sample 1 through the real file input.
  await page.locator('#file-input').setInputFiles(path.join(REPO, 'public/samples/sample-1-astronaut.jpg'));
  await waitState(page, 'done');
  assert.equal(await statusText(page), 'Done. 1 face blurred and saved.');
  await page.locator('#library-grid .tile').first().waitFor();
  assert.equal(await page.locator('#library-grid .tile').count(), 1);
  assert.equal(await page.locator('#result-img').isVisible(), true);

  // Responsiveness: the main thread keeps ticking while the worker processes sample 2.
  await page.evaluate(() => { window.__maxLag = 0; let last = performance.now(); window.__tick = setInterval(() => { const n = performance.now(); window.__maxLag = Math.max(window.__maxLag, n - last - 10); last = n; }, 10); });
  await page.getByRole('button', { name: 'Try Sample 2' }).click();
  await waitState(page, 'done');
  const maxLag = await page.evaluate(() => { clearInterval(window.__tick); return window.__maxLag; });
  assert.ok(maxLag < 250, `main thread never blocked for long (max timer lag ${maxLag.toFixed(0)} ms)`);
  assert.match(await statusText(page), /^Done\. \d+ faces blurred and saved\.$/);

  const ids = await page.locator('#library-grid .tile').evaluateAll((t) => t.map((x) => x.dataset.id));
  assert.equal(ids.length, 2);
  const [s2, s1] = ids;   // newest first
  const a1 = await analyse(page, s1, '/samples/sample-1-astronaut.jpg');
  const a2 = await analyse(page, s2, '/samples/sample-2-group.jpg');
  for (const [a, label, expectedName] of [[a1, 'Sample 1', 'sample-1-astronaut (blurred)'], [a2, 'Sample 2', 'Sample 2']]) {
    assert.equal(a.type, 'image/jpeg');
    assert.ok(!a.keys.includes('original'), 'no original stored');
    assert.equal(a.hasExif, false, 'saved JPEG has no EXIF');
    assert.ok(Number.isFinite(a.createdAt) && a.name === expectedName, `name and date stored (${a.name})`);
    for (const b of a.boxes) assert.ok(b.after < b.before * 0.1, `${label}: detail inside face box drops > 90 % (${b.before.toFixed(1)} → ${b.after.toFixed(1)})`);
    const hits = TRUTH[label].filter(([cx, cy]) => a.faces.some((f) => cx >= f.x && cx <= f.x + f.width && cy >= f.y && cy <= f.y + f.height));
    assert.equal(hits.length, TRUTH[label].length, `${label}: every true face is inside a blurred box`);
  }
  console.log(`# detection: sample 1 boxes=${a1.faces.length} (truth 1); sample 2 boxes=${a2.faces.length} (truth 3)`);

  // Refresh: the library is still there.
  await page.reload();
  await waitState(page, 'ready');
  await page.locator('#library-grid .tile').nth(1).waitFor();
  assert.equal(await page.locator('#library-grid .tile').count(), 2);
  assert.equal(await page.locator('#library-grid .tile-name').first().textContent(), 'Sample 2');

  // Viewer dialog: opens, Esc closes, focus returns to the tile.
  await page.locator('#library-grid .tile-btn').first().click();
  await page.locator('#viewer[open]').waitFor();
  assert.equal(await page.locator('#viewer-title').textContent(), 'Sample 2');
  await page.keyboard.press('Escape');
  await page.locator('#viewer[open]').waitFor({ state: 'detached' }).catch(() => {});
  assert.equal(await page.evaluate(() => document.activeElement.classList.contains('tile-btn')), true);

  const foreign = log.filter((u) => !u.startsWith(srv.url) && !u.startsWith('blob:') && !u.startsWith('data:'));
  assert.deepEqual(foreign, [], 'every request stayed on this origin');
  assert.deepEqual(page.errors, [], 'no console errors or CSP violations');
  await ctx.close();
});

test('photo without faces: nothing saved, Save Anyway works, EXIF orientation applied and metadata stripped', async () => {
  const ctx = await browser.newContext();
  const page = await openApp(ctx);
  await waitState(page, 'ready');
  await page.locator('#file-input').setInputFiles(path.join(REPO, 'knowledge/_shared/fixtures/exif-rotated.jpg'));
  await waitState(page, 'done');
  assert.equal(await statusText(page), 'Done. No faces found. Nothing was saved.');
  assert.equal(await page.locator('#library-grid .tile').count(), 0);
  await page.getByRole('button', { name: 'Save Anyway' }).click();
  await page.locator('#library-grid .tile').first().waitFor();
  const id = await page.locator('#library-grid .tile').first().getAttribute('data-id');
  const a = await page.evaluate(async (id) => {
    const rec = await (await import('/js/db.js')).getPhoto(id);
    const bytes = new TextDecoder('latin1').decode(new Uint8Array(await rec.blob.arrayBuffer()));
    return { w: rec.width, h: rec.height, exif: bytes.includes('Exif\u0000'), gps: bytes.includes('GPS'), name: rec.name };
  }, id);
  assert.deepEqual([a.w, a.h], [32, 64], 'EXIF orientation 6 applied (portrait)');
  assert.equal(a.exif, false); assert.equal(a.gps, false);
  assert.equal(a.name, 'exif-rotated (blurred)');
  await ctx.close();
});

test('memory: 12 photos keep the Wasm heap flat', async () => {
  const ctx = await browser.newContext();
  const page = await openApp(ctx);
  await waitState(page, 'ready');
  const r = await page.evaluate(async () => {
    const { CvClient } = await import('/js/cv-client.js');
    const { getModel } = await import('/js/model-cache.js');
    const c = new CvClient({ workerUrl: '/cv-worker.js', getModelBytes: async () => (await getModel()).buf });
    const blob = await (await fetch('/samples/sample-2-group.jpg')).blob();
    await c.process(await createImageBitmap(blob));
    const h0 = (await c.stats()).heapBytes;
    for (let i = 0; i < 12; i++) await c.process(await createImageBitmap(blob));
    const h1 = (await c.stats()).heapBytes;
    c.terminate();
    return { h0, h1 };
  });
  assert.equal(r.h1, r.h0, `heap ${r.h0} → ${r.h1} bytes`);
  await ctx.close();
});

test('recovery: face detector 404 / HTML / offline → error with Try Again → recovers', async () => {
  const XML = '**/haarcascade_frontalface_default.xml';
  const cases = {
    '404': (route) => route.fulfill({ status: 404, body: 'not found' }),
    'HTML with 200': (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><html></html>' }),
    'offline': (route) => route.abort('connectionrefused'),
  };
  for (const [name, handler] of Object.entries(cases)) {
    const ctx = await browser.newContext();
    await ctx.route(XML, handler);
    const page = await ctx.newPage();
    await page.goto(srv.url + '/');
    await waitState(page, 'error');
    assert.match(await statusText(page), /face detector couldn't load/, name);
    assert.equal(await page.getByRole('button', { name: 'Upload Photo' }).isDisabled(), true);
    await ctx.unroute(XML);
    await page.getByRole('button', { name: 'Try Again' }).click();
    await waitState(page, 'ready');
    assert.equal(await page.getByRole('button', { name: 'Try Again' }).isHidden(), true, `${name}: recovered`);
    await ctx.close();
  }
});

test('recovery: opencv.js fails to load → "OpenCV couldn\'t load" → Try Again → ready', async () => {
  const JS = '**/opencv.js';
  const ctx = await browser.newContext();
  await ctx.route(JS, (route) => route.fulfill({ status: 404, body: 'nope' }));
  const page = await ctx.newPage();
  await page.goto(srv.url + '/');
  await waitState(page, 'error');
  assert.match(await statusText(page), /OpenCV couldn't load/);
  await ctx.unroute(JS);
  await page.getByRole('button', { name: 'Try Again' }).click();
  await waitState(page, 'ready');
  await ctx.close();
});

test('watchdog: a worker that never answers is terminated, respawned, and the next photo works', async () => {
  const ctx = await browser.newContext();
  const page = await openApp(ctx);
  await waitState(page, 'ready');
  const r = await page.evaluate(async () => {
    const { CvClient } = await import('/js/cv-client.js');
    const { getModel } = await import('/js/model-cache.js');
    // A tiny process timeout makes the real 2048-px job "hang" from the watchdog's point of view.
    const c = new CvClient({ workerUrl: '/cv-worker.js', getModelBytes: async () => (await getModel()).buf, timeouts: { process: 5 } });
    await c.ready();
    const big = new OffscreenCanvas(2048, 2048); big.getContext('2d').fillRect(0, 0, 10, 10);
    let err = null;
    try { await c.process(await createImageBitmap(big)); } catch (e) { err = e.message; }
    c.timeouts.process = 30000;
    const blob = await (await fetch('/samples/sample-1-astronaut.jpg')).blob();
    const ok = await c.process(await createImageBitmap(blob));
    const spawns = c.spawns; c.terminate();
    return { err, faces: ok.faces.length, spawns };
  });
  assert.match(r.err, /timeout after 5 ms/);
  assert.equal(r.spawns, 2, 'worker was respawned once');
  assert.equal(r.faces, 1, 'the next photo is processed by the fresh worker');
  await ctx.close();
});

test('Reset app data: confirm dialog (Cancel focused), blocked by another tab, then completes; other tab is told', async () => {
  const ctx = await browser.newContext();
  const a = await openApp(ctx);
  await waitState(a, 'ready');
  await a.getByRole('button', { name: 'Try Sample 1' }).click();
  await waitState(a, 'done');
  // An old connection that ignores versionchange (stands in for an outdated tab).
  await a.evaluate(() => new Promise((r) => { const q = indexedDB.open('blurivacy'); q.onsuccess = () => { window.__raw = q.result; r(); }; }));
  const b = await openApp(ctx);
  await waitState(b, 'ready');
  assert.equal(await b.locator('#library-grid .tile').count(), 1);

  await b.getByRole('button', { name: 'Reset app data' }).click();
  await b.locator('#reset-dialog[open]').waitFor();
  assert.equal(await b.evaluate(() => document.activeElement.id), 'reset-cancel', 'Cancel has default focus');
  await b.keyboard.press('Escape');
  await b.locator('#reset-dialog:not([open])').waitFor({ state: 'attached' });
  await b.getByRole('button', { name: 'Reset app data' }).click();
  await b.getByRole('button', { name: 'Reset', exact: true }).click();

  await b.locator('#banner:not([hidden])').waitFor();
  assert.match(await b.locator('#banner-text').textContent(), /Close other Blurivacy tabs/);
  await a.locator('#banner:not([hidden])').waitFor();
  assert.match(await a.locator('#banner-text').textContent(), /updated or reset in another tab/);

  await a.evaluate(() => window.__raw.close());           // the old tab goes away → delete finishes → B reloads
  await b.waitForLoadState('load');
  await waitState(b, 'ready');
  await b.locator('#library-empty:not([hidden])').waitFor();
  assert.equal(await b.locator('#library-grid .tile').count(), 0);
  const caches = await b.evaluate(async () => (await caches.keys()));
  assert.deepEqual(caches.filter((k) => k !== 'blurivacy-models-opencv-4.13.0'), [], 'no stale caches');
  await ctx.close();
});

test('camera: Take Photo → Capture uses the (fake) webcam and stops it afterwards', async () => {
  const cam = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  try {
    const ctx = await cam.newContext({ permissions: ['camera'] });
    const page = await openApp(ctx);
    await waitState(page, 'ready');
    await page.getByRole('button', { name: 'Take Photo' }).click();
    await page.getByRole('button', { name: 'Capture' }).waitFor();
    await page.waitForFunction(() => !document.getElementById('capture-btn').disabled);
    await page.getByRole('button', { name: 'Capture' }).click();
    await waitState(page, 'done');
    assert.equal(await page.evaluate(() => document.getElementById('camera-video').srcObject), null, 'camera stopped');
    assert.match(await statusText(page), /^Done\./);
    await ctx.close();
  } finally { await cam.close(); }
});

test('camera denied → clear message, upload still works', async () => {
  const ctx = await browser.newContext();
  const page = await openApp(ctx);
  await waitState(page, 'ready');
  await page.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('denied', 'NotAllowedError')); });
  await page.getByRole('button', { name: 'Take Photo' }).click();
  await waitState(page, 'error');
  assert.equal(await statusText(page), 'Camera is off for this site. You can still upload a photo.');
  assert.equal(await page.getByRole('button', { name: 'Upload Photo' }).isEnabled(), true);
  await ctx.close();
});

test('accessibility: axe WCAG 2.2 A/AA finds no violations (light and dark, all pages)', async () => {
  const cacheReq = createRequire(path.join(REPO, 'knowledge/_shared/.cache/package.json'));
  let AxeBuilder;
  try { ({ AxeBuilder } = cacheReq('@axe-core/playwright')); } catch { AxeBuilder = cacheReq('@axe-core/playwright').default; }
  for (const scheme of ['light', 'dark']) {
    const ctx = await browser.newContext({ colorScheme: scheme });
    const page = await ctx.newPage();
    for (const p of ['/', '/how-it-works.html', '/resources.html']) {
      await page.goto(srv.url + p);
      if (p === '/') { await waitState(page, 'ready'); await page.getByRole('button', { name: 'Try Sample 1' }).click(); await waitState(page, 'done'); }
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const v = r.violations.map((x) => `${x.id}: ${x.nodes.map((n) => n.target.join(' ')).join(', ')}`);
      assert.deepEqual(v, [], `${scheme} ${p}`);
    }
    await ctx.close();
  }
});
