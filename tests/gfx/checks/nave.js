// WP101 S6's checks: examples/gfx/demos/nave.ts, a gothic nave raymarched
// in one fragment shader at the target's own size. A bad --quality is
// refused with status 2 before the GPU opens, and so is a bad --frame-ms. The
// demo runs 120 frames at 16x9 under its drive script, which must drag and
// zoom the camera; a run whose frames --frame-ms reads as taking 40 ms must
// lower the quality and never the scale, on a fast device as on a slow one. One frame at 320x180 is read back: its 64x36 grid is
// matched against tests/gfx/grids/nave.txt, a build with the fog or the
// ambient occlusion changed must draw a grid that misses the demo's own
// frame, and its RGBA bytes are compared with
// the same frame drawn by nish/page/gfx in headless Chromium from
// examples/gfx/demos/nave-page.ts. examples/gfx/demos/nave-motion.ts steps
// the camera with no GPU under a scripted drag, wheel step and pinch at 60
// and at 120 frames a second: no frame may move the pose further than the
// eased bound allows, the two poses one second in must agree, and a camera
// that eases by a fixed share a frame must break the bound. Its idle orbit,
// which fades in once the script's input stops, must be part way in at 6 s,
// the same at both rates, and a fade that lands at once must break that; the
// eye's farthest move in a frame at 120 must be half its farthest at 60, and
// an orbit that turns by the frame, not the second, must break that. Each check reads
// the program's printed lines and exit status, never a tool's message.
// docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { demoKit } from "../demo-kit.js"
import { gfxPrefix } from "./game.js"
import { gridDifference } from "../grid.js"

const DEMOS = path.join("examples", "gfx", "demos")
const DEMO = path.join(DEMOS, "nave.ts")
const MOTION = path.join(DEMOS, "nave-motion.ts")
const PAGE = path.join(DEMOS, "nave-page.ts")

// The camera's first pose, nave-camera.ts's naveCameraReset.
const POSE = { yaw: 2.55, pitch: 0.12, dist: 9 }

// Each refused before the GPU opens: past the top, under the bottom, not a
// number, a fraction, and no value at all.
const BAD_QUALITY = [["5"], ["0"], ["x"], ["2.5"], []]
// Each refused the same way: none, a negative, past 1000, not a number, and
// no value at all.
const BAD_FRAME_MS = [["0"], ["-5"], ["1001"], ["x"], []]

// The frame read back: one fixed step from the camera's first pose, on the
// quality --time keeps. Its 64x36 grid of 5 by 5 pixel cells moves by less
// than GRID_TOLERANCE across devices' rounding: Metal drew one cell 7 from
// lavapipe's golden. The mutants below miss the demo's own frame by more:
// on lavapipe the fog's by 171, the ambient occlusion's by 14 in 53 cells.
const FRAME = [
  "--offscreen",
  "--size",
  "320x180",
  "--time",
  "0",
  "--frames",
  "1",
  "--held",
  "--grid",
  "--rgba",
]
const GRID_TOLERANCE = 8
// How far one byte of the browser's frame may sit from the native one's. Two
// devices round a march of up to 96 steps differently, and where a ray
// grazes the far tracery one hits stone that the other misses: a few dozen
// pixels at the vanishing point sit up to 69 apart. So the per-pixel bound
// only catches a frame drawn wrong as a whole, and the mean distance and the
// share of pixels more than NEAR apart hold the rest of the frame close.
const COMPARE_TOLERANCE = 96
const MEAN_MOST = 1.5
const NEAR = 12
const FAR_SHARE = 0.01

// The slow run: every frame read as taking 40 ms, past the display's 16.7 ms
// on any device, so each second of 25 frames the quality judges steps it
// down a level: 3 to 2 to 1 in 60 frames.
const SLOW_MS = 40
const SLOW_FRAMES = 60

// nave-motion.ts's bounds: the worst share of a frame's eased step, and how
// far the pose one second in may sit between 60 and 120 frames a second.
const SHARE_MOST = 1.0001
const YAW_APART = 0.01
const PITCH_APART = 0.001
const DIST_APART = 0.05

