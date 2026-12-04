# 01 — OpenCV.js: loading, Haar Cascade face detection and Gaussian blur

> Topic (1) of the research brief: which OpenCV.js functions the Face Blur app needs, how to
> load `opencv.js` and the Haar Cascade XML file, and how to know when both are ready.
>
> Primary source: the OpenCV.js 4.13.0 tutorials (docs.opencv.org/4.13.0), read from their source
> files in the `opencv/opencv` repository at tag `4.13.0` (`doc/js_tutorials/**`,
> `doc/js_tutorials/js_assets/utils.js`, `modules/js/**`, `platforms/js/**`). Where this file goes
> beyond the docs (design advice for this app), it says so.

---

## 1. What OpenCV.js is

From *Introduction to OpenCV.js*:

> "OpenCV.js is a JavaScript binding for selected subset of OpenCV functions for the web platform.
> [...] OpenCV.js leverages Emscripten to compile OpenCV functions into asm.js or WebAssembly
> targets, and provides a JavaScript APIs for web application to access them."

Every function this app needs is in the default 4.13.0 build. `platforms/js/opencv_js.config.py`
puts `cvtColor`, `equalizeHist` and `GaussianBlur` on the `imgproc` whitelist, and
`CascadeClassifier: ['load', 'detectMultiScale2', 'CascadeClassifier', 'detectMultiScale3', 'empty', 'detectMultiScale']`
on the `objdetect` whitelist.

### How the official build is produced (facts from the 4.13.0 source)

| Fact | Where it comes from | Why it matters to us |
|---|---|---|
| Built as **WebAssembly** by default (`-s WASM=1`) | `platforms/js/build_js.py` | Near-native speed (see doc 02) |
| **`-s SINGLE_FILE=1`** unless `--disable_single_file` is passed | `build_js.py` | The prebuilt `opencv.js` **embeds the `.wasm` as base64** in the JS file. You deploy **one file**; no separate `.wasm` request unless you build it yourself with `--disable_single_file`. |
| `-s MODULARIZE=1 -s EXPORT_NAME='cv'` | `modules/js/CMakeLists.txt` | The global `cv` is first a **Promise / module factory result**, not the ready API (see §3). |
| `-s TOTAL_MEMORY=128MB -s WASM_MEM_MAX=1GB -s ALLOW_MEMORY_GROWTH=1` | `modules/js/CMakeLists.txt` | The Wasm heap starts at 128 MB and can grow to a hard cap of 1 GB. Leaked `cv.Mat`s eventually hit that cap (doc 02, doc 05). |
| `-s FORCE_FILESYSTEM=1` | `modules/js/CMakeLists.txt` | The Emscripten in-memory file system (`cv.FS_*`) is available. That is how the Haar XML gets to `CascadeClassifier.load()`. |
| A UMD wrapper (`make_umd.py`) sets `root.cv = factory()` for AMD, CommonJS, `window`, **and Web Workers (`typeof importScripts === 'function'`)** | `modules/js/src/make_umd.py` | `importScripts('opencv.js')` works in a classic Web Worker. |

Measured size of a real prebuilt build (`@techstark/opencv-js@4.12.0-release.1`, the same
single-file format): **opencv.js = 10,872,779 bytes (≈10.4 MiB), ≈3.4 MiB gzip -9.**
`haarcascade_frontalface_default.xml` (from `opencv/data/haarcascades` at 4.13.0) = **930,127 bytes
(≈908 KiB), ≈130 KiB gzipped.**

### Where to get `opencv.js` 4.13.0

From *Using OpenCV.js*:

> "You can get a copy of `opencv.js` from `opencv-{VERSION_NUMBER}-docs.zip` in each release, or
> simply download the prebuilt script from the online documentations at
> `https://docs.opencv.org/{VERSION_NUMBER}/opencv.js` [...] Use `4.x` if you want the latest build."

So the file to vendor is `https://docs.opencv.org/4.13.0/opencv.js`. Pin the version. Do **not**
hot-link `4.x`, because it changes under you. The Haar file is
`https://raw.githubusercontent.com/opencv/opencv/4.13.0/data/haarcascades/haarcascade_frontalface_default.xml`.
An unofficial npm repackaging, `@techstark/opencv-js`, also exists (latest 4.x is 4.12.0, plus a 5.0.0
line). The official file is preferred for a course project.

