// Chromium's fake camera stands in for a webcam. A second run serves Permissions-Policy: camera=()
// to prove the denied path shows a plain message instead of hanging.
import { runPage, assert } from '../../../_shared/tools/browser.mjs';
const PAGE = 'knowledge/frontend-engineer/examples/ex02-webcam-capture/index.html';
const click = async (page) => { await page.waitForFunction(() => window.__ready); await page.click('#take'); };
const launch = { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] };
const ok = (await runPage(PAGE, { launch, setup: click })).result;
console.log(JSON.stringify(ok));
assert(ok.secure, 'http://127.0.0.1 is a secure context (getUserMedia needs one)');
assert(ok.track.kind === 'video' && ok.track.state === 'live', `camera opened: live video track "${ok.track.label}"`);
assert(ok.frame.w > 0 && ok.frame.h > 0, `one frame captured as an ImageBitmap (${ok.frame.w}×${ok.frame.h})`);
assert(ok.after.state === 'ended' && ok.after.srcObject === null, 'track.stop() ends the track (camera light off) and the preview is detached');
const denied = (await runPage(PAGE, { launch, setup: click, server: { headers: { 'Permissions-Policy': 'camera=()' } } })).result;
console.log(JSON.stringify(denied));
assert(denied.error === 'NotAllowedError' && /still upload/.test(denied.message), `Permissions-Policy camera=() → NotAllowedError → "${denied.message}"`);
