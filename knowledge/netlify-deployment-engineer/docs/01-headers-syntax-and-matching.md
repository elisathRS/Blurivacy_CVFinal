# Custom headers: syntax, matching and merging (from Netlify's parser)

- **Official page:** https://docs.netlify.com/manage/routing/headers/ (⚠ not readable from the sandbox)
- **Read from:** https://github.com/netlify/build/blob/329bed7785e83a55a9d13be37b224fa40aa486f3/packages/headers-parser/README.md · https://github.com/netlify/build/blob/329bed7785e83a55a9d13be37b224fa40aa486f3/packages/headers-parser/src/for_regexp.ts · https://github.com/netlify/build/blob/329bed7785e83a55a9d13be37b224fa40aa486f3/packages/headers-parser/src/merge.ts · https://github.com/netlify/build/blob/329bed7785e83a55a9d13be37b224fa40aa486f3/packages/headers-parser/src/line_parser.ts · https://github.com/netlify/build/blob/329bed7785e83a55a9d13be37b224fa40aa486f3/packages/headers-parser/src/netlify_config_parser.ts (run as the published `@netlify/headers-parser@10.1.1` in the examples)

## What the source says

- README: the package "Parses headers rules from both `_headers` and `netlify.toml` and normalizes them to an array of objects": `{ for, values, forRegExp }`.
- Path patterns (`for_regexp`): a `:placeholder` segment "Matches everything up to a /"; a "Standalone catch-all wildcard like `/segment/*`", where "the whole part is optional"; a non-standalone `*` inside a segment matches anything. Matching is case-insensitive and allows a trailing slash (`^/…/?$`, flags `iu`).
- Merging (`merge`): "If the same path is specified in both, their headers are merged. If the same path and header is specified both in `netlify.toml` and `_headers`, the one in `netlify.toml` is used (i.e. overrides, does not concatenate)." "If the same header is specified twice in the same place for the same path, it is concatenated as a comma-separated list string."
- `_headers` errors are reported, e.g. "Path should come before header 'Cache-Control'".

## Verified (examples/ex01)

- The proposed `netlify.toml` and the equivalent `_headers` parse to identical rules (6 rules, 0 errors).
- `for = "/index.html"` does **not** match `/`. The home page needs its own `for = "/"` rule.
- Different paths are **separate rules**; several can match one URL (`/*` and `/vendor/*` both match opencv.js). How the CDN combines the same header from two matching rules is not in the parser (⚠ verify with `curl -I`), so the config never puts `Cache-Control` in two rules that can match the same URL. ex01 checks this.
