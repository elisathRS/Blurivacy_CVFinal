// Builds a tiny WebAssembly module by hand (binary format, no toolchain), equivalent to this WAT:
//   (module
//     (memory (export "memory") 1 4)                       ;; 1 page = 64 KiB, max 4 pages
//     (func (export "load")  (param i32) (result i32) local.get 0 i32.load8_u)
//     (func (export "store") (param i32 i32) local.get 0 local.get 1 i32.store8))
const u32 = (n) => { const out = []; do { let b = n & 0x7f; n >>>= 7; if (n) b |= 0x80; out.push(b); } while (n); return out; };
const str = (s) => [...u32(s.length), ...Buffer.from(s)];
const vec = (items) => [...u32(items.length), ...items.flat()];
const section = (id, body) => [id, ...u32(body.length), ...body];
const I32 = 0x7f;

export function buildModuleBytes() {
  const types = vec([[0x60, ...vec([I32]), ...vec([I32])],           // type 0: (i32) -> i32
                     [0x60, ...vec([I32, I32]), ...vec([])]]);       // type 1: (i32, i32) -> ()
  const funcs = vec([[0], [1]]);
  const memory = vec([[0x01, 1, 4]]);                                // limits: has max, min 1, max 4
  const exports = vec([[...str('memory'), 0x02, 0], [...str('load'), 0x00, 0], [...str('store'), 0x00, 1]]);
  const body = (code) => [...u32(code.length + 1), 0x00, ...code];   // 0 locals
  const code = vec([
    body([0x20, 0, 0x2d, 0x00, 0x00, 0x0b]),                         // local.get 0; i32.load8_u align=0 off=0; end
    body([0x20, 0, 0x20, 1, 0x3a, 0x00, 0x00, 0x0b]),                // local.get 0; local.get 1; i32.store8; end
  ]);
  return new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, // magic "\0asm", version 1
    ...section(1, types), ...section(3, funcs), ...section(5, memory), ...section(7, exports), ...section(10, code)]);
}

if (import.meta.url === `file://${process.argv[1]}`) {               // `node build-module.mjs out.wasm`
  const fs = await import('node:fs');
  fs.writeFileSync(process.argv[2] ?? 'tiny.wasm', buildModuleBytes());
  console.log('wrote', process.argv[2] ?? 'tiny.wasm');
}
