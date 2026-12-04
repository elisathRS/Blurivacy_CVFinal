// Checks the README against GitHub's "About READMEs" list and the project's privacy promise.
import fs from 'node:fs';
import { assert } from '../../../_shared/tools/browser.mjs';
const md = fs.readFileSync(new URL('./README.example.md', import.meta.url), 'utf8');
const h2 = [...md.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
for (const [need, re] of [['What the project does', /^What it does/], ['Why the project is useful', /^Why/], ['How users can get started', /^Get started/], ['Where users can get help', /^Get help/], ['Who maintains and contributes', /^Who maintains/]])
  assert(h2.some((h) => re.test(h)), `covers GitHub's "${need}" (heading "${h2.find((h) => re.test(h))}")`);
const intro = md.split('\n## ')[0];
assert(/Nothing is uploaded/.test(intro) && /never saved/.test(intro), 'the privacy promise is in the opening paragraph, before the first heading (MDN: descriptive introduction)');
assert(!/\b(simply|just|easy|obviously)\b/i.test(md), 'no minimising words ("simply", "just", "easy")');
assert(h2.every((h) => h === h[0] + h.slice(1).toLowerCase() || /OpenCV|GitHub/.test(h)), 'headings in sentence case');
