// Downloads the assets the runnable examples need into knowledge/_shared/.cache (git-ignored).
//   - haarcascade_frontalface_default.xml from the official opencv/opencv repo at tag 4.13.0
//   - test-only npm packages (@axe-core/playwright, @netlify/headers-parser, yaml) into .cache/node_modules
//   - opencv.js 4.13.0 from docs.opencv.org; if that host is unreachable, the single-file
//     4.12.0 build from the npm package @techstark/opencv-js (same build format) as a fallback.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { CACHE } from './assets.mjs';

fs.mkdirSync(CACHE, { recursive: true });
const get = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url} → HTTP ${r.status}`); return Buffer.from(await r.arrayBuffer()); };

async function main() {
  const xml = path.join(CACHE, 'haarcascade_frontalface_default.xml');
  if (!fs.existsSync(xml)) {
    fs.writeFileSync(xml, await get('https://raw.githubusercontent.com/opencv/opencv/4.13.0/data/haarcascades/haarcascade_frontalface_default.xml'));
    console.log('cascade: opencv/opencv@4.13.0');
  }
  const js = path.join(CACHE, 'opencv.js');
  if (!fs.existsSync(js)) {
    try {
      fs.writeFileSync(js, await get('https://docs.opencv.org/4.13.0/opencv.js'));
      fs.writeFileSync(path.join(CACHE, 'opencv.js.SOURCE'), 'https://docs.opencv.org/4.13.0/opencv.js\n');
      console.log('opencv.js: official 4.13.0');
    } catch (e) {
      console.warn(`official opencv.js unavailable (${e.message}); falling back to @techstark/opencv-js@4.12.0-release.1`);
      const meta = JSON.parse((await get('https://registry.npmjs.org/@techstark/opencv-js/4.12.0-release.1')).toString());
      const tar = zlib.gunzipSync(await get(meta.dist.tarball));
      for (let o = 0; o + 512 <= tar.length;) {                // minimal ustar reader
        const name = tar.toString('utf8', o, o + 100).replace(/\0.*$/s, '');
        const size = parseInt(tar.toString('utf8', o + 124, o + 136).replace(/\0.*$/s, '').trim() || '0', 8);
        if (!name) break;
        if (name === 'package/dist/opencv.js') { fs.writeFileSync(js, tar.subarray(o + 512, o + 512 + size)); break; }
        o += 512 + Math.ceil(size / 512) * 512;
      }
      if (!fs.existsSync(js)) throw new Error('opencv.js not found in npm tarball');
      fs.writeFileSync(path.join(CACHE, 'opencv.js.SOURCE'), `${meta.dist.tarball} (package/dist/opencv.js)\n`);
    }
  }
  // Test-only npm packages used by some checks (accessibility scan, Netlify header parser, YAML frontmatter), installed into the cache.
  const pkgs = ['@axe-core/playwright@4.14.1', '@netlify/headers-parser@10.1.1', 'yaml@2.8.1'];
  const nm = path.join(CACHE, 'node_modules');
  if (!pkgs.every((p) => fs.existsSync(path.join(nm, p.slice(0, p.lastIndexOf('@')), 'package.json')))) {
    const { execFileSync } = await import('node:child_process');
    if (!fs.existsSync(path.join(CACHE, 'package.json'))) fs.writeFileSync(path.join(CACHE, 'package.json'), '{"private":true}\n');
    execFileSync('npm', ['install', '--no-audit', '--no-fund', '--prefix', CACHE, ...pkgs], { stdio: 'inherit' });
  }
  console.log('assets ready in', CACHE);
}
main().catch((e) => { console.error(e); process.exit(1); });