// Each mutant: what it changes, its name, the file it edits and its edits.
const FOG = [
  "its haze thinned to a tenth",
  "fog",
  "nave-scene.ts",
  [["let fog = 1.0 - exp(-density * t);", "let fog = 1.0 - exp(-0.1 * density * t);"]],
]
const AO = [
  "its ambient occlusion left out",
  "ao",
  "nave-scene.ts",
  [["clamp(1.0 - 1.6 * occ", "clamp(1.0 - 0.0 * occ"]],
]
const EASE = [["const share: f64 = naveEaseShare(NAVE_EASE, dt)", "const share: f64 = 0.2"]]
// The idle orbit's fade at 6 s: it starts about 4 s in and closes its gap at
// FADE_RATE 1.2 a second, so it is part way in, about 0.89, at either rate.
const FADE_LEAST = 0.5
const FADE_MOST = 0.99
const FADE_APART = 0.01
// The mutant: the fade lands on its goal at once, so the orbit starts at full speed.
const FADE = [
  ["NAVE_CAMERA[NAVE_FADE] + (toward - NAVE_CAMERA[NAVE_FADE]) * naveEaseShare(FADE_RATE, dt)", "toward"],
]
// The eye's farthest move in a frame at 120 frames a second over its
// farthest at 60: every move scales with the frame's time, so a half.
const STEP_SHARE = 0.5
const STEP_APART = 0.025
// The mutant: the orbit turns the yaw's goal by its speed each frame, not
// each second, so a frame at 120 moves the eye as far as one at 60.
const ORBIT = [["ORBIT * NAVE_CAMERA[NAVE_FADE] * dt", "ORBIT * NAVE_CAMERA[NAVE_FADE]"]]

/** The JSON line a run printed that starts with `start`, parsed, or null. */
const lineOf = (ran, start) => {
  const line = (ran?.stdout ?? "").split("\n").find((l) => l.startsWith(start))
  try {
    return line ? JSON.parse(line) : null
  } catch {
    return null
  }
}

/** The --rgba line a run printed, as bytes, or an empty array. */
const rgbaOf = (ran) => {
  const line = (ran?.stdout ?? "").split("\n").find((l) => l.startsWith("rgba "))
  return line ? [...Buffer.from(line.slice(5), "hex")] : []
}

/** How far two RGBA frames of one size sit apart: the mean distance of their r, g and b bytes (alpha is left out, both frames being opaque), and the share of pixels with a color channel more than NEAR apart. */
const distance = (a, b) => {
  if (a.length !== b.length || a.length === 0) {
    return { mean: Number.POSITIVE_INFINITY, far: 1 }
  }
  let sum = 0
  let far = 0
  for (let i = 0; i < a.length; i += 4) {
    let most = 0
    for (let c = 0; c < 3; c++) {
      const d = Math.abs(a[i + c] - b[i + c])
      sum += d
      most = Math.max(most, d)
    }
    if (most > NEAR) {
      far++
    }
  }
  return { mean: sum / ((a.length / 4) * 3), far: far / (a.length / 4) }
}

/** The grid lines a run printed: every line of `r,g,b` cells. */
const gridOf = (ran) =>
  (ran?.stdout ?? "")
    .split("\n")
    .filter((l) => /^\d+,\d+,\d+( |$)/.test(l))
    .join("\n")

/** The pose a --held line reports is the camera's first one. */
const atRest = (h) =>
  h !== null &&
  Math.abs(h.yaw - POSE.yaw) < 1e-9 &&
  Math.abs(h.pitch - POSE.pitch) < 1e-9 &&
  Math.abs(h.dist - POSE.dist) < 1e-9

