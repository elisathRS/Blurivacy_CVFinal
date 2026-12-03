// Module, Instance and linear Memory: the concepts from MDN "WebAssembly Concepts" and the
// WebAssembly.Memory / Memory.grow() reference, demonstrated in Node's standards-compliant engine (V8).
import { buildModuleBytes } from './build-module.mjs';
const ok = (c, m) => { if (!c) throw new Error('ASSERTION FAILED: ' + m); console.log('  ✓ ' + m); };

const bytes = buildModuleBytes();
ok(WebAssembly.validate(bytes), `WebAssembly.validate() accepts the ${bytes.length}-byte hand-built module`);

// Module = compiled, stateless code; Instance = Module + its state (memory, imports).
const module = await WebAssembly.compile(bytes);
ok(JSON.stringify(WebAssembly.Module.exports(module).map((e) => `${e.name}:${e.kind}`)) === '["memory:memory","load:function","store:function"]',
  'WebAssembly.Module.exports() lists memory, load, store');
const a = await WebAssembly.instantiate(module), b = await WebAssembly.instantiate(module);
const { memory, load, store } = a.exports;
b.exports.store(0, 7);
ok(load(0) === 0, 'two Instances of one Module have separate linear memories');

// Linear memory: JS and Wasm read/write the same bytes through an ArrayBuffer.
ok(memory.buffer.byteLength === 65536, 'initial memory is 1 page = 64 KiB');
const view = new Uint8Array(memory.buffer);
view[100] = 42;
ok(load(100) === 42, 'a byte written from JS is read by Wasm (i32.load8_u)');
store(101, 255);
ok(view[101] === 255, 'a byte written by Wasm (i32.store8) is seen through the JS view');

// grow(): returns the previous size in pages and DETACHES the old ArrayBuffer.
const prev = memory.grow(1);
ok(prev === 1 && memory.buffer.byteLength === 131072, 'grow(1) returned previous size 1 page; memory is now 128 KiB');
ok(view.byteLength === 0, 'the old Uint8Array view is detached (byteLength 0): re-read memory.buffer after growth');
ok(new Uint8Array(memory.buffer)[100] === 42, 'data survives growth in the new buffer');

// Limits and traps.
let err = null; try { memory.grow(10); } catch (e) { err = e; }
ok(err instanceof RangeError, 'growing past the declared maximum (4 pages) throws RangeError');
err = null; try { load(4 * 65536); } catch (e) { err = e; }
ok(err instanceof WebAssembly.RuntimeError, `out-of-bounds load traps with WebAssembly.RuntimeError ("${err.message}")`);
