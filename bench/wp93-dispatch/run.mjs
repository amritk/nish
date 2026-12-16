// What a call through a set of K function references costs as the compiler
// emits it, as the `switch` a base compiler emitted, and as the indirect call a
// WP28 compat closure pays, at K = 8, 16, 32 and 64, on four streams of
// members; and WP28 §7.4's two programs, re-run at the same commit.
//
//   npm run build && node bench/wp93-dispatch/run.mjs [--rounds N] [--calls N] [--compiler <nish>] [--base <nish>]
//     --rounds N     timed rounds (default 7), each binary once per round, the
//                    order turning round by round; the best and the median
//                    are reported
//     --calls N      calls per stream run (default 100,000,000)
//     --compiler     the compiler under test (default build/nish)
//     --base         the compiler to compare it with (default the seed,
//                    build/seed/bin/nish, whose dispatcher is a `switch` at
//                    every K)
//
// The sides, each built with `scripts/build.sh … --profile speed`:
//   base     the base compiler's output as it is: a `switch` on the tag with a
//            direct call per member
//   ship     the compiler's output as it is: past eight members (WP93 S2) a
//            load from a constant table indexed by the tag under a mask and a
//            call through it, a `switch` at K=8
//   ind      ship's program with the dispatcher's table (at K=8, a table the
//            bench writes in place of the `switch`) moved to a global a C
//            constructor fills at start-up, choosing between two orders by
//            `getenv`, so LTO cannot see which function a slot holds: the call
//            through an opaque pointer that a compat closure makes (WP51
//            §12.3's instrument)
//   direct   the same loop calling t0 by name, and K=1, a set of one, whose
//            dispatcher is the call alone, both by the compiler under test
//   shipat   ship's program as it is, linked with a C half the installer's
//            size and shape that fills a table of its own, so its code sits
//            where ind's does: ship and ind then differ only in whether the
//            table is a constant
// Two sides are built twice byte for byte (direct, and base at K=16), and how
// far apart a pair times is the band: a difference inside it is the machine.
// Byte-identical copies share their code's addresses, so that band cannot see
// placement, which moves an indirect call's prediction; ship against shipat is
// the same IR at two placements, and how far apart they time is printed as the
// placement column.
//
// Streams (gen.mjs): mono (every call reaches t0), periodic (1,024 draws
// repeated), aperiodic (2^20 draws), signals (a dependency forest's effects in
// propagation order). Each program times only its call loop with
// `monotonicNanos`; the sides of one K and stream must print the same answer.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { resolveSeed } from "../../tests/self/seed.js"
import { compileArgv, compilerFrom } from "../compiler.mjs"
import { s74Program, streamProgram } from "./gen.mjs"

const root = path.resolve(import.meta.dirname, "..", "..")
const outDir = path.join(root, "build", "bench", "wp93-dispatch")
const nishc = compilerFrom(process.argv)

const fail = (msg) => {
  console.error(`bench/wp93-dispatch/run.mjs: ${msg}`)
  process.exit(2)
}

let rounds = 7
let calls = 100000000
let baseSpec = path.join(root, "build", "seed", "bin", "nish")
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--calls") {
    calls = Number(argv[++i])
  } else if (argv[i] === "--base" && argv[i + 1] !== undefined) {
    baseSpec = path.resolve(argv[++i])
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(rounds >= 2 && calls >= 1 && calls < 2 ** 31)) {
  fail("--rounds needs at least 2 and --calls 1 to 2^31-1")
}

const baseSeed = resolveSeed(baseSpec)
if (baseSeed.error !== undefined) {
  fail(`--base: ${baseSeed.error}`)
}
const basec = { cmd: baseSeed.cmd, prefix: baseSeed.prefix }

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

const KS = [8, 16, 32, 64]
const STREAMS = ["mono", "periodic", "aperiodic", "signals"]