/** nave-page.ts built for wasm32 and drawn by nish/page/gfx in Chromium: its pixels, or why there are none. */
const browserFrame = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so examples/gfx/demos/nave-page.ts is not built for the browser")
    return null
  }
  const dir = path.join(buildDir, "gfx-nave-web")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const compiled = spawnSync(
    nish,
    [PAGE, "--target", "wasm32", "--emit-dts", path.join(dir, "main.d.ts"), "-o", `${dir}${path.sep}`],
    { cwd: root, encoding: "utf8" }
  )
  const lls = compiled.status === 0 ? fs.readdirSync(dir).filter((f) => f.endsWith(".ll")) : []
  const linked =
    compiled.status === 0
      ? spawnSync(
          "bash",
          [
            path.join(root, "scripts", "build.sh"),
            ...lls.map((f) => path.join(dir, f)),
            path.join(root, "runtime", "runtime-wasm.c"),
            "-o",
            path.join(dir, "main.wasm"),
            "--profile",
            "wasm-host",
          ],
          { cwd: root, encoding: "utf8" }
        )
      : compiled
  check(
    "gfx: examples/gfx/demos/nave-page.ts builds for wasm32 with its loader",
    linked.status === 0 && fs.existsSync(path.join(dir, "main.wasm")),
    shown(linked)
  )
  if (linked.status !== 0) {
    return null
  }
  const read = spawnSync(
    process.execPath,
    [path.join(root, "tests", "gfx", "chromium.js"), dir, "--gfx", "--frames", "3", "--after", "drawn"],
    { cwd: root, encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }
  )
  let answer = null
  try {
    answer = JSON.parse(read.stdout)
  } catch {
    answer = { error: shown(read) }
  }
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so examples/gfx/demos/nave-page.ts is not drawn in the browser`)
    return null
  }
  if (answer.adapter === false) {
    skip(
      "gfx: no GPU adapter answered (Chromium's WebGPU), so examples/gfx/demos/nave-page.ts is not drawn in the browser"
    )
    return null
  }
  const pixels = answer.pixels ?? []
  const scenes = /^shader (\d+) scenes (\d+)$/.exec(String(answer.answered ?? ""))
  check(
    "gfx: nish/page/gfx makes examples/gfx/demos/nave-page.ts's shader and draws the nave with no device error",
    answer.error === undefined &&
      answer.running === true &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0 &&
      scenes !== null &&
      Number(scenes[2]) >= 3,
    JSON.stringify({ ...answer, pixels: pixels.length })
  )
  return pixels
}

/** The demo's flags, its driven and slow runs, its frame's grid and the browser's frame. */
const demoChecks = (helpers, kit, env) => {
  const { check, skip, shown } = helpers
  const { exe, result } = kit.link(DEMO, env)
  check("gfx: examples/gfx/demos/nave.ts links natively", exe !== null, shown(result))
  if (exe === null) {
    return
  }
  for (const quality of BAD_QUALITY) {
    const ran = kit.run(exe, ["--offscreen", "--quality", ...quality])
    check(
      `gfx: nave.ts refuses --quality ${quality.join(" ") || "with no value"} with status 2 before the GPU opens`,
      ran.status === 2 && ran.stdout === "" && ran.stderr.includes("--quality"),
      shown(ran)
    )
  }

  for (const ms of BAD_FRAME_MS) {
    const ran = kit.run(exe, ["--offscreen", "--frame-ms", ...ms])
    check(
      `gfx: nave.ts refuses --frame-ms ${ms.join(" ") || "with no value"} with status 2 before the GPU opens`,
      ran.status === 2 && ran.stdout === "" && ran.stderr.includes("--frame-ms"),
      shown(ran)
    )
  }

  const frames = kit.frames(120)
  const [w, h] = kit.sizes.behaviour
  const driven = kit.run(exe, [
    "--offscreen",
    "--size",
    `${w}x${h}`,
    "--time",
    "0",
    "--frames",
    `${frames}`,
    "--drive",
    "--held",
  ])
  if (driven.status === 77) {
    skip(`gfx: no GPU adapter answered (${driven.stdout.trim()}), so examples/gfx/demos/nave.ts is not run`)
    return
  }
  const d = lineOf(driven, '{"ready"')
  check(
    "gfx: nave.ts under --drive steps all 120 frames of its script, dragging the camera and zooming it by wheel and pinch, at scale 1 on quality 3",
    driven.status === 0 &&
      d !== null &&
      d.ready === 1 &&
      d.scenes === frames &&
      d.driveSteps === frames &&
      d.dragged > 0 &&
      d.zooms >= 2 &&
      d.scaleLow === 1 &&
      d.quality === 3 &&
      !atRest(d),
    shown(driven)
  )

  const slowFrames = kit.frames(SLOW_FRAMES)
  const slow = kit.run(exe, [
    "--offscreen",
    "--size",
    `${w}x${h}`,
    "--frame-ms",
    `${SLOW_MS}`,
    "--frames",
    `${slowFrames}`,
    "--held",
  ])
  const s = lineOf(slow, '{"ready"')
  check(
    `gfx: nave.ts with its frames read as ${SLOW_MS} ms steps its quality down from 3 to 1 in ${SLOW_FRAMES} frames and draws every frame at scale 1`,
    slow.status === 0 &&
      s !== null &&
      s.scenes === slowFrames &&
      s.scaleLow === 1 &&
      s.qualityChanges === 2 &&
      s.quality === 1,
    shown(slow)
  )

  const frame = kit.run(exe, FRAME)
  const f = lineOf(frame, '{"ready"')
  const miss = frame.status === 0 ? kit.grid("nave", gridOf(frame), GRID_TOLERANCE) : "the run failed"
  check(
    "gfx: nave.ts's frame at 320x180 from the camera's first pose matches tests/gfx/grids/nave.txt on a 64x36 grid",
    miss === null && atRest(f) && f.scaleLow === 1,
    miss === null ? "" : `${miss}\n${shown(frame).slice(0, 2000)}`
  )
  for (const [what, name, target, edits] of [FOG, AO]) {
    const mutant = kit.mutant(name, { from: DEMOS, program: "nave.ts", target, edits }, env)
    const ran = mutant.exe === null ? null : kit.run(mutant.exe, FRAME)
    const missed =
      ran?.status === 0 && frame.status === 0
        ? gridDifference(gridOf(frame), gridOf(ran), GRID_TOLERANCE)
        : null
    check(
      `gfx: a nave.ts with ${what} draws a frame whose grid misses the demo's by more than ${GRID_TOLERANCE}`,
      typeof missed === "string" && missed !== "",
      ran === null ? mutant.why : shown(ran).slice(0, 2000)
    )
  }

  const browser = browserFrame(helpers)
  if (browser !== null) {
    const native = rgbaOf(frame)
    const apart = kit.compare(browser, native, COMPARE_TOLERANCE)
    const { mean, far } = distance(browser, native)
    check(
      `gfx: the nave drawn in Chromium by nish/page/gfx matches nave.ts's native frame at 320x180: every byte within ${COMPARE_TOLERANCE}, ${MEAN_MOST} apart on average and under ${FAR_SHARE * 100}% of pixels more than ${NEAR} apart`,
      apart === null && mean <= MEAN_MOST && far <= FAR_SHARE,
      `${apart ?? "every byte within the bound"}; mean ${mean.toFixed(3)}, share far ${far.toFixed(4)}`
    )
  }
}

