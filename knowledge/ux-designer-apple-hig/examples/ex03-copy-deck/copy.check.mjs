// Lints the copy deck against the HIG Writing / Alerts / Progress rules, so wording stays consistent as it grows.
import fs from 'node:fs';
import { assert } from '../../../_shared/tools/browser.mjs';
const { strings } = JSON.parse(fs.readFileSync(new URL('./copy.json', import.meta.url)));
const all = Object.entries(strings);
const of = (k) => all.filter(([, s]) => s.kind === k);
const VERBS = /^(Upload|Take|Add|Save|Discard|Undo|Delete|Cancel|Try|Retry|Keep|Close|Allow|Share|Reset|Manage)\b/;
const titleCase = (t) => t.split(' ').every((w) => /^[A-Z{]/.test(w) || /^(a|an|the|to|of|in|on|for|and|or)$/.test(w));
// One word per concept (Wren's glossary) and no developer words.
const BANNED = /\b(image|picture|gallery|anonymi[sz]e|mask|IndexedDB|Wasm|WebAssembly|quota|cascade|classifier|ROI|error occurred|failed to|invalid|oops)\b/i;

assert(of('button').every(([, s]) => VERBS.test(s.text) && titleCase(s.text) && s.text.split(' ').length <= 3),
  `all ${of('button').length} buttons start with a verb, use title case and have ≤ 3 words (HIG Writing: "Be action oriented")`);
assert(of('alertButton').every(([, s]) => s.text.split(' ').length <= 2),
  'alert buttons are one or two words (HIG Alerts: "Aim for a one- or two-word title")');
assert(of('alertTitle').every(([, s]) => s.text.length <= 60), 'alert titles are short enough for one or two lines');
assert(of('status').every(([, s]) => !/^(loading|please wait|processing)\b/i.test(s.text)),
  'no vague progress text (HIG Progress indicators: "Avoid vague terms like loading")');
assert(of('error').every(([, s]) => /[.]$/.test(s.text) && /\b(can|try|delete|still|wasn't|again)\b/i.test(s.text)),
  'every error is a full sentence that says what happened and what to do next');
const bad = all.filter(([, s]) => BANNED.test(s.text));
assert(bad.length === 0, `no banned or developer words (glossary: photo, blur, library, face box)${bad.length ? ': ' + bad.map(([k]) => k) : ''}`);
assert(all.every(([, s]) => !/!/.test(s.text)), 'no exclamation marks: calm, neutral tone');
assert(strings['library.empty.promise'].text.includes('on your device') && /never saved/.test(strings['library.empty.promise'].text),
  'the privacy promise is stated plainly where people start (HIG Privacy: "Be transparent")');
// Prove the linter bites: a known-bad string must fail.
const sample = 'Oops! An error occurred while loading the image';
assert(BANNED.test(sample), `the linter rejects a typical bad string ("${sample}")`);
