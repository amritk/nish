#!/usr/bin/env node
// 10,000 sprites a frame through nish/gfx's SpriteBatch, offscreen: the loop
// thread's CPU time a frame and the arena bytes a frame leaves behind.
//
//   node bench/gfx-sprites/run.mjs [--runs N] [--sprites N] [--compiler path]
//
// Builds bench/gfx-sprites/main.ts with the compiler (default build/nish)
// against SDL3 and wgpu-native (NISH_GFX_PREFIX, or build/gfx/<platform> as
// scripts/fetch-gfx.sh installs them), then runs it `--runs` times (default
// 3). Each run draws 1000 frames offscreen and prints the median and 90th
// percentile of frameCpuMs over every frame but the first two; the GPU's time
// is not in it. The summary is the median of the runs' medians and the
// largest p90. tests/gfx/checks/bench.js pins the budgets (docs/wp89-gfx.md,
// section 7). It exits 77 when no GPU adapter answers.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { withAllowPanics } from "../../tests/allow-panics.js"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")
const out = path.join(root, "build", "bench", "gfx-sprites")
const flag = (name, fallback) => {
  const i = process.argv.indexOf(name)
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback
}
const runs = Number(flag("--runs", "3"))
const sprites = flag("--sprites", "10000")
const compiler = flag("--compiler", path.join(root, "build", "nish"))

const arch = { x64: "x86_64", arm64: "aarch64" }[os.arch()]
const system = { linux: "linux", darwin: "macos" }[os.platform()]
const prefix = process.env.NISH_GFX_PREFIX || path.join(root, "build", "gfx", `${system}-${arch}`)
if (!fs.existsSync(path.join(prefix, "lib", "libwgpu_native.a"))) {
  process.stderr.write(`bench/gfx-sprites: no wgpu-native under ${prefix}: run scripts/fetch-gfx.sh\n`)
  process.exit(1)
}
fs.mkdirSync(out, { recursive: true })
const exe = path.join(out, "sprites")
const built = spawnSync(compiler, withAllowPanics(compiler, [path.join(here, "main.ts"), "--link", exe]), {
  cwd: root,
  encoding: "utf8",
  env: { ...process.env, NISH_GFX_PREFIX: prefix },
})
if (built.status !== 0) {
  process.stderr.write(`${built.stdout}${built.stderr}`)
  process.exit(1)
}

/** One run's figures, read from the lines main.ts prints. */
const parse = (stdout) => {
  const field = (name) => {
    const m = stdout.match(new RegExp(`\\b${name} (-?[0-9.e+-]+)`))
    return m === null ? Number.NaN : Number(m[1])
  }
  return { median: field("median"), p90: field("p90"), arena: field("frame"), dropped: field("dropped") }
}

const results = []
for (let i = 0; i < runs; i++) {
  const ran = spawnSync(exe, [sprites], { encoding: "utf8", timeout: 300000 })
  if (ran.status === 77) {
    process.stderr.write(`bench/gfx-sprites: no GPU adapter answered\n${ran.stderr}`)
    process.exit(77)
  }
  if (ran.status !== 0) {
    process.stderr.write(`bench/gfx-sprites: run ${i + 1} exited ${ran.status}\n${ran.stdout}${ran.stderr}`)
    process.exit(1)
  }
  const r = parse(ran.stdout)
  results.push(r)
  console.log(
    `run ${i + 1}: cpu median ${r.median.toFixed(3)} ms p90 ${r.p90.toFixed(3)} ms arena ${r.arena} B/frame dropped ${r.dropped}`
  )
}
const medians = results.map((r) => r.median).sort((a, b) => a - b)
const worst = Math.max(...results.map((r) => r.p90))
console.log(
  `gfx-sprites ${sprites} sprites, ${runs} runs: cpu median ${medians[Math.floor(medians.length / 2)].toFixed(3)} ms (runs ${medians[0].toFixed(3)} to ${medians[medians.length - 1].toFixed(3)}), worst p90 ${worst.toFixed(3)} ms`
)
