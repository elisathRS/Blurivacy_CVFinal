import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkDelegation, parseHandoff } from './handoff.mjs';

const read = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
assert.ok(checkDelegation(read('./delegation.example.md')));
console.log('✓ the delegation prompt has all seven fields and asks for a hand-off report');
assert.throws(() => checkDelegation('Task: fix it\nReturn: a hand-off report'), /missing: Owner skill, Inputs, Allowed files, Do not touch, Acceptance/);
console.log('✓ a vague prompt ("fix it") is rejected: a subagent starts with a fresh context and needs the inputs');

const h = parseHandoff(read('./handoff.example.md'));
assert.equal(h.from, 'indexeddb-expert');
assert.equal(h.status, 'done');
assert.deepEqual(h.needs.map((n) => n.to), ['frontend-engineer', 'qa-test-engineer']);
for (const n of h.needs) console.log(`  route → ${n.to}: ${n.what}`);
console.log('✓ the hand-off parses and its two needs route to frontend-engineer and qa-test-engineer');

const bad = read('./handoff.example.md').replace('Status: done', 'Status: mostly done');
assert.throws(() => parseHandoff(bad), /bad status/);
const unroutable = read('./handoff.example.md').replace('frontend-engineer: write', 'backend: write');
assert.throws(() => parseHandoff(unroutable), /cannot route/);
const noVerify = read('./handoff.example.md').replace(/^How to verify:.*$/m, '');
assert.throws(() => parseHandoff(noVerify), /missing: How to verify/);
console.log('✓ a bad status, an unroutable need and a missing "How to verify" are all rejected');
