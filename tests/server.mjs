// Local static server that behaves like the Netlify deploy (owner: qa-test-engineer).
// - Serves the publish folder (public/) only, like Netlify. No SPA fallback.
// - Applies the [[headers]] rules from netlify.toml with Netlify's matching rules
//   (a standalone trailing "/*" is optional, any other "*" matches anything, case-insensitive, optional trailing slash).
//   Several rules can match one path; all their values apply.
// - Missing files return public/404.html with status 404 (Netlify's behaviour with a custom 404 page).
// Usage: node tests/server.mjs [port]      (default 8888)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.wasm': 'application/wasm',
  '.xml': 'application/xml; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
};

// Minimal parser for the subset of TOML used by netlify.toml: [build] publish and [[headers]] blocks.
export function parseNetlifyToml(text) {
  const out = { publish: null, headers: [] };
  let section = null, current = null;
  for (const raw of text.split('\n')) {
    const line = raw.replace(/^\s+|\s+$/g, '');
    if (!line || line.startsWith('#')) continue;
    if (line === '[build]') { section = 'build'; continue; }
    if (line === '[[headers]]') { section = 'headers'; current = { for: null, values: {} }; out.headers.push(current); continue; }
    if (line === '[headers.values]') { section = 'values'; continue; }
    if (line.startsWith('[')) { section = 'other'; continue; }
    const m = /^([A-Za-z0-9_-]+)\s*=\s*"((?:[^"\\]|\\.)*)"\s*(#.*)?$/.exec(line);
    if (!m) continue;
    const [, key, value] = m;
    if (section === 'build' && key === 'publish') out.publish = value;
    else if (section === 'headers' && key === 'for') current.for = value;
    else if (section === 'values') current.values[key] = value;
  }
  return out;
}

export function forRegExp(pattern) {
  let p = pattern.replace(/\/+$/, '');
  let tail = '';
  if (p.endsWith('/*')) { p = p.slice(0, -2); tail = '(?:/.*)?'; }
  const body = p.split('').map((ch) => (ch === '*' ? '.*' : /[.+?^${}()|[\]\\]/.test(ch) ? '\\' + ch : ch)).join('')
    .replace(/:[A-Za-z0-9_]+/g, '[^/]+');
  return new RegExp('^' + body + tail + '/?$', 'iu');
}

export function loadConfig(tomlPath = path.join(REPO, 'netlify.toml')) {
  const cfg = parseNetlifyToml(fs.readFileSync(tomlPath, 'utf8'));
  cfg.rules = cfg.headers.map((h) => ({ ...h, re: forRegExp(h.for) }));
  return cfg;
}

export function headersFor(cfg, urlPath) {
  const out = {};
  for (const r of cfg.rules) if (r.re.test(urlPath)) for (const [k, v] of Object.entries(r.values)) (out[k] ??= []).push(v);
  return out;
}

export function startServer({ port = 0, host = '127.0.0.1' } = {}) {
  const cfg = loadConfig();
  const root = path.join(REPO, cfg.publish || 'public');
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    let rel = decodeURIComponent(url.pathname);
    let file = path.join(root, rel);
    if (!file.startsWith(root)) { res.writeHead(400); return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    let status = 200;
    if (!fs.existsSync(file)) { status = 404; file = path.join(root, '404.html'); rel = '/404.html'; }
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const h = { 'Content-Type': type };
    for (const [k, vals] of Object.entries(headersFor(cfg, url.pathname))) h[k] = vals.join(', ');
    res.writeHead(status, h);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(port, host, () => {
    const a = server.address();
    resolve({ url: `http://${host}:${a.port}`, close: () => new Promise((r) => { server.closeAllConnections?.(); server.close(r); }) });
  }));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.argv[2] || 8888);
  const s = await startServer({ port });
  console.log(`Blurivacy (public/ with netlify.toml headers) at ${s.url}`);
}