You can also build it yourself:
`emcmake python ./opencv/platforms/js/build_js.py build_js` (add
`--cmake_option="-DCMAKE_CXX_STANDARD=17"` with Emscripten ≥ 4.0.20, according to the 4.13 setup tutorial).

---

## 2. The functions the app needs

Signatures are quoted from the 4.13.0 tutorials.

| Step | Function | Signature / notes from the docs |
|---|---|---|
| Read pixels | `cv.imread(imageSource)` | "read an image from html canvas or img element" → "mat with channels stored in **RGBA** order" (type `CV_8UC4`). **Main thread only** (it uses the DOM). |
| Read pixels (worker-safe) | `cv.matFromImageData(imgData)` | Builds a `CV_8UC4` Mat from an `ImageData`. Use this in a Web Worker with `OffscreenCanvas`. |
| Grayscale | `cv.cvtColor(src, dst, code, dstCn = 0)` | "For RGB → Gray conversion we use the code `cv.COLOR_RGBA2GRAY`." |
| Contrast normalize | `cv.equalizeHist(src, dst)` | "src: source **8-bit single channel** image." Improves Haar detection on dark or low-contrast photos. (`cv.CLAHE` is an option. The docs warn: "Don't forget to delete CLAHE!") |
| Detector object | `new cv.CascadeClassifier()` + `.load(path)` | `load` takes a **path in the Emscripten FS**, not a URL. Returns a boolean. `.empty()` is also exported. |
| Detect | `classifier.detectMultiScale(image, objects, scaleFactor = 1.1, minNeighbors = 3, flags = 0, minSize = new cv.Size(0, 0), maxSize = new cv.Size(0, 0))` | `image`: "matrix of the type **CV_8U**". `objects`: a `cv.RectVector`. "The rectangles may be **partially outside the original image**." `minSize`/`maxSize`: "Objects smaller/larger than this are ignored." **Note: "Don't forget to delete CascadeClassifier and RectVector!"** |
| Region | `mat.roi(rect)` | Returns a Mat **view** into the parent (shares pixels). It must still be `.delete()`d. |
| Blur | `cv.GaussianBlur(src, dst, ksize, sigmaX, sigmaY = 0, borderType = cv.BORDER_DEFAULT)` | "if both sigmas are zeros, they are computed from ksize.width and ksize.height [...] it is recommended to specify all of ksize, sigmaX, and sigmaY." The kernel size must be **positive and odd**. |
| Show | `cv.imshow(canvasSource, mat)` | "canvas element or id". 8-bit Mats are "displayed as is". **Main thread only.** |
| Show (worker-safe) | `new ImageData(new Uint8ClampedArray(dst.data), dst.cols, dst.rows)` | What `imshow` does internally (from *Getting Started with Images*). Then `putImageData` on an `OffscreenCanvas`. |
| Copy | `src.copyTo(dst, mask)`, `src.clone()` | `clone()` is **shallow** in builds without 4.13's `helpers.js` fix (verified with 4.12.0); `copyTo` is always deep |
| Memory | `mat.delete()` | "You have to call delete method of cv.Mat to free memory allocated in Emscripten's heap." |
| Webcam (main thread) | `new cv.VideoCapture(videoElement)` + `cap.read(mat)` | Used in the camera face detection tutorial. Simpler for us: draw one video frame to a canvas (§6). |

Value types such as `cv.Size`, `cv.Point`, `cv.Rect` and `cv.Scalar` are plain value objects and are
not `.delete()`d. `cv.Mat`, `cv.MatVector`, `cv.RectVector`, `cv.CascadeClassifier` and `cv.CLAHE`
**are** heap objects and must be deleted.

---

## 3. Loading `opencv.js` and knowing when it is ready

`opencv.js` is downloaded and parsed, and then its Wasm module is compiled and instantiated
**asynchronously**. Script `onload` firing does **not** mean `cv.Mat` is usable yet.

### What the 4.13.0 docs show

*Using OpenCV.js* shows two ready-signals together:

```html
<script type="text/javascript">
imgElement.onload = async function() {
  cv = (cv instanceof Promise) ? await cv : cv;   // "The promise-typed cv object should be unwrap with await"
  let mat = cv.imread(imgElement);
  cv.imshow('canvasOutput', mat);
  mat.delete();
};

var Module = {
  // https://emscripten.org/docs/api_reference/module.html#Module.onRuntimeInitialized
  onRuntimeInitialized() {
    document.getElementById('status').innerHTML = 'OpenCV.js is ready.';
  }
};
</script>
<script async src="opencv.js" type="text/javascript"></script>
```

