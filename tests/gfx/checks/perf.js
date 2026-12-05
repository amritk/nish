// WP89 S9's checks: nish/gfx's performance layer. tests/gfx/scale.ts drives
// nish/gfx/scale's controller with synthetic frame times, a load step up and
// then down, and prints one line a phase; each line is pinned here.
// docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { gfxPrefix } from "./game.js"

// What tests/gfx/scale.ts prints, one line a rule. At 60 Hz the budget is
// 14.17 ms; a frame costs its load times the scale squared.
const SCALE_LINES = [
  [
    "it aims at 60 Hz with a budget of 0.85 of the interval",
    "hold 30 budget 14.166666666666668 target 16.666666666666668",
  ],
  [
    "a light load (8 ms at full scale) leaves the scale at 1 with no change",
    "calm scale 1 low 1 high 1 changes 0 reversals 0 gap -1 settled true",
  ],
  [
    "a heavy load (25 ms at full scale) drops the scale to 0.75 in two changes 38 frames apart, never rising, and it settles",
    "load scale 0.75 low 0.75 high 1 changes 2 reversals 0 gap 38 settled true",
  ],
  ["the settled scale fits the budget", "load cost 14.0625"],
  [
    "the load easing raises it a step at a time back to 1, 90 frames apart, never falling, and it settles",
    "ease scale 1 low 0.75 high 1 changes 4 reversals 0 gap 90 settled true",
  ],
  [
    "a load no scale fits stops at minScale and stays",
    "crush scale 0.5 low 0.5 high 1 changes 1 reversals 0 gap -1 settled true",
  ],
  [
    "NaN bounds are the defaults, a minScale above maxScale is maxScale, a bound below a step is a step, a zero rate is 60 Hz",
    "bounds nan 0.5 1 16.666666666666668 tight 0.6875 0.6875 tiny 0.0625 4.166666666666667",
  ],
  ["a zero or NaN frame time is not a frame", "ignored primed false scale 1"],
  [
    "a display reporting 0 mHz is budgeted at 60 Hz, one reporting 144000 at 144 Hz, and the 144 Hz budget is the tighter",
    "refresh none 60 fast 144 tighter true",
  ],
  ["a side at a scale rounds down and is at least 1", "side 720 405 1 1"],
]

/** tests/gfx/scale.ts natively, in both number modes. */
const scaleChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang")) {
    skip("gfx: clang is not on PATH, so tests/gfx/scale.ts is not built")
    return
  }
  const dir = path.join(buildDir, "gfx-scale")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const outputs = []
  for (const mode of ["i32", "f64"]) {
    const exe = path.join(dir, `scale-${mode}`)
    const linked = spawnSync(
      nish,
      [path.join("tests", "gfx", "scale.ts"), "--number-mode", mode, "--link", exe],
      {
        cwd: root,
        encoding: "utf8",
      }
    )
    const run = linked.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 30000 }) : linked
    check(
      `gfx: tests/gfx/scale.ts links and runs to 0 under --number-mode ${mode}`,
      run.status === 0,
      shown(run)
    )
    outputs.push(run.status === 0 ? run.stdout.split("\n") : [])
  }
  const [narrow, wide] = outputs
  for (const [rule, line] of SCALE_LINES) {
    check(
      `gfx: nish/gfx/scale: ${rule}`,
      narrow.includes(line) && wide.includes(line),
      `want ${line}\ni32: ${narrow.join(" | ")}\nf64: ${wide.join(" | ")}`
    )
  }
}

