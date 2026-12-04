import assert from 'node:assert/strict';
import fs from 'node:fs';
import { planWaves } from './plan.mjs';

const tasks = JSON.parse(fs.readFileSync(new URL('./blurivacy-tasks.json', import.meta.url)));
const waves = planWaves(tasks);
waves.forEach((w, i) => console.log(`W${i + 1}: ${w.join(' ∥ ')}`));
// The four default waves from task-planning-and-integration.
assert.deepEqual(waves, [
  ['flows', 'pipeline', 'worker', 'db'],
  ['visual', 'shell'],
  ['tests', 'privacy', 'deploy'],
  ['docs'],
]);
console.log('✓ the Blurivacy graph gives W1 Wren ∥ CV ∥ Wasm ∥ IDB, W2 Sable ∥ FE, W3 QA ∥ privacy ∥ deploy, W4 writer');

const t = (id, owner, deps = [], files = []) => ({ id, owner, deps, files });
assert.throws(() => planWaves([t('a', 'qa-test-engineer', ['b']), t('b', 'qa-test-engineer', ['a'])]), /cycle/);
console.log('✓ a dependency cycle is rejected');
assert.throws(() => planWaves([t('a', 'opencvjs-expert', [], ['public/cv-worker.js']), t('b', 'webassembly-expert', [], ['public/cv-worker.js'])]), /both write public\/cv-worker.js/);
console.log('✓ two parallel tasks writing the same file are rejected (sequence them or give the file one owner)');
assert.throws(() => planWaves([t('a', 'backend-engineer')]), /unknown owner/);
console.log('✓ an owner outside the roster is rejected (no servers, so no backend agent)');
assert.throws(() => planWaves([t('a', 'qa-test-engineer', ['ghost'])]), /unknown dependency/);
console.log('✓ a missing dependency is rejected');
