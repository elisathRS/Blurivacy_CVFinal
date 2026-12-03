# Netlify deployment engineer — reference notes

`docs.netlify.com` was **not reachable** from the research sandbox. These notes come from Netlify's own
open-source code and docs (the header parser in `netlify/build` @ `329bed7`, the CLI docs in `netlify/cli`
@ `61bbb5c`) and MDN on HTTP caching (`mdn/content` @ `2d85764`). Anything about Netlify's hosted behaviour
that could not be read from source is marked **⚠ verify**, with the `curl` command that settles it (ex03 automates them).

| Note | Covers |
|---|---|
| [01-headers-syntax-and-matching.md](01-headers-syntax-and-matching.md) | `[[headers]]` and `_headers` syntax, path patterns, merging, errors (from the parser source) |
| [02-http-caching.md](02-http-caching.md) | `Cache-Control`: `immutable`, `no-cache`, `must-revalidate`, cache busting |
| [03-netlify-cli-deploy-and-dev.md](03-netlify-cli-deploy-and-dev.md) | `netlify deploy` (draft vs `--prod`, `--dir`), `netlify dev` |
| [04-blurivacy-deploy-config.md](04-blurivacy-deploy-config.md) | The tested `netlify.toml`, the vendor manifest, the release checklist |
