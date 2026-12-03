# Loading opencv.js and knowing when it is ready

- **Official page:** Using OpenCV.js — https://docs.opencv.org/4.13.0/d0/d84/tutorial_js_usage.html (index: https://docs.opencv.org/4.13.0/d5/d10/tutorial_js_root.html)
- **Read from:** https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_setup/js_usage/js_usage.markdown and https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_assets/utils.js

## What the docs say

- Where to get it: "You can get a copy of `opencv.js` from `opencv-{VERSION_NUMBER}-docs.zip` in each release, or simply download the prebuilt script from the online documentations at `https://docs.opencv.org/{VERSION_NUMBER}/opencv.js` [...] Use `4.x` if you want the latest build." For Blurivacy that means **`https://docs.opencv.org/4.13.0/opencv.js`**, pinned and never `4.x`.
- "It is a better practice to use a local web server to host the index.html."
- Synchronous include: `<script src="opencv.js" type="text/javascript"></script>`
- Asynchronous include: "You may want to load `opencv.js` asynchronously by `async` attribute in <script> tag. To be notified when `opencv.js` is ready, you can register a callback to `onload` attribute."
- "Once `opencv.js` is ready, you can access OpenCV objects and functions through `cv` object. **The promise-typed `cv` object should be unwrap with `await` operator.**"
- The full example defines `Module.onRuntimeInitialized` (Emscripten) to flip a status label, and uses `cv = (cv instanceof Promise) ? await cv : cv;` before `cv.imread`.

```html
<script type="text/javascript">
imgElement.onload = async function() {
  cv = (cv instanceof Promise) ? await cv : cv;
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

## The official loader (`Utils.loadOpenCv` in utils.js)

It handles three shapes of `cv`: already initialised (`cv.getBuildInformation` exists), a Promise (`cv = await cv`), or a module that still needs `cv['onRuntimeInitialized']`. It also reports `'Failed to load ' + OPENCV_URL` on the script's `error` event.

## How the build behaves (from the build files at 4.13.0)

- `modules/js/CMakeLists.txt`: `-s MODULARIZE=1 -s EXPORT_NAME="'cv'"`, `-s TOTAL_MEMORY=128MB -s WASM_MEM_MAX=1GB -s ALLOW_MEMORY_GROWTH=1`, `-s FORCE_FILESYSTEM=1`.
- `platforms/js/build_js.py`: WebAssembly by default, `-s SINGLE_FILE=1` unless `--disable_single_file`, so the `.wasm` is embedded in `opencv.js`.
- `modules/js/src/make_umd.py`: a UMD wrapper sets `root.cv = factory()` for `window` **and** Web Workers (`typeof importScripts === 'function'`).

## For Blurivacy

- Ready = `cv` resolved **and** `cv.Mat` usable. Resolve your own promise with a wrapper `{ cv }`, never with the module object itself (see [09-verified-pitfalls.md](09-verified-pitfalls.md)).
- Always reject on script `error` and on a timeout. Verified loader: `../examples/ex01-load-and-ready/`.
