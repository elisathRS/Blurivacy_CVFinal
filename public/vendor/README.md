# Vendored third-party files

Owner: netlify-deployment-engineer. Never edit these files by hand. Upgrades get a new versioned path.
`public/vendor-manifest.json` lists the SHA-256 of every file under `vendor/` and `models/`; check it with
`node knowledge/netlify-deployment-engineer/examples/ex02-vendor-manifest/vendor-manifest.mjs verify public`.

| File | Version | Source | SHA-256 | Bytes | License |
|---|---|---|---|---|---|
| `vendor/opencv/4.13.0/opencv.js` | OpenCV 4.13.0, official prebuilt single-file WebAssembly build | `doc/doxygen/html/opencv.js` inside the official release asset https://github.com/opencv/opencv/releases/download/4.13.0/opencv-4.13.0-docs.zip (the same file the docs publish at https://docs.opencv.org/4.13.0/opencv.js; that host was blocked from the build sandbox, so the release archive was used) | `63366510248adf3a7eddf3e793dd825404efb7df3749f4d6f8557c7fa4ca8aa0` | 10,964,323 | Apache-2.0 (OpenCV ≥ 4.5) |
| `models/opencv-4.13.0/haarcascade_frontalface_default.xml` | tag 4.13.0 | https://raw.githubusercontent.com/opencv/opencv/4.13.0/data/haarcascades/haarcascade_frontalface_default.xml (identical to the copy inside the docs archive) | `0f7d4527844eb514d4a4948e822da90fbb16a34a0bbbbc6adc6498747a5aafb0` | 930,127 | Intel License Agreement for Open Source Computer Vision Library (BSD-style; text in the file header) |

The `models/` folder sits next to `vendor/` (not inside it) so both paths can carry their own version.
