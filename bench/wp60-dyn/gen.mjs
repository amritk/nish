// WP60's gate programs: stage 2's are note §3.6's strategy, periodic and
// aperiodic loops (docs/wp60-dyn-dispatch.md §12.11), and stage 3's are §3.4's
// array loops (§12.1). The surface side is written in the language itself: K
// real classes `C{i} implements Base` and a `Dyn<Base>` local or array, where
// the note's rounds wrote the lowering by hand.
//
//   node gen.mjs <outdir>             stage 2's programs
//   FORM=thin node gen.mjs <outdir>   stage 3's array loops, over a union's classes
//   FORM=word node gen.mjs <outdir>   the same over a `Dyn<Base>[]`, and rss.py's pools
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
// or, with FORM, over an array of 1024 objects, ROUNDS times (200000 by default):
//   array_same    : every element is of the first class
//   array_periodic: element kinds drawn from a xorshift, so period 1024
// and, with FORM=word, for rss.py, an array of 1048576 objects of two kinds, summed 1, 10 and
// 100 times (§12.8): what it holds is the point, not its time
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
const ROUNDS = Number(process.env.ROUNDS ?? 200000)
const POOL_ROUNDS = [1, 10, 100]
const ARRAY_SHAPES = ["array_same", "array_periodic"]
// FORM=thin writes the array programs' dyn side as note §11's other form: no
// Dyn, but a union of the same K classes, each beginning with its own tag
// field, dispatched by a hand switch. It compiles on any compiler. FORM=word
// needs one that stores a Dyn, which docs/wp60-dyn-dispatch.md §8 names.
const FORM = process.env.FORM ?? ""
if (!["", "thin", "word"].includes(FORM)) {
  console.error(`gen.mjs: unknown FORM ${FORM}`)
  process.exit(2)
}
const THIN = FORM === "thin"
const SHAPES = ["strategy", "periodic", "aperiodic"]
const XORSHIFT = (ind) => `${ind}s = s ^ (s << 13)\n${ind}s = s ^ (s >>> 17)\n${ind}s = s ^ (s << 5)\n`

// The declarations both loops share: the classes and, on the hand side, the switch.
const declarations = (k, dyn) => {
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
      s += `function g${i}(o: Base, x: u32): u32 { return ${BODIES[i].replaceAll("A", "o.a")} }\n`
    }
    s += "function call(o: Base, x: u32): u32 {\n  switch (o.kind) {\n"
    for (let i = 0; i < k - 1; i++) {
      s += `    case ${i}: return g${i}(o, x)\n`
    }
    s += `    default: return g${k - 1}(o, x)\n  }\n}\n`
  }
  return s
}

// The thin side's declarations: the classes, the union and the switch over it.
const thinDeclarations = (k) => {
  const kinds = Array.from({ length: k }, (_, i) => `C${i}`)
  let s = `enum Kind { ${kinds.join(", ")} }\n`
  for (let i = 0; i < k; i++) {
    s += `class C${i} {\n  readonly kind: Kind.C${i} = Kind.C${i}\n  a: u32\n  constructor(a: u32) { this.a = a }\n`
    s += `  f(x: u32): u32 { return ${BODIES[i].replaceAll("A", "this.a")} }\n}\n`
  }
  s += `type Base = ${kinds.join(" | ")}\nconst call = (o: Base, x: u32): u32 => {\n  switch (o.kind) {\n`
  for (const kind of kinds) {
    s += `    case Kind.${kind}: return o.f(x)\n`
  }
  return `${s}  }\n}\n`
}

const poolProgram = (rounds, v) => {
  const dyn = v === "dyn"
  let s = declarations(2, dyn)
  s += `export const main = (): void => {\n  const pool: ${dyn ? "Dyn<Base>" : "Base"}[] = []\n`
  s += "  for (let j = 0; j < 1048576; j++) {\n"
  if (dyn) {
    s +=
      "    if ((j & 1) === 0) { pool.push(new C0(toU32(j * 7 + 5))) } else { pool.push(new C1(toU32(j * 7 + 5))) }\n"
  } else {
    s += "    pool.push(new Obj(j & 1, toU32(j * 7 + 5)))\n"
  }
  s += `  }\n  let sum: u32 = 0\n  for (let r = 0; r < ${rounds}; r++) {\n    for (let j = 0; j < pool.length; j++) {\n`
  s += `      sum = sum + ${dyn ? "pool[j].f(toU32(r))" : "call(pool[j], toU32(r))"}\n    }\n  }\n`
  return `${s}  console.log(\`\${sum}\`)\n}\n`
}

const arrayProgram = (shape, k, v) => {
  const dyn = v === "dyn"
  const thin = dyn && THIN
  const elem = dyn && !thin ? "Dyn<Base>" : "Base"
  let s = thin ? thinDeclarations(k) : declarations(k, dyn)
  if (dyn) {
    s += `const make = (t: i32, a: u32): ${elem} => {\n  switch (t) {\n`
    for (let i = 0; i < k - 1; i++) {
      s += `    case ${i}: return new C${i}(a)\n`
    }
    s += `    default: return new C${k - 1}(a)\n  }\n}\n`
  }
  s += `export const main = (): void => {\n  const pool: ${elem}[] = []\n  let s: u32 = 2463534242\n`
  s += `  for (let j = 0; j < 1024; j++) {\n${XORSHIFT("    ")}`
  s += `    const t = ${shape === "array_same" ? "0" : `toI32((s >>> 8) % ${k})`}\n`
  s += `    pool.push(${dyn ? "make" : "new Obj"}(t, toU32(j * 7 + 1)))\n  }\n`
  s += `  let sum: u32 = 0\n  for (let r = 0; r < ${ROUNDS}; r++) {\n    for (let j = 0; j < pool.length; j++) {\n`
  s += `      sum = sum + ${dyn && !thin ? "pool[j].f(toU32(j) + toU32(r))" : "call(pool[j], toU32(j) + toU32(r))"}\n    }\n  }\n`
  return `${s}  console.log(\`\${sum}\`)\n}\n`
}

const program = (shape, k, v) => {
  const dyn = v === "dyn"
  let s = declarations(k, dyn)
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

for (const sh of FORM === "" ? SHAPES : []) {
  for (const k of KS) {
    for (const v of ["hand", "dyn"]) {
      writeFileSync(`${out}/s2_${sh}_k${k}_${v}.ts`, program(sh, k, v))
    }
  }
}
for (const sh of FORM === "" ? [] : ARRAY_SHAPES) {
  for (const k of KS) {
    for (const v of ["hand", "dyn"]) {
      writeFileSync(`${out}/s3_${sh}_k${k}_${v}.ts`, arrayProgram(sh, k, v))
    }
  }
}
console.log((FORM === "" ? SHAPES : ARRAY_SHAPES).length * KS.length * 2)
for (const rounds of FORM === "word" ? POOL_ROUNDS : []) {
  for (const v of ["hand", "dyn"]) {
    writeFileSync(`${out}/s3_pool_x${rounds}_${v}.ts`, poolProgram(rounds, v))
  }
}
