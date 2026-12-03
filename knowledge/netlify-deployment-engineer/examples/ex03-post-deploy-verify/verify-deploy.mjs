// Post-deploy checks for a Blurivacy deploy (production or a deploy preview). The scripted version of doc 04 §6.
//   node verify-deploy.mjs https://YOUR-SITE.netlify.app
const CHECKS = [
  ['/', { status: 200, type: /^text\/html/, cache: /must-revalidate|max-age=0|no-cache/ }],
  ['/cv-worker.js', { status: 200, type: /^(text|application)\/javascript/, cache: /must-revalidate|max-age=0|no-cache/ }],
  ['/vendor/opencv/4.13.0/opencv.js', { status: 200, type: /^(text|application)\/javascript/, cache: /immutable/, minBytes: 5_000_000 }],
  ['/models/opencv-4.13.0/haarcascade_frontalface_default.xml', { status: 200, type: /xml/, cache: /immutable/, body: /<opencv_storage>/ }],
  ['/models/does-not-exist.xml', { status: 404 }],                      // no SPA fallback swallowing missing files
  ['/vendor/opencv/4.13.0/missing.js', { status: 404 }],
];
const SECURITY = { 'x-content-type-options': /^nosniff$/i, 'referrer-policy': /./, 'permissions-policy': /camera=\(self\)/ };
export async function verifyDeploy(base) {
  const results = [];
  for (const [p, want] of CHECKS) {
    const res = await fetch(new URL(p, base), { headers: { 'Accept-Encoding': 'gzip, br' } });
    const buf = Buffer.from(await res.arrayBuffer());
    const h = Object.fromEntries(res.headers);
    const fails = [];
    // Sniff the body, not just the type: path rules (e.g. /models/* → application/xml) can label a fallback page as XML.
    const looksHtml = /<!doctype html|<html/i.test(buf.subarray(0, 512).toString('latin1'));
    if (res.status !== want.status) fails.push(`status ${res.status} (want ${want.status}${res.status === 200 && looksHtml ? ' — an SPA fallback is serving index.html for a missing file' : ''})`);
    if (want.type && !want.type.test(h['content-type'] ?? '')) fails.push(`content-type "${h['content-type']}"`);
    if (want.cache && !want.cache.test(h['cache-control'] ?? '')) fails.push(`cache-control "${h['cache-control']}"`);
    if (want.cache && /,.*max-age.*max-age/.test(h['cache-control'] ?? '')) fails.push('two max-age values (overlapping rules)');
    if (want.minBytes && buf.length < want.minBytes) fails.push(`only ${buf.length} bytes`);
    if (want.body && !want.body.test(buf.subarray(0, 4096).toString('latin1'))) fails.push('body is not the expected file');
    if (want.status === 200) for (const [k, re] of Object.entries(SECURITY)) if (!re.test(h[k] ?? '')) fails.push(`${k} "${h[k] ?? 'missing'}"`);
    results.push({ path: p, status: res.status, type: h['content-type'], cache: h['cache-control'], encoding: h['content-encoding'] ?? '-', ok: fails.length === 0, fails });
  }
  return results;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const r = await verifyDeploy(process.argv[2] ?? 'http://localhost:8888');
  console.table(r.map(({ fails, ...x }) => ({ ...x, fails: fails.join('; ') })));
  process.exit(r.every((x) => x.ok) ? 0 : 1);
}
