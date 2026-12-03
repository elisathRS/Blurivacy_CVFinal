// Parses netlify.toml / _headers with Netlify's own parser (@netlify/headers-parser, from netlify/build) and
// answers "which headers does this path get?" by applying every rule whose forRegExp matches.
import { createRequire } from 'node:module';
import path from 'node:path';
import { CACHE } from '../../../_shared/tools/assets.mjs';
export async function loadParser() {
  const p = createRequire(path.join(CACHE, 'package.json')).resolve('@netlify/headers-parser');
  return (await import(p)).parseAllHeaders;
}
export async function parse({ toml, headersFile }) {
  const parseAllHeaders = await loadParser();
  return parseAllHeaders({ netlifyConfigPath: toml, headersFiles: headersFile ? [headersFile] : [], configHeaders: [], minimal: false });
}
// Rules matching a path, in file order. Netlify applies all of them (⚠ verify the exact combining on a deploy with curl -I).
export function matching(rules, urlPath) { return rules.filter((r) => r.forRegExp.test(urlPath)); }
export function headersFor(rules, urlPath) {
  const out = {};
  for (const r of matching(rules, urlPath)) for (const [k, v] of Object.entries(r.values)) (out[k.toLowerCase()] ??= []).push(v);
  return out;                                              // header → list of values from each matching rule
}
