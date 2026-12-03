// Opens one example page in headless Chromium, waits for window.__result, and returns it.
import { createRequire } from 'node:module';
// Playwright is resolved like require() (works with a global install or a local node_modules).
const { chromium } = createRequire(import.meta.url)('playwright');
import { startServer } from './static-server.mjs';
import { REPO } from './assets.mjs';

export async function runPage(pagePath, { timeout = 120_000, launch = {}, context = {}, server = {}, setup } = {}) {
  const srv = await startServer({ root: REPO, ...server });
  const browser = await chromium.launch(launch);
  try {
    const ctx = await browser.newContext(context);
    const page = await ctx.newPage();
    const logs = [];
    page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`));
    page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
    await page.goto(`${srv.url}/${pagePath}`);
    if (setup) await setup(page, srv);
    try {
      await page.waitForFunction(() => window.__result !== undefined, null, { timeout });
    } catch (e) {
      const state = await page.evaluate(() => ({ cv: typeof window.cv, isPromise: window.cv instanceof Promise, hasMat: !!(window.cv && window.cv.Mat) })).catch(() => ({}));
      throw new Error(`${e.message}\npage state: ${JSON.stringify(state)}\nconsole:\n${logs.join('\n')}`);
    }
    const result = await page.evaluate(() => window.__result);
    return { result, logs, page, ctx, url: srv.url };
  } finally {
    await browser.close();
    await srv.close();
  }
}

export function assert(cond, msg) { if (!cond) { throw new Error('ASSERTION FAILED: ' + msg); } console.log('  ✓ ' + msg); }
