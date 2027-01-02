// What HTTP/3's field lines cost a server per response written and per request
// received (the two rows of `main.ts`), and how much of a difference this
// machine can see at all.
//
//   npm run build && node bench/http3-fields/run.mjs [--rounds N] [--responses N] [--requests N] [--cpu <cpu>] [--compiler <nish>] [--base <nish>]
//     --rounds N     timed rounds, rounded up to a multiple of the binaries so
//                    each goes first equally often (default 16), after one
//                    uncounted warm-up round
//     --responses N  responses the `encode` row writes a run (default 200,000)
//     --requests N   requests the `receive` row takes a run (default 5,000)
//     --cpu <cpu>    passed to every build
//     --base <nish>  also build `main.ts` with this compiler (another
//                    checkout's, say `main`'s: a compiler reads the `std/` of
//                    its own checkout) and time it in the same rounds; its
//                    checksums must be the build's, and the band is then the
//                    base timed against its own byte-identical copy
//
// `encode` reaches `QpackEncoder` and not `Http3Connection`'s copies;
// `receive` reaches those copies, and its clock covers no encoder. So a change
// to either shows in one row, and the other says what else moved.
//
// The binaries run in rounds whose order turns, so a slow stretch of a shared
// machine falls on each. Each run prints a checksum of every byte it wrote or
// was handed, and every binary's must be the same. The report is ns per
// response or request: median [min-max] over the rounds, and the median of the
// per-round ratios. Two byte-identical binaries differ only by what the
// machine did to them, so a change counts only outside the band they give.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

import { resolveSeed } from "../../tests/self/seed.js"
import { compileArgv, compilerFrom } from "../compiler.mjs"

const root = path.resolve(import.meta.dirname, "..", "..")
const outDir = path.join(root, "build", "bench", "http3-fields")
const nishc = compilerFrom(process.argv)

const fail = (msg) => {
  console.error(`bench/http3-fields/run.mjs: ${msg}`)
  process.exit(2)
}

let rounds = 16
const counts = { encode: 200000, receive: 5000 }
let cpu = null
let baseSpec = null
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--responses") {
    counts.encode = Number(argv[++i])
  } else if (argv[i] === "--requests") {
    counts.receive = Number(argv[++i])
  } else if (argv[i] === "--cpu" && argv[i + 1] !== undefined) {
    cpu = argv[++i]
  } else if (argv[i] === "--base" && argv[i + 1] !== undefined) {
    baseSpec = path.resolve(argv[++i])
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(rounds >= 2 && counts.encode >= 1 && counts.receive >= 1)) {
  fail("--rounds needs at least 2, --responses and --requests at least 1")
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
      path.join(root, "bench", "http3-fields", "main.ts"),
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

/** One run of `row` in `bin`: its answer without the time, and its ns per response or request. */
const runOnce = (bin, row) => {
  const r = spawnSync(bin, [row, String(counts[row])], { encoding: "utf8", timeout: 600000 })
  const m = /^(checksum \d+ bytes \d+) each (\d+)$/.exec(r.stdout.trim())
  if (r.status !== 0 || m === null) {
    fail(`${bin} ${row} exited ${r.status} printing ${JSON.stringify(r.stdout)}${r.stderr}`)
  }
  return { answer: m[1], ns: Number(m[2]) }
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

const median = (xs) => {
  const s = [...xs].sort((x, y) => x - y)
  return (s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2
}
const spread = (xs) => `${Math.round(median(xs))} [${Math.min(...xs)}-${Math.max(...xs)}]`
/** The median of `ts` over `us` round by round, as a signed percentage, and how many rounds `ts` was lower in. */
const paired = (ts, us) => {
  const ratios = ts.map((t, k) => (t / us[k] - 1) * 100)
  const middle = median(ratios)
  return `${middle < 0 ? "" : "+"}${middle.toFixed(1)}%, lower in ${ratios.filter((x) => x < 0).length} of ${ratios.length}`
}

// Index 0 is the build; then the banded binary (with `--base`) and its copy.
const bins = baseSpec === null ? [exe, copy] : [exe, base, copy]
const rows = Object.keys(counts)
const times = Object.fromEntries(rows.map((row) => [row, bins.map(() => [])]))
const answers = {}
// Round 0 warms every binary and is not counted. The order turns each round,
// and the timed rounds are a multiple of the binaries, so each goes first
// equally often.
const timed = Math.ceil(rounds / bins.length) * bins.length
for (let round = 0; round <= timed; round++) {
  for (const row of rows) {
    for (const k of bins.map((_, j) => (j + round) % bins.length)) {
      const r = runOnce(bins[k], row)
      if (answers[row] !== undefined && r.answer !== answers[row]) {
        fail(`round ${round}, ${row}: ${bins[k]} printed ${r.answer}, not ${answers[row]}`)
      }
      answers[row] = r.answer
      if (round > 0) {
        times[row][k].push(r.ns)
      }
    }
  }
}

const who = baseSpec === null ? "build" : "base"
console.log(`http3-fields: ${timed} rounds${cpu === null ? "" : `, --cpu ${cpu}`}; ns each, median [min-max]`)
for (const row of rows) {
  const ts = times[row]
  const a = ts[baseSpec === null ? 0 : 1]
  const b = ts[bins.length - 1]
  console.log(`${row}: ${counts[row]} a run, ${answers[row]} from every binary`)
  console.log(`  build      ${spread(ts[0])}`)
  if (baseSpec !== null) {
    console.log(`  base       ${spread(ts[1])}`)
  }
  console.log(`  ${`${who} copy`.padEnd(10)} ${spread(b)}`)
  console.log(`  band, the copy against the ${who}: ${paired(b, a)}`)
  if (baseSpec !== null) {
    console.log(`  build against base: ${paired(ts[0], a)}`)
  }
}