/** Compile `source` to `<name>.ll` with `compiler` (the one under test by default); its text. */
const compile = (name, source, compiler = nishc) => {
  const ts = path.join(outDir, `${name}.ts`)
  const ll = path.join(outDir, `${name}.ll`)
  fs.writeFileSync(ts, source)
  const r = spawnSync(compiler.cmd, compileArgv(compiler, [ts, "-o", ll, "--no-warn-performance"]), {
    cwd: root,
    encoding: "utf8",
    timeout: 600000,
  })
  if (r.status !== 0) {
    fail(`compiling ${name} failed (exit ${r.status})\n${r.stderr}`)
  }
  return fs.readFileSync(ll, "utf8")
}

/** Link `ll` (text) and an optional C half into `build/bench/wp93-dispatch/<name>`. */
const link = (name, ll, c = null) => {
  const llPath = path.join(outDir, `${name}.side.ll`)
  fs.writeFileSync(llPath, ll)
  const inputs = [llPath, path.join(root, "runtime", "runtime.c")]
  if (c !== null) {
    const cPath = path.join(outDir, `${name}.c`)
    fs.writeFileSync(cPath, c)
    inputs.push(cPath)
  }
  const bin = path.join(outDir, name)
  const r = spawnSync(
    "bash",
    [path.join(root, "scripts", "build.sh"), ...inputs, "-o", bin, "--profile", "speed"],
    {
      cwd: root,
      encoding: "utf8",
      timeout: 600000,
    }
  )
  if (r.status !== 0) {
    fail(`linking ${name} failed (exit ${r.status})\n${r.stderr}`)
  }
  return bin
}

