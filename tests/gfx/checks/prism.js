// examples/gfx/demos/prism.ts's checks: the neon city drawn sharp in one
// fragment shader, with no style pass and no dynamic resolution by default.
// Its frame is drawn natively offscreen at 320x180 at --time 2, and its
// readback, averaged into a 16 by 9 grid that the program prints with --grid,
// is matched against tests/gfx/grids/prism.txt; a build with the fog changed
// must miss it, and preset 1 must draw a different grid than preset 3. A
// 600-frame run with the HUD under scripted input (--drive) must leave no
// arena bytes behind and its step, scene and post hooks hold none at their
// end (--held). Each check reads the program's printed lines and exit
// status, never a tool's message.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { gfxPrefix } from "./game.js"
import { matchGrid, readGrid, gridDifference } from "../grid.js"

const DEMOS = path.join("examples", "gfx", "demos")
const RUN = ["--offscreen", "--size", "320x180", "--time", "2", "--frames", "3", "--bench", "0", "--grid"]
const LONG = [
  "--offscreen",
  "--size",
  "320x180",
  "--frames",
  "600",
  "--bench",
  "0",
  "--hud",
  "--held",
  "--drive",
]

// How far a cell's mean may differ in a channel from its golden: each cell
// averages 20 by 20 pixels, so one device's rounding moves it by less.
const TOLERANCE = 3

// The fog a hundred times as thick: the city past the near towers goes to horizon.
const MUTANT = ["let fog = 1.0 - exp(-3.0e-4 * t * t);", "let fog = 1.0 - exp(-3.0e-2 * t * t);"]

/** The demos copied to `dir` with `[from, to]` applied once to prism-scene.ts: whether it applied. */
const mutate = (root, dir, [from, to]) => {
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  for (const name of fs.readdirSync(path.join(root, DEMOS))) {
    if (name.endsWith(".ts")) {
      fs.copyFileSync(path.join(root, DEMOS, name), path.join(dir, name))
    }
  }
  const at = path.join(dir, "prism-scene.ts")
  const text = fs.readFileSync(at, "utf8")
  fs.writeFileSync(at, text.replace(from, to))
  return text.split(from).length === 2
}

/** `file` linked to `exe` against the gfx libraries in `prefix`. */
const link = (nish, root, prefix, file, exe) =>
  spawnSync(nish, [file, "--link", exe], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })

/** The run's first JSON line starting with `head`, parsed, or null. */
const lineOf = (ran, head) => {
  const line = (ran?.stdout ?? "").split("\n").find((l) => l.startsWith(head))
  try {
    return line ? JSON.parse(line) : null
  } catch {
    return null
  }
}

/** The grid the run printed after its --bench line. */
const gridOfRun = (ran) => {
  const lines = (ran?.stdout ?? "").split("\n")
  const at = lines.findIndex((l) => l.startsWith("{"))
  return at < 0 ? "" : lines.slice(at + 1).join("\n")
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default ({ check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (!prefix) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so examples/gfx/demos/prism.ts is not drawn: run scripts/fetch-gfx.sh"
    )
    return
  }
  const exe = path.join(buildDir, "prism")
  const built = link(nish, root, prefix, path.join(DEMOS, "prism.ts"), exe)
  check(
    "gfx: examples/gfx/demos/prism.ts links natively on the demo harness",
    built.status === 0,
    shown(built)
  )
  if (built.status !== 0) {
    return
  }
  const ran = spawnSync(exe, RUN, { encoding: "utf8", timeout: 120000 })
  if (ran.status === 77) {
    skip(`gfx: no GPU adapter answered (${ran.stderr.trim()}), so examples/gfx/demos/prism.ts is not drawn`)
    return
  }
  const bench = lineOf(ran, "{")
  const grid = gridOfRun(ran)
  const differs =
    ran.status === 0 && bench?.demo === "prism" && bench?.scale === 1
      ? matchGrid("prism", grid, TOLERANCE)
      : "not run"
  check(
    "gfx: examples/gfx/demos/prism.ts at 320x180 and --time 2 reads back as tests/gfx/grids/prism.txt, its --bench line naming demo prism at scale 1",
    differs === null,
    `${differs}\n${shown(ran)}`
  )

  // Preset 1 marches fewer steps, one sample a pixel and no bounce.
  const low = spawnSync(exe, [...RUN, "--preset", "1"], { encoding: "utf8", timeout: 120000 })
  check(
    "gfx: examples/gfx/demos/prism.ts --preset 1 reads back a grid other than preset 3's",
    low.status === 0 && grid !== "" && gridDifference(grid, gridOfRun(low), TOLERANCE) !== null,
    `preset 3:\n${grid}\n${shown(low)}`
  )

  for (const [flag, value] of [
    ["--preset", "5"],
    ["--preset", "3x"],
    ["--scale", "0.1"],
  ]) {
    const refused = spawnSync(exe, [...RUN, flag, value], { encoding: "utf8", timeout: 120000 })
    check(
      `gfx: examples/gfx/demos/prism.ts ${flag} ${value} exits 2 and draws nothing`,
      refused.status === 2 && lineOf(refused, "{") === null,
      shown(refused)
    )
  }

  const mutantDir = path.join(buildDir, "prism-mutant")
  const applied = mutate(root, mutantDir, MUTANT)
  const mutantExe = path.join(buildDir, "prism-mutant-exe")
  const mutantBuilt = applied ? link(nish, root, prefix, path.join(mutantDir, "prism.ts"), mutantExe) : null
  const mutantRan =
    mutantBuilt?.status === 0 ? spawnSync(mutantExe, RUN, { encoding: "utf8", timeout: 120000 }) : null
  const want = readGrid("prism")
  check(
    "gfx: examples/gfx/demos/prism.ts with its fog a hundred times as thick misses tests/gfx/grids/prism.txt",
    mutantRan?.status === 0 &&
      want !== null &&
      gridDifference(want, gridOfRun(mutantRan), TOLERANCE) !== null,
    applied ? shown(mutantRan ?? mutantBuilt) : "the fog's text is not in prism-scene.ts exactly once"
  )

  // The camera flies for 600 frames under scripted input; --held prints the
  // most arena bytes each demo hook holds at its end.
  const flown = spawnSync(exe, LONG, { encoding: "utf8", timeout: 300000 })
  const flownBench = lineOf(flown, "{")
  const held = lineOf(flown, '{"stepArenaBytes"')
  check(
    "gfx: 600 frames of examples/gfx/demos/prism.ts with the HUD under scripted input leave no arena bytes behind (allocsPerFrame 0)",
    flown.status === 0 && flownBench?.frames === 600 && flownBench?.allocsPerFrame === 0,
    shown(flown)
  )
  check(
    "gfx: 600 frames of examples/gfx/demos/prism.ts under scripted input pick a preset by key, drag with the mouse and turn by touch, and its step, scene and post hooks each hold 0 arena bytes at their end (--held)",
    flown.status === 0 &&
      held?.scenes === 600 &&
      held?.keyPicks > 0 &&
      held?.mouseDrags > 0 &&
      held?.touchSteps > 0 &&
      held?.driveSteps >= 12 &&
      held?.stepArenaBytes === 0 &&
      held?.sceneArenaBytes === 0 &&
      held?.postArenaBytes === 0,
    shown(flown)
  )
}
