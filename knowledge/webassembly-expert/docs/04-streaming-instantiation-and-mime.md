# Streaming instantiation and the `application/wasm` MIME type

- **Official pages:** https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Loading_and_running · https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/instantiateStreaming_static · https://webassembly.github.io/spec/web-api/ · IANA registration in the same spec
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/webassembly/guides/loading_and_running/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/webassembly/reference/javascript_interface/instantiatestreaming_static/index.md · https://github.com/WebAssembly/spec/blob/4be0857b2e017869ed4c1e7e834a08bdada5caf8/document/web-api/index.bs

## What the docs say

MDN, Loading and running:

- "The older WebAssembly.compile/WebAssembly.instantiate methods require you to create an ArrayBuffer containing your WebAssembly module binary after fetching the raw bytes."
- "The newer WebAssembly.compileStreaming/WebAssembly.instantiateStreaming methods are a lot more efficient — they perform their actions directly on the raw stream of bytes coming from the network, cutting out the need for the ArrayBuffer step."

```js
WebAssembly.instantiateStreaming(fetch("simple.wasm"), importObject).then(
  (obj) => obj.instance.exports.exported_func(),
);
```

MDN, `instantiateStreaming()`: it "is the most efficient, optimized way to load Wasm code." Exceptions: "If the response has an incorrect MIME type (instead of `application/wasm`), the promise rejects with a TypeError."

WebAssembly Web API spec, *process a response*:

1. Get `Content-Type`. "If |mimeType| is null, reject … with a TypeError."
2. "Remove all HTTP tab or space byte from the start and end of |mimeType|."
3. "If |mimeType| is not a byte-case-insensitive match for `application/wasm`, reject … with a TypeError." **"Note: extra parameters are not allowed, including the empty `application/wasm;`."**
4. "If |response| is not CORS-same-origin, reject … with a TypeError."
5. "If |response|'s status is not an ok status, reject … with a TypeError."

## Verified in Chromium (examples/ex02)

| Content-Type served | `instantiateStreaming` |
|---|---|
| `application/wasm` | succeeds |
| `application/octet-stream` | `TypeError: … Incorrect response MIME type. Expected 'application/wasm'.` |
| `application/wasm; charset=utf-8` | `TypeError` |
| `application/wasm;` | `TypeError` |

The fallback `fetch → arrayBuffer() → WebAssembly.instantiate(bytes)` works with any type. Emscripten does exactly this and logs `wasm streaming compile failed … falling back to ArrayBuffer instantiation`.

## For Blurivacy

- The official **single-file** opencv.js embeds the Wasm as base64, so it never fetches a `.wasm` file and the MIME rule doesn't apply to it. The rule matters only if we ever ship a split build (`opencv_js.wasm`).
- If we do: serve `.wasm` as exactly `Content-Type: application/wasm` with no charset, from our own origin, with a 200 status. A Netlify rule that adds `; charset=utf-8` to every type would silently disable streaming compilation.
- Verify the header with `curl -sI …/opencv_js.wasm | grep -i content-type`.
