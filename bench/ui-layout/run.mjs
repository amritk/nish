#!/usr/bin/env node
// What a flexbox layout of 10,000 nodes costs, and one text edit after it.
//
//   node bench/ui-layout/run.mjs [--rounds N] [--base path/to/nish] [--cpu N]
//
// Builds main.ts with `build/nish` at `--profile speed` as `head`, and copies
// that binary byte for byte as `head-copy`: the binary timed against itself in
// the same interleaved rounds is the noise band. `--base` adds a column built
// by another compiler, whose `std/` is the one beside it. It runs the binaries
// in turn, rotating which goes first, `--rounds` times (default 9), and prints
// each row's median and best microseconds a frame, the spread, the A-vs-A band of
// the medians, and how many nodes the last frame laid out. `--cpu` pins every run to one CPU with
// `taskset`. A node count that differs between two runs fails the bench.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { withAllowPanics } from "../../tests/allow-panics.js"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")
const out = path.join(root, "build", "bench", "ui-layout")
const flag = (name, fallback) => {
  const i = process.argv.indexOf(name)
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback
}
const rounds = Number(flag("--rounds", "9"))
const base = flag("--base", "")
const cpu = flag("--cpu", "")
if (!Number.isInteger(rounds) || rounds < 1) {
  process.stderr.write("bench/ui-layout: --rounds takes a whole number of 1 or more\n")
  process.exit(2)
}

/** Runs a command, failing the bench with its output when it fails. */
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8" })
  if (r.status !== 0) {
    process.stderr.write(`${cmd} ${args.join(" ")}\n${r.error ?? ""}${r.stdout ?? ""}${r.stderr ?? ""}`)
    process.exit(1)
  }
  return r.stdout
}

/** Builds main.ts with `compiler` and answers the binary's path. */
const build = (label, compiler) => {
  const dir = path.join(out, label)
  fs.mkdirSync(dir, { recursive: true })
  const exe = path.join(dir, "ui-layout")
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

// label -> row -> microseconds a frame, one per round
const times = new Map(binaries.map((b) => [b.label, new Map()]))
const boxes = new Map()
for (let r = 0; r < rounds; r++) {
  for (let k = 0; k < binaries.length; k++) {
    const { label, exe } = binaries[(r + k) % binaries.length]
    const text = cpu === "" ? run(exe, []) : run("taskset", ["-c", cpu, exe])
    for (const line of text.trim().split("\n")) {
      const [row, ns, frames, count] = line.split(" ")
      if (boxes.has(row) && boxes.get(row) !== count) {
        process.stderr.write(
          `bench/ui-layout: ${label} ${row} laid out ${count} nodes, not ${boxes.get(row)}\n`
        )
        process.exit(1)
      }
      boxes.set(row, count)
      const rows = times.get(label)
      rows.set(row, [...(rows.get(row) ?? []), Number(ns) / Number(frames) / 1000])
    }
  }
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}
const spread = (xs) => (Math.max(...xs) - Math.min(...xs)) / Math.min(...xs)
const percent = (x) => `${(x * 100).toFixed(1)}%`

console.log(`${os.cpus()[0]?.model ?? "unknown CPU"}, ${rounds} interleaved rounds, microseconds a frame\n`)
console.log(
  `| row | nodes laid out | ${binaries.map((b) => `${b.label} | best | spread`).join(" | ")} | A-vs-A |`
)
console.log(`| --- | ---: |${binaries.map(() => " ---: | ---: | ---: |").join("")} ---: |`)
for (const [row, count] of boxes) {
  const cells = binaries.map((b) => {
    const xs = times.get(b.label).get(row)
    return `${median(xs).toFixed(2)} | ${Math.min(...xs).toFixed(2)} | ${percent(spread(xs))}`
  })
  const band = Math.abs(median(times.get("head-copy").get(row)) / median(times.get("head").get(row)) - 1)
  console.log(`| ${row} | ${count} | ${cells.join(" | ")} | ${percent(band)} |`)
}
