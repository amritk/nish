// What a call through a set of K function references costs as the switch the
// compiler emits, as a table of function pointers, and as the indirect call a
// WP28 compat closure pays, at K = 8, 16, 32 and 64, on four streams of
// members; and WP28 §7.4's two programs, re-run at the same commit.
//
//   npm run build && node bench/wp93-dispatch/run.mjs [--rounds N] [--calls N] [--compiler <nish>]
//     --rounds N   timed rounds (default 7), each binary once per round, the
//                  order turning round by round; the best and the median are
//                  reported
//     --calls N    calls per stream run (default 100,000,000)
//
// The sides, each built with `scripts/build.sh … --profile speed`:
//   sw       the compiler's output as it is: the dispatcher WP51 ships, a
//            `switch` on the tag with a direct call per member
//   tab      that output with the dispatcher's body replaced by a load from a
//            constant table of the members' addresses, indexed by the tag
//            masked to the table's power-of-two size, and a call through it.
//            The bench writes this body: it is what a table lowering would emit
//   ind      the same load from a table a C constructor installs at start-up,
//            choosing between two orders by `getenv`, so LTO cannot see which
//            function a slot holds: the call through an opaque pointer that a
//            compat closure makes (WP51 §12.3's instrument)
//   direct   the same loop calling t0 by name, and K=1, a set of one, whose
//            dispatcher is the call alone
// Two sides are built twice byte for byte (direct, and sw at K=16), and how far
// apart a pair times is the band: a difference inside it is the machine.
//
// Streams (gen.mjs): mono (every call reaches t0), periodic (1,024 draws
// repeated), aperiodic (2^20 draws), signals (a dependency forest's effects in
// propagation order). Each program times only its call loop with
// `monotonicNanos`; the sides of one K and stream must print the same answer.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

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
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--calls") {
    calls = Number(argv[++i])
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(rounds >= 2 && calls >= 1 && calls < 2 ** 31)) {
  fail("--rounds needs at least 2 and --calls 1 to 2^31-1")
}

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

const KS = [8, 16, 32, 64]
const STREAMS = ["mono", "periodic", "aperiodic", "signals"]

/** Compile `source` to `<name>.ll`; its text. */
const compile = (name, source) => {
  const ts = path.join(outDir, `${name}.ts`)
  const ll = path.join(outDir, `${name}.ll`)
  fs.writeFileSync(ts, source)
  const r = spawnSync(nishc.cmd, compileArgv(nishc, [ts, "-o", ll, "--no-warn-performance"]), {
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

/**
 * `ll` with its dispatcher's body a load from a table and a call through it:
 * `constant` builds the table into the IR; otherwise the IR holds the members
 * in `@wp93_src` and calls through `@wp93_tab`, which the returned C half fills
 * at start-up from `@wp93_src`, in that order or with two slots swapped when
 * `WP93_SWAP` is set, so LTO cannot know what a slot holds.
 */
const tabled = (ll, constant) => {
  const d = dispatcherOf(ll)
  const top = Math.max(...d.tags.keys())
  let size = 1
  while (size <= top) {
    size *= 2
  }
  const slots = Array.from({ length: size }, (_, t) => `${FN} ${d.tags.get(t) ?? d.fallback}`)
  const table = `[${size} x ${FN}]`
  const name = constant ? "@wp93.tab" : "@wp93_tab"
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
  const globals = constant
    ? `@wp93.tab = internal unnamed_addr constant ${table} [${slots.join(", ")}], align 16\n`
    : `@wp93_src = constant ${table} [${slots.join(", ")}], align 16\n@wp93_tab = global ${table} zeroinitializer, align 16\n`
  const out = `${ll.replace(d.match, body)}\n${globals}attributes #90 = { nounwind "probe-stack"="inline-asm" }\n`
  const c = constant
    ? null
    : `#include <stdlib.h>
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
  return { ll: out, c }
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

// The sides: { name, bin, args (per stream, or null for a §7.4 run), group }.
const sides = []
const add = (name, bin, group) => sides.push({ name, bin, group })

console.log("building…")
for (const k of KS) {
  const ll = compile(`k${k}`, streamProgram(k))
  add(`sw${k}`, link(`sw${k}`, ll), "stream")
  const tab = tabled(ll, true)
  add(`tab${k}`, link(`tab${k}`, tab.ll), "stream")
  const ind = tabled(ll, false)
  add(`ind${k}`, link(`ind${k}`, ind.ll, ind.c), "stream")
  if (k === 16) {
    add("sw16copy", link("sw16copy", ll), "stream")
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
      jobs.push({ side: s.name, stream, bin: s.bin, args: [String(kind), String(calls)] })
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
    same([`sw${k}/${stream}`, `tab${k}/${stream}`, `ind${k}/${stream}`])
  }
  same(["direct/" + stream, "directcopy/" + stream, "k1/" + stream])
}

const cpu = /model name\s*:\s*(.*)/.exec(fs.readFileSync("/proc/cpuinfo", "utf8"))?.[1] ?? os.cpus()[0].model
const commit = spawnSync("git", ["rev-parse", "--short=10", "HEAD"], {
  cwd: root,
  encoding: "utf8",
}).stdout.trim()
const ns = (key) => ((best(key) * 1e6) / calls).toFixed(3)
const x = (a, b) => (best(a) / best(b)).toFixed(3)

console.log(
  `\nCPU ${cpu}, ${os.cpus().length} threads; bench at ${commit}; best and median of ${rounds} interleaved rounds; ${calls} calls a run`
)
let band = 0
for (const stream of STREAMS) {
  const pairBand = Math.max(
    Math.abs(best(`sw16copy/${stream}`) / best(`sw16/${stream}`) - 1),
    Math.abs(best(`directcopy/${stream}`) / best(`direct/${stream}`) - 1)
  )
  band = Math.max(band, pairBand)
  console.log(`\n## ${stream} (A-vs-A ${(pairBand * 100).toFixed(1)}%)`)
  console.log(
    "| K | sw ns/call | tab ns/call | ind ns/call | sw/ind | tab/ind | sw/tab | sw median ms | tab median ms | ind median ms | max spread |"
  )
  console.log("| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |")
  for (const k of KS) {
    const ks = [`sw${k}/${stream}`, `tab${k}/${stream}`, `ind${k}/${stream}`]
    console.log(
      `| ${k} | ${ns(ks[0])} | ${ns(ks[1])} | ${ns(ks[2])} | ${x(ks[0], ks[2])} | ${x(ks[1], ks[2])} | ${x(ks[0], ks[1])} | ${median(ks[0]).toFixed(1)} | ${median(ks[1]).toFixed(1)} | ${median(ks[2]).toFixed(1)} | ${(Math.max(...ks.map(spread)) * 100).toFixed(1)}% |`
    )
  }
  console.log(
    `| set of one | ${ns(`k1/${stream}`)} | | | | | | ${median(`k1/${stream}`).toFixed(1)} | | | k1/direct ${x(`k1/${stream}`, `direct/${stream}`)} |`
  )
  console.log(
    `| direct | ${ns(`direct/${stream}`)} | | | | | | ${median(`direct/${stream}`).toFixed(1)} | | | |`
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
