// WP60 stage 2's registry program (docs/wp60-dyn-dispatch.md §12.11's
// genreg.mjs): 13 plugins x 4 hooks, 50M hook calls, a stored plain i32[] of
// 1024 kinds (the program's own data) choosing one plugin per round, then its
// four hooks called.
//
//   node genreg.mjs <outdir>
//
//   hand : one class `Impl` with a `kind` field; each hook switches on `p.kind`
//   dyn  : 13 classes `P{k} implements Plugin`, the chosen one in
//          `let p: Dyn<Plugin>`, and the hooks called as `p.h0(acc)` ...
import { mkdirSync, writeFileSync } from "node:fs"

const out = process.argv[2]
if (out === undefined) {
  console.error("usage: node genreg.mjs <outdir>")
  process.exit(2)
}
mkdirSync(out, { recursive: true })
const OPS = [
  "x * 3 + A",
  "(x ^ A) + 7",
  "(x << 1) - A",
  "(x * 5) ^ (A >>> 1)",
  "(x + A) * 9",
  "(x >>> 3) + A * 11",
  "(x ^ (A << 2)) ^ 85",
  "(x | A) + 13",
  "(x & 65535) * 17 + A",
  "(x - 19) ^ A",
  "x * 23 - (A & 7)",
  "((x >>> 5) ^ x) + A",
  "(x << 3) + (x >>> 29) + A",
  "((x * 29) ^ (x >>> 7)) ^ A",
  "(x + 31) ^ (A << 1)",
  "((x ^ 40503) * 37) + A",
]
const K = 13
const H = 4
const CALLS = Number(process.env.REG_CALLS ?? 50000000)
const body = (k, h, a) => `(${OPS[(k + h * 5) % 16].replaceAll("A", a)}) + ${h * 13 + k}`

const program = (form) => {
  const dyn = form === "dyn"
  let s = ""
  if (dyn) {
    s += 'import { Dyn } from "nish:dyn"\n\ninterface Plugin {\n'
    for (let h = 0; h < H; h++) {
      s += `  h${h}(x: u32): u32\n`
    }
    s += "}\n"
    for (let k = 0; k < K; k++) {
      s += `class P${k} implements Plugin {\n  a: u32\n  constructor(a: u32) { this.a = a }\n`
      for (let h = 0; h < H; h++) {
        s += `  h${h}(x: u32): u32 { return ${body(k, h, "this.a")} }\n`
      }
      s += "}\n"
    }
  } else {
    s += "interface Plugin { kind: i32; a: u32 }\n"
    s +=
      "class Impl implements Plugin {\n  kind: i32\n  a: u32\n  constructor(k: i32, a: u32) { this.kind = k; this.a = a }\n}\n"
    for (let h = 0; h < H; h++) {
      for (let k = 0; k < K; k++) {
        s += `function p${k}_h${h}(p: Plugin, x: u32): u32 { return ${body(k, h, "p.a")} }\n`
      }
    }
    for (let h = 0; h < H; h++) {
      s += `function hook${h}(p: Plugin, x: u32): u32 {\n  switch (p.kind) {\n`
      for (let k = 0; k < K - 1; k++) {
        s += `    case ${k}: return p${k}_h${h}(p, x)\n`
      }
      s += `    default: return p${K - 1}_h${h}(p, x)\n  }\n}\n`
    }
  }
  s += "export const main = (): void => {\n"
  for (let k = 0; k < K; k++) {
    s += dyn
      ? `  const c${k} = new P${k}(${k * 7 + 1})\n`
      : `  const c${k}: Plugin = new Impl(${k}, ${k * 7 + 1})\n`
  }
  s += "  const kinds: i32[] = []\n  let s: u32 = 2463534242\n"
  s +=
    "  for (let j = 0; j < 1024; j++) {\n    s = s ^ (s << 13)\n    s = s ^ (s >>> 17)\n    s = s ^ (s << 5)\n"
  s += `    kinds.push(toI32((s >>> 8) % ${K}))\n  }\n`
  s += `  let acc: u32 = 1\n  for (let i = 0; i < ${CALLS / H}; i++) {\n    const j = i & 1023\n    let t: i32 = 0\n    if (j < kinds.length) { t = kinds[j] }\n`
  s += `    let p: ${dyn ? "Dyn<Plugin>" : "Plugin"} = c${K - 1}\n    switch (t) {\n`
  for (let k = 0; k < K - 1; k++) {
    s += `      case ${k}: p = c${k}; break\n`
  }
  s += "      default: break\n    }\n"
  for (let h = 0; h < H; h++) {
    s += `    acc = ${dyn ? `p.h${h}(acc)` : `hook${h}(p, acc)`}\n`
  }
  return `${s}  }\n  console.log(\`\${acc}\`)\n}\n`
}

for (const f of ["hand", "dyn"]) {
  writeFileSync(`${out}/reg2_${f}.ts`, program(f))
}
