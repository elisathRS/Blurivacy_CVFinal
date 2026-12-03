// Resolves the OpenCV.js build and the Haar cascade used by the examples.
// Order: env vars → the app's vendored copies (public/…) → knowledge/_shared/.cache (filled by fetch-assets.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const SHARED = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const REPO = path.resolve(SHARED, '..', '..');
export const CACHE = path.join(SHARED, '.cache');

const first = (...c) => c.find((p) => p && fs.existsSync(p));

export function resolveAssets() {
  return {
    opencvJs: first(process.env.OPENCV_JS,
      path.join(REPO, 'public/vendor/opencv/4.13.0/opencv.js'),
      path.join(CACHE, 'opencv.js')),
    cascadeXml: first(process.env.CASCADE_XML,
      path.join(REPO, 'public/models/opencv-4.13.0/haarcascade_frontalface_default.xml'),
      path.join(CACHE, 'haarcascade_frontalface_default.xml')),
  };
}
