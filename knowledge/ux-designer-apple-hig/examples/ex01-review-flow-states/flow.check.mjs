// Mechanical checks that encode HIG rules: no dead ends, every wait is bounded and explained, every error is recoverable.
import fs from 'node:fs';
import { assert } from '../../../_shared/tools/browser.mjs';
const flow = JSON.parse(fs.readFileSync(new URL('./flow.json', import.meta.url)));
const S = flow.states, names = Object.keys(S);
const targets = names.flatMap((n) => Object.values(S[n].on));
assert(targets.every((t) => t in S), 'every transition points at a defined state');
const seen = new Set([flow.initial]); const queue = [flow.initial];
while (queue.length) for (const t of Object.values(S[queue.shift()].on)) if (!seen.has(t)) { seen.add(t); queue.push(t); }
assert(seen.size === names.length, `all ${names.length} states are reachable from "${flow.initial}"`);
// Every state can get back to the library (no trap).
const back = (n, v = new Set()) => n === 'library' || (!v.has(n) && (v.add(n), Object.values(S[n].on).some((t) => back(t, v))));
assert(names.every((n) => back(n)), 'from every state there is a path back to the library (no dead ends)');
const asyncs = names.filter((n) => S[n].async);
assert(asyncs.every((n) => 'TIMEOUT' in S[n].on && Object.keys(S[n].on).some((e) => /ERROR|DENIED|QUOTA/.test(e))), `every async state (${asyncs.join(', ')}) has a TIMEOUT and an error exit (no endless spinner)`);
assert(asyncs.every((n) => S[n].status && !/^loading$/i.test(S[n].status)), 'every async state has specific status text (HIG: avoid vague terms like "loading")');
const lossy = ['decoding', 'detecting'];
assert(lossy.every((n) => 'CANCEL' in S[n].on), 'long, side-effect-free stages can be cancelled (HIG: let people halt processing)');
const errors = names.filter((n) => S[n].error);
assert(errors.every((n) => Object.keys(S[n].on).some((e) => /RETRY|UPLOAD|ADD_BY_HAND|MANAGE/.test(e))), `every error state (${errors.length}) offers a way to recover, not just "OK"`);
assert(errors.every((n) => /\.$/.test(S[n].sees) && !/error occurred|failed to|exception/i.test(S[n].sees)), 'error copy is plain sentences without jargon');
assert(!names.some((n) => /confirm_delete_one/.test(n)) && S.viewer.on.DELETE === 'library', 'deleting one photo goes straight through (undo instead of an alert)');