The official helper `utils.js` (`Utils.loadOpenCv`) handles **all three** shapes `cv` can have,
depending on the build:

```js
script.addEventListener('load', async () => {
  if (cv.getBuildInformation) {            // already initialised (asm.js / sync build)
    onloadCallback();
  } else if (cv instanceof Promise) {      // MODULARIZE build (4.x prebuilt)
    cv = await cv;
    onloadCallback();
  } else {                                 // older Wasm builds
    cv['onRuntimeInitialized'] = () => onloadCallback();
  }
});
script.addEventListener('error', () => self.printError('Failed to load ' + OPENCV_URL));
```

### Recommended loader for this app (design advice, built from the above)

Wrap all of it in one promise that **also rejects** on network error or timeout. A loader that never
settles is the most common cause of a "stuck on Loading…" UI (doc 05).

```js
// opencv-loader.js — works on the main thread; in a worker see doc 02
export function loadOpenCv(url, { timeoutMs = 60_000 } = {}) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`OpenCV.js not ready after ${timeoutMs} ms`)), timeoutMs);
    // Resolve with a WRAPPER { cv }. The loaded module is a thenable: resolve(module) or `await module`
    // calls its .then again and again, and the page freezes (verified, knowledge/opencvjs-expert/docs/09).
    const done = (m) => { clearTimeout(timer); resolve({ cv: m }); };

    const s = document.createElement('script');
    s.async = true;
    s.src = url;
    s.onerror = () => { clearTimeout(timer); reject(new Error(`Failed to load ${url}`)); };
    s.onload = () => {
      const c = self.cv;
      if (c instanceof Promise || typeof c.then === 'function') c.then(done, reject); // 4.x MODULARIZE build
      else if (c.Mat) done(c);                                                      // already ready
      else c.onRuntimeInitialized = () => done(c);                                  // legacy build
    };
    document.head.appendChild(s);
  });
}
```

Notes:
- Use it as `const { cv } = await loadOpenCv(url)`, then assign `self.cv = cv` so other code sees the
  ready object. Never `return cv` from an `async` function: that adopts the thenable and hangs too.
- `cv.getBuildInformation()` is a cheap way to check that the build is ready, and it prints the
  build flags (SIMD, threads). Log it once for debugging.
- An Emscripten `Module.onAbort` hook exists in the build. Set it before loading to surface fatal
  aborts (for example out-of-memory) as errors in the UI instead of a silent hang.

---

## 4. Loading the Haar Cascade XML and knowing when it is ready

`CascadeClassifier.load()` reads from Emscripten's **virtual in-memory file system**, so the XML
bytes must be written there first. The official `utils.js` does it like this:

```js
this.createFileFromUrl = function(path, url, callback) {
  let request = new XMLHttpRequest();
  request.open('GET', url, true);
  request.responseType = 'arraybuffer';
  request.onload = function(ev) {
    if (request.readyState === 4) {
      if (request.status === 200) {
        let data = new Uint8Array(request.response);
        cv.FS_createDataFile('/', path, data, true, false, false);
        callback();
      } else {
        self.printError('Failed to load ' + url + ' status: ' + request.status);
      }
    }
  };
  request.send();
};
```

The face-detection demo only enables its **Try it** button after **both** opencv.js and the XML
are loaded:

```js
utils.loadOpenCv(() => {
  let faceCascadeFile = 'haarcascade_frontalface_default.xml';
  utils.createFileFromUrl(faceCascadeFile, faceCascadeFile, () => {
    tryIt.removeAttribute('disabled');
  });
});
```

### Recommended version (fetch + IndexedDB cache + verification)

