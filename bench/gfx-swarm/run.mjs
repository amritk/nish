#!/usr/bin/env node
// The swarm demo's step with nothing drawn, timed at four sizes in five ways:
// the Nish step a lane at a time on one thread, four lanes at a time on one
// thread and on every core, and its C twin (bench/gfx-swarm/step.c, a loop
// this bench wrote) on one thread and with pthreads on every core.
//
//   node bench/gfx-swarm/run.mjs [--runs N] [--steps N] [--sizes 25000,100000,...] [--compiler path]
//
// Builds bench/gfx-swarm/main.ts with the compiler (default build/nish) at
// `--profile speed`, and step.c with clang at -O3 -ffp-contract=off, plain and
// with -DSWARM_PTHREADS -pthread. Each way runs `--steps` steps (default 100)
// `--runs` times (default 3) at each size (default 25,000, 100,000, 250,000
// and 1,000,000 boids), and the table is each way's median milliseconds a
// step. Every way has to answer the scalar one-thread run's hash at its size:
// a mismatch is printed and the exit status is 1. Seeding is not timed. No
// GPU is needed.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")
const out = path.join(root, "build", "bench", "gfx-swarm")
const flag = (name, fallback) => {
  const i = process.argv.indexOf(name)
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback
}
const runs = Number(flag("--runs", "3"))
const steps = flag("--steps", "100")
const sizes = flag("--sizes", "25000,100000,250000,1000000").split(",")
const compiler = flag("--compiler", path.join(root, "build", "nish"))
const cc = process.env.CC || "clang"

fs.mkdirSync(out, { recursive: true })

/** Runs a build step, exiting with its output when it fails. */
const build = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8" })
  if (r.status !== 0) {
    process.stderr.write(
      `bench/gfx-swarm: ${cmd} ${args.join(" ")} failed\n${r.stdout ?? ""}${r.stderr ?? ""}`
    )
    process.exit(1)
  }
}

const nish = path.join(out, "swarm")
build(compiler, [path.join(here, "main.ts"), "--link", nish, "--profile", "speed"])
const c1 = path.join(out, "step-1t")
const cp = path.join(out, "step-pthreads")
const cflags = ["-O3", "-ffp-contract=off", path.join(here, "step.c")]
build(cc, [...cflags, "-o", c1, "-lm"])
build(cc, [...cflags, "-DSWARM_PTHREADS", "-pthread", "-o", cp, "-lm"])

const threads = String(os.availableParallelism())
const ways = [
  { name: "scalar-1T", exe: nish, args: ["--scalar", "--threads", "1"] },
  { name: "SIMD-1T", exe: nish, args: ["--threads", "1"] },
  { name: `SIMD-${threads}T`, exe: nish, args: [] },
  { name: "C 1T", exe: c1, args: [] },
  { name: `C pthreads-${threads}T`, exe: cp, args: ["--threads", threads] },
]

/** One run's hash and milliseconds a step, read from the line it prints. */
const once = (way, count) => {
  const r = spawnSync(way.exe, [...way.args, "--count", count, "--steps", steps], {
    encoding: "utf8",
    timeout: 900000,
  })
  if (r.status !== 0) {
    process.stderr.write(
      `bench/gfx-swarm: ${way.name} at ${count} exited ${r.status}\n${r.stdout}${r.stderr}`
    )
    process.exit(1)
  }
  const hash = r.stdout.match(/\bhash (\d+)/)
  const per = r.stdout.match(/\bper-step ([0-9.e+-]+)/)
  if (hash === null || per === null) {
    process.stderr.write(`bench/gfx-swarm: ${way.name} printed no hash and per-step\n${r.stdout}`)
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
for (const count of sizes) {
  const row = { count, cells: [], hash: "" }
  for (const way of ways) {
    const results = []
    for (let i = 0; i < runs; i++) {
      results.push(once(way, count))
    }
    for (const r of results) {
      if (row.hash === "") {
        row.hash = r.hash
      } else if (r.hash !== row.hash) {
        mismatched = true
        console.log(`MISMATCH: ${way.name} at ${count} boids hashes ${r.hash}, scalar-1T ${row.hash}`)
      }
    }
    row.cells.push(median(results.map((r) => r.ms)))
    process.stderr.write(".")
  }
  table.push(row)
}
process.stderr.write("\n")

const width = 18
console.log(
  `gfx-swarm: ms a step, median of ${runs} run(s) of ${steps} steps; ${os.cpus()[0]?.model ?? "cpu"}, ${threads} threads`
)
console.log(`${"boids".padEnd(10)}${ways.map((w) => w.name.padStart(width)).join("")}  hash`)
for (const row of table) {
  console.log(
    `${row.count.padEnd(10)}${row.cells.map((ms) => ms.toFixed(3).padStart(width)).join("")}  ${row.hash}`
  )
}
if (mismatched) {
  console.log("gfx-swarm: the ways disagree; the step is not the same bits in every mode")
  process.exit(1)
}
