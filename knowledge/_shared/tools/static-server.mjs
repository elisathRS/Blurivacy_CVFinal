// Tiny static file server for the knowledge examples (no dependencies).
// Serves the repo root, maps /_vendor/* to the locally resolved OpenCV assets,
// and lets a test override the Content-Type of one path (to demo wrong-MIME failures).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { resolveAssets } from './assets.mjs';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.wasm': 'application/wasm',
  '.xml': 'application/xml; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
};

export function startServer({ root, mimeOverrides = {}, headers = {} } = {}) {
  const assets = resolveAssets();
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    let file;
    if (url.pathname === '/_vendor/opencv.js') file = assets.opencvJs;
    else if (url.pathname === '/_vendor/haarcascade_frontalface_default.xml') file = assets.cascadeXml;
    else file = path.join(root, decodeURIComponent(url.pathname));
    if (!file || !file.startsWith('/') || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('not found');
    }
    const type = mimeOverrides[url.pathname + url.search] ?? mimeOverrides[url.pathname] ?? MIME[path.extname(file)] ?? 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store', ...headers });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => {
    resolve({ url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((r) => server.close(r)) });
  }));
}