// What tests/gfx/scale-offscreen.ts prints for each rule: the pixels at
// 8,8 (white tile), 40,40 (red tile) and 24,24 (background), and for the
// straddling scene at 63,32 and 63,63 (the white half's last column) and
// 8,32 (the black half).
const OFFSCREEN_LINES = [
  [
    "without dynamicResolution runApp draws at scale 1, never recreates the scene, and reports present mode 0 offscreen",
    "off scale 1 resizes 0 present 0 fifo 1",
  ],
  ["the full-scale frame's reference pixels", "off 255,255,255,255 255,0,0,255 0,0,0,255"],
  [
    "dynamicResolution at a fixed scale of 0.5 holds the scale and never recreates the scene",
    "half scale 0.5 resizes 0",
  ],
  [
    "a scene drawn at 0.5 and upscaled presents the full-scale frame's pixels",
    "half 255,255,255,255 255,0,0,255 0,0,0,255",
  ],
  [
    "at 0.75 a sprite reaching the scene's edge stays white to the frame's last column and row, with nothing past the scene blended in",
    "edge 255,255,255,255 255,255,255,255 0,0,0,255",
  ],
]

/** tests/gfx/scale-offscreen.ts natively: dynamic resolution's upscale, read back. */
const offscreenChecks = ({ check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so nish/gfx's dynamic resolution is not drawn: run scripts/fetch-gfx.sh"
    )
    return
  }
  const dir = path.join(buildDir, "gfx-scale-offscreen")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const exe = path.join(dir, "scale-offscreen")
  const built = spawnSync(nish, [path.join("tests", "gfx", "scale-offscreen.ts"), "--link", exe], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })
  const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 120000 }) : built
  if (built.status === 0 && ran.status === 77) {
    skip(`gfx: no GPU adapter answered (${ran.stderr.trim()}), so dynamic resolution is not drawn`)
    return
  }
  check("gfx: tests/gfx/scale-offscreen.ts links and runs to 0", ran.status === 0, shown(ran))
  const lines = ran.stdout.split("\n")
  for (const [rule, line] of OFFSCREEN_LINES) {
    check(`gfx: nish/gfx dynamic resolution: ${rule}`, lines.includes(line), `want ${line}\n${ran.stdout}`)
  }
}

// The app and tests/gfx/resize-x11.c under one Xvfb display: $1 is the app,
// $2 the helper, $3 and $4 the app's arguments. When the helper fails the app
// is killed, so a missing window fails the check instead of hanging the job.
const UNDER_XVFB = `"$1" "$3" "$4" & app=$!
"$2" nish-scale-window 96 72; helper=$?
if [ $helper -ne 0 ]; then kill $app; fi
wait $app; status=$?
echo "helper $helper app $status"`

// The present modes std/gfx.ts names: GFX_PRESENT_FIFO, _IMMEDIATE, _MAILBOX.
const FIFO = 1
const IMMEDIATE = 3
const MAILBOX = 4

// How far apart two reads of the same grey may be: rounding in the upscale.
const GREY_SLACK = 3

/** The `pixel X Y R G B` line tests/gfx/resize-x11.c printed for (x, y), as [r, g, b], or null. */
const pixelAt = (lines, x, y) => {
  const line = lines.find((l) => l.startsWith(`pixel ${x} ${y} `))
  return line === undefined ? null : line.split(" ").slice(3).map(Number)
}

/** Whether every channel of `rgb` is within `slack` of `value`. */
const near = (rgb, value, slack) => rgb !== null && rgb.every((c) => Math.abs(c - value) <= slack)

/**
 * tests/gfx/scale-window.ts in a window under Xvfb, with vsync and without,
 * with dynamic resolution and without: the present mode the shim reports,
 * the scene remade when the window resizes, the pixels the first frame after
 * the resize shows, and the refresh rate the controller budgets against.
 * Each check reads what the app and the helper print and the exit statuses,
 * never Xvfb's or Xlib's messages.
 */
const windowChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so nish/gfx's window is not opened: run scripts/fetch-gfx.sh"
    )
    return
  }
  if (!has("xvfb-run")) {
    skip("gfx: xvfb-run is not on PATH, so nish/gfx's present mode and resize are not checked in a window")
    return
  }
  const dir = path.join(buildDir, "gfx-scale-window")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const helper = path.join(dir, "resize-x11")
  const helped = spawnSync(
    "clang",
    [
      "-Wall",
      "-Wextra",
      "-Werror",
      "-O1",
      path.join(root, "tests", "gfx", "resize-x11.c"),
      "-lX11",
      "-o",
      helper,
    ],
    { encoding: "utf8" }
  )
  check("gfx: tests/gfx/resize-x11.c builds with -Wall -Wextra -Werror", helped.status === 0, shown(helped))
  const exe = path.join(dir, "scale-window")
  const built = spawnSync(nish, [path.join("tests", "gfx", "scale-window.ts"), "--link", exe], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })
  check("gfx: tests/gfx/scale-window.ts links natively", built.status === 0, shown(built))
  if (helped.status !== 0 || built.status !== 0) {
    return
  }
  const opened = (vsync, mode) => {
    const ran = spawnSync(
      "xvfb-run",
      ["-a", "-s", "-screen 0 320x200x24", "sh", "-c", UNDER_XVFB, "sh", exe, helper, vsync, mode],
      { encoding: "utf8", timeout: 120000 }
    )
    const lines = ran.stdout.split("\n")
    const report = lines.find((line) => line.startsWith("window ")) ?? ""
    const [, , , , present, , resizes, , refresh] = report.split(" ")
    return {
      ran,
      done: ran.status === 0 && lines.includes("helper 0 app 0") && report.startsWith("window status 0 "),
      present: Number(present),
      resizes: Number(resizes),
      refresh: Number(refresh),
      tile: pixelAt(lines, 23, 4),
      past: pixelAt(lines, 24, 4),
      grey: pixelAt(lines, 48, 60),
    }
  }
  const synced = opened("vsync", "dynamic")
  const free = opened("novsync", "dynamic")
  const direct = opened("vsync", "direct")
  check(
    "gfx: a window with vsync, resized and closed by tests/gfx/resize-x11.c under Xvfb, runs to 0",
    synced.done,
    shown(synced.ran)
  )
  check("gfx: a window without vsync, resized and closed under Xvfb, runs to 0", free.done, shown(free.ran))
  check(
    "gfx: a window without dynamic resolution, resized and closed under Xvfb, runs to 0",
    direct.done,
    shown(direct.ran)
  )
  check(
    "gfx: with vsync the shim presents in Fifo and App.presentMode reports it",
    synced.done && synced.present === FIFO,
    synced.ran.stdout
  )
  check(
    "gfx: without vsync on lavapipe the shim presents in Mailbox or Immediate, never Fifo, and App.presentMode reports it",
    free.done && (free.present === MAILBOX || free.present === IMMEDIATE),
    free.ran.stdout
  )
  check(
    "gfx: a window resize remakes the dynamic-resolution scene at the new size",
    synced.done && synced.resizes >= 1 && free.done && free.resizes >= 1 && direct.resizes === 0,
    `${synced.ran.stdout}\n${free.ran.stdout}\n${direct.ran.stdout}`
  )
  // At 96 pixels wide a 16-unit tile of a 64-unit camera ends at column 24.
  // A frame drawn into the scene target at its old size and stretched over
  // the window blurs that edge: column 24 reads about 113, not 0.
  check(
    "gfx: the frame that sees a resize is drawn at the new size, so the tile's edge stays sharp at column 24",
    [synced, free, direct].every((run) => near(run.tile, 255, 0) && near(run.past, 0, 0)),
    `${synced.ran.stdout}\n${free.ran.stdout}\n${direct.ran.stdout}`
  )
  check(
    "gfx: on an sRGB window a mid-grey reads the same with dynamic resolution as without, within 3",
    direct.grey !== null &&
      synced.grey !== null &&
      direct.grey.every((c, i) => Math.abs(c - synced.grey[i]) <= GREY_SLACK),
    `${synced.ran.stdout}\n${direct.ran.stdout}`
  )
  check(
    "gfx: App.refreshHz reports the display's refresh rate, or 0 where it reports none, the same with dynamic resolution and without",
    synced.done &&
      Number.isFinite(synced.refresh) &&
      synced.refresh >= 0 &&
      synced.refresh === direct.refresh,
    `${synced.ran.stdout}\n${direct.ran.stdout}`
  )
}

