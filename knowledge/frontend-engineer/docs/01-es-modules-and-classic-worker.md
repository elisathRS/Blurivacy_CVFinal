# ES modules (and why the worker stays classic)

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules · https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/javascript/guide/modules/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/web_workers_api/using_web_workers/index.md

## What the docs say

- Modules "are automatically in strict mode, and you can only use `import` and `export` statements in modules."
- "The file extension doesn't matter on the web—JavaScript is identified by the `Content-Type` header, and modules are identified by the `type="module"` attribute in the `<script>` tag."
- "Most servers automatically set the correct type for `.js` files, but some don't for `.mjs` files."
- The guide's examples need a local server: "start a local server and visit the `index.html` file" (modules are fetched with CORS, so `file://` fails).
- Workers: `importScripts()` "is done synchronously; importScripts() does not return until all the scripts have been loaded and executed."

## For Blurivacy

- Page code: `<script type="module" src="js/app.js">` plus plain `.js` modules (`db.js`, `cv-client.js`, `ui/*.js`). No bundler and no build step.
- `cv-worker.js` is a **classic** worker (`new Worker('cv-worker.js')`, no `{type:'module'}`) because opencv.js is a UMD script loaded with `importScripts()`.
- Use `.js`, not `.mjs`, so every static host serves `text/javascript`.
- Test with a server (`npx serve public`, or `knowledge/_shared/tools/static-server.mjs`), never `file://`.
