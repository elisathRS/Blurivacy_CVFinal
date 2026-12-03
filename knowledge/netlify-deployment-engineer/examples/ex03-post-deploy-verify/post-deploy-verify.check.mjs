// Stands up a local stand-in for the CDN: serves a throwaway public/ and applies the rules parsed from ex01's
// netlify.toml with Netlify's parser. Then runs the verifier against a good and a misconfigured deploy.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveAssets } from '../../../_shared/tools/assets.mjs';
import { assert } from '../../../_shared/tools/browser.mjs';
import { parse, headersFor } from '../ex01-headers-parse/headers-lib.mjs';
import { verifyDeploy } from './verify-deploy.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const { headers: rules } = await parse({ toml: path.join(here, '../ex01-headers-parse/netlify.toml') });
const a = resolveAssets();
const pub = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-deploy-'));
const put = (rel, src, text) => { const f = path.join(pub, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); src ? fs.copyFileSync(src, f) : fs.writeFileSync(f, text); };
put('index.html', null, '<!doctype html><title>Blurivacy</title>');
put('cv-worker.js', null, "importScripts('vendor/opencv/4.13.0/opencv.js');");
put('vendor/opencv/4.13.0/opencv.js', a.opencvJs); put('models/opencv-4.13.0/haarcascade_frontalface_default.xml', a.cascadeXml);
const TYPES = { '.html': 'text/html; charset=UTF-8', '.js': 'application/javascript; charset=UTF-8', '.xml': 'application/xml' };
function cdn({ spaFallback = false, rulesToUse = rules } = {}) {
  const srv = http.createServer((req, res) => {
    let p = new URL(req.url, 'http://x').pathname; if (p === '/') p = '/index.html';
    let file = path.join(pub, p), extra = {};
    if (!fs.existsSync(file)) {
      if (!spaFallback) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not Found'); }
      file = path.join(pub, 'index.html'); p = '/index.html';
    }
    for (const [k, vs] of Object.entries(headersFor(rulesToUse, new URL(req.url, 'http://x').pathname))) extra[k] = vs.join(', ');
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', ...extra });   // a rule's Content-Type replaces the default
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r({ url: `http://127.0.0.1:${srv.address().port}`, close: () => new Promise((c) => srv.close(c)) })));
}
try {
  let s = await cdn();
  let r = await verifyDeploy(s.url); await s.close();
  console.table(r.map(({ fails, ...x }) => ({ ...x, fails: fails.join('; ') })));
  assert(r.every((x) => x.ok), `good deploy: all ${r.length} checks pass (types, immutable vs must-revalidate, 404s, security headers)`);
  s = await cdn({ spaFallback: true });
  r = await verifyDeploy(s.url); await s.close();
  const miss = r.filter((x) => !x.ok).map((x) => x.path);
  assert(miss.includes('/models/does-not-exist.xml') && /SPA fallback/.test(r.find((x) => x.path === '/models/does-not-exist.xml').fails[0]), 'an SPA fallback (/* /index.html 200) is caught: missing files return 200 HTML, even when the /models/* rule labels it application/xml');
  s = await cdn({ rulesToUse: rules.filter((x) => x.for !== '/*') });
  r = await verifyDeploy(s.url); await s.close();
  assert(r.filter((x) => x.status === 200).every((x) => x.fails.some((f) => f.startsWith('x-content-type-options'))), 'a deploy without the /* security rule is caught on every page');
} finally { fs.rmSync(pub, { recursive: true, force: true }); }