```js
const CASCADE_NAME = 'haarcascade_frontalface_default.xml';
const CASCADE_URL  = `/models/opencv-4.13.0/${CASCADE_NAME}`;

async function getCascadeBytes() {
  // 1) Try the IndexedDB asset cache first (doc 03, store "assets")
  const cached = await assets.get(CASCADE_NAME);
  if (cached && cached.version === '4.13.0') return new Uint8Array(cached.bytes);
  // 2) Otherwise download it
  const res = await fetch(CASCADE_URL);
  if (!res.ok) throw new Error(`Cascade HTTP ${res.status}`);
  const buf = await res.arrayBuffer();
  const head = new TextDecoder().decode(buf.slice(0, 4096)); // <opencv_storage> is at byte 2131
  if (!head.includes('<opencv_storage>') || /<html|<!doctype html/i.test(head)) throw new Error('Cascade is not an OpenCV XML (got HTML?)');
  await assets.put({ name: CASCADE_NAME, version: '4.13.0', bytes: buf, size: buf.byteLength });
  return new Uint8Array(buf);
}

async function loadClassifier(cv) {
  const bytes = await getCascadeBytes();
  try { cv.FS_unlink('/' + CASCADE_NAME); } catch { /* not there yet */ }   // FS_createDataFile throws if it exists
  cv.FS_createDataFile('/', CASCADE_NAME, bytes, true, false, false);
  const classifier = new cv.CascadeClassifier();
  const ok = classifier.load(CASCADE_NAME);
  if (!ok || classifier.empty()) {
    classifier.delete();
    throw new Error('CascadeClassifier.load() failed — file missing or corrupt');
  }
  return classifier;     // keep ONE instance for the app's lifetime; delete() on shutdown
}
```

"Ready" means: `cv` is resolved **and** `loadClassifier()` resolved. Keep the UI's *Blur* button
disabled until then, and show an error state, not an endless spinner, if either step rejects.

> Why check for `<opencv_storage>`? On a static host with an SPA fallback rule
> (`/* /index.html 200`), a wrong path returns **`index.html` with HTTP 200**. `load()` then fails
> with no useful message (doc 04, doc 05).

---

## 5. The face-blur pipeline

The official demo (`js_face_detection.html`) for reference:

```js
let src = cv.imread('canvasInput');
let gray = new cv.Mat();
cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);
let faces = new cv.RectVector();
let faceCascade = new cv.CascadeClassifier();
faceCascade.load('haarcascade_frontalface_default.xml');
let msize = new cv.Size(0, 0);
faceCascade.detectMultiScale(gray, faces, 1.1, 3, 0, msize, msize);
for (let i = 0; i < faces.size(); ++i) {
    let roiSrc = src.roi(faces.get(i));
    // ... draw rectangles ...
    roiSrc.delete();
}
cv.imshow('canvasOutput', src);
src.delete(); gray.delete(); faceCascade.delete(); faces.delete();
```

### App version: detect → pad and clamp → blur each face

The function below runs on the main thread or in a worker. It takes and returns `cv.Mat`s, and the
caller owns `src`.

```js
/**
 * @param cv          ready OpenCV.js object
 * @param src         cv.Mat CV_8UC4 (RGBA) — modified IN PLACE
 * @param classifier  loaded cv.CascadeClassifier (reused)
 * @param opts        { scaleFactor, minNeighbors, minFacePx, padding, blurStrength, detectMaxSide }
 * @returns           array of {x,y,width,height} in src coordinates
 */
function blurFaces(cv, src, classifier, opts = {}) {
  const { scaleFactor = 1.1, minNeighbors = 4, minFacePx = 24,
          padding = 0.15, blurStrength = 0.5, detectMaxSide = 1024 } = opts;
  const gray = new cv.Mat(), small = new cv.Mat(), faces = new cv.RectVector();
  const found = [];
  try {
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);
    // Detect on a downscaled copy: the cost of detectMultiScale grows with pixel count.
    const scale = Math.min(1, detectMaxSide / Math.max(src.cols, src.rows));
    if (scale < 1) cv.resize(gray, small, new cv.Size(Math.round(gray.cols * scale), Math.round(gray.rows * scale)), 0, 0, cv.INTER_AREA);
    else gray.copyTo(small);
    cv.equalizeHist(small, small);
    const min = Math.max(1, Math.round(minFacePx * scale));
    classifier.detectMultiScale(small, faces, scaleFactor, minNeighbors, 0, new cv.Size(min, min), new cv.Size(0, 0));

    for (let i = 0; i < faces.size(); i++) {
      const f = faces.get(i);
      // map back to full resolution, add padding (hair/ears), CLAMP to the image
      const pad = padding * f.width;
      let x = Math.floor(f.x / scale - pad), y = Math.floor(f.y / scale - pad);
      let w = Math.ceil(f.width / scale + 2 * pad), h = Math.ceil(f.height / scale + 2 * pad);
      x = Math.max(0, x); y = Math.max(0, y);
      w = Math.min(w, src.cols - x); h = Math.min(h, src.rows - y);
      if (w <= 0 || h <= 0) continue;
      const rect = new cv.Rect(x, y, w, h);

      const roi = src.roi(rect);          // view into src
      const tmp = new cv.Mat();
      try {
        // kernel ∝ face size, forced odd and ≥ 3
        let k = Math.max(3, Math.round(Math.min(w, h) * blurStrength)) | 1;
        cv.GaussianBlur(roi, tmp, new cv.Size(k, k), 0, 0, cv.BORDER_DEFAULT);
        tmp.copyTo(roi);                   // writes back into src through the view
      } finally { tmp.delete(); roi.delete(); }
      found.push({ x, y, width: w, height: h });
    }
    return found;
  } finally {
    gray.delete(); small.delete(); faces.delete();
  }
}
```

