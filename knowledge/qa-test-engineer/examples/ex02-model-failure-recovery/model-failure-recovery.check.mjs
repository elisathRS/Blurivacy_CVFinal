// Playwright network mocking (page.route) to reproduce the three classic model failures, then recovery.
// Uses user-facing locators (getByRole) and Playwright's auto-waiting, as the Playwright best practices recommend.
import { createRequire } from 'node:module';
import { startServer } from '../../../_shared/tools/static-server.mjs';
import { REPO } from '../../../_shared/tools/assets.mjs';
import { assert } from '../../../_shared/tools/browser.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await startServer({ root: REPO }); const browser = await chromium.launch();
const PAGE = `${srv.url}/knowledge/qa-test-engineer/examples/ex02-model-failure-recovery/index.html`;
const XML = '**/haarcascade_frontalface_default.xml';
const scenarios = {
  '404': (route) => route.fulfill({ status: 404, body: 'not found' }),
  'SPA fallback (HTML with 200)': (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><html><body>app</body></html>' }),
  'hang (never answers)': () => {},
  'offline (connection refused)': (route) => route.abort('connectionrefused'),
};
try {
  for (const [name, handler] of Object.entries(scenarios)) {
    const ctx = await browser.newContext();             // fresh context = empty Cache API (test isolation)
    const page = await ctx.newPage();
    await page.route(XML, handler);
    await page.goto(PAGE);
    const status = page.getByRole('status');
    const retry = page.getByRole('button', { name: 'Try Again' });
    await retry.waitFor({ state: 'visible', timeout: 6000 });
    const text = await status.textContent(), reason = await status.getAttribute('data-reason');
    assert(/couldn't load/.test(text), `${name}: the UI says the face detector couldn't load and offers Try Again (reason: ${reason})`);
    await page.unroute(XML);                            // the network recovers
    await retry.click();
    await page.getByText(/^Ready \(908 KB, network\)$/).waitFor({ timeout: 6000 });
    assert(await retry.isHidden(), `${name}: after Try Again the real 908 KB model loads and the button disappears`);
    await ctx.close();
  }
} finally { await browser.close(); await srv.close(); }
