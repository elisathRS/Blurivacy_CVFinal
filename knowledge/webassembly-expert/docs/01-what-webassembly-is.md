# What WebAssembly is (and why OpenCV.js is fast)

- **Official pages:** https://webassembly.org/ · https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Concepts
- **Read from:** https://github.com/WebAssembly/website/blob/67f129003445791c4e55907a054c8c14cfe4fad5/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/webassembly/guides/concepts/index.md

## What the docs say

webassembly.org lists four design goals:

- **Efficient and fast:** "The Wasm stack machine is designed to be encoded in a size- and load-time-efficient binary format. WebAssembly aims to execute at native speed by taking advantage of common hardware capabilities available on a wide range of platforms."
- **Safe:** "WebAssembly describes a memory-safe, sandboxed execution environment … When embedded in the web, WebAssembly will enforce the same-origin and permissions security policies of the browser."
- **Open and debuggable:** it "is designed to be pretty-printed in a textual format for debugging, testing, experimenting, optimizing, learning, teaching, and writing programs by hand."
- **Part of the open web platform:** "WebAssembly modules will be able to call into and out of the JavaScript context and access browser functionality through the same Web APIs accessible from JavaScript."

MDN Concepts:

- "WebAssembly is a low-level assembly-like language with a compact binary format that runs with near-native performance and provides languages with low-level memory models such as C++ and Rust with a compilation target so that they can run on the web."
- "The basic unit of WebAssembly code is called a module and WebAssembly modules are symmetric in many ways to ES modules."
- On Emscripten: "In addition to a Wasm module, it can also generate the necessary JavaScript 'glue' code for loading and running the module."

## For Blurivacy

- OpenCV's C++ image code (Haar cascade, Gaussian blur) is compiled once to Wasm. The browser runs it at near-native speed, so a 12 MP photo can be processed on the device instead of on a server. That is what makes the privacy promise practical.
- The sandbox means Wasm can only reach what JavaScript hands it. Images still never leave the page unless our JS sends them, and it doesn't.
- `opencv.js` is Emscripten output: the Wasm module (embedded as base64 in the single-file build) plus JS glue that loads it and exposes the `cv` API through Embind.
