#!/usr/bin/env node
// The terrain demo's frame drawn offscreen, with nothing presented, timed at
// 1920x1080, 2560x1440 and 3840x2160 on 1, 2, 4 and every core: the Nish
// renderer (bench/gfx-terrain/main.ts, the thread count set by
// NISH_NUM_THREADS) and its C twin (bench/gfx-terrain/frame.c, a port this
// bench wrote) with pthreads (`--threads`).
//
//   node bench/gfx-terrain/run.mjs [--runs N] [--frames N] [--side N] [--sizes 1920x1080,...] [--threads 1,2,4,...] [--compiler path]
//
// Builds main.ts with the compiler (default build/nish) at `--profile speed`,
// and frame.c with clang at -O3 -ffp-contract=off -DTERRAIN_PTHREADS
// -pthread. Each way draws `--frames` frames (default 30) of a map of
// `--side` texels (default 2048) `--runs` times (default 3) at each size and
// thread count, and the table is each way's median megapixels a second and
// frames a second. The figures are the render alone: they exclude the
// upload, the present and the pixel-art chain, which the demo adds on the
// GPU. Every run at a size has to answer the same hash: a mismatch is
// printed and the exit status is 1. Making the maps is not timed. No GPU is
// needed.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")
const out = path.join(root, "build", "bench", "gfx-terrain")
const flag = (name, fallback) => {
  const i = process.argv.indexOf(name)
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback
}
const cores = os.availableParallelism()
const runs = Number(flag("--runs", "3"))
const frames = flag("--frames", "30")
const side = flag("--side", "2048")
const sizes = flag("--sizes", "1920x1080,2560x1440,3840x2160").split(",")
const counts = [
  ...new Set(
    flag("--threads", `1,2,4,${cores}`)
      .split(",")
      .map(Number)
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= cores)
  ),
].sort((a, b) => a - b)
// A count past the host's cores runs no more threads than it has, so it is
// dropped and each column names the threads it ran on.
if (counts.length === 0) {
  counts.push(cores)
}
const compiler = flag("--compiler", path.join(root, "build", "nish"))
const cc = process.env.CC || "clang"

fs.mkdirSync(out, { recursive: true })

/** Runs a build step, exiting with its output when it fails. */
const build = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8" })
  if (r.status !== 0) {
    process.stderr.write(
      `bench/gfx-terrain: ${cmd} ${args.join(" ")} failed\n${r.stdout ?? ""}${r.stderr ?? ""}`
    )
    process.exit(1)
  }
}

const nish = path.join(out, "terrain")
build(compiler, [path.join(here, "main.ts"), "--link", nish, "--profile", "speed"])
const cp = path.join(out, "frame-pthreads")
build(cc, [
  "-O3",
  "-ffp-contract=off",
  "-DTERRAIN_PTHREADS",
  "-pthread",
  path.join(here, "frame.c"),
  "-o",
  cp,
  "-lm",
])

const ways = []
for (const n of counts) {
  ways.push({ name: `Nish ${n}T`, exe: nish, args: [], env: { NISH_NUM_THREADS: String(n) } })
}
for (const n of counts) {
  ways.push({ name: `C ${n}T`, exe: cp, args: ["--threads", String(n)], env: {} })
}

/** One run's hash and milliseconds a frame, read from the line it prints. */
const once = (way, size) => {
  const r = spawnSync(way.exe, [...way.args, "--side", side, "--size", size, "--frames", frames], {
    encoding: "utf8",
    env: { ...process.env, ...way.env },
    timeout: 900000,
  })
  if (r.status !== 0) {
    process.stderr.write(
      `bench/gfx-terrain: ${way.name} at ${size} exited ${r.status}\n${r.stdout}${r.stderr}`
    )
    process.exit(1)
  }
  const hash = r.stdout.match(/\bhash (\d+)/)
  const per = r.stdout.match(/\bper-frame ([0-9.e+-]+)/)
  if (hash === null || per === null) {
    process.stderr.write(`bench/gfx-terrain: ${way.name} printed no hash and per-frame\n${r.stdout}`)
    process.exit(1)
  }
  return { hash: hash[1], ms: Number(per[1]) }
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}

let mismatched = false
const table = []
for (const size of sizes) {
  const [w, h] = size.split("x").map(Number)
  const row = { size, pixels: w * h, cells: [], hash: "" }
  for (const way of ways) {
    const results = []
    for (let i = 0; i < runs; i++) {
      results.push(once(way, size))
    }
    for (const r of results) {
      if (row.hash === "") {
        row.hash = r.hash
      } else if (r.hash !== row.hash) {
        mismatched = true
        console.log(`MISMATCH: ${way.name} at ${size} hashes ${r.hash}, the first run ${row.hash}`)
      }
    }
    row.cells.push(median(results.map((r) => r.ms)))
    process.stderr.write(".")
  }
  table.push(row)
}
process.stderr.write("\n")

const width = 16
console.log(
  "gfx-terrain: the render alone, offscreen; the figures exclude upload, present and the pixel-art chain. " +
    `Median of ${runs} run(s) of ${frames} frames of a ${side}-texel map; ${os.cpus()[0]?.model ?? "cpu"}, ${cores} cores`
)
console.log(`${"size".padEnd(11)}${ways.map((w) => w.name.padStart(width)).join("")}  hash`)
for (const row of table) {
  const mpps = row.cells.map((ms) => (ms > 0 ? row.pixels / (ms * 1000) : 0))
  console.log(
    `${`${row.size}`.padEnd(11)}${mpps.map((v) => `${v.toFixed(1)} MP/s`.padStart(width)).join("")}  ${row.hash}`
  )
  console.log(
    `${"".padEnd(11)}${row.cells.map((ms) => `${(ms > 0 ? 1000 / ms : 0).toFixed(1)} FPS`.padStart(width)).join("")}`
  )
}
if (mismatched) {
  console.log("gfx-terrain: the ways disagree; the frame is not the same bits in every way")
  process.exit(1)
}
