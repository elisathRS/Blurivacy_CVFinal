// SHA-256 manifest for vendored files (public/vendor, public/models).
//   node vendor-manifest.mjs build  <publicDir>   → writes <publicDir>/vendor-manifest.json
//   node vendor-manifest.mjs verify <publicDir>   → exit 1 if a file changed, is missing, or is unlisted
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const DIRS = ['vendor', 'models'];
const sha256 = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
function list(pub) {
  const out = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p) : out.push(p); } };
  for (const d of DIRS) if (fs.existsSync(path.join(pub, d))) walk(path.join(pub, d));
  return out.map((p) => path.relative(pub, p).split(path.sep).join('/')).sort();
}
export function build(pub) {
  const files = Object.fromEntries(list(pub).map((f) => [f, { sha256: sha256(path.join(pub, f)), bytes: fs.statSync(path.join(pub, f)).size }]));
  const manifest = { algorithm: 'sha256', files };
  fs.writeFileSync(path.join(pub, 'vendor-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  return manifest;
}
export function verify(pub) {
  const { files } = JSON.parse(fs.readFileSync(path.join(pub, 'vendor-manifest.json'), 'utf8'));
  const problems = [];
  for (const [f, { sha256: want }] of Object.entries(files)) {
    if (!fs.existsSync(path.join(pub, f))) problems.push(`missing: ${f}`);
    else if (sha256(path.join(pub, f)) !== want) problems.push(`changed: ${f}`);
  }
  for (const f of list(pub)) if (!(f in files)) problems.push(`unlisted: ${f}`);
  return problems;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, pub = 'public'] = process.argv.slice(2);
  if (cmd === 'build') { const m = build(pub); console.log(`manifest: ${Object.keys(m.files).length} files`); }
  else if (cmd === 'verify') { const p = verify(pub); console.log(p.length ? p.join('\n') : 'all vendored files match'); process.exit(p.length ? 1 : 0); }
  else { console.error('usage: vendor-manifest.mjs build|verify <publicDir>'); process.exit(2); }
}
