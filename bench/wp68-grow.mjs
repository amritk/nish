#!/usr/bin/env node
// WP68 S8: bench/wp68-grow.ts built by two compilers, each against its own
// std/, and run in turn, so a change to a buffer's growth shows as time and as
// peak size (docs/wp68-shared-libraries.md §16).
//
//   node bench/wp68-grow.mjs --base <nish> [--compiler <nish>] [--rounds N]
//
// Each binary also runs as a byte-identical copy, and a side's band is the
// distance between the medians of the two. The four take turns, each round
// starting at another, `--rounds` times (default 9), pinned to CPU 2 where
// `taskset` runs. A case is SLOWER when it is slower than the base by more than
// both bands. The script exits 1 when a build or a run fails, or when a peak is
// larger than the base's; a time never fails it, because one run is not
// evidence.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { compileArgv, compilerFrom } from "./compiler.mjs"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const outDir = path.join(root, "build", "bench", "wp68-grow")

const fail = (msg) => {
  console.error(`bench/wp68-grow.mjs: ${msg}`)
  process.exit(2)
}

const nishc = compilerFrom(process.argv)
let rounds = 9
let baseSpec = null
const argv = nishc.rest.slice(2)
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--base") {
    baseSpec = argv[++i] ?? null
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (baseSpec === null) {
  fail("--base needs a compiler")
}
if (!(Number.isInteger(rounds) && rounds >= 1)) {
  fail("--rounds needs a positive count")
}

fs.mkdirSync(outDir, { recursive: true })

/** The bench built by `compiler`, and a copy of it: two sides. */
const sidesOf = (compiler, label) => {
  const exe = path.join(outDir, label)
  const args = ["bench/wp68-grow.ts", "-o", `${exe}-ir/`, "--link", exe, "--profile", "speed"]
  const r = spawnSync(compiler.cmd, compileArgv(compiler, args), { cwd: root, encoding: "utf8" })
  if (r.status !== 0) {
    fail(`the ${label} build failed (exit ${r.status})\n${r.stdout}${r.stderr}`)
  }
  fs.copyFileSync(exe, `${exe}-copy`)
  return [
    { label, exe, times: new Map() },
    { label: `${label}-copy`, exe: `${exe}-copy`, times: new Map() },
  ]
}
const sides = [...sidesOf(compilerFrom(["--compiler", baseSpec]), "base"), ...sidesOf(nishc, "new")]

const pinned = spawnSync("taskset", ["-c", "2", "true"]).status === 0
const peaks = new Map()
for (let round = 0; round < rounds; round++) {
  for (let k = 0; k < sides.length; k++) {
    const side = sides[(round + k) % sides.length]
    const [cmd, args] = pinned ? ["taskset", ["-c", "2", side.exe]] : [side.exe, []]
    const r = spawnSync(cmd, args, { encoding: "utf8" })
    if (r.status !== 0) {
      fail(`${side.label} failed (exit ${r.status})\n${r.stdout}${r.stderr}`)
    }
    for (const m of r.stdout.matchAll(/^(\w+): ([\d.]+) us, peaks (\d+) and (\d+) bytes$/gm)) {
      const [, name, us, first, second] = m
      side.times.set(name, [...(side.times.get(name) ?? []), Number(us)])
      const now = [Number(first), Number(second)]
      const key = `${side.label.replace("-copy", "")} ${name}`
      if (peaks.has(key) && peaks.get(key).join() !== now.join()) {
        fail(`${key}: the peaks differ between two runs of one binary`)
      }
      peaks.set(key, now)
    }
  }
}

const sorted = (xs) => [...xs].sort((a, b) => a - b)
const median = (xs) => {
  const s = sorted(xs)
  const mid = s.length >> 1
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}
const pct = (x) => `${(x * 100).toFixed(1)}%`

const [base, baseCopy, now, nowCopy] = sides
const names = [...base.times.keys()]
if (names.length === 0 || names.some((name) => !now.times.has(name))) {
  fail("the two sides did not print the same cases")
}
console.log(
  `${os.cpus()[0]?.model ?? "unknown CPU"}, ${pinned ? "taskset -c 2" : "unpinned"}, ${rounds} rounds`
)
console.log(
  "| Case | Base us (spread) | New us (spread) | New vs base | Bands, base / new | Peaks, base | Peaks, new |"
)
console.log("| --- | --- | --- | ---: | --- | --- | --- |")
let raised = false
for (const name of names) {
  const cell = (side) => {
    const s = sorted(side.times.get(name))
    return `${median(s).toFixed(1)} (${s[0].toFixed(1)}-${s.at(-1).toFixed(1)})`
  }
  const band = (a, b) => Math.abs(median(b.times.get(name)) / median(a.times.get(name)) - 1)
  const move = median(now.times.get(name)) / median(base.times.get(name)) - 1
  const bands = [band(base, baseCopy), band(now, nowCopy)]
  const before = peaks.get(`base ${name}`)
  const after = peaks.get(`new ${name}`)
  const slower = move > Math.max(...bands) ? " SLOWER" : ""
  const higher = after.some((n, i) => n > before[i])
  raised ||= higher
  console.log(
    `| \`${name}\` | ${cell(base)} | ${cell(now)} | ${move > 0 ? "+" : ""}${pct(move)}${slower} | ` +
      `${bands.map(pct).join(" / ")} | ${before.join(", ")} | ${after.join(", ")}${higher ? " HIGHER" : ""} |`
  )
}
process.exit(raised ? 1 : 0)
