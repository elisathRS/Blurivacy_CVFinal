// Lints Markdown docs for the rules our writing sources set:
//  - relative links and anchors resolve (GitHub renders relative links in READMEs and docs)
//  - headings never skip a level (MDN: "in decreasing order without skipping levels")
//  - every fenced code block names its language (GitHub: syntax highlighting needs it)
//  - shell blocks hold one command each, with no "$ " prompt (project convention: each block copyable on its own)
//  - no "click here" / "this link" link text (MDN accessible language)
// Skips *.fixture.md (deliberately bad) and *.example.md (templates whose links point where they will be copied).
// Usage: node docs-lint.mjs <dir|file> …   → exit 1 on problems
import fs from 'node:fs';
import path from 'node:path';
const slug = (h) => h.toLowerCase().replace(/[`*_]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s/g, '-');
export function lintFile(file) {
  const text = fs.readFileSync(file, 'utf8'), lines = text.split('\n'), problems = [];
  const add = (i, msg) => problems.push({ file, line: i + 1, msg });
  let fence = null, fenceStart = 0, cmds = 0, last = 0;
  const anchors = new Set();
  lines.forEach((l, i) => {
    const f = l.match(/^(\s*)(```+|~~~+)(.*)$/);
    if (f) {
      if (!fence) { fence = f[2]; fenceStart = i; cmds = 0; if (!f[3].trim()) add(i, 'code block without a language'); fence = { mark: f[2], lang: f[3].trim() }; }
      else if (f[2].startsWith(fence.mark)) { if (fence.lang === 'bash' && cmds > 1) add(fenceStart, `bash block holds ${cmds} commands (one per block)`); fence = null; }
      return;
    }
    if (fence) {
      if (fence.lang === 'bash' && l.trim() && !/^\s*#/.test(l)) { if (/^\s*\$ /.test(l)) add(i, 'shell prompt "$ " inside a bash block'); if (!/^\s/.test(l) && !/\\$/.test(lines[i - 1] ?? '')) cmds++; }
      return;
    }
    const h = l.match(/^(#{1,6})\s+(.*)$/);
    if (h) { const lvl = h[1].length; if (last && lvl > last + 1) add(i, `heading jumps from h${last} to h${lvl}`); last = lvl; anchors.add(slug(h[2])); }
    for (const m of l.matchAll(/\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      const [, label, target] = m;
      if (/^(click here|here|this link|this article|link)$/i.test(label.trim())) add(i, `non-descriptive link text "${label}"`);
      if (/^(https?:|mailto:|data:)/.test(target)) continue;
      const [p, hash] = target.split('#');
      const dest = p ? path.resolve(path.dirname(file), decodeURIComponent(p)) : file;
      if (p && !fs.existsSync(dest)) add(i, `broken relative link ${target}`);
      else if (hash && dest.endsWith('.md') && fs.existsSync(dest)) {
        const ids = new Set(fs.readFileSync(dest, 'utf8').split('\n').filter((x) => /^#{1,6}\s/.test(x) && !x.startsWith('#!')).map((x) => slug(x.replace(/^#+\s+/, ''))));
        if (!ids.has(hash.toLowerCase())) add(i, `missing anchor #${hash} in ${p || 'this file'}`);
      }
    }
  });
  return problems;
}
export function lint(targets) {
  const files = [];
  const walk = (p) => fs.statSync(p).isDirectory() ? fs.readdirSync(p).filter((n) => !['node_modules', '.cache'].includes(n)).forEach((n) => walk(path.join(p, n))) : p.endsWith('.md') && !/\.(fixture|example)\.md$/.test(p) && files.push(p);   // templates link relative to where they will live
  targets.forEach(walk);
  return { files: files.length, problems: files.flatMap(lintFile) };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const { files, problems } = lint(process.argv.slice(2).length ? process.argv.slice(2) : ['docs']);
  for (const p of problems) console.log(`${path.relative(process.cwd(), p.file)}:${p.line}  ${p.msg}`);
  console.log(`${files} files, ${problems.length} problem(s)`); process.exit(problems.length ? 1 : 0);
}
