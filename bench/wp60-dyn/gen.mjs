// WP60 stage 2's gate programs: note §3.6's strategy, periodic and aperiodic
// loops (docs/wp60-dyn-dispatch.md §12.11), with the surface side written in
// the language stage 2 ships: K real classes `C{i} implements Base` and a
// `Dyn<Base>` local, where the note's round 3 wrote the lowering by hand.
//
//   node gen.mjs <outdir>
//
//   hand : one class `Obj` with its own `kind` field and the hand switch
//          (`call(o, x)`), what a program writes today
//   dyn  : K classes, each with its method `f`, one chosen into
//          `let o: Dyn<Base>` by the selecting switch, and the call `o.f(x)`
// Every pair computes the same checksum: `C{i}.f` is `g{i}` with `this.a` for
// `o.a`, and `C{i}` is built with the `a` that `Obj(i, ...)` gets.
// Shapes (serial, SERIAL calls, 200M by default):
//   strategy : the object is chosen once from a runtime value, then called in
//              a loop (a strategy, a visitor passed down)
//   periodic : chosen per call from a stored plain i32[] of 1024 kinds
//              (the program's own data, not a Dyn), period 1024
//   aperiodic: chosen per call from a fresh xorshift value
import { mkdirSync, writeFileSync } from "node:fs"

const out = process.argv[2]
if (out === undefined) {
  console.error("usage: node gen.mjs <outdir>")
  process.exit(2)
}
mkdirSync(out, { recursive: true })
const BODIES = [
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
const SERIAL = Number(process.env.SERIAL ?? 200000000)
const KS = [2, 4, 8, 13, 16]
const SHAPES = ["strategy", "periodic", "aperiodic"]
const XORSHIFT = (ind) => `${ind}s = s ^ (s << 13)\n${ind}s = s ^ (s >>> 17)\n${ind}s = s ^ (s << 5)\n`

const program = (shape, k, v) => {
  const dyn = v === "dyn"
  let s = ""
  if (dyn) {
    s += 'import { Dyn } from "nish:dyn"\n\ninterface Base {\n  f(x: u32): u32\n}\n'
    for (let i = 0; i < k; i++) {
      s += `class C${i} implements Base {\n  a: u32\n  constructor(a: u32) { this.a = a }\n`
      s += `  f(x: u32): u32 { return ${BODIES[i].replaceAll("A", "this.a")} }\n}\n`
    }
  } else {
    s += "interface Base { kind: i32; a: u32 }\n"
    s +=
      "class Obj implements Base {\n  kind: i32\n  a: u32\n  constructor(k: i32, a: u32) { this.kind = k; this.a = a }\n}\n"
    for (let i = 0; i < k; i++) {
      s += `const g${i} = (o: Base, x: u32): u32 => { return ${BODIES[i].replaceAll("A", "o.a")} }\n`
    }
    s += "const call = (o: Base, x: u32): u32 => {\n  switch (o.kind) {\n"
    for (let i = 0; i < k - 1; i++) {
      s += `    case ${i}: return g${i}(o, x)\n`
    }
    s += `    default: return g${k - 1}(o, x)\n  }\n}\n`
  }
  s += "export const main = (): void => {\n"
  for (let i = 0; i < k; i++) {
    s += dyn
      ? `  const c${i} = new C${i}(${i * 7 + 1})\n`
      : `  const c${i}: Base = new Obj(${i}, ${i * 7 + 1})\n`
  }
  s += "  const kinds: i32[] = []\n  let s: u32 = 2463534242\n"
  s += `  for (let j = 0; j < 1024; j++) {\n${XORSHIFT("    ")}    kinds.push(toI32((s >>> 8) % ${k}))\n  }\n`
  // select(subj, ind): leaves the chosen object in `o`
  const select = (subj, ind) => {
    let a = `${ind}let o: ${dyn ? "Dyn<Base>" : "Base"} = c${k - 1}\n${ind}switch (${subj}) {\n`
    for (let i = 0; i < k - 1; i++) {
      a += `${ind}  case ${i}: o = c${i}; break\n`
    }
    return a + `${ind}  default: break\n${ind}}\n`
  }
  const call = dyn ? "o.f(acc)" : "call(o, acc)"
  s += "  let acc: u32 = 1\n"
  if (shape === "strategy") {
    s += XORSHIFT("  ") + select(`toI32((s >>> 8) % ${k})`, "  ")
    s += `  for (let i = 0; i < ${SERIAL}; i++) { acc = ${call} }\n`
  } else {
    s += `  for (let i = 0; i < ${SERIAL}; i++) {\n`
    if (shape === "aperiodic") {
      s += XORSHIFT("    ") + select(`toI32((s >>> 8) % ${k})`, "    ")
    } else {
      s += "    const j = i & 1023\n    let t: i32 = 0\n    if (j < kinds.length) { t = kinds[j] }\n"
      s += select("t", "    ")
    }
    s += `    acc = ${call}\n  }\n`
  }
  return `${s}  console.log(\`\${acc}\`)\n}\n`
}

for (const sh of SHAPES) {
  for (const k of KS) {
    for (const v of ["hand", "dyn"]) {
      writeFileSync(`${out}/s2_${sh}_k${k}_${v}.ts`, program(sh, k, v))
    }
  }
}
console.log(SHAPES.length * KS.length * 2)
