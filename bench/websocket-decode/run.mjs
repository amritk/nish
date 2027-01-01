// ns per frame for `WsDecoder`, this checkout's build against another's.
//
//   npm run build && node bench/websocket-decode/run.mjs --base <nish> [--rounds N] [--cpu <cpu>] [--compiler <nish>]
//     --base <nish>  another checkout's compiler, which builds `main.ts` with
//                    its own `std/`
//     --rounds N     timed rounds, rounded up to a multiple of three (default 15),
//                    after one uncounted warm-up round
//     --cpu <cpu>    passed to both builds
//
// Each round runs the build, the base and a byte-identical copy of the base, in
// an order that turns. Two identical binaries differ only by what the machine
// did to them, so a row is a gain or a loss only outside the band they give.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

import { resolveSeed } from "../../tests/self/seed.js"
import { compileArgv, compilerFrom } from "../compiler.mjs"

const root = path.resolve(import.meta.dirname, "..", "..")
const outDir = path.join(root, "build", "bench", "websocket-decode")
const compiler = compilerFrom(process.argv)

const fail = (msg) => {
  console.error(`bench/websocket-decode/run.mjs: ${msg}`)
  process.exit(2)
}

let rounds = 15
let cpu = null
let baseSpec = null
const argv = compiler.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds" && argv[i + 1] !== undefined) {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--cpu" && argv[i + 1] !== undefined) {
    cpu = argv[++i]
  } else if (argv[i] === "--base" && argv[i + 1] !== undefined) {
    baseSpec = path.resolve(argv[++i])
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (baseSpec === null || !(rounds >= 3)) {
  fail("--base <nish> is needed, and --rounds needs at least 3")
}
const baseCompiler = resolveSeed(baseSpec)
if (baseCompiler.error !== undefined) {
  fail(`--base: ${baseCompiler.error}`)
}

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

/** Build `main.ts` with `by` (`{ cmd, prefix }`) and answer the binary. */
const build = (by, label) => {
  const bin = path.join(outDir, label)
  const source = path.join(root, "bench", "websocket-decode", "main.ts")
  const flags = [
    "--link",
    bin,
    "--profile",
    "speed",
    "--allow-panics",
    ...(cpu === null ? [] : ["--cpu", cpu]),
  ]
  const built = spawnSync(by.cmd, compileArgv(by, [source, "-o", `${bin}-ll${path.sep}`, ...flags]), {
    cwd: root,
    encoding: "utf8",
    timeout: 600000,
  })
  if (built.status !== 0) {
    fail(`the ${label} build failed (exit ${built.status})\n${built.stderr}`)
  }
  return bin
}

/** One run of `bin`: a map from `kind size` to its ns per frame. */
const runOnce = (bin) => {
  const r = spawnSync(bin, [], { encoding: "utf8", timeout: 600000 })
  const rows = new Map()
  for (const line of r.stdout.trim().split("\n")) {
    const m = /^(\w+ \d+) ([\d.]+) ok$/.exec(line)
    if (r.status !== 0 || m === null) {
      fail(`${bin} exited ${r.status} printing ${JSON.stringify(line)}${r.stderr}`)
    }
    rows.set(m[1], Number(m[2]))
  }
  return rows
}

const exe = build(compiler, "build")
const base = build(baseCompiler, "base")
const copy = path.join(outDir, "base-copy")
fs.copyFileSync(base, copy)

const bins = [exe, base, copy]
const times = bins.map(() => new Map())
// Round 0 warms every binary and is not counted.
const timed = Math.ceil(rounds / bins.length) * bins.length
for (let round = 0; round <= timed; round++) {
  for (const k of bins.map((_, j) => (j + round) % bins.length)) {
    for (const [row, ns] of runOnce(bins[k])) {
      if (round > 0) {
        times[k].set(row, [...(times[k].get(row) ?? []), ns])
      }
    }
  }
}

const sorted = (xs) => [...xs].sort((x, y) => x - y)
const median = (xs) => {
  const s = sorted(xs)
  return (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2
}
const cell = (xs) => {
  const s = sorted(xs)
  return `${median(xs).toFixed(1)} [${s[0].toFixed(1)}-${s[s.length - 1].toFixed(1)}]`
}
console.log(
  `websocket-decode: ${timed} rounds${cpu === null ? "" : `, --cpu ${cpu}`}, ns per frame, median [min-max]`
)
console.log("| payload, bytes | base | build | base / build | band (base against its copy) |")
console.log("| --- | ---: | ---: | ---: | ---: |")
for (const [row, ours] of times[0]) {
  const theirs = times[1].get(row)
  const band = (Math.abs(median(times[2].get(row)) - median(theirs)) / median(theirs)) * 100
  console.log(
    `| ${row} | ${cell(theirs)} | ${cell(ours)} | ${(median(theirs) / median(ours)).toFixed(2)}x | ${band.toFixed(1)}% |`
  )
}
