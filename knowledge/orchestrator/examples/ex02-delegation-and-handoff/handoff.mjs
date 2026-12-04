// Parse and check the two message formats of the hub and spoke, and route "Needs from others".
import { AGENTS } from '../ex01-wave-planner/plan.mjs';

const DELEGATION_FIELDS = ['Task', 'Owner skill', 'Inputs', 'Allowed files', 'Do not touch', 'Acceptance', 'Return'];
const HANDOFF_FIELDS = ['Status', 'Changed files', 'Decisions made', 'Needs from others', 'Risks / open questions', 'How to verify'];

export function checkDelegation(text) {
  const missing = DELEGATION_FIELDS.filter((f) => !new RegExp(`(^|\\s)${f}:\\s*\\S`, 'm').test(text));
  if (missing.length) throw new Error(`delegation prompt missing: ${missing.join(', ')}`);
  if (!/hand-off report/i.test(text)) throw new Error('delegation prompt must ask for a hand-off report');
  return true;
}

export function parseHandoff(text) {
  const head = text.match(/^## Hand-off: (\S+) → orchestrator$/m);
  if (!head) throw new Error('missing "## Hand-off: <agent> → orchestrator" heading');
  if (!AGENTS.includes(head[1])) throw new Error(`unknown agent ${head[1]}`);
  const fields = {};
  for (const line of text.split('\n')) {
    const f = HANDOFF_FIELDS.find((name) => line.startsWith(`${name}:`));
    if (f) fields[f] = line.slice(f.length + 1).trim();
  }
  const missing = HANDOFF_FIELDS.filter((f) => !fields[f]);
  if (missing.length) throw new Error(`hand-off missing: ${missing.join(', ')}`);
  if (!['done', 'blocked', 'partial'].includes(fields.Status)) throw new Error(`bad status ${fields.Status}`);
  // "agent: what; agent: what" → [{to, what}]
  const needs = fields['Needs from others'] === 'none' ? [] : fields['Needs from others'].split(/;\s*/).map((item) => {
    const m = item.match(/^([a-z-]+):\s*(.+)$/);
    if (!m || !AGENTS.includes(m[1])) throw new Error(`cannot route need "${item}" to a roster agent`);
    return { to: m[1], what: m[2] };
  });
  return { from: head[1], status: fields.Status, fields, needs };
}
