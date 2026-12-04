// Every numbered citation in the report section has a reference, every reference is cited, and the
// troubleshooting entry follows the symptom → cause → fix → developer-detail pattern.
import fs from 'node:fs';
import { assert } from '../../../_shared/tools/browser.mjs';
const rep = fs.readFileSync(new URL('./report-section.example.md', import.meta.url), 'utf8');
const [body, refs] = rep.split('### References');
const cited = new Set([...body.matchAll(/\[(\d+(?:,\s*\d+)*)\]/g)].flatMap((m) => m[1].split(/,\s*/).map(Number)));
const listed = [...refs.matchAll(/^(\d+)\. /gm)].map((m) => +m[1]);
assert([...cited].every((n) => listed.includes(n)), `every citation [${[...cited].sort().join(', ')}] has a reference`);
assert(listed.every((n) => cited.has(n)), `every reference (${listed.length}) is cited in the text`);
assert(refs.split('\n').filter((l) => /^\d+\. /.test(l)).every((l) => /https:\/\//.test(l)), 'every reference has a link');
assert(/replace them with the full test set/.test(body.replace(/\s+/g, ' ')), 'numbers from a small example set are flagged as provisional');
const ts = fs.readFileSync(new URL('./troubleshooting-entry.example.md', import.meta.url), 'utf8');
const order = ['**What you see:**', '**Why it happens:**', '**Fix it:**', '**For developers:**'].map((s) => ts.indexOf(s));
assert(order.every((i, k) => i > 0 && (k === 0 || i > order[k - 1])), 'troubleshooting entry: symptom → cause → numbered fix → developer detail');
assert(/deletes your saved photos/.test(ts), 'a destructive fix (Clear site data) warns about data loss before the person does it');
