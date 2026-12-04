// Wave planner: turns a task graph into waves of tasks that can run in parallel.
// A task runs in the first wave after all of its dependencies. Two tasks in the same wave
// may not write the same file (they would overwrite each other), and every owner must be a known agent.
export const AGENTS = ['meta-agent', 'opencvjs-expert', 'webassembly-expert', 'indexeddb-expert',
  'ui-designer-apple-liquid-glass', 'ux-designer-apple-hig', 'frontend-engineer', 'qa-test-engineer',
  'privacy-security-reviewer', 'netlify-deployment-engineer', 'technical-writer'];

export function planWaves(tasks) {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  for (const t of tasks) {
    if (!AGENTS.includes(t.owner)) throw new Error(`task ${t.id}: unknown owner ${t.owner}`);
    for (const d of t.deps ?? []) if (!byId.has(d)) throw new Error(`task ${t.id}: unknown dependency ${d}`);
  }
  const level = new Map();
  const visiting = new Set();
  const depth = (id) => {
    if (level.has(id)) return level.get(id);
    if (visiting.has(id)) throw new Error(`dependency cycle through ${id}`);
    visiting.add(id);
    const deps = byId.get(id).deps ?? [];
    const l = deps.length ? 1 + Math.max(...deps.map(depth)) : 0;
    visiting.delete(id);
    level.set(id, l);
    return l;
  };
  tasks.forEach((t) => depth(t.id));
  const waves = [];
  for (const t of tasks) (waves[level.get(t.id)] ??= []).push(t.id);
  waves.forEach((w, i) => {
    const seen = new Map();
    for (const id of w) for (const f of byId.get(id).files ?? []) {
      if (seen.has(f)) throw new Error(`wave ${i + 1}: ${seen.get(f)} and ${id} both write ${f}`);
      seen.set(f, id);
    }
  });
  return waves;
}
