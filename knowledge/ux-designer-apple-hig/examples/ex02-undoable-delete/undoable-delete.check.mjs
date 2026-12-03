import { createRequire } from 'node:module';
import { startServer } from '../../../_shared/tools/static-server.mjs';
import { REPO } from '../../../_shared/tools/assets.mjs';
import { assert } from '../../../_shared/tools/browser.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await startServer({ root: REPO }); const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on('dialog', () => { throw new Error('an alert/confirm dialog appeared'); });
  await page.goto(`${srv.url}/knowledge/ux-designer-apple-hig/examples/ex02-undoable-delete/index.html?undoMs=600`);
  await page.waitForFunction(() => window.__result);
  const st = () => page.evaluate(() => window.state());
  // Keyboard only: Tab to "Delete Party", Enter.
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  let s = await st();
  assert(s.names.join() === 'Beach,Office' && s.dialogs === 0, 'delete is immediate, with no alert or confirmation dialog');
  assert(s.toast && s.committed.length === 0, 'an Undo toast is shown and nothing is deleted from storage yet');
  assert(/deleted\. Undo is available/.test(s.status), `the live region announces it: "${s.status}"`);
  assert(s.focus === 'Delete photo Beach', 'focus moves to a remaining tile, not to <body>');
  await page.keyboard.press('Control+z');
  s = await st();
  assert(s.names.join() === 'Beach,Party,Office' && !s.toast, 'Ctrl+Z restores the photo at its original position');
  assert(s.focus === 'Delete photo Party' && /restored/.test(s.status), 'the result of the undo is shown: focus on the restored tile, announced');
  await page.click('[data-id="p2"]');
  await page.waitForTimeout(900);
  s = await st();
  assert(s.committed.join() === 'p2' && !s.toast && s.names.join() === 'Beach,Party', 'after the undo window (600 ms here, 5 s in the app) the delete is committed');
} finally { await browser.close(); await srv.close(); }