/** nave-motion.ts at 60 and 120 frames a second, its bad flag, and its fade, orbit and easing mutants. */
const motionChecks = ({ check, shown }, kit, env) => {
  const { exe, result } = kit.link(MOTION, env)
  check("gfx: examples/gfx/demos/nave-motion.ts links natively", exe !== null, shown(result))
  if (exe === null) {
    return
  }
  const bad = kit.run(exe, ["--fps", "0"])
  check(
    "gfx: nave-motion.ts refuses --fps 0 with status 2",
    bad.status === 2 && bad.stdout === "" && bad.stderr.includes("--fps"),
    shown(bad)
  )
  const at = (fps) => kit.run(exe, ["--fps", `${fps}`])
  const [r60, r120] = [at(60), at(120)]
  const [m60, m120] = [lineOf(r60, '{"fps"'), lineOf(r120, '{"fps"')]
  check(
    "gfx: the nave's camera under a scripted drag, wheel step, pinch and hitch moves no frame further than its eased share allows, at 60 and at 120 frames a second",
    m60 !== null && m120 !== null && m60.worstShare <= SHARE_MOST && m120.worstShare <= SHARE_MOST,
    `${shown(r60)}\n${shown(r120)}`
  )
  check(
    `gfx: the nave's camera one second into the script sits at the same pose at 60 and at 120 frames a second, within ${YAW_APART} of yaw, ${PITCH_APART} of pitch and ${DIST_APART} of distance`,
    m60 !== null &&
      m120 !== null &&
      Math.abs(m60.yaw1 - m120.yaw1) <= YAW_APART &&
      Math.abs(m60.pitch1 - m120.pitch1) <= PITCH_APART &&
      Math.abs(m60.dist1 - m120.dist1) <= DIST_APART &&
      Math.abs(m60.dist1 - POSE.dist) > 1,
    `${shown(r60)}\n${shown(r120)}`
  )
  const fadeIn = (line) => line !== null && line.fade > FADE_LEAST && line.fade < FADE_MOST
  check(
    `gfx: the nave's idle orbit at 6 s has faded part way in, between ${FADE_LEAST} and ${FADE_MOST}, and within ${FADE_APART} at 60 and at 120 frames a second`,
    fadeIn(m60) && fadeIn(m120) && Math.abs(m60.fade - m120.fade) <= FADE_APART,
    `${shown(r60)}\n${shown(r120)}`
  )
  const stepShare = (a, b) =>
    a !== null && b !== null && a.farthestStep > 0 ? b.farthestStep / a.farthestStep : -1
  check(
    `gfx: the nave's eye's farthest move in a frame at 120 frames a second is half its farthest at 60, within ${STEP_APART}`,
    Math.abs(stepShare(m60, m120) - STEP_SHARE) <= STEP_APART,
    `${shown(r60)}\n${shown(r120)}`
  )
  const landed = kit.mutant(
    "fade",
    { from: DEMOS, program: "nave-motion.ts", target: "nave-camera.ts", edits: FADE },
    env
  )
  const landedRan = landed.exe === null ? null : kit.run(landed.exe, ["--fps", "60"])
  const l = lineOf(landedRan, '{"fps"')
  check(
    "gfx: a nave camera whose idle orbit's fade lands at once is not part way in at 6 s",
    l !== null && !fadeIn(l),
    landedRan === null ? landed.why : shown(landedRan)
  )
  const turned = kit.mutant(
    "orbit",
    { from: DEMOS, program: "nave-motion.ts", target: "nave-camera.ts", edits: ORBIT },
    env
  )
  const [t60, t120] =
    turned.exe === null ? [null, null] : [60, 120].map((fps) => kit.run(turned.exe, ["--fps", `${fps}`]))
  const [o60, o120] = [lineOf(t60, '{"fps"'), lineOf(t120, '{"fps"')]
  check(
    "gfx: a nave camera whose idle orbit turns by the frame moves the eye further at 120 frames a second than half its farthest at 60",
    o60 !== null && o120 !== null && stepShare(o60, o120) > STEP_SHARE + STEP_APART,
    turned.exe === null ? turned.why : `${shown(t60)}\n${shown(t120)}`
  )
  const fixed = kit.mutant(
    "ease",
    { from: DEMOS, program: "nave-motion.ts", target: "nave-camera.ts", edits: EASE },
    env
  )
  const ran = fixed.exe === null ? null : kit.run(fixed.exe, ["--fps", "120"])
  const m = lineOf(ran, '{"fps"')
  check(
    "gfx: a nave camera that eases by a fifth a frame, not by the second, moves a frame past its eased share at 120 frames a second",
    m !== null && m.worstShare > SHARE_MOST,
    ran === null ? fixed.why : shown(ran)
  )
}

/** WP101 S6: `runGfxChecks` calls this with tests/run.js's helpers. */
// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const prefix = gfxPrefix(helpers.root)
  if (!prefix) {
    helpers.skip(
      "gfx: SDL3 and wgpu-native are not installed, so examples/gfx/demos/nave.ts is not run: run scripts/fetch-gfx.sh"
    )
    return
  }
  const kit = demoKit(helpers, "nave.js")
  const env = { NISH_GFX_PREFIX: prefix }
  motionChecks(helpers, kit, env)
  demoChecks(helpers, kit, env)
  kit.done()
}
