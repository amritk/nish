#!/usr/bin/env node
// An idle nish/gfx app: its CPU time while it waits for events, and the time
// from an input, and from requestRedraw(), to the frame that shows it.
//
//   node bench/gfx-idle/run.mjs [--runs N] [--seconds N] [--compiler path]
//
// Builds bench/gfx-idle/main.ts with the compiler (default build/nish)
// against SDL3 and wgpu-native (NISH_GFX_PREFIX, or build/gfx/<platform> as
// scripts/fetch-gfx.sh installs them) and tests/gfx/idle-x11.c with clang
// against Xlib, then runs the two under one Xvfb display `--runs` times
// (default 3). Each run leaves the app idle `--seconds` (default 10) and reads
// its CPU time from /proc, then presses space and times, from the window's
// pixels, the press to its presented frame and the requestRedraw() that frame
// makes to the next presented one. Linux only: it needs X11, Xvfb and /proc.
// tests/gfx/checks/bench.js pins the budgets. It exits 77 when no GPU adapter
// answers.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { withAllowPanics } from "../../tests/allow-panics.js"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")
const out = path.join(root, "build", "bench", "gfx-idle")
const flag = (name, fallback) => {
  const i = process.argv.indexOf(name)
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback
}
const runs = Number(flag("--runs", "3"))
const seconds = flag("--seconds", "10")
const compiler = flag("--compiler", path.join(root, "build", "nish"))

// The app and the helper under one Xvfb display: $1 the app, $2 the helper,
// $3 the idle seconds. When the helper fails the app is killed, so a missing
// window fails the run instead of hanging it.
const UNDER_XVFB = `"$1" & app=$!
"$2" nish-gfx-idle $app "$3"; helper=$?
if [ $helper -ne 0 ]; then kill $app; fi
wait $app; status=$?
echo "helper $helper app $status"`

const arch = { x64: "x86_64", arm64: "aarch64" }[os.arch()]
const prefix = process.env.NISH_GFX_PREFIX || path.join(root, "build", "gfx", `linux-${arch}`)
if (os.platform() !== "linux") {
  process.stderr.write("bench/gfx-idle: Linux only (X11, Xvfb and /proc)\n")
  process.exit(1)
}
if (!fs.existsSync(path.join(prefix, "lib", "libwgpu_native.a"))) {
  process.stderr.write(`bench/gfx-idle: no wgpu-native under ${prefix}: run scripts/fetch-gfx.sh\n`)
  process.exit(1)
}
fs.mkdirSync(out, { recursive: true })
const exe = path.join(out, "idle")
const helper = path.join(out, "idle-x11")
/** Runs a build step, failing the bench with its output when it fails. */
const build = (cmd, args, env) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", env })
  if (r.status !== 0) {
    process.stderr.write(`${cmd} ${args.join(" ")}\n${r.stdout}${r.stderr}`)
    process.exit(1)
  }
}
build(compiler, withAllowPanics(compiler, [path.join(here, "main.ts"), "--link", exe]), {
  ...process.env,
  NISH_GFX_PREFIX: prefix,
})
build("clang", [
  "-Wall",
  "-Wextra",
  "-Werror",
  "-O1",
  path.join(root, "tests", "gfx", "idle-x11.c"),
  "-lX11",
  "-o",
  helper,
])

const field = (text, name) => {
  const m = text.match(new RegExp(`\\b${name} (-?[0-9.]+)`))
  return m === null ? Number.NaN : Number(m[1])
}
const results = []
for (let i = 0; i < runs; i++) {
  const ran = spawnSync(
    "xvfb-run",
    ["-a", "-s", "-screen 0 320x200x24", "sh", "-c", UNDER_XVFB, "sh", exe, helper, seconds],
    { encoding: "utf8", timeout: 120000 }
  )
  if (ran.stdout.includes(" app 77")) {
    process.stderr.write(`bench/gfx-idle: no GPU adapter answered\n${ran.stderr}`)
    process.exit(77)
  }
  if (ran.status !== 0 || !ran.stdout.includes("helper 0 app 0")) {
    process.stderr.write(`bench/gfx-idle: run ${i + 1} failed\n${ran.stdout}${ran.stderr}`)
    process.exit(1)
  }
  const r = {
    cpu: field(ran.stdout, "cpu-ms"),
    input: field(ran.stdout, "input-ms"),
    redraw: field(ran.stdout, "redraw-ms"),
    frames: field(ran.stdout, "frames"),
  }
  results.push(r)
  console.log(
    `run ${i + 1}: idle cpu ${r.cpu} ms over ${seconds} s, input to frame ${r.input} ms, requestRedraw to frame ${r.redraw} ms, ${r.frames} frames drawn`
  )
}
const worst = (key) => Math.max(...results.map((r) => r[key]))
console.log(
  `gfx-idle ${runs} runs, worst: idle cpu ${worst("cpu")} ms over ${seconds} s, input to frame ${worst("input")} ms, requestRedraw to frame ${worst("redraw")} ms`
)
