#!/usr/bin/env node
// WP112 S3: what a block of `nish/sound/mixer` costs by the number of voices,
// natively and as WebAssembly with and without `--cpu simd128`, and which form
// of an ear's filter each of the three runs fastest. The rows are the ones
// bench/sound-mixer.ts prints for `time` and `race`; docs/BENCHMARKS.md keeps
// the figures.
//
//   npm run build && WASI_SYSROOT=/usr node bench/sound-wasm.mjs [options]
//     --runs N         timed rounds after one warm-up (default 5, at least 1),
//                      rounded up to a multiple of five so each side leads equally
//     --only time      only the voices, or with `race` only the filters
//     --compiler <nish> the compiler (default build/nish)
//
// The program is compiled once for each target, and the wasm IR is linked
// twice, without and with the level, under `--opt speed`: a game that mixes in
// the page wants the fast build. `native` and `wasm` each have a byte-identical
// copy, and how far the medians of the two stray apart is that side's noise.
//
// Each run is its own Node process, for the native sides too, and the program
// times itself after a warm-up, so neither a start nor a compile is counted.
// Before anything is timed the program runs with no argument on every side,
// and the checksums of the samples have to agree.
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { setFlagsFromString } from "node:v8"

import { compileArgv, compilerFrom } from "./compiler.mjs"
import { medianOf } from "./par-reading.mjs"

const TIMEOUT_MS = 600000
/** The nanoseconds a frame lasts, at 48,000 a second. */
const FRAME_NS = 1e9 / 48000

/** Runs one module, which prints its own rows. */
const child = async (file, args) => {
  // As examples/wasi-host.mjs sets it, and before node:wasi is loaded.
  setFlagsFromString("--no-turbo-fast-api-calls")
  const { WASI } = await import("node:wasi")
  const wasi = new WASI({ version: "preview1", args: [file, ...args], env: {}, returnOnExit: true })
  const compiled = await WebAssembly.compile(fs.readFileSync(file))
  const instance = await WebAssembly.instantiate(compiled, wasi.getImportObject())
  process.exit(wasi.start(instance))
}
if (process.argv[2] === "--child") {
  await child(process.argv[3], process.argv.slice(4))
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const outDir = path.join(root, "build", "bench", "sound-wasm")
const source = path.join("bench", "sound-mixer.ts")
const nishc = compilerFrom(process.argv)

const fail = (msg) => {
  console.error(`bench/sound-wasm.mjs: ${msg}`)
  process.exit(2)
}

const MODES = ["time", "race"]
let runs = 5
let modes = MODES
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--runs") {
    runs = Number(argv[++i])
  } else if (argv[i] === "--only" && MODES.includes(argv[i + 1])) {
    modes = [argv[++i]]
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(runs >= 1)) {
  fail("--runs needs a positive count")
}

const run = (cmd, args) => {
  // NISH_WASM_OPT=0: a wasm-opt that happens to be on PATH is not what is measured.
  const env = { ...process.env, NISH_WASM_OPT: "0" }
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", env, timeout: TIMEOUT_MS })
  if (r.status !== 0) {
    fail(`${cmd} ${args.join(" ")} failed (exit ${r.status})\n${r.stdout}${r.stderr}`)
  }
  return r.stdout
}

/** Read before anything is timed, so a commit made during a long run is not the one reported. */
const commit = (() => {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8" }).trim()
  } catch {
    return "unknown"
  }
})()

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })
const built = (name) => path.join(outDir, name)
run(
  nishc.cmd,
  compileArgv(nishc, [source, "--profile", "speed", "--allow-panics", "--link", built("native")])
)
const ir = built("ir")
run(nishc.cmd, compileArgv(nishc, [source, "--allow-panics", "--target", "wasm32-wasi", "-o", ir + path.sep]))
const inputs = fs
  .readdirSync(ir)
  .filter((name) => name.endsWith(".ll"))
  .sort()
  .map((name) => path.join(ir, name))
const link = (name, flags) =>
  run("bash", [
    path.join("scripts", "build.sh"),
    ...inputs,
    path.join("runtime", "runtime.c"),
    "-o",
    built(name),
    "--profile",
    "wasi",
    "--opt",
    "speed",
    ...flags,
  ])
link("base.wasm", [])
link("simd128.wasm", ["--cpu", "simd128"])
fs.copyFileSync(built("native"), built("native-copy"))
fs.copyFileSync(built("base.wasm"), built("base-copy.wasm"))

const SIDES = [
  { name: "native", file: built("native") },
  { name: "native copy", file: built("native-copy") },
  { name: "wasm", file: built("base.wasm") },
  { name: "wasm copy", file: built("base-copy.wasm") },
  { name: "simd128", file: built("simd128.wasm") },
]
const once = (side, args) =>
  side.file.endsWith(".wasm")
    ? run(process.execPath, [fileURLToPath(import.meta.url), "--child", side.file, ...args])
    : run(side.file, args)

const sums = SIDES.map((side) => once(side, []).trim())
if (new Set(sums).size !== 1) {
  fail(`the sides mix different samples: ${SIDES.map((side, i) => `${side.name} ${sums[i]}`).join(", ")}`)
}

const cpu = os.cpus()
console.log(
  `commit ${commit}, ${cpu[0]?.model ?? "unknown CPU"}, ${cpu.length} CPUs, Node ${process.version}, checksum ${sums[0]}`
)

const rounds = Math.ceil(runs / SIDES.length) * SIDES.length
const tableRow = (cells) => console.log(`| ${cells.join(" | ")} |`)
const shown = (ns) => (ns < 100 ? ns.toFixed(2) : ns.toFixed(0))

/** Times one mode on every side in rotating rounds, the first uncounted, and prints a row for each of its lines. */
const timeMode = (mode) => {
  const times = new Map()
  for (let i = 0; i <= rounds; i++) {
    for (let j = 0; j < SIDES.length; j++) {
      const at = (i + j) % SIDES.length
      const printed = once(SIDES[at], [mode])
      for (const [, row, ns] of printed.matchAll(/^(.+): ([\d.]+(?:e-?\d+)?)$/gm)) {
        const sides = times.get(row) ?? SIDES.map(() => [])
        times.set(row, sides)
        if (i > 0) {
          sides[at].push(Number(ns))
        }
      }
    }
  }
  if (times.size === 0) {
    fail(`${mode} printed no row`)
  }
  // By place in `SIDES`: what is reported. The other two are each a copy of the one before.
  const kept = [0, 2, 4]
  const unit = mode === "time" ? "ns a frame" : "ns a sample for one ear"
  console.log(`\n${mode}, ${unit}: median (least to most) of ${rounds} rounds\n`)
  const share = mode === "time" ? ["% of the core: native", "wasm", "simd128"] : []
  tableRow([mode, ...kept.map((at) => SIDES[at].name), "native A-vs-A", "wasm A-vs-A", ...share])
  tableRow(["---", ...Array(5 + share.length).fill("---:")])
  for (const [row, sides] of times) {
    const medians = sides.map(medianOf)
    const apart = (a, b) => `${(Math.abs(medians[a] / medians[b] - 1) * 100).toFixed(1)} %`
    tableRow([
      row,
      ...kept.map(
        (at) => `${shown(medians[at])} (${shown(Math.min(...sides[at]))} to ${shown(Math.max(...sides[at]))})`
      ),
      apart(1, 0),
      apart(3, 2),
      ...(share.length > 0 ? kept.map((at) => ((medians[at] / FRAME_NS) * 100).toFixed(2)) : []),
    ])
  }
}

for (const mode of modes) {
  timeMode(mode)
}
