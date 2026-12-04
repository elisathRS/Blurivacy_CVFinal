// Validates a team of Claude Code subagents and skills against the Claude Code docs' rules and the
// Blurivacy roster. Usage: node validate-team.mjs [repoRoot]   (prints problems, exits 1 if any)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { CACHE } from '../../../_shared/tools/assets.mjs';

const YAML = createRequire(path.join(CACHE, 'package.json'))('yaml');

export const ID_TO_AGENT = {
  ORC: 'orchestrator', META: 'meta-agent', CV: 'opencvjs-expert', WASM: 'webassembly-expert',
  IDB: 'indexeddb-expert', SABLE: 'ui-designer-apple-liquid-glass', WREN: 'ux-designer-apple-hig',
  FE: 'frontend-engineer', QA: 'qa-test-engineer', SEC: 'privacy-security-reviewer',
  OPS: 'netlify-deployment-engineer', DOC: 'technical-writer',
};
const COLORS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'cyan'];
const AGENT_FIELDS = ['name', 'description', 'tools', 'disallowedTools', 'model', 'permissionMode', 'maxTurns',
  'autoCompactWindow', 'skills', 'mcpServers', 'hooks', 'memory', 'background', 'omitClaudeMd', 'effort',
  'isolation', 'color', 'initialPrompt', 'experimental'];

// Mirrors "Subagent files Claude Code skips": frontmatter must open on line 1 and parse as YAML.
export function frontmatter(text) {
  if (!text.startsWith('---\n')) return { error: 'opening --- is not the first line' };
  const end = text.indexOf('\n---', 4);
  if (end < 0) return { error: 'no closing ---' };
  try { return { data: YAML.parse(text.slice(4, end)) ?? {}, body: text.slice(end + 4) }; }
  catch (e) { return { error: `YAML does not parse: ${e.message.split('\n')[0]}` }; }
}

const list = (v) => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(/,(?![^(]*\))/) : []).map((s) => String(s).trim()).filter(Boolean);

// Roster matrix rows look like: | `skill` | what | **CV**, WASM, FE |
export function rosterMatrix(rosterText) {
  const m = new Map();
  for (const line of rosterText.split('\n')) {
    const r = line.match(/^\| `([a-z0-9-]+)` \|.*\| ([*A-Z, ]+) \|$/);
    if (!r) continue;
    const ids = r[2].replace(/\*/g, '').split(',').map((s) => s.trim());
    for (const id of ids) {
      if (!ID_TO_AGENT[id]) throw new Error(`roster: unknown ID ${id} for ${r[1]}`);
      if (!m.has(ID_TO_AGENT[id])) m.set(ID_TO_AGENT[id], new Set());
      m.get(ID_TO_AGENT[id]).add(r[1]);
    }
  }
  return m;
}

