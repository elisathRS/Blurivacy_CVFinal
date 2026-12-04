import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { REPO } from '../../../_shared/tools/assets.mjs';
import { validateTeam } from './validate-team.mjs';

// 1. A planted bad team: each mistake is one the Claude Code docs say makes a file skipped or a field ignored.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'team-'));
const w = (rel, text) => { fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true }); fs.writeFileSync(path.join(tmp, rel), text); };
w('.claude/skills/good-skill/SKILL.md', '---\nname: good-skill\ndescription: "A good skill. Use when testing."\n---\nBody.\n');
w('.claude/skills/long-skill/SKILL.md', `---\nname: long-skill\ndescription: "${'x'.repeat(1500)}"\nwhen_to_use: "${'y'.repeat(100)}"\n---\n`);
w('.claude/skills/manual-only/SKILL.md', '---\nname: manual-only\ndescription: Manual.\ndisable-model-invocation: true\n---\n');
w('.claude/agents/orchestrator.md', '---\nname: orchestrator\ndescription: Runs the team.\ntools: Agent(worker), Read\nskills:\n  - good-skill\n  - long-skill\n  - manual-only\n---\n## Before you answer\nRead knowledge/orchestrator/ first.\n');
w('.claude/agents/worker.md', '---\nname: worker\ndescription: Does work.\ntools: Agent, Read, Edit\ncolor: teal\nmaxturns: 5\nskills: [good-skill, ghost-skill]\n---\nNo knowledge section.\n');
w('.claude/agents/bad-name.md', '---\nname: "team:worker"\ndescription: x\ntools: Read\n---\n');
w('.claude/agents/no-desc.md', '---\nname: no-desc\ntools: Read\n---\n');
w('.claude/agents/late.md', '\n---\nname: late\ndescription: x\n---\n');
w('.claude/agents/broken.md', '---\nname: broken\ndescription: [unclosed\n---\n');
w('.claude/agents/inherit-all.md', '---\nname: inherit-all\ndescription: No tools line.\n---\n');
const bad = validateTeam(tmp);
const expect = [
  /long-skill: description \+ when_to_use is 1601 > 1,536/,
  /manual-only: disable-model-invocation blocks preloading/,
  /worker: color "teal"/,
  /worker: unknown field "maxturns" is silently ignored/,
  /worker: preloads missing skill ghost-skill/,
  /worker: has Agent, but only the orchestrator may spawn/,
  /worker: no "Before you answer"/,
  /invalid name "team:worker"/,
  /no-desc: no description/,
  /late.md: opening --- is not the first line/,
  /broken.md: YAML does not parse/,
  /inherit-all: no tools list/,
  /orchestrator: Agent\(\.\.\.\) allowlist worker ≠ the other agents inherit-all,no-desc,team:worker,worker/,
];
for (const re of expect) {
  assert.ok(bad.problems.some((x) => re.test(x)), `expected a problem matching ${re}\n${bad.problems.join('\n')}`);
}
console.log(`✓ all ${expect.length} planted mistakes are reported (${bad.problems.length} problems in total)`);
fs.rmSync(tmp, { recursive: true, force: true });

// 2. The real Blurivacy team.
const real = validateTeam(REPO);
real.problems.forEach((x) => console.log(`✗ ${x}`));
assert.equal(real.agents, 12);
assert.equal(real.skills, 27);
assert.deepEqual(real.problems, []);
console.log('✓ .claude/: 12 agents and 27 skills parse; skills match the roster matrix; only the orchestrator spawns, and its allowlist is the other 11; every agent has "Before you answer" and a knowledge folder');
