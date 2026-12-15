// What the JSON string writer and the fixed-key copies cost per object on the
// sqlite-feed's field mix (a long body, a 24-byte timestamp, a short author),
// with no database under it, and how much of a difference this machine can see
// at all.
//
//   npm run build && node bench/json-fields/run.mjs [--rounds N] [--feeds N] [--cpu <cpu>] [--compiler <nish>] [--base <nish>]
//   node bench/json-fields/run.mjs --validate [--compiler <nish>]
//     --rounds N   timed rounds, rounded up to a multiple of the binaries so
//                  each goes first equally often (default 16), after one
//                  uncounted warm-up round
//     --feeds N    feeds per run, twenty objects each (default 50,000)
//     --cpu <cpu>  passed to every build (`--cpu x86-64-v3` is how the
//                  records in docs/BENCHMARKS.md were taken)
//     --base <nish>  also build `main.ts` with this compiler (another
//                  checkout's, say `main`'s: a compiler links the runtime of
//                  its own checkout) and time it in the same rounds; its
//                  checksums must be the build's, so its output is byte for
//                  byte the same, and the band is then the base timed against
//                  its own byte-identical copy
//     --validate   times nothing: builds `main.ts`, draws the same 64 posts
//                  here, writes the same feeds with `JSON.stringify`, and
//                  fails unless the binary's FNV-1a checksum and byte count
//                  are those of `JSON.stringify`'s bytes
//
// The build and the banded binary's copy run in rounds whose order turns, so a
// slow stretch of a shared machine falls on each. Each run times only its
// writes (`monotonicNanos` around each sixteen feeds; the checksum fold is
// outside the clock) and prints them with the checksum. The report is ns per
// object, min, median and interquartile range over the rounds. Two
// byte-identical binaries differ only by what the machine did to them, so a
// change is a gain or a loss only outside the band they give.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

import { resolveSeed } from "../../tests/self/seed.js"
import { compileArgv, compilerFrom } from "../compiler.mjs"

const root = path.resolve(import.meta.dirname, "..", "..")
const outDir = path.join(root, "build", "bench", "json-fields")
const nishc = compilerFrom(process.argv)

const fail = (msg) => {
  console.error(`bench/json-fields/run.mjs: ${msg}`)
  process.exit(2)
}

let rounds = 16
let feeds = 50000
let cpu = null
let baseSpec = null
let validate = false
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--feeds") {
    feeds = Number(argv[++i])
  } else if (argv[i] === "--cpu" && argv[i + 1] !== undefined) {
    cpu = argv[++i]
  } else if (argv[i] === "--base" && argv[i + 1] !== undefined) {
    baseSpec = path.resolve(argv[++i])
  } else if (argv[i] === "--validate") {
    validate = true
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(rounds >= 2 && feeds >= 1)) {
  fail("--rounds needs at least 2 and --feeds at least 1")
}

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

/** Build `main.ts` with `compiler` (`{ cmd, prefix }`) into `bin`. */
const build = (compiler, bin, label) => {
  const dir = path.join(outDir, label)
  fs.mkdirSync(dir, { recursive: true })
  const built = spawnSync(
    compiler.cmd,
    compileArgv(compiler, [
      path.join(root, "bench", "json-fields", "main.ts"),
      "-o",
      `${dir}${path.sep}`,
      "--link",
      bin,
      ...(cpu === null ? [] : ["--cpu", cpu]),
    ]),
    { cwd: root, encoding: "utf8", timeout: 600000 }
  )
  if (built.status !== 0) {
    fail(`the ${label} build failed (exit ${built.status})\n${built.stderr}`)
  }
}

/** One run of `bin` over `n` feeds: its answer without the time, and its ns per object. */
const runOnce = (bin, n) => {
  const r = spawnSync(bin, [String(n)], { encoding: "utf8", timeout: 600000 })
  const m = /^checksum (\d+) feeds (\d+) objects (\d+) bytes (\d+) ns (\d+)$/.exec(r.stdout.trim())
  if (r.status !== 0 || m === null) {
    fail(`${bin} exited ${r.status} printing ${JSON.stringify(r.stdout)}${r.stderr}`)
  }
  return {
    answer: `checksum ${m[1]} feeds ${m[2]} objects ${m[3]} bytes ${m[4]}`,
    ns: Number(m[5]) / Number(m[3]),
  }
}

/** main.ts's `Draw`: the same u32 generator, so the same 64 posts. */
const drawer = () => {
  let s = 42
  return (n) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return (s >>> 8) % n
  }
}

// main.ts's tables, in its order.
const WORDS = [
  ...["server", "database", "request", "latency", "cache", "index", "query", "benchmark"],
  ...["cpu", "memory", "disk", "network", "users", "coffee", "deploy", "release"],
  ...["bug", "feature", "rewrite", "refactor", "commit", "review", "shipping", "measuring"],
  ...["fast", "slow", "cheap", "simple", "boring", "weird", "honest", "tired"],
]
const ADJECTIVES = ["quiet", "rapid", "brave", "lucky", "sleepy", "bold", "calm", "eager"]
const NOUNS = ["otter", "falcon", "badger", "heron", "lynx", "panda", "raven", "walrus"]

