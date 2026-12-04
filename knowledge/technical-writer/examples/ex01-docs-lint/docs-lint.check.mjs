import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assert } from '../../../_shared/tools/browser.mjs';
import { lint, lintFile } from './docs-lint.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(here, '../../../..');
const bad = lintFile(path.join(here, 'bad.fixture.md')).map((p) => p.msg);
console.log('  fixture:', bad.join(' | '));
for (const expect of ['heading jumps from h1 to h4', 'code block without a language', 'shell prompt', 'bash block holds 2 commands', 'non-descriptive link text', 'broken relative link nope.md', 'missing anchor #no-such-heading'])
  assert(bad.some((m) => m.includes(expect)), `catches: ${expect}`);
for (const dir of ['knowledge', 'docs']) {
  const { files, problems } = lint([path.join(REPO, dir)].filter(Boolean));
  const real = problems;
  for (const p of real) console.log(`    ${path.relative(REPO, p.file)}:${p.line} ${p.msg}`);
  assert(real.length === 0, `${dir}/: ${files} Markdown files, 0 problems`);
}
// The README template's links must resolve once it is copied to the repo root.
const { lintFile: lf } = await import('./docs-lint.mjs');
const fs = await import('node:fs');
const tmp = path.join(REPO, '.README.lint-tmp.md');
fs.copyFileSync(path.join(here, '../ex02-readme-skeleton/README.example.md'), tmp);
try {
  const broken = lf(tmp).filter((p) => /broken/.test(p.msg)).map((p) => p.msg.replace('broken relative link ', ''));
  console.log(`  i README template at the repo root: links to ${broken.join(', ') || 'nothing'} do not exist yet (the writer creates them)`);
  assert(broken.every((l) => ['docs/help.md', 'docs/troubleshooting.md'].includes(l)), 'README template: every other link resolves from the repo root (docs/README.md exists)');
} finally { fs.rmSync(tmp); }
