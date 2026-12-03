// Automated accessibility scan with @axe-core/playwright (the approach in Playwright's "Accessibility testing" guide),
// limited to WCAG 2.x A/AA rules, on two knowledge pages that stand in for app screens.
// Also proves the scan catches problems by scanning a deliberately broken fixture.
import { createRequire } from 'node:module';
import path from 'node:path';
import { startServer } from '../../../_shared/tools/static-server.mjs';
import { REPO, CACHE } from '../../../_shared/tools/assets.mjs';
import { assert } from '../../../_shared/tools/browser.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
let AxeBuilder;
try { AxeBuilder = createRequire(path.join(CACHE, 'package.json'))('@axe-core/playwright').default; }
catch { console.error('Run `node knowledge/_shared/tools/fetch-assets.mjs` first (installs @axe-core/playwright).'); process.exit(1); }
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const srv = await startServer({ root: REPO }); const browser = await chromium.launch();
const scan = async (url, setup) => {
  const ctx = await browser.newContext();             // axe needs a real context (browser.newPage() is refused)
  const page = await ctx.newPage();
  await page.goto(url.startsWith('data:') ? url : `${srv.url}/${url}`);
  if (setup) await setup(page);
  const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  await ctx.close();
  return r.violations.map((v) => `${v.id} (${v.impact}, ${v.nodes.length})`);
};
try {
  const wren = await scan('knowledge/ux-designer-apple-hig/examples/ex02-undoable-delete/index.html', async (p) => {
    await p.waitForFunction(() => window.__result); await p.keyboard.press('Tab'); await p.keyboard.press('Enter');   // toast visible
  });
  assert(wren.length === 0, `Wren's undoable delete (with the Undo toast showing): 0 WCAG A/AA violations ${wren.join(', ')}`);
  for (const scheme of ['light', 'dark']) {
    const page = `knowledge/ui-designer-apple-liquid-glass/examples/ex01-tokens-and-glass-toolbar/index.html`;
    const v = await scan(page, async (p) => { await p.emulateMedia({ colorScheme: scheme }); await p.waitForFunction(() => window.__result); });
    assert(v.length === 0, `Sable's glass toolbar over a photo (${scheme}): 0 WCAG A/AA violations ${v.join(', ')}`);
  }
  const broken = await scan('data:text/html,<html><title>x</title><img src="a.png"><button></button><p style="color:%23aaa;background:%23fff">low contrast</p>');
  assert(['image-alt', 'button-name', 'color-contrast', 'html-has-lang'].every((id) => broken.some((v) => v.startsWith(id))),
    `the scan does catch problems: ${broken.join(', ')}`);
} finally { await browser.close(); await srv.close(); }
