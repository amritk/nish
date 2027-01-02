#!/usr/bin/env node
// The CPU time of one frame of WP92's reference scene, against the 240 Hz budget.
//
//   node bench/ui-frame/run.mjs [--rounds N] [--base path/to/nish] [--cpu N]
//
// Builds main.ts with `build/nish` at `--profile speed` as `head`, and copies
// that binary byte for byte as `head-copy`: the binary timed against itself in
// the same interleaved rounds is the noise band. `--base` adds a column built
// by another compiler, whose `std/` is the one beside it. It runs the binaries
// in turn, rotating which goes first, `--rounds` times (default 9). A round's
// figure is the mean of 400 frames of one kind. It prints the median and best of
// those, their spread, the longest single frame of every round, and the A-vs-A
// band of the medians. `--cpu` pins every run to one CPU with `taskset`. A count
// that differs between two runs, or a frame of more than three draw calls, fails
// the bench, and no time does.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { withAllowPanics } from "../../tests/allow-panics.js"

const MOST_DRAWS = 3
const TARGET_US = 500

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")
const out = path.join(root, "build", "bench", "ui-frame")
const font = path.join(root, "tests", "fonts", "roboto-subset.ttf")
const flag = (name, fallback) => {
  const i = process.argv.indexOf(name)
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback
}
const rounds = Number(flag("--rounds", "9"))
const base = flag("--base", "")
const cpu = flag("--cpu", "")
if (!Number.isInteger(rounds) || rounds < 1) {
  process.stderr.write("bench/ui-frame: --rounds takes a whole number of 1 or more\n")
  process.exit(2)
}

const fail = (text) => {
  process.stderr.write(`bench/ui-frame: ${text}\n`)
  process.exit(1)
}

/** Runs a command, failing the bench with its output when it fails. */
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8" })
  if (r.status !== 0) {
    fail(`${cmd} ${args.join(" ")}\n${r.error ?? ""}${r.stdout ?? ""}${r.stderr ?? ""}`)
  }
  return r.stdout
}

/** Builds main.ts with `compiler` and answers the binary's path. */
const build = (label, compiler) => {
  const dir = path.join(out, label)
  fs.mkdirSync(dir, { recursive: true })
  const exe = path.join(dir, "ui-frame")
  const args = [path.join(here, "main.ts"), "-o", `${dir}/`, "--profile", "speed", "--link", exe]
  run(compiler, withAllowPanics(compiler, args))
  return { label, exe }
}

const head = build("head", path.join(root, "build", "nish"))
const copy = { label: "head-copy", exe: path.join(out, "head-copy") }
fs.copyFileSync(head.exe, copy.exe)
fs.chmodSync(copy.exe, 0o755)
const binaries = [head, copy]
if (base !== "") {
  binaries.push(build("base", path.resolve(base)))
}

// label -> row -> { means, longest }, in microseconds, one entry of each per round
const times = new Map(binaries.map((b) => [b.label, new Map()]))
// row -> boxes laid out, draw calls, quads and signal nodes
const counts = new Map()
for (let r = 0; r < rounds; r++) {
  for (let k = 0; k < binaries.length; k++) {
    const { label, exe } = binaries[(r + k) % binaries.length]
    const text = cpu === "" ? run(exe, [font]) : run("taskset", ["-c", cpu, exe, font])
    for (const line of text.trim().split("\n")) {
      const [row, each, longest, boxes, draws, quads, nodes] = line.split(" ")
      const count = `${boxes} | ${draws} | ${quads} | ${nodes}`
      if (counts.has(row) && counts.get(row) !== count) {
        fail(`${label} ${row} counted ${count}, not ${counts.get(row)}`)
      }
      if (Number(draws) > MOST_DRAWS) {
        fail(`${label} ${row} took ${draws} draw calls, more than ${MOST_DRAWS}`)
      }
      counts.set(row, count)
      const rows = times.get(label)
      const had = rows.get(row) ?? { means: [], longest: [] }
      had.means.push(Number(each) / 1000)
      had.longest.push(Number(longest) / 1000)
      rows.set(row, had)
    }
  }
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}
const spread = (xs) => (Math.max(...xs) - Math.min(...xs)) / Math.min(...xs)
const percent = (x) => `${(x * 100).toFixed(1)}%`

const model = os.cpus()[0]?.model ?? "unknown CPU"
console.log(`${model}, ${rounds} interleaved rounds, microseconds a frame, target ${TARGET_US}\n`)
const columns = binaries.map((b) => `${b.label} | best | spread | longest frame`).join(" | ")
console.log(`| row | boxes laid out | draw calls | quads | signal nodes | ${columns} | A-vs-A |`)
console.log(`| --- |${" ---: |".repeat(4 + binaries.length * 4 + 1)}`)
for (const [row, count] of counts) {
  const cells = binaries.map((b) => {
    const { means, longest } = times.get(b.label).get(row)
    const most = Math.max(...longest).toFixed(0)
    return `${median(means).toFixed(1)} | ${Math.min(...means).toFixed(1)} | ${percent(spread(means))} | ${most}`
  })
  const mid = (label) => median(times.get(label).get(row).means)
  const band = Math.abs(mid("head-copy") / mid("head") - 1)
  console.log(`| ${row} | ${count} | ${cells.join(" | ")} | ${percent(band)} |`)
}