/** The pool main.ts draws, as JS objects without their per-feed id. */
const pool = () => {
  const pick = drawer()
  const two = (v) => String(100 + v).slice(1)
  const posts = []
  for (let i = 0; i < 64; i++) {
    const pieces = []
    const sentences = 1 + pick(3)
    for (let s = 0; s < sentences; s++) {
      const many = 4 + pick(11)
      for (let w = 0; w < many; w++) {
        pieces.push(WORDS[pick(WORDS.length)])
      }
      pieces[pieces.length - 1] += ".!?"[pick(3)]
    }
    const b = [...pieces.join(" ")]
    b[0] = b[0].toUpperCase()
    const mid = b.length >> 1
    if (i % 32 === 7) {
      b[mid] = '"'
    } else if (i % 32 === 23) {
      b[mid] = "\n"
    }
    const month = 1 + pick(12)
    const day = 1 + pick(28)
    const hour = pick(24)
    const minute = pick(60)
    const second = pick(60)
    const milli = String(1000 + pick(1000)).slice(1)
    const createdAt = `2025-${two(month)}-${two(day)}T${two(hour)}:${two(minute)}:${two(second)}.${milli}Z`
    const a = pick(ADJECTIVES.length)
    const n = pick(NOUNS.length)
    const author = `${ADJECTIVES[a]}_${NOUNS[n]}_${1 + pick(50000)}`
    posts.push({ body: b.join(""), createdAt, author, likes: pick(1000) })
  }
  return posts
}

if (validate) {
  const bin = path.join(outDir, "app")
  build(nishc, bin, "build")
  const posts = pool()
  const n = 160
  let sum = 2166136261
  let bytes = 0
  for (let f = 0; f < n; f++) {
    const objects = []
    for (let k = 0; k < 20; k++) {
      const p = posts[(f * 7 + k * 3) % 64]
      objects.push({
        id: 500000 - f * 20 - k,
        body: p.body,
        // biome-ignore lint/style/useNamingConvention: the feed's field name
        created_at: p.createdAt,
        author: p.author,
        // biome-ignore lint/style/useNamingConvention: the feed's field name
        like_count: p.likes,
      })
    }
    const text = Buffer.from(JSON.stringify({ posts: objects }), "utf8")
    for (const x of text) {
      sum = Math.imul(sum ^ x, 16777619) >>> 0
    }
    bytes += text.length
  }
  const want = `checksum ${sum} feeds ${n} objects ${n * 20} bytes ${bytes}`
  const got = runOnce(bin, n).answer
  if (got !== want) {
    fail(`the binary printed ${got}; JSON.stringify of the same feeds gives ${want}`)
  }
  console.log(`json-fields: ${want}, the binary's bytes are JSON.stringify's`)
  process.exit(0)
}

const exe = path.join(outDir, "app")
const base = path.join(outDir, "app-base")
// The binary the band copies: the base with `--base`, else the build.
const banded = baseSpec === null ? exe : base
const copy = path.join(outDir, baseSpec === null ? "app-copy" : "app-base-copy")
build(nishc, exe, "build")
if (baseSpec !== null) {
  const baseCompiler = resolveSeed(baseSpec)
  if (baseCompiler.error !== undefined) {
    fail(`--base: ${baseCompiler.error}`)
  }
  build(baseCompiler, base, "base")
}
fs.copyFileSync(banded, copy)
if (!fs.readFileSync(banded).equals(fs.readFileSync(copy))) {
  fail(`the copy is not byte-identical to ${banded}`)
}

const sorted = (xs) => [...xs].sort((x, y) => x - y)
/** The `q` quantile of `xs`, linearly interpolated. */
const quantile = (xs, q) => {
  const s = sorted(xs)
  const at = (s.length - 1) * q
  const lo = Math.floor(at)
  return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (at - lo)
}
const median = (xs) => quantile(xs, 0.5)
const iqr = (xs) => quantile(xs, 0.75) - quantile(xs, 0.25)

// Index 0 is the build; then the banded binary (with `--base`) and its copy.
const bins = baseSpec === null ? [exe, copy] : [exe, base, copy]
const times = bins.map(() => [])
let answer = null
// Round 0 warms every binary and is not counted. The order turns each round,
// and the timed rounds are a multiple of the binaries, so each goes first
// equally often.
const timed = Math.ceil(rounds / bins.length) * bins.length
for (let round = 0; round <= timed; round++) {
  for (const k of bins.map((_, j) => (j + round) % bins.length)) {
    const r = runOnce(bins[k], feeds)
    if (answer !== null && r.answer !== answer) {
      fail(`round ${round}: ${bins[k]} printed ${r.answer}, not ${answer}`)
    }
    answer = r.answer
    if (round > 0) {
      times[k].push(r.ns)
    }
  }
}

const row = (label, ts) =>
  `${label.padEnd(10)} min ${Math.min(...ts).toFixed(2)} ns/object, median ${median(ts).toFixed(2)}, IQR ${iqr(ts).toFixed(2)}`
const who = baseSpec === null ? "build" : "base"
const a = baseSpec === null ? times[0] : times[1]
const b = times[bins.length - 1]
const band = (f) => (Math.abs(f(a) - f(b)) / f(a)) * 100
console.log(`json-fields: ${answer}, ${timed} rounds${cpu === null ? "" : `, --cpu ${cpu}`}`)
console.log(row("build", times[0]))
if (baseSpec !== null) {
  console.log(row("base", times[1]))
}
console.log(row(`${who} copy`, b))
console.log(
  `noise band (${who} against its byte-identical copy): min ${band((xs) => Math.min(...xs)).toFixed(1)}%, median ${band(median).toFixed(1)}%`
)
if (baseSpec !== null) {
  const change = (f) => (((f(times[1]) - f(times[0])) / f(times[1])) * 100).toFixed(1)
  console.log(
    `build against base: min ${change((xs) => Math.min(...xs))}% faster, median ${change(median)}% faster, x${(median(times[1]) / median(times[0])).toFixed(3)}; output byte-identical (same checksum)`
  )
}