export function validateTeam(root, { requireKnowledge = true } = {}) {
  const problems = [];
  const p = (msg) => problems.push(msg);
  const agentsDir = path.join(root, '.claude/agents');
  const skillsDir = path.join(root, '.claude/skills');
  const skills = new Map();
  for (const d of fs.readdirSync(skillsDir)) {
    const f = path.join(skillsDir, d, 'SKILL.md');
    if (!fs.existsSync(f)) { p(`skill ${d}: no SKILL.md`); continue; }
    const fm = frontmatter(fs.readFileSync(f, 'utf8'));
    if (fm.error) { p(`skill ${d}: ${fm.error}`); continue; }
    const name = fm.data.name ?? d;
    if (name !== d) p(`skill ${d}: name "${name}" differs from its folder`);
    if (!/^[a-z0-9-]+$/.test(name)) p(`skill ${d}: name should be lowercase letters, digits and hyphens`);
    const listing = `${fm.data.description ?? ''}${fm.data.when_to_use ? ` ${fm.data.when_to_use}` : ''}`;
    if (!fm.data.description) p(`skill ${d}: no description`);
    if (listing.length > 1536) p(`skill ${d}: description + when_to_use is ${listing.length} > 1,536 characters`);
    if (fm.data['disable-model-invocation'] === true) p(`skill ${d}: disable-model-invocation blocks preloading into agents`);
    skills.set(d, fm.data);
  }

  const roster = fs.existsSync(path.join(root, 'docs/expert-roster.md'))
    ? rosterMatrix(fs.readFileSync(path.join(root, 'docs/expert-roster.md'), 'utf8')) : null;
  const agents = new Map();
  for (const f of fs.readdirSync(agentsDir).filter((x) => x.endsWith('.md'))) {
    const fm = frontmatter(fs.readFileSync(path.join(agentsDir, f), 'utf8'));
    if (fm.error) { p(`agent ${f}: ${fm.error} (Claude Code skips it)`); continue; }
    const a = fm.data;
    if (!a.name) { p(`agent ${f}: no name (treated as documentation)`); continue; }
    if (a.name.startsWith('-') || a.name.includes(':') || a.name.length > 256) p(`agent ${f}: invalid name "${a.name}" (skipped)`);
    if (!a.description) p(`agent ${a.name}: no description (skipped)`);
    for (const k of Object.keys(a)) if (!AGENT_FIELDS.includes(k)) p(`agent ${a.name}: unknown field "${k}" is silently ignored`);
    if (a.color && !COLORS.includes(a.color)) p(`agent ${a.name}: color "${a.color}" is not one of ${COLORS.join(', ')}`);
    if (a.tools === undefined) p(`agent ${a.name}: no tools list, so it inherits every tool including Agent`);
    const sk = list(a.skills);
    if (new Set(sk).size > 32) p(`agent ${a.name}: only the first 32 skills are preloaded`);
    for (const s of sk) if (!skills.has(s)) p(`agent ${a.name}: preloads missing skill ${s}`);
    if (requireKnowledge) {
      if (!/^## Before you answer$/m.test(fm.body) || !fm.body.includes(`knowledge/${a.name}/`)) p(`agent ${a.name}: no "Before you answer" section pointing at knowledge/${a.name}/`);
      if (!fs.existsSync(path.join(root, 'knowledge', a.name, 'docs')) || !fs.existsSync(path.join(root, 'knowledge', a.name, 'examples'))) p(`agent ${a.name}: knowledge/${a.name}/ needs docs/ and examples/`);
    }
    agents.set(a.name, { ...a, tools: list(a.tools), skills: sk });
  }

  // Hub and spoke: only the orchestrator spawns, and only the roster's other agents.
  for (const [n, a] of agents) {
    const spawn = a.tools.find((t) => /^Agent\b/.test(t));
    if (n !== 'orchestrator' && spawn) p(`agent ${n}: has ${spawn}, but only the orchestrator may spawn`);
    if (n === 'orchestrator') {
      const allowed = spawn?.match(/^Agent\((.*)\)$/)?.[1].split(',').map((s) => s.trim()).sort() ?? [];
      const others = [...agents.keys()].filter((x) => x !== 'orchestrator').sort();
      if (JSON.stringify(allowed) !== JSON.stringify(others)) p(`orchestrator: Agent(...) allowlist ${allowed.join(',')} ≠ the other agents ${others.join(',')}`);
    }
  }
  if (roster) {
    for (const [n, a] of agents) {
      const want = [...(roster.get(n) ?? [])].sort();
      const have = [...a.skills].sort();
      const missing = want.filter((s) => !have.includes(s));
      const extra = have.filter((s) => !want.includes(s));
      if (missing.length || extra.length) p(`agent ${n}: skills differ from roster matrix (missing: ${missing.join(', ') || '-'}; extra: ${extra.join(', ') || '-'})`);
    }
    for (const n of roster.keys()) if (!agents.has(n)) p(`roster agent ${n} has no file in .claude/agents`);
  }
  for (const s of skills.keys()) if (![...agents.values()].some((a) => a.skills.includes(s))) p(`skill ${s}: no agent preloads it`);
  return { problems, agents: agents.size, skills: skills.size };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = path.resolve(process.argv[2] ?? path.join(path.dirname(new URL(import.meta.url).pathname), '../../../..'));
  const r = validateTeam(root);
  console.log(`${r.agents} agents, ${r.skills} skills`);
  r.problems.forEach((x) => console.log(`✗ ${x}`));
  process.exit(r.problems.length ? 1 : 0);
}
