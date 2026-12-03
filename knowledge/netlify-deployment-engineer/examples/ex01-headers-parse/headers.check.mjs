import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assert } from '../../../_shared/tools/browser.mjs';
import { parse, headersFor } from './headers-lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const toml = await parse({ toml: path.join(here, 'netlify.toml') });
assert(toml.errors.length === 0 && toml.headers.length === 6, `netlify.toml parses with Netlify's parser: ${toml.headers.length} rules, 0 errors`);
const file = await parse({ headersFile: path.join(here, '_headers') });
const norm = (h) => JSON.stringify(h.map((r) => [r.for, r.values]));
assert(file.errors.length === 0 && norm(file.headers) === norm(toml.headers), '_headers parses to exactly the same rules');
const H = (p) => headersFor(toml.headers, p);
const js = H('/vendor/opencv/4.13.0/opencv.js');
assert(js['cache-control']?.join() === 'public, max-age=31536000, immutable' && js['x-content-type-options'][0] === 'nosniff', 'opencv.js: one immutable Cache-Control plus the security headers');
const xml = H('/models/opencv-4.13.0/haarcascade_frontalface_default.xml');
assert(xml['content-type'][0].startsWith('application/xml') && xml['cache-control'].length === 1, 'Haar XML: application/xml, immutable, one Cache-Control');
assert(!toml.headers.find((r) => r.for === '/index.html').forRegExp.test('/'), 'the "/index.html" rule does not match "/" (so "/" needs its own rule)');
assert(H('/')['cache-control'].join() === 'public, max-age=0, must-revalidate' && H('/index.html')['cache-control'].join() === 'public, max-age=0, must-revalidate' && H('/cv-worker.js')['cache-control'].join() === 'public, max-age=0, must-revalidate', 'index.html and cv-worker.js: must-revalidate');
assert(H('/').permissions_policy === undefined && H('/')['permissions-policy'][0] === 'camera=(self), microphone=(), geolocation=()', '"/" gets Permissions-Policy camera=(self) from the /* rule');
const paths = ['/', '/index.html', '/cv-worker.js', '/js/app.js', '/vendor/opencv/4.13.0/opencv.js', '/models/opencv-4.13.0/haarcascade_frontalface_default.xml'];
assert(paths.every((p) => (H(p)['cache-control'] ?? []).length <= 1), 'no path is matched by two Cache-Control rules (no contradictory values)');
// Counter-example: a catch-all Cache-Control overlaps the vendor rule.
const bad = path.join(here, '.overlap.toml');
fs.writeFileSync(bad, fs.readFileSync(path.join(here, 'netlify.toml'), 'utf8').replace('X-Content-Type-Options = "nosniff"', 'X-Content-Type-Options = "nosniff"\n    Cache-Control = "no-cache"'));
try {
  const b = await parse({ toml: bad });
  const cc = headersFor(b.headers, '/vendor/opencv/4.13.0/opencv.js')['cache-control'];
  assert(cc.length === 2, `the overlap detector catches a catch-all Cache-Control: opencv.js would get [${cc.join(' | ')}]`);
} finally { fs.rmSync(bad); }
const malformed = path.join(here, '.malformed_headers');
fs.writeFileSync(malformed, '  Cache-Control: no-cache\n/vendor/*\n  Content-Type\n');   // a value before any path, and a name without ': value'
try {
  const e = await parse({ headersFile: malformed });
  assert(e.errors.length > 0, `malformed _headers lines are reported as errors, not silently ignored ("${e.errors[0]?.message.split('\n')[0].slice(0, 70)}")`);
} finally { fs.rmSync(malformed); }