### Parameter guidance (beyond the docs, standard Haar practice)

| Param | Suggested | Effect |
|---|---|---|
| `scaleFactor` | 1.05–1.2 (default 1.1) | Lower finds more faces at more scales but is slower. |
| `minNeighbors` | 3–6 | Higher means fewer false positives but more missed faces. |
| `minSize` | ~24–40 px on the detection image | Skips tiny windows. A large speed gain. |
| detection max side | 800–1280 px | Bounds the runtime on 12–48 MP phone photos. |
| padding | 10–25 % of face width | The Haar box is tight around eyes, nose and mouth. Padding also covers hairline and ears. |
| Gaussian kernel | ≈ 0.3–0.6 × face size, odd | **Privacy:** a small blur can be partly reversed or still recognized. Use a strong kernel, or pixelate first (`cv.resize` down and back up with `INTER_NEAREST`) and then blur. |

**Known limits of `haarcascade_frontalface_default`:** it is trained on *frontal* faces. It misses
profiles, tilted, occluded or very small faces, and it produces false positives. For a privacy tool:
1. Also run `haarcascade_profileface.xml` (≈809 KiB) on the image and on a horizontally flipped copy (`cv.flip`).
2. Let the user **add or remove blur boxes manually** before saving. Store the final boxes in IndexedDB
   (doc 03).
3. Say in the UI that automatic detection is best-effort.

---

## 6. Inputs: file upload and webcam

**Upload** (from *Using OpenCV.js*): `<input type="file" accept="image/*">` →
`URL.createObjectURL(file)` → `<img>`. In a worker architecture, prefer
`createImageBitmap(file)`. It decodes off the main thread, honours EXIF orientation by default in
current browsers, and the `ImageBitmap` is **transferable** to a worker (doc 02).

**Webcam** (from `utils.js` `startCamera`):

```js
navigator.mediaDevices.getUserMedia({ video: true, audio: false })
  .then(stream => { video.srcObject = stream; video.play(); /* wait for 'canplay' */ })
  .catch(err => printError('Camera Error: ' + err.name + ' ' + err.message));
```

To take one photo: `createImageBitmap(video)`, or draw the video to a canvas and use
`ctx.getImageData`. Then run the same pipeline. Stop the camera afterwards with
`stream.getVideoTracks()[0].stop()`, as `utils.stopCamera` does. `getUserMedia` needs a **secure
context** (HTTPS or `localhost`). Netlify serves HTTPS by default.

For live preview blur, the camera tutorial loop (`cap.read(src)`, then `detectMultiScale`, then
`imshow`, scheduled with `setTimeout(processVideo, 1000/FPS - elapsed)`) shows the pattern. It
allocates Mats **once** outside the loop and deletes them when streaming stops.

---

## 7. Checklist for the implementation agents

- [ ] Vendor `opencv.js` **4.13.0** and `haarcascade_frontalface_default.xml` from tag **4.13.0** under versioned paths.
- [ ] One loader promise for opencv.js that resolves only when `cv.getBuildInformation` exists and **rejects** on error or timeout.
- [ ] Load the XML with `fetch` → validate → `cv.FS_createDataFile` → `classifier.load()`; check the return value and `.empty()`.
- [ ] Create one `CascadeClassifier` and reuse it. Never create one per photo without deleting it.
- [ ] Grayscale → equalizeHist → detectMultiScale on a downscaled image. Scale the rects back and clamp them to the image bounds.
- [ ] Odd Gaussian kernel sized from the face. Pad the box. Let the user add or remove boxes manually.
- [ ] Every `new cv.Mat` / `RectVector` / `roi()` inside `try { … } finally { x.delete() }`.
- [ ] Use `cv.imread`/`cv.imshow` only on the main thread. In a worker use `matFromImageData` and `ImageData`.
