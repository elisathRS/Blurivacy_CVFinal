// Renders the toolbar in Chromium under the user preferences the HIG asks us to honour, and screenshots each.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../../../_shared/tools/static-server.mjs';
import { REPO, SHARED } from '../../../_shared/tools/assets.mjs';
import { assert } from '../../../_shared/tools/browser.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.env.SHOTS_DIR ?? path.join(SHARED, '.cache', 'shots');
const srv = await startServer({ root: REPO });
const browser = await chromium.launch();
const results = {};
try {
  for (const [name, media] of Object.entries({
    light: { colorScheme: 'light' }, dark: { colorScheme: 'dark' },
    moreContrast: { colorScheme: 'light', contrast: 'more' }, reducedTransparency: { colorScheme: 'light', rt: true },
    reducedMotion: { colorScheme: 'light', reducedMotion: 'reduce' },
  })) {
    const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
    const { rt, ...emu } = media;
    await page.emulateMedia(emu);
    if (rt) {   // Playwright has no option for this feature yet; use the DevTools protocol directly.
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
    }
    await page.goto(`${srv.url}/knowledge/ui-designer-apple-liquid-glass/examples/ex01-tokens-and-glass-toolbar/index.html`);
    await page.waitForFunction(() => window.__result && document.querySelector('img').complete);
    results[name] = await page.evaluate(() => window.probe());
    await page.screenshot({ path: path.join(OUT, `glass-${name}.png`) });
    await page.close();
  }
} finally { await browser.close(); await srv.close(); }
console.log(JSON.stringify(results, null, 1));
const r = results;
assert(/blur\(24px\)/.test(r.light.backdrop) && /0\.62\)$/.test(r.light.toolbarBg), 'light: toolbar is translucent glass (rgba … 0.62) with backdrop-filter blur(24px) saturate(1.8)');
assert(r.light.btn.every(([w, h]) => w >= 44 && h >= 44), 'every button is at least 44×44 px (HIG default control size)');
assert(r.dark.bodyBg === 'rgb(0, 0, 0)' && r.dark.label === 'rgb(245, 245, 247)' && /0\.66\)$/.test(r.dark.toolbarBg), 'dark: tokens switch (black background, light label, dark glass tint)');
assert(r.moreContrast.backdrop === 'none' && r.moreContrast.toolbarBg === 'rgb(242, 242, 244)', 'prefers-contrast: more → solid toolbar, no blur');
assert(r.reducedTransparency.backdrop === 'none' && r.reducedTransparency.toolbarBg === 'rgb(242, 242, 244)', 'prefers-reduced-transparency: reduce → solid toolbar, no blur');
assert(r.reducedMotion.transition.split(', ').every((d) => d === '0s') && r.light.transition.startsWith('0.16s'), 'prefers-reduced-motion: reduce → transitions drop from 0.16s to 0s');
console.log(`  i screenshots in ${OUT}`);