/**
 * nish/gfx's wasm32 twin. sceneResizes, presentMode and refreshHz are
 * declared with their defaults and nothing in it reads them. Since S19 the
 * page scales as the native loop does: the twin hands dynamicResolution and
 * its bounds to the page through GFX_APP, and a frame's scale is the page's
 * `frameScale()` under dynamicResolution and 1 without it.
 */
const wasmChecks = ({ check, root }) => {
  const twin = fs.readFileSync(path.join(root, "std", "gfx.wasm32.ts"), "utf8")
  const reads = (field) =>
    twin.split("\n").filter((line) => line.includes(field) && !/^\s*(\*|\/\/|\/\*\*)/.test(line))
  const declared = (field) => new RegExp(`^\\s*(readonly\\s+)?${field}:|^\\s*this\\.${field} = `)
  const unread = ["sceneResizes", "presentMode", "refreshHz"]
  const stray = unread.flatMap((field) => reads(field).filter((line) => !declared(field).test(line)))
  check(
    "gfx: std/gfx.wasm32.ts declares sceneResizes, presentMode and refreshHz and never reads them",
    unread.every((field) => reads(field).length === 2) && stray.length === 0,
    stray.join("\n") || unread.map((field) => `${field}: ${reads(field).length}`).join(", ")
  )
  // Each of dynamicResolution, minScale and maxScale: its declaration, its
  // default and one store into GFX_APP for the page; dynamicResolution's
  // one other read picks the frame's scale.
  const stores = {
    dynamicResolution: /^\s*GFX_APP\[GFX_APP_DYNAMIC\] = app\.dynamicResolution \? 1\.0 : 0\.0$/,
    minScale: /^\s*GFX_APP\[GFX_APP_MIN_SCALE\] = app\.minScale$/,
    maxScale: /^\s*GFX_APP\[GFX_APP_MAX_SCALE\] = app\.maxScale$/,
  }
  const picks = /^\s*app\.scale = app\.dynamicResolution \? frameScale\(\) : 1\.0$/
  const handed = Object.entries(stores).flatMap(([field, store]) =>
    reads(field).filter((line) => !declared(field).test(line) && !store.test(line) && !picks.test(line))
  )
  check(
    "gfx: std/gfx.wasm32.ts hands dynamicResolution and its bounds to the page through GFX_APP and reads them nowhere else",
    Object.entries(stores).every(
      ([field, store]) => reads(field).filter((line) => store.test(line)).length === 1
    ) &&
      reads("dynamicResolution").length === 4 &&
      reads("minScale").length === 3 &&
      reads("maxScale").length === 3 &&
      handed.length === 0,
    handed.join("\n") ||
      Object.keys(stores)
        .map((field) => `${field}: ${reads(field).length}`)
        .join(", ")
  )
  check(
    "gfx: std/gfx.wasm32.ts draws a frame at the page's frameScale() under dynamicResolution and at 1 without it",
    /this\.scale = 1\.0\b/.test(twin) &&
      reads("scale =").length === 2 &&
      reads("scale =").some((line) => picks.test(line)),
    reads("scale =").join("\n")
  )
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  scaleChecks(helpers)
  offscreenChecks(helpers)
  // Only on Linux: the window checks need X11 and Xvfb, and gfx-macos fails on
  // any SKIP but a missing adapter, so on darwin they are not registered at all.
  if (process.platform === "linux") {
    windowChecks(helpers)
  }
  wasmChecks(helpers)
}
