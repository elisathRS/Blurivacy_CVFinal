// Serves the same page under several policies and records what happens. This is the evidence for the CSP
// Blurivacy would ship (MDN CSP script-src: 'wasm-unsafe-eval', 'unsafe-eval'; Embind glue uses new Function).
import { runPage, assert } from '../../../_shared/tools/browser.mjs';
const PAGE = 'knowledge/privacy-security-reviewer/examples/ex03-csp-for-opencvjs/index.html';
const BASE = "default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; worker-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'";
const run = async (scriptSrc, connectSrc = "'self'") => {
  const csp = `${BASE}; connect-src ${connectSrc}; script-src ${scriptSrc}`;
  const r = (await runPage(PAGE, { timeout: 40_000, server: { headers: { 'Content-Security-Policy': csp } } })).result;
  console.log(`  script-src ${scriptSrc} | connect-src ${connectSrc}\n    → ${JSON.stringify(r)}`);
  return r;
};
const strict = await run("'self'");
assert(!strict.ok && /EvalError/.test(strict.error), "script-src 'self': opencv.js fails with EvalError (eval/new Function blocked)");
const wasmOnly = await run("'self' 'wasm-unsafe-eval'");
assert(!wasmOnly.ok && /EvalError/.test(wasmOnly.error), "'wasm-unsafe-eval' alone is not enough: the Embind glue still evaluates strings");
const evalOnly = await run("'self' 'unsafe-eval'");
assert(evalOnly.ok, "'unsafe-eval' alone is enough here (MDN: it also permits WebAssembly compilation)");
const both = await run("'self' 'wasm-unsafe-eval' 'unsafe-eval'");
assert(both.ok && both.value === 100, "'wasm-unsafe-eval' 'unsafe-eval' works too (explicit about Wasm; drop 'unsafe-eval' if a future build stops using eval)");
assert(both.violations.some((v) => /connect-src blocked data/.test(v)), "with connect-src 'self' the single-file build reports a violation: it fetch()es its embedded Wasm from a data: URL, then falls back");
const clean = await run("'self' 'wasm-unsafe-eval' 'unsafe-eval'", "'self' data:");
assert(clean.ok && clean.value === 100 && clean.violations.length === 0, "adding data: to connect-src → OpenCV.js runs with 0 CSP violations (data: only, still no other origins)");
