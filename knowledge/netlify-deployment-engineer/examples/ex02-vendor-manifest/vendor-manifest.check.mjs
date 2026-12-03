// Builds a throwaway public/ with the real vendored files, then proves the manifest detects tampering.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { resolveAssets } from '../../../_shared/tools/assets.mjs';
import { assert } from '../../../_shared/tools/browser.mjs';
import { build, verify } from './vendor-manifest.mjs';
const a = resolveAssets();
const pub = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-public-'));
try {
  const js = path.join(pub, 'vendor/opencv/4.13.0/opencv.js'), xml = path.join(pub, 'models/opencv-4.13.0/haarcascade_frontalface_default.xml');
  fs.mkdirSync(path.dirname(js), { recursive: true }); fs.mkdirSync(path.dirname(xml), { recursive: true });
  fs.copyFileSync(a.opencvJs, js); fs.copyFileSync(a.cascadeXml, xml);
  const m = build(pub);
  const x = m.files['models/opencv-4.13.0/haarcascade_frontalface_default.xml'];
  console.log(JSON.stringify(m.files, null, 1));
  assert(Object.keys(m.files).length === 2 && x.bytes === 930127 && x.sha256 === crypto.createHash('sha256').update(fs.readFileSync(a.cascadeXml)).digest('hex'), 'manifest lists both files with size and SHA-256');
  assert(verify(pub).length === 0, 'verify passes on untouched files');
  fs.appendFileSync(js, '\n/* injected */');
  assert(verify(pub).join() === 'changed: vendor/opencv/4.13.0/opencv.js', 'one appended byte in opencv.js is detected (changed)');
  fs.copyFileSync(a.opencvJs, js);
  fs.writeFileSync(path.join(pub, 'vendor/tracker.js'), 'fetch("https://x.example")');
  assert(verify(pub).join() === 'unlisted: vendor/tracker.js', 'a file added to vendor/ without review is detected (unlisted)');
  fs.rmSync(path.join(pub, 'vendor/tracker.js')); fs.rmSync(xml);
  assert(verify(pub).join() === 'missing: models/opencv-4.13.0/haarcascade_frontalface_default.xml', 'a missing model file is detected');
} finally { fs.rmSync(pub, { recursive: true, force: true }); }
