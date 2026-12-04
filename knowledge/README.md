# Knowledge folders — one per agent

Every agent in `.claude/agents/` has its own folder here, and its "Before you answer" section tells it
to read all of it first and prefer it over memory.

- `docs/`: reference notes taken from the official documentation. Every note names its source and
  links to it. Quotes are exact; anything we measured ourselves is marked as verified, with the example
  that proves it.
- `examples/`: small, correct worked examples that show what good looks like. Every example has a
  `*.check.mjs` that runs it and fails if it is wrong.

| Agent | Notes | Examples | Main sources |
|---|---|---|---|
| [orchestrator](orchestrator/) | 4 | 2 | Claude Code docs: Subagents |
| [meta-agent](meta-agent/) | 4 | 2 | Claude Code docs: Subagents, Skills |
| [opencvjs-expert](opencvjs-expert/) | 9 | 3 | docs.opencv.org 4.13.0 (OpenCV.js tutorials and API) |
| [webassembly-expert](webassembly-expert/) | 6 | 3 | webassembly.org, MDN WebAssembly and Web Workers, Emscripten |
| [indexeddb-expert](indexeddb-expert/) | 9 | 3 | MDN IndexedDB API, Storage quotas, Cache API; Chrome DevTools IndexedDB page |
| [ui-designer-apple-liquid-glass](ui-designer-apple-liquid-glass/) | 8 | 2 | Apple Human Interface Guidelines; MDN CSS; WCAG 2.2 |
| [ux-designer-apple-hig](ux-designer-apple-hig/) | 8 | 3 | Apple Human Interface Guidelines; WCAG 2.2 |
| [frontend-engineer](frontend-engineer/) | 6 | 3 | MDN (ES modules, createImageBitmap, getUserMedia, templates, object URLs) |
| [qa-test-engineer](qa-test-engineer/) | 6 | 3 | Playwright docs, axe-core, MDN |
| [privacy-security-reviewer](privacy-security-reviewer/) | 6 | 3 | MDN (CSP, Permissions-Policy, secure contexts), OWASP, CIPA Exif standard |
| [netlify-deployment-engineer](netlify-deployment-engineer/) | 4 | 3 | Netlify docs and CLI docs, `@netlify/headers-parser` source, MDN Cache-Control |
| [technical-writer](technical-writer/) | 4 | 3 | MDN writing style guide, GitHub Docs, OpenCV docs |

`_shared/` holds the test fixtures and the tools the checks use (see [_shared/README.md](_shared/README.md)).
The last full run is in [_shared/RESULTS.md](_shared/RESULTS.md).

## Run the examples

Node 20+ and the pre-installed Chromium/Playwright are needed. First fetch the test assets (opencv.js,
the Haar XML and three test-only npm packages) into the git-ignored `_shared/.cache/`:

```bash
node knowledge/_shared/tools/fetch-assets.mjs
```

Then run every check and write `_shared/RESULTS.md`:

```bash
node knowledge/_shared/tools/run-all.mjs
```

Run one agent's examples by passing a filter:

```bash
node knowledge/_shared/tools/run-all.mjs indexeddb-expert
```

Once `public/vendor/opencv/4.13.0/opencv.js` and `public/models/opencv-4.13.0/…xml` are vendored, the
checks use those files instead of the cache. The research environment could only download the 4.12.0
build (same format), so re-run everything once 4.13.0 is vendored.
