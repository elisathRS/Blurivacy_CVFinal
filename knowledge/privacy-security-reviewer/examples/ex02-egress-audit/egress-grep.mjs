// Static egress audit: finds code that could send data off the device, or load code from another origin.
// Usage: node egress-grep.mjs <dir> [<dir> …]   (exit code 1 if anything is found)
import fs from 'node:fs';
import path from 'node:path';
const RULES = [
  [/\b(fetch|importScripts)\s*\(\s*['"`]https?:\/\//, 'network call to an absolute external URL'],
  [/\bnew\s+(WebSocket|EventSource)\s*\(/, 'persistent connection'],
  [/\bnavigator\.sendBeacon\s*\(/, 'beacon (fire-and-forget upload)'],
  [/\bXMLHttpRequest\b/, 'XHR'],
  [/<script[^>]+src\s*=\s*['"]https?:\/\//i, 'third-party script'],
  [/<link[^>]+href\s*=\s*['"]https?:\/\/(?!www\.w3\.org)/i, 'third-party stylesheet/font'],
  [/\bmethod\s*:\s*['"](POST|PUT|PATCH)['"]/i, 'request with a body'],
];
export function audit(dirs) {
  const findings = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!['node_modules', '.cache', 'vendor'].includes(e.name)) walk(p); }
    else if (/\.(m?js|html)$/.test(e.name) && !e.name.endsWith('.check.mjs')) {
      fs.readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
        if (/^\s*(\/\/|\*)/.test(line)) return;                       // skip comment lines
        for (const [re, why] of RULES) if (re.test(line)) findings.push({ file: p, line: i + 1, why, code: line.trim().slice(0, 100) });
      });
    } } };
  dirs.forEach(walk);
  return findings;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const f = audit(process.argv.slice(2).length ? process.argv.slice(2) : ['public']);
  for (const x of f) console.log(`${x.file}:${x.line}  ${x.why}  ${x.code}`);
  console.log(f.length ? `${f.length} finding(s)` : 'no egress found'); process.exit(f.length ? 1 : 0);
}
