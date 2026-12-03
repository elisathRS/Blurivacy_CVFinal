# Loading a Haar cascade XML file

- **Official pages:** Face Detection using Haar Cascades — https://docs.opencv.org/4.13.0/d2/d99/tutorial_js_face_detection.html · its live demo `js_face_detection.html`
- **Read from:** https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_objdetect/js_face_detection/js_face_detection.markdown, https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_assets/js_face_detection.html, https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_assets/utils.js
- **The file:** https://github.com/opencv/opencv/blob/4.13.0/data/haarcascades/haarcascade_frontalface_default.xml (930,127 bytes at 4.13.0)

## What the docs say

- "OpenCV already contains many pre-trained classifiers for face, eyes, smile etc. Those XML files are stored in opencv/data/haarcascades/ folder."
- `CascadeClassifier.load()` takes a **file name in Emscripten's virtual file system**. The docs' helper downloads the URL and writes it there first:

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

- The demo enables its button only after **both** opencv.js and the XML are ready:

```js
utils.loadOpenCv(() => {
    let faceCascadeFile = 'haarcascade_frontalface_default.xml';
    utils.createFileFromUrl(faceCascadeFile, faceCascadeFile, () => {
        tryIt.removeAttribute('disabled');
    });
});
```

- Then: `let faceCascade = new cv.CascadeClassifier(); faceCascade.load('haarcascade_frontalface_default.xml');`
- `platforms/js/opencv_js.config.py` exports `CascadeClassifier: ['load', 'detectMultiScale2', 'CascadeClassifier', 'detectMultiScale3', 'empty', 'detectMultiScale']`.

## For Blurivacy (verified in `../examples/ex01-load-and-ready/`)

- `load(name)` returns a **boolean**. Check it and `empty()`.
- `FS_createDataFile` fails if the file already exists. Call `cv.FS_unlink('/' + name)` first in a `try`.
- Validate the bytes before using or caching them. The real file starts with a ~2 KB license comment, and `<opencv_storage>` begins at **byte 2131**, so scan the first 4 KB and reject HTML.
- The bytes come from the Cache API (project decision). Fetching the URL is only the fallback.
