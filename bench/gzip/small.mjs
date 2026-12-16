#!/usr/bin/env node
// Small JSON bodies, the HTTP small-body path: `gzipInto` (fixed Huffman)
// against fixed.c, a C loop of the same scheme written for this bench, and
// zlib at level 1; then `GzipFixedCompressor` against `GzipCompressor` at
// `DEFLATE_FAST`. On feed-shaped JSON just under 1, 2, 4, 8 and 16 KB and on
// feed-small.mjs's 20-post feed (about 3.6 KB, the last row).
//
//   node bench/gzip/small.mjs [--rounds N] [--calls N] [--compiler path] [--cpu level]
//
// Writes the bodies (feed.mjs's `feedJson`, the largest item count under each
// size) to build/bench/gzip/, builds small.ts with the compiler (default
// build/nish, `--profile speed`, and `--cpu` when given, such as
// `x86-64-v3`) and fixed.c with `clang -O2 -march=<--cpu, or x86-64>` against
// the system zlib, then runs the two binaries one after the other in each of
// `--rounds` rounds (default 9), `--calls` calls a row (default 20000). It
// gunzips the C twin's output with Node's zlib, compares it byte for byte
// with `gzipInto`'s, and prints the median µs per call with the spread over
// the rounds, and the gzip size, per side.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import zlib from "node:zlib"
import { feedJson } from "./feed.mjs"
import { feedSmallJson } from "./feed-small.mjs"
import { withAllowPanics } from "../../tests/allow-panics.js"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")
const out = path.join(root, "build", "bench", "gzip")
const flag = (name, fallback) => {
  const i = process.argv.indexOf(name)
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback
}
const rounds = Number(flag("--rounds", "9"))
const calls = flag("--calls", "20000")
const compiler = flag("--compiler", path.join(root, "build", "nish"))
const cpu = flag("--cpu", null)

/** Runs a command, failing the bench with its output when it fails. */
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8" })
  if (r.status !== 0) {
    process.stderr.write(`${cmd} ${args.join(" ")}\n${r.stdout}${r.stderr}`)
    process.exit(1)
  }
  return r.stdout
}

fs.mkdirSync(out, { recursive: true })
const files = []
for (const kb of [1, 2, 4, 8, 16]) {
  let n = 1
  while (feedJson(n + 1).length <= kb * 1024) {
    n += 1
  }
  const file = path.join(out, `small-${kb}k.json`)
  fs.writeFileSync(file, feedJson(n))
  files.push(file)
}
const feedSmall = path.join(out, "small-feed-20.json")
fs.writeFileSync(feedSmall, feedSmallJson())
files.push(feedSmall)
run(
  compiler,
  withAllowPanics(compiler, [
    path.join(here, "small.ts"),
    "-o",
    `${out}/`,
    "--link",
    path.join(out, "gzip-small"),
    ...(cpu === null ? [] : ["--cpu", cpu]),
  ])
)
run("clang", [
  "-O2",
  `-march=${cpu ?? "x86-64"}`,
  path.join(here, "fixed.c"),
  "-o",
  path.join(out, "gzip-fixed-c"),
  "-lz",
])

// "encoder input" -> { size, ns: [] }
const rows = new Map()
for (let r = 0; r < rounds; r++) {
  for (const bin of ["gzip-small", "gzip-fixed-c"]) {
    for (const line of run(path.join(out, bin), [calls, ...files])
      .trim()
      .split("\n")) {
      const [encoder, input, size, ns, n] = line.split(" ")
      const key = `${encoder} ${input}`
      const row = rows.get(key) ?? { size: Number(size), ns: [] }
      row.ns.push(Number(ns) / Number(n))
      rows.set(key, row)
    }
  }
}
// The twin must gunzip to its input; where its bytes differ from
// `gzipInto`'s, the first differing offset is printed under the table.
const differ = []
for (const file of files) {
  const text = fs.readFileSync(file)
  const nish = fs.readFileSync(`${file}.nish.gz`)
  const twin = fs.readFileSync(`${file}.ctwin.gz`)
  if (!zlib.gunzipSync(twin).equals(text)) {
    process.stderr.write(`bench/gzip: the C twin's output for ${file} does not gunzip to it\n`)
    process.exit(1)
  }
  if (!nish.equals(twin)) {
    let i = 0
    while (i < nish.length && i < twin.length && nish[i] === twin[i]) {
      i += 1
    }
    differ.push(
      `${text.length}: gzipInto ${nish.length} bytes, C twin ${twin.length}, first difference at ${i}`
    )
  }
}
/** The lowest and highest µs per call over the rounds, as `lo–hi`. */
const spread = (xs) => `${(Math.min(...xs) / 1000).toFixed(2)}–${(Math.max(...xs) / 1000).toFixed(2)}`
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
console.log(`${rounds} rounds of ${calls} calls${cpu === null ? "" : `, --cpu ${cpu}`}; median (spread)\n`)
const pct = (size, n) => `${size} (${((100 * size) / n).toFixed(1)}%)`
console.log("| body | gzipInto µs | size | C twin µs | size | zlib -1 µs | size | Nish ÷ C |")
console.log("| --- | --- | --- | --- | --- | --- | --- | --- |")
for (const file of files) {
  const n = fs.statSync(file).size
  const into = rows.get(`into ${n}`)
  const twin = rows.get(`ctwin ${n}`)
  const z1 = rows.get(`zlib1 ${n}`)
  const ti = median(into.ns) / 1000
  const tc = median(twin.ns) / 1000
  const tz = median(z1.ns) / 1000
  console.log(
    `| ${n} | ${ti.toFixed(2)} (${spread(into.ns)}) | ${pct(into.size, n)} | ` +
      `${tc.toFixed(2)} (${spread(twin.ns)}) | ${pct(twin.size, n)} | ` +
      `${tz.toFixed(2)} (${spread(z1.ns)}) | ${pct(z1.size, n)} | ${(ti / tc).toFixed(2)}x |`
  )
}
console.log(
  differ.length === 0
    ? "\ngzipInto's and the C twin's members are byte for byte the same on every body.\n"
    : `\nThe members differ:\n${differ.join("\n")}\n`
)
console.log("| body | DEFLATE_FAST µs | size | fixed µs | size | fixed time | fixed size |")
console.log("| --- | --- | --- | --- | --- | --- | --- |")
for (const file of files) {
  const n = fs.statSync(file).size
  const fast = rows.get(`fast ${n}`)
  const fixed = rows.get(`fixed ${n}`)
  const tf = median(fast.ns) / 1000
  const tx = median(fixed.ns) / 1000
  console.log(
    `| ${n} | ${tf.toFixed(2)} (${spread(fast.ns)}) | ${pct(fast.size, n)} | ` +
      `${tx.toFixed(2)} (${spread(fixed.ns)}) | ${pct(fixed.size, n)} | ` +
      `${(tx / tf).toFixed(2)}x | ${(fixed.size / fast.size).toFixed(3)}x |`
  )
}
