import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { frontmatter, validateTeam } from '../ex01-team-validator/validate-team.mjs';

const here = path.dirname(new URL(import.meta.url).pathname);
const agentText = fs.readFileSync(path.join(here, 'accessibility-auditor.agent.example.md'), 'utf8');
const skillText = fs.readFileSync(path.join(here, 'exif-orientation/SKILL.example.md'), 'utf8');

// Put both into a throw-away team with a minimal orchestrator and the skills they reference.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'good-'));
const w = (rel, text) => { fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true }); fs.writeFileSync(path.join(tmp, rel), text); };
w('.claude/agents/accessibility-auditor.md', agentText);
w('.claude/agents/orchestrator.md', '---\nname: orchestrator\ndescription: Runs the team.\ntools: Agent(accessibility-auditor), Read\nskills: [exif-orientation]\n---\n## Before you answer\nRead knowledge/orchestrator/ first.\n');
w('.claude/skills/exif-orientation/SKILL.md', skillText);
w('.claude/skills/accessibility/SKILL.md', '---\nname: accessibility\ndescription: stub\n---\n');
for (const a of ['accessibility-auditor', 'orchestrator']) for (const d of ['docs', 'examples']) fs.mkdirSync(path.join(tmp, 'knowledge', a, d), { recursive: true });
const r = validateTeam(tmp);
assert.deepEqual(r.problems, [], r.problems.join('\n'));
console.log('✓ the agent and the skill pass every rule of the team validator');
fs.rmSync(tmp, { recursive: true, force: true });

const agent = frontmatter(agentText);
const tools = agent.data.tools.split(',').map((s) => s.trim());
assert.ok(!tools.includes('Edit') && !tools.includes('Write') && !tools.some((t) => t.startsWith('Agent')));
console.log('✓ the reviewer is read-only (no Edit, Write or Agent), as its prompt says');
assert.match(agent.data.description, /Use (after|when)/);
assert.match(agent.body, /^## Before you answer$/m);
assert.match(agent.body, /Needs from others/);
console.log('✓ its description says when to delegate; its body has "Before you answer" and the hand-off report');

const skill = frontmatter(skillText);
const listing = `${skill.data.description} ${skill.data.when_to_use}`;
assert.ok(listing.length <= 1536, `${listing.length}`);
assert.ok(skill.body.split('\n').length < 40, 'SKILL.md stays short: its full text is injected into every agent that preloads it');
for (const ref of skill.body.match(/knowledge\/[a-z0-9/-]+/g)) {
  assert.ok(fs.existsSync(path.join(here, '../../../..', ref)), `${ref} exists`);
}
console.log(`✓ the skill's listing is ${listing.length}/1,536 characters, it is short, and every knowledge/ path it cites exists`);
