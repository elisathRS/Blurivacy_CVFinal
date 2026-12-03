// Runs every runnable example (files named *.check.mjs under knowledge/) and writes
// knowledge/_shared/RESULTS.md with pass/fail and output. Usage: node knowledge/_shared/tools/run-all.mjs [filter]
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { REPO, SHARED, resolveAssets } from './assets.mjs';

const root = path.join(REPO, 'knowledge');
const checks = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
  if (e.name.startsWith('.') || e.name === 'node_modules') continue;
  const p = path.join(d, e.name);
  if (e.isDirectory()) walk(p); else if (e.name.endsWith('.check.mjs')) checks.push(p);
}})(root);
const filter = process.argv[2];
const sel = checks.filter((c) => !filter || c.includes(filter)).sort();
const a = resolveAssets();
const src = fs.existsSync(path.join(SHARED, '.cache/opencv.js.SOURCE')) ? fs.readFileSync(path.join(SHARED, '.cache/opencv.js.SOURCE'), 'utf8').trim() : a.opencvJs;
let out = `# Example run results\n\nRun: ${new Date().toISOString()} · Node ${process.version} · opencv.js from: ${src}\n\n| Example | Result |\n|---|---|\n`;
let details = '';
let failed = 0;
for (const c of sel) {
  const rel = path.relative(REPO, c);
  const r = spawnSync(process.execPath, [c], { cwd: path.dirname(c), encoding: 'utf8', timeout: 300_000 });
  const ok = r.status === 0;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${rel}`);
  out += `| \`${rel}\` | ${ok ? '✅ pass' : '❌ fail'} |\n`;
  details += `\n## ${rel}\n\n\`\`\`text\n${(r.stdout + r.stderr).trim()}\n\`\`\`\n`;
}
if (!filter) fs.writeFileSync(path.join(SHARED, 'RESULTS.md'), out + details);
console.log(`${sel.length - failed}/${sel.length} passed`);
process.exit(failed ? 1 : 0);