const FN = "i32 (i32, i32)*"
const DISPATCHER =
  /define internal noundef i32 (@\$ref\.[^(]*)\(i32 noundef %\$t, i32 noundef %\$a0, i32 noundef %\$a1\) #\d+ \{\n([\s\S]*?)\n\}\n/

/** The one dispatcher in `ll`: its name, and the member each tag reaches (the default at every other tag). */
const dispatcherOf = (ll) => {
  const m = DISPATCHER.exec(ll)
  if (m === null) {
    fail("no two-argument dispatcher in the IR")
  }
  const [, name, body] = m
  const targetOf = (label) => {
    const at = new RegExp(
      `^${label.replace(/[.$]/g, "\\$&")}:\\n\\s+%\\d+ = tail call i32 (@\\w+)\\(`,
      "m"
    ).exec(body)
    if (at === null) {
      fail(`no call under ${label} in the dispatcher`)
    }
    return at[1]
  }
  const tags = new Map()
  for (const c of body.matchAll(/i32 (\d+), label %([\w.]+)/g)) {
    tags.set(Number(c[1]), targetOf(c[2]))
  }
  const fallback = targetOf(/label %([\w.]+) \[/.exec(body)[1])
  return { match: m[0], name, tags, fallback }
}

/** The C half that fills `wp93_tab[size]` from `wp93_src` at start-up, swapping two slots under `WP93_SWAP`. */
const installer = (size) => `#include <stdlib.h>
extern void *const wp93_src[${size}];
extern void *wp93_tab[${size}];
__attribute__((constructor)) static void wp93_install(void) {
  for (int i = 0; i < ${size}; i++) wp93_tab[i] = wp93_src[i];
  if (getenv("WP93_SWAP") != NULL) {
    void *t = wp93_tab[1];
    wp93_tab[1] = wp93_tab[2];
    wp93_tab[2] = t;
  }
}
`

/**
 * `ll` with its `switch` dispatcher's body a load from `@wp93_tab` and a call
 * through it: the IR holds the members in `@wp93_src`, and the returned C half
 * fills `@wp93_tab` from it at start-up. The bench writes this body.
 */
const tabled = (ll) => {
  const d = dispatcherOf(ll)
  const top = Math.max(...d.tags.keys())
  let size = 1
  while (size <= top) {
    size *= 2
  }
  const slots = Array.from({ length: size }, (_, t) => `${FN} ${d.tags.get(t) ?? d.fallback}`)
  const table = `[${size} x ${FN}]`
  const name = "@wp93_tab"
  const body = `define internal noundef i32 ${d.name}(i32 noundef %$t, i32 noundef %$a0, i32 noundef %$a1) #90 {
entry:
  %slot = and i32 %$t, ${size - 1}
  %wide = zext i32 %slot to i64
  %at = getelementptr inbounds ${table}, ${table}* ${name}, i64 0, i64 %wide
  %fn = load ${FN}, ${FN}* %at, align 8
  %r = tail call i32 %fn(i32 %$a0, i32 %$a1)
  ret i32 %r
}
`
  const globals = `@wp93_src = constant ${table} [${slots.join(", ")}], align 16\n@wp93_tab = global ${table} zeroinitializer, align 16\n`
  const out = `${ll.replace(d.match, body)}\n${globals}attributes #90 = { nounwind "probe-stack"="inline-asm" }\n`
  return { ll: out, c: installer(size) }
}

const TABLE = /^(@\$ref\.\S*\.tab) = internal unnamed_addr constant \[(\d+) x ([^\]]*)\] (\[.*\])$/m

/**
 * `ll` as the compiler emitted it, with its dispatcher's constant table moved
 * to `@wp93_tab`, a global the returned C half fills from `@wp93_src` at
 * start-up; the dispatcher's own load and call are untouched. A `switch`
 * dispatcher (K=8) gets the bench's table instead (`tabled`).
 */
const indirect = (ll) => {
  const m = TABLE.exec(ll)
  if (m === null) {
    return tabled(ll)
  }
  const [line, name, size, type, init] = m
  const table = `[${size} x ${type}]`
  const out = ll
    .replace(
      line,
      `@wp93_src = constant ${table} ${init}, align 16\n@wp93_tab = global ${table} zeroinitializer, align 16`
    )
    .replaceAll(name, "@wp93_tab")
  return { ll: out, c: installer(Number(size)) }
}

/** WP28 §11c: `ll` with `run`'s call of `transform` made through `@transform_fp`, which the C half installs. */
const s74Indirect = (ll) => {
  const call = /(%\d+) = call i32 @transform\(/
  if (!call.test(ll)) {
    fail("no call of transform in the §7.4 IR")
  }
  const out = `${ll.replace(call, `%wp93.fp = load ${FN}, ${FN}* @transform_fp, align 8\n  $1 = call i32 %wp93.fp(`)}
@transform_fp = global ${FN} null, align 8
@transform_src = constant ${FN} @transform, align 8
`
  const c = `#include <stdlib.h>
extern void *transform_fp;
extern void *const transform_src;
static int other(int x, int acc) { return x ^ acc; }
__attribute__((constructor)) static void wp93_install(void) {
  transform_fp = getenv("WP93_SWAP") != NULL ? (void *)other : transform_src;
}
`
  return { ll: out, c }
}

/** A C half shaped like `installer(size)` that fills a table nothing reads, to place a program's code as ind's is placed. */
const placed = (size) => `#include <stdlib.h>
static void *const wp93_pad_src[${size}] = {0};
void *wp93_pad_tab[${size}];
__attribute__((constructor)) static void wp93_pad(void) {
  for (int i = 0; i < ${size}; i++) wp93_pad_tab[i] = wp93_pad_src[i];
  if (getenv("WP93_SWAP") != NULL) {
    void *t = wp93_pad_tab[1];
    wp93_pad_tab[1] = wp93_pad_tab[2];
    wp93_pad_tab[2] = t;
  }
}
`

// The sides: { name, bin, args (per stream, or null for a §7.4 run), group }.
const sides = []
const add = (name, bin, group) => sides.push({ name, bin, group })

console.log("building…")
for (const k of KS) {
  const ll = compile(`k${k}`, streamProgram(k))
  const baseLl = compile(`k${k}.base`, streamProgram(k), basec)
  if (k > 8 && !TABLE.test(ll)) {
    fail(`the compiler under test emitted no dispatch table at K=${k}`)
  }
  if (TABLE.test(baseLl)) {
    fail(`the base compiler emitted a dispatch table at K=${k}: pass a --base that emits a switch`)
  }
  add(`base${k}`, link(`base${k}`, baseLl), "stream")
  add(`ship${k}`, link(`ship${k}`, ll), "stream")
  const ind = indirect(ll)
  add(`ind${k}`, link(`ind${k}`, ind.ll, ind.c), "stream")
  const size = /wp93_tab\[(\d+)\]/.exec(ind.c)[1]
  add(`shipat${k}`, link(`shipat${k}`, ll, placed(size)), "stream")
  if (k === 16) {
    add("base16copy", link("base16copy", baseLl), "stream")
  }
}
{
  const ll = compile("direct", streamProgram(1, true))
  add("direct", link("direct", ll), "stream")
  add("directcopy", link("directcopy", ll), "stream")
  add("k1", link("k1", compile("k1", streamProgram(1))), "stream")
}
for (const shape of ["serial", "array"]) {
  const ll = compile(shape, s74Program(shape))
  add(`${shape}.known`, link(`${shape}.known`, ll), shape)
  add(`${shape}.knowncopy`, link(`${shape}.knowncopy`, ll), shape)
  const ind = s74Indirect(ll)
  add(`${shape}.indirect`, link(`${shape}.indirect`, ind.ll, ind.c), shape)
}

/** One run: its answer and the ms its loop took. */
const runOnce = (bin, args) => {
  const r = spawnSync(bin, args, { encoding: "utf8", timeout: 600000 })
  const m = /^(-?\d+) (\d+)$/.exec(r.stdout.trim())
  if (r.status !== 0 || m === null) {
    fail(`${bin} ${args.join(" ")} exited ${r.status} printing ${JSON.stringify(r.stdout)}${r.stderr}`)
  }
  return { answer: m[1], ms: Number(m[2]) / 1e6 }
}

// Every (side, stream) pair is one job; a round runs each job once, the order
// turning by one job per round.
const jobs = []
for (const s of sides) {
  if (s.group === "stream") {
    STREAMS.forEach((stream, kind) => {
      jobs.push({
        side: s.name,
        stream,
        bin: s.bin,
        args: [String(kind), String(calls)],
      })
    })
  } else {
    jobs.push({ side: s.name, stream: s.group, bin: s.bin, args: [] })
  }
}
const times = new Map(jobs.map((j) => [`${j.side}/${j.stream}`, []]))
const answers = new Map()
for (let r = 0; r < rounds; r++) {
  for (let i = 0; i < jobs.length; i++) {
    const j = jobs[(i + r * 7) % jobs.length]
    const { answer, ms } = runOnce(j.bin, j.args)
    times.get(`${j.side}/${j.stream}`).push(ms)
    answers.set(`${j.side}/${j.stream}`, answer)
  }
  console.log(`round ${r + 1}/${rounds} done`)
}

const best = (key) => Math.min(...times.get(key))
const median = (key) => {
  const v = [...times.get(key)].sort((a, b) => a - b)
  return v.length % 2 === 1 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2
}
const spread = (key) => {
  const v = times.get(key)
  return (Math.max(...v) - Math.min(...v)) / Math.min(...v)
}
const same = (keys) => {
  const seen = new Set(keys.map((k) => answers.get(k)))
  if (seen.size !== 1) {
    fail(`${keys.join(", ")} printed different answers: ${[...seen].join(", ")}`)
  }
}
for (const stream of STREAMS) {
  for (const k of KS) {
    same([`base${k}/${stream}`, `ship${k}/${stream}`, `shipat${k}/${stream}`, `ind${k}/${stream}`])
  }
  same(["direct/" + stream, "directcopy/" + stream, "k1/" + stream])
}

const cpu = /model name\s*:\s*(.*)/.exec(fs.readFileSync("/proc/cpuinfo", "utf8"))?.[1] ?? os.cpus()[0].model
const baseVersion = spawnSync(basec.cmd, [...basec.prefix, "--version"], {
  encoding: "utf8",
  timeout: 60000,
}).stdout.trim()
const commit = spawnSync("git", ["rev-parse", "--short=10", "HEAD"], {
  cwd: root,
  encoding: "utf8",
}).stdout.trim()
const ns = (key) => ((best(key) * 1e6) / calls).toFixed(3)
const x = (a, b) => (best(a) / best(b)).toFixed(3)

console.log(
  `\nCPU ${cpu}, ${os.cpus().length} threads; bench at ${commit}; best and median of ${rounds} interleaved rounds; ${calls} calls a run; base ${baseVersion}`
)
let band = 0
for (const stream of STREAMS) {
  const pairBand = Math.max(
    Math.abs(best(`base16copy/${stream}`) / best(`base16/${stream}`) - 1),
    Math.abs(best(`directcopy/${stream}`) / best(`direct/${stream}`) - 1)
  )
  band = Math.max(band, pairBand)
  console.log(`\n## ${stream} (A-vs-A ${(pairBand * 100).toFixed(1)}%)`)
  console.log(
    "| K | base ns/call | ship ns/call | shipat ns/call | ind ns/call | base/ind | ship/ind | shipat/ind | base/ship | placement | base median ms | ship median ms | shipat median ms | ind median ms | max spread |"
  )
  console.log(
    "| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |"
  )
  for (const k of KS) {
    const ks = [`base${k}/${stream}`, `ship${k}/${stream}`, `shipat${k}/${stream}`, `ind${k}/${stream}`]
    const moved = Math.abs(best(ks[1]) / best(ks[2]) - 1)
    console.log(
      `| ${k} | ${ns(ks[0])} | ${ns(ks[1])} | ${ns(ks[2])} | ${ns(ks[3])} | ${x(ks[0], ks[3])} | ${x(ks[1], ks[3])} | ${x(ks[2], ks[3])} | ${x(ks[0], ks[1])} | ${(moved * 100).toFixed(1)}% | ${median(ks[0]).toFixed(1)} | ${median(ks[1]).toFixed(1)} | ${median(ks[2]).toFixed(1)} | ${median(ks[3]).toFixed(1)} | ${(Math.max(...ks.map(spread)) * 100).toFixed(1)}% |`
    )
  }
  console.log(
    `| set of one | ${ns(`k1/${stream}`)} | | | | | | | | | ${median(`k1/${stream}`).toFixed(1)} | | | | k1/direct ${x(`k1/${stream}`, `direct/${stream}`)} |`
  )
  console.log(
    `| direct | ${ns(`direct/${stream}`)} | | | | | | | | | ${median(`direct/${stream}`).toFixed(1)} | | | | |`
  )
}
console.log("\n## WP28 §7.4, re-run")
console.log("| shape | known best ms | known median | indirect best ms | indirect median | ratio | A-vs-A |")
console.log("| --- | ---: | ---: | ---: | ---: | ---: | ---: |")
for (const shape of ["serial", "array"]) {
  const k = `${shape}.known/${shape}`
  const c = `${shape}.knowncopy/${shape}`
  const i = `${shape}.indirect/${shape}`
  same([k, c, i])
  const ab = Math.abs(best(c) / best(k) - 1)
  band = Math.max(band, ab)
  console.log(
    `| ${shape} | ${best(k).toFixed(1)} | ${median(k).toFixed(1)} | ${best(i).toFixed(1)} | ${median(i).toFixed(1)} | ${x(i, k)} | ${(ab * 100).toFixed(1)}% |`
  )
}
console.log(`\nwidest A-vs-A band: ${(band * 100).toFixed(1)}%`)
