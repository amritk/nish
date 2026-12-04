// WP89 S14's checks: examples/gfx/demos/raymarch.ts, the signed-distance
// courtyard drawn in one fragment shader. Its frame is drawn natively
// offscreen at 320x180 at --time 2 and scale 1, and its readback, averaged
// into a 16 by 9 grid that the program prints with --grid, is matched
// against tests/gfx/grids/raymarch.txt (the default ink style) and, drawn
// with --style none, against tests/gfx/grids/raymarch-none.txt; a build with the fog changed must
// miss it, and preset 1 must draw a different grid than preset 3. The ink
// frame at --scale 0.5 must match the scale-1 one within SCALE_TOLERANCE,
// and a build that loses dynamic resolution in the scene or in chain.ts's
// passes must miss it. A
// 600-frame run with the HUD under scripted input (--drive) must leave no
// arena bytes behind, its draw hold at most DRAW_ARENA_BYTES, and its step,
// scene and post hooks hold none at their end (--held); a mutant that
// allocates in each must be caught. The scene's module and the ink chain,
// built for wasm32 by tests/gfx/raymarch-page.ts, are then drawn by
// nish/page/gfx in headless Chromium and matched against the ink golden:
// chain.ts reads its style from style-state.ts, which links for a page.
// Each check reads the program's printed lines and exit status, never a
// tool's message. docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { gfxPrefix } from "./game.js"
import { matchGrid, readGrid, gridDifference, parseGrid } from "../grid.js"

const DEMOS = path.join("examples", "gfx", "demos")
const RUN = [
  "--offscreen",
  "--size",
  "320x180",
  "--time",
  "2",
  "--frames",
  "3",
  "--bench",
  "0",
  "--scale",
  "1",
  "--grid",
]
const WIDTH = 320
const HEIGHT = 180
const COLUMNS = 16
const ROWS = 9

// How far a cell's mean may differ in a channel from its golden: each cell
// averages 20 by 20 pixels, so one device's rounding moves it by less.
const TOLERANCE = 3

// The arena bytes a draw of raymarch.ts holds between demoFrame and
// demoFrameEnd: its SpriteBatch and Camera2D, as styles.ts's.
const DRAW_ARENA_BYTES = 48

// The fog ten times as thick: the corridor's far end goes to sky.
const MUTANT = ["let fog = 1.0 - exp(-0.0012 * t * t);", "let fog = 1.0 - exp(-0.012 * t * t);"]

// How far a cell of the --scale 0.5 ink frame may differ from the scale-1
// one. It is 60 rather than the styles' 3 because it compares a
// half-resolution render against a full-resolution one in the same run, not
// one GPU against another: half the rays and a quarter of the outline pixels
// moved a cell's mean by at most 34 in the recorded runs on Linux (lavapipe)
// and macOS (Metal) CI: column 8, rows 3-4, the far arch's thin pillars
// against the sun-lit sky losing their detail, every other cell within 16.
// It was 40 until this scene; 34 left too little room. The two mutants below
// moved one by 119 and 148 there, about twice this.
const SCALE_TOLERANCE = 60

// The largest channel difference between two grids' cells, or why they
// cannot be compared, printed beside the checks so a run on any GPU shows
// how far each sits from its tolerance.
const worstCell = (want, got) => {
  const a = parseGrid(want ?? "")
  const b = parseGrid(got ?? "")
  if (a.length === 0 || a.length !== b.length || a.some((row, i) => row.length !== b[i].length)) {
    return "a grid of another shape"
  }
  let worst = 0
  for (let row = 0; row < a.length; row++) {
    for (let column = 0; column < a[row].length; column++) {
      const x = a[row][column]
      const y = b[row][column]
      if (x === null || y === null) {
        if (x !== y) {
          return "a cell off the frame"
        }
        continue
      }
      for (let i = 0; i < 3; i++) {
        worst = Math.max(worst, Math.abs(x[i] - y[i]))
      }
    }
  }
  return worst
}

// The 600-frame run: the HUD, scripted input and each hook's held bytes.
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

// A string list made in the scene hook and kept to its end.
const SCENE_ALLOC = [
  "  raymarchDraw()\n  holding(HELD_SCENE, start)",
  "  raymarchDraw()\n  const tag: string[] = [`${CLOCK[0]}`]\n  CLOCK[1] = CLOCK[1] + toF64(tag.length) - 1.0\n  holding(HELD_SCENE, start)",
]

// A string list made in the step hook, after gfxReadInput, and one in the
// post hook, each kept to its hook's end.
const STEP_ALLOC = [
  "  raymarchInput(input)\n",
  "  raymarchInput(input)\n  const stepTag: string[] = [`${CLOCK[0]}`]\n  CLOCK[1] = CLOCK[1] + toF64(stepTag.length) - 1.0\n",
]
const POST_ALLOC = [
  "  chainPost(alpha)\n  holding(HELD_POST, start)",
  "  chainPost(alpha)\n  const postTag: string[] = [`${alpha}`]\n  CLOCK[1] = CLOCK[1] + toF64(postTag.length) - 1.0\n  holding(HELD_POST, start)",
]

// A second SpriteBatch and Camera2D in the frame, between demoFrame and demoFrameEnd.
const SECOND_BATCH = [
  "  hudDraw(batch)\n  batch.end()\n",
  "  hudDraw(batch)\n  batch.end()\n  const extra = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))\n  extra.end()\n",
]

// Keys 1 to 4 no longer pick a preset: the key test asks for a code past
// them, so the steps still read the --drive key events and none picks.
const KEY_UNPICKED = ["e.code >= 49 &&", "e.code >= 59 &&"]

// The left button's press no longer starts a drag: the test asks for a
// button no --drive event presses, so the moves that follow turn nothing.
const MOUSE_UNPRESSED = [
  "e.button === MOUSE_LEFT && e.action === ACTION_PRESS) {",
  "e.button === MOUSE_LEFT + 7 && e.action === ACTION_PRESS) {",
]

// A held touch no longer turns the view: every touch step takes the first
// touch's branch, which only marks the touch down.
const TOUCH_UNTURNED = ["if (VIEW[3] < 2.0) {", "if (VIEW[3] < 9.0) {"]

// The preset's range check gone: any number is taken.
const PRESET_UNRANGED = ["!(n === 1.0 || n === 2.0 || n === 3.0 || n === 4.0)", "!(n === n)"]

// Two ways to lose dynamic resolution: the scene drawn over its whole target
// rather than its top left, and chain.ts's passes told their target is the
// part the scale draws, so their uv runs over the whole scene and past the
// corner it drew.
const SCALE_MUTANTS = [
  [
    "the scene's pass scale dropped",
    "raymarch-scene.ts",
    [["const scale: f64 = gfxPassScale()", "const scale: f64 = 1.0"]],
  ],
  [
    "chain.ts's pass size scaled by gfxPassScale()",
    "chain.ts",
    [
      ["  gfxPassHeight,\n", "  gfxPassHeight,\n  gfxPassScale,\n"],
      ["gfxUniform(0, toF64(gfxPassWidth()))", "gfxUniform(0, toF64(gfxPassWidth()) * gfxPassScale())"],
      ["gfxUniform(1, toF64(gfxPassHeight()))", "gfxUniform(1, toF64(gfxPassHeight()) * gfxPassScale())"],
    ],
  ],
]

/** The demos copied to `dir` with each `[from, to]` of `edits` applied once to `file`: whether each applied. */
const mutate = (root, dir, edits, file = "raymarch-scene.ts") => {
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  for (const name of fs.readdirSync(path.join(root, DEMOS))) {
    if (name.endsWith(".ts")) {
      fs.copyFileSync(path.join(root, DEMOS, name), path.join(dir, name))
    }
  }
  const at = path.join(dir, file)
  let text = fs.readFileSync(at, "utf8")
  let applied = true
  for (const [from, to] of edits) {
    applied = applied && text.split(from).length === 2
    text = text.replace(from, to)
  }
  fs.writeFileSync(at, text)
  return applied
}

/** `file` linked to `exe` against the gfx libraries in `prefix`. */
const link = (nish, root, prefix, file, exe) =>
  spawnSync(nish, [file, "--link", exe], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })

/** The run's --bench line parsed, or null. */
const benchOf = (ran) => {
  const line = (ran.stdout ?? "").split("\n").find((l) => l.startsWith("{"))
  try {
    return line ? JSON.parse(line) : null
  } catch {
    return null
  }
}

/** The run's --held line parsed, or null. */
const heldOf = (ran) => {
  const line = (ran.stdout ?? "").split("\n").find((l) => l.startsWith('{"stepArenaBytes"'))
  try {
    return line ? JSON.parse(line) : null
  } catch {
    return null
  }
}

/** The grid the run printed after its --bench line. */
const gridOfRun = (ran) => {
  const lines = (ran.stdout ?? "").split("\n")
  const at = lines.findIndex((l) => l.startsWith("{"))
  return at < 0 ? "" : lines.slice(at + 1).join("\n")
}

/** RGBA `pixels`, `width` by `height`, as raymarch.ts's --grid prints them: each cell's mean `r,g,b`. */
const meanGrid = (pixels, width, height) => {
  const lines = []
  for (let row = 0; row < ROWS; row++) {
    const cells = []
    const y0 = Math.floor((row * height) / ROWS)
    const y1 = Math.floor(((row + 1) * height) / ROWS)
    for (let column = 0; column < COLUMNS; column++) {
      const x0 = Math.floor((column * width) / COLUMNS)
      const x1 = Math.floor(((column + 1) * width) / COLUMNS)
      const sum = [0, 0, 0]
      let n = 0
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const at = (y * width + x) * 4
          sum[0] += pixels[at]
          sum[1] += pixels[at + 1]
          sum[2] += pixels[at + 2]
          n++
        }
      }
      cells.push(sum.map((v) => Math.round(v / (n > 0 ? n : 1))).join(","))
    }
    lines.push(cells.join(" "))
  }
  return lines.join("\n")
}

/** The native frame, its mutant, the presets, the flags and the allocations: the native grid, or null. */
const nativeChecks = ({ check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (!prefix) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so examples/gfx/demos/raymarch.ts is not drawn: run scripts/fetch-gfx.sh"
    )
    return null
  }
  const exe = path.join(buildDir, "raymarch")
  const built = link(nish, root, prefix, path.join(DEMOS, "raymarch.ts"), exe)
  check(
    "gfx: examples/gfx/demos/raymarch.ts links natively on the demo harness",
    built.status === 0,
    shown(built)
  )
  if (built.status !== 0) {
    return null
  }
  const ran = spawnSync(exe, RUN, { encoding: "utf8", timeout: 120000 })
  if (ran.status === 77) {
    skip(
      `gfx: no GPU adapter answered (${ran.stderr.trim()}), so examples/gfx/demos/raymarch.ts is not drawn`
    )
    return null
  }
  const bench = benchOf(ran)
  const grid = gridOfRun(ran)
  const differs =
    ran.status === 0 && bench?.demo === "raymarch" && bench?.scale === 1
      ? matchGrid("raymarch", grid, TOLERANCE)
      : "not run"
  check(
    "gfx: examples/gfx/demos/raymarch.ts at 320x180, --time 2 and --scale 1 reads back as tests/gfx/grids/raymarch.txt, its --bench line naming demo raymarch at scale 1",
    differs === null,
    `${differs}\n${shown(ran)}`
  )

  // The default style is ink, chain.ts's outline drawn from the depth the scene
  // writes into alpha; --style none presents the scene target unchanged, the
  // frame the wasm32 page draws, and it has its own golden.
  const plain = spawnSync(exe, [...RUN, "--style", "none"], { encoding: "utf8", timeout: 120000 })
  const plainGrid = gridOfRun(plain)
  const plainDiffers = plain.status === 0 ? matchGrid("raymarch-none", plainGrid, TOLERANCE) : "not run"
  check(
    "gfx: examples/gfx/demos/raymarch.ts --style none reads back as tests/gfx/grids/raymarch-none.txt",
    plainDiffers === null,
    `${plainDiffers}\n${shown(plain)}`
  )
  check(
    "gfx: examples/gfx/demos/raymarch.ts's default ink frame reads back a grid other than --style none's",
    ran.status === 0 && plain.status === 0 && gridDifference(plainGrid, grid, TOLERANCE) !== null,
    `ink:\n${grid}\nnone:\n${plainGrid}`
  )

  // Preset 1 marches fewer steps, with fewer shadow samples and no bounce.
  const low = spawnSync(exe, [...RUN, "--preset", "1"], { encoding: "utf8", timeout: 120000 })
  check(
    "gfx: examples/gfx/demos/raymarch.ts --preset 1 reads back a grid other than preset 3's",
    low.status === 0 && grid !== "" && gridDifference(grid, gridOfRun(low), TOLERANCE) !== null,
    `preset 3:\n${grid}\n${shown(low)}`
  )

  // A flag out of its range, malformed or missing its value is refused: the
  // numbers are read whole by the harness's numberOf, never by a prefix.
  for (const [flag, value, why] of [
    ["--scale", "0.1", "out of its range"],
    ["--preset", "5", "out of its range"],
    ["--scale", "0.5abc", "malformed"],
    ["--preset", "3x", "malformed"],
  ]) {
    const refused = spawnSync(exe, [...RUN, flag, value], { encoding: "utf8", timeout: 120000 })
    check(
      `gfx: examples/gfx/demos/raymarch.ts ${flag} ${value} (${why}) exits 2 and draws nothing`,
      refused.status === 2 && benchOf(refused) === null,
      shown(refused)
    )
  }
  for (const flag of ["--scale", "--preset"]) {
    const missing = spawnSync(exe, [...RUN, flag], { encoding: "utf8", timeout: 120000 })
    check(
      `gfx: examples/gfx/demos/raymarch.ts ${flag} with no value exits 2 and draws nothing`,
      missing.status === 2 && benchOf(missing) === null,
      shown(missing)
    )
  }

  // The scene with the fog changed misses its golden.
  const mutantDir = path.join(buildDir, "raymarch-mutant")
  const applied = mutate(root, mutantDir, [MUTANT])
  const mutantExe = path.join(buildDir, "raymarch-mutant-exe")
  const mutantBuilt = applied
    ? link(nish, root, prefix, path.join(mutantDir, "raymarch.ts"), mutantExe)
    : null
  const mutantRan =
    mutantBuilt?.status === 0 ? spawnSync(mutantExe, RUN, { encoding: "utf8", timeout: 120000 }) : null
  const want = readGrid("raymarch")
  check(
    "gfx: examples/gfx/demos/raymarch.ts with its fog ten times as thick misses tests/gfx/grids/raymarch.txt",
    mutantRan?.status === 0 &&
      want !== null &&
      gridDifference(want, gridOfRun(mutantRan), TOLERANCE) !== null,
    applied ? shown(mutantRan ?? mutantBuilt) : "the fog's text is not in raymarch-scene.ts exactly once"
  )

  // Dynamic resolution: at --scale 0.5 the scene fills the top left half of
  // each side of its target, and every gfxTargetScaled pass of the ink chain
  // draws the same part of its own, so the presented frame is the scale-1
  // frame at half the detail. Each mutant breaks one side of that and must
  // miss: the scene drawn over its whole target, and chain.ts's passes
  // reading the scene as if it filled its target.
  const half = ["--scale", "0.5"]
  const halfRan = spawnSync(exe, [...RUN, ...half], { encoding: "utf8", timeout: 120000 })
  const halfDiffers =
    ran.status === 0 && halfRan.status === 0 && benchOf(halfRan)?.scale === 0.5
      ? gridDifference(grid, gridOfRun(halfRan), SCALE_TOLERANCE)
      : "not run"
  check(
    `gfx: examples/gfx/demos/raymarch.ts's ink frame at --scale 0.5 matches its --scale 1 frame in this run within ${SCALE_TOLERANCE}`,
    halfDiffers === null,
    `${halfDiffers}\n${shown(halfRan)}`
  )
  const mutantWorst = []
  for (const [name, file, edits] of SCALE_MUTANTS) {
    const dir = path.join(buildDir, "raymarch-scale-mutant")
    const done = mutate(root, dir, edits, file)
    const scaleExe = path.join(buildDir, "raymarch-scale-mutant-exe")
    const scaleBuilt = done ? link(nish, root, prefix, path.join(dir, "raymarch.ts"), scaleExe) : null
    const scaleRan =
      scaleBuilt?.status === 0
        ? spawnSync(scaleExe, [...RUN, ...half], { encoding: "utf8", timeout: 120000 })
        : null
    mutantWorst.push(scaleRan?.status === 0 ? worstCell(grid, gridOfRun(scaleRan)) : "not run")
    check(
      `gfx: examples/gfx/demos/raymarch.ts with ${name} misses its --scale 1 ink frame at --scale 0.5`,
      ran.status === 0 &&
        scaleRan?.status === 0 &&
        gridDifference(grid, gridOfRun(scaleRan), SCALE_TOLERANCE) !== null,
      done ? shown(scaleRan ?? scaleBuilt) : `a mutation's text is not in ${file} exactly once`
    )
  }

  console.log(
    `      raymarch worst cell: ink ${worstCell(readGrid("raymarch"), grid)} and none ${worstCell(readGrid("raymarch-none"), plainGrid)} from their goldens (tolerance ${TOLERANCE}); ` +
      `ink at --scale 0.5 ${halfRan.status === 0 ? worstCell(grid, gridOfRun(halfRan)) : "not run"} from --scale 1 (tolerance ${SCALE_TOLERANCE}), its mutants ${mutantWorst.join(" and ")}`
  )

  // The camera flies for 600 frames under scripted input (--drive pushes a
  // 12-step cycle into the input ring: a key press and release at step 0, a
  // mouse press at 1, moves at 2 to 4 and its release at 5, then a touch
  // press at 6, moves at 7 to 9 and its release at 10), and --held prints the most arena bytes each demo hook holds at its end:
  // the step's input handling, the scene and the post chain. The draw is
  // measured by the harness (drawArenaBytes), and allocsPerFrame is the
  // arena's growth from one frame to the next. gfxReadInput's own record
  // (readArenaBytes) is std's, freed by the loop's scope each frame.
  const flown = spawnSync(exe, LONG, { encoding: "utf8", timeout: 300000 })
  const flownBench = benchOf(flown)
  const held = heldOf(flown)
  check(
    `gfx: 600 frames of examples/gfx/demos/raymarch.ts with the HUD under scripted input leave no arena bytes behind (allocsPerFrame 0) and a draw holds more than 0 and at most ${DRAW_ARENA_BYTES} arena bytes (drawArenaBytes)`,
    flown.status === 0 &&
      flownBench?.frames === 600 &&
      flownBench?.allocsPerFrame === 0 &&
      flownBench?.drawArenaBytes > 0 &&
      flownBench?.drawArenaBytes <= DRAW_ARENA_BYTES,
    shown(flown)
  )
  check(
    "gfx: 600 frames of examples/gfx/demos/raymarch.ts under scripted input pick a preset by key, start a mouse drag and turn the view by touch, each counted in raymarch-scene.ts's branch that does it, the --drive script reaching its end, and its step, scene and post hooks each hold 0 arena bytes at their end (--held)",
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

  // Each allocation mutant must be caught by the field that measures it, and
  // a preset with its range check gone must draw where the real one refuses.
  const mutantRun = (name, edits, args, file = "raymarch.ts") => {
    const dir = path.join(buildDir, "raymarch-alloc-mutant")
    const done = mutate(root, dir, edits, file)
    const allocExe = path.join(buildDir, "raymarch-alloc-mutant-exe")
    const linked = done ? link(nish, root, prefix, path.join(dir, "raymarch.ts"), allocExe) : null
    const heldRun =
      linked?.status === 0 ? spawnSync(allocExe, args, { encoding: "utf8", timeout: 300000 }) : null
    return {
      ran: heldRun,
      why: done ? shown(heldRun ?? linked) : `a mutation's text for ${name} is not in ${file} exactly once`,
    }
  }
  const sceneAlloc = mutantRun("the scene allocation", [SCENE_ALLOC], LONG)
  const sceneHeld = sceneAlloc.ran?.status === 0 ? heldOf(sceneAlloc.ran) : null
  check(
    "gfx: examples/gfx/demos/raymarch.ts with a string list made in its scene hook holds more than 0 arena bytes there (--held sceneArenaBytes)",
    sceneHeld !== null && sceneHeld.sceneArenaBytes > 0,
    sceneAlloc.why
  )
  const hookAlloc = mutantRun("the step and post allocations", [STEP_ALLOC, POST_ALLOC], LONG)
  const hookHeld = hookAlloc.ran?.status === 0 ? heldOf(hookAlloc.ran) : null
  check(
    "gfx: examples/gfx/demos/raymarch.ts with a string list made in its step hook holds more than 0 arena bytes there (--held stepArenaBytes)",
    hookHeld !== null && hookHeld.stepArenaBytes > 0,
    hookAlloc.why
  )
  check(
    "gfx: examples/gfx/demos/raymarch.ts with a string list made in its post hook holds more than 0 arena bytes there (--held postArenaBytes)",
    hookHeld !== null && hookHeld.postArenaBytes > 0,
    hookAlloc.why
  )
  const second = mutantRun("the second batch", [SECOND_BATCH], LONG)
  const secondBench = second.ran?.status === 0 ? benchOf(second.ran) : null
  check(
    `gfx: examples/gfx/demos/raymarch.ts with a second SpriteBatch and Camera2D in its frame holds more than ${DRAW_ARENA_BYTES} arena bytes in a draw (drawArenaBytes)`,
    secondBench !== null && secondBench.drawArenaBytes > DRAW_ARENA_BYTES,
    second.why
  )
  const unpicked = mutantRun("the key's preset pick", [KEY_UNPICKED], LONG, "raymarch-scene.ts")
  const unpickedHeld = unpicked.ran?.status === 0 ? heldOf(unpicked.ran) : null
  check(
    "gfx: examples/gfx/demos/raymarch.ts with its keys no longer picking a preset reads input events and counts 0 key picks (--held keyPicks), so the count is the branch's and not the events'",
    unpickedHeld !== null &&
      unpickedHeld.events > 0 &&
      unpickedHeld.keyPicks === 0 &&
      unpickedHeld.mouseDrags > 0,
    unpicked.why
  )
  const unpressed = mutantRun("the mouse press", [MOUSE_UNPRESSED], LONG, "raymarch-scene.ts")
  const unpressedHeld = unpressed.ran?.status === 0 ? heldOf(unpressed.ran) : null
  check(
    "gfx: examples/gfx/demos/raymarch.ts with its left-button press no longer starting a drag counts 0 mouse drags (--held mouseDrags), so the count is the branch's and not the events'",
    unpressedHeld !== null &&
      unpressedHeld.events > 0 &&
      unpressedHeld.mouseDrags === 0 &&
      unpressedHeld.keyPicks > 0 &&
      unpressedHeld.touchSteps > 0,
    unpressed.ran?.status === 0 ? `held ${JSON.stringify(unpressedHeld)}` : unpressed.why
  )
  const unturned = mutantRun("the touch turn", [TOUCH_UNTURNED], LONG, "raymarch-scene.ts")
  const unturnedHeld = unturned.ran?.status === 0 ? heldOf(unturned.ran) : null
  check(
    "gfx: examples/gfx/demos/raymarch.ts with a held touch no longer turning the view counts 0 touch steps (--held touchSteps), so the count is the turn's and not the touch's",
    unturnedHeld !== null &&
      unturnedHeld.events > 0 &&
      unturnedHeld.touchSteps === 0 &&
      unturnedHeld.mouseDrags > 0,
    unturned.ran?.status === 0 ? `held ${JSON.stringify(unturnedHeld)}` : unturned.why
  )
  const unranged = mutantRun("the preset range", [PRESET_UNRANGED], [...RUN, "--preset", "5"])
  check(
    "gfx: examples/gfx/demos/raymarch.ts with its preset range check gone draws at --preset 5 and exits 0",
    unranged.ran?.status === 0 && benchOf(unranged.ran)?.demo === "raymarch",
    unranged.why
  )
  console.log(
    `      raymarch held: ${JSON.stringify(held)}; scene mutant sceneArenaBytes ${sceneHeld?.sceneArenaBytes ?? "not run"}, step and post mutant stepArenaBytes ${hookHeld?.stepArenaBytes ?? "not run"} postArenaBytes ${hookHeld?.postArenaBytes ?? "not run"}, second batch drawArenaBytes ${secondBench?.drawArenaBytes ?? "not run"}, unpicked keys keyPicks ${unpickedHeld?.keyPicks ?? "not run"} of ${unpickedHeld?.events ?? "not run"} events, unpressed mouse mouseDrags ${unpressedHeld?.mouseDrags ?? "not run"}, unturned touch touchSteps ${unturnedHeld?.touchSteps ?? "not run"}`
  )
  return ran.status === 0 ? grid : null
}

/** tests/gfx/raymarch-page.ts built for wasm32 and drawn by nish/page/gfx in headless Chromium. */
const browserChecks = ({ has, check, skip, shown, nish, root, buildDir }, nativeGrid) => {
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so tests/gfx/raymarch-page.ts is not built for the browser")
    return
  }
  const dir = path.join(buildDir, "gfx-raymarch-web")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const compiled = spawnSync(
    nish,
    [
      path.join("tests", "gfx", "raymarch-page.ts"),
      "--target",
      "wasm32",
      "--emit-dts",
      path.join(dir, "main.d.ts"),
      "-o",
      `${dir}${path.sep}`,
    ],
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
    "gfx: tests/gfx/raymarch-page.ts builds for wasm32 with its loader",
    linked.status === 0 && fs.existsSync(path.join(dir, "main.wasm")),
    shown(linked)
  )
  if (linked.status !== 0) {
    return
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
    skip(`gfx: ${answer.skip}, so tests/gfx/raymarch-page.ts is not drawn in the browser`)
    return
  }
  if (answer.adapter === false) {
    skip(
      "gfx: no GPU adapter answered (Chromium's WebGPU), so tests/gfx/raymarch-page.ts is not drawn in the browser"
    )
    return
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  const scenes = /^shader (\d+) scenes (\d+)$/.exec(String(answer.answered ?? ""))
  check(
    "gfx: nish/page/gfx makes tests/gfx/raymarch-page.ts's shader and draws its scene with no device error",
    answer.error === undefined &&
      answer.running === true &&
      answer.stats?.frames >= 3 &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0 &&
      scenes !== null &&
      Number(scenes[2]) >= 3,
    detail
  )
  if (answer.width !== WIDTH || answer.height !== HEIGHT || pixels.length !== WIDTH * HEIGHT * 4) {
    check("gfx: Chromium reads tests/gfx/raymarch-page.ts's frame back", false, detail)
    return
  }
  // The browser's grid is matched, never written: the golden is the native frame's.
  const grid = meanGrid(pixels, WIDTH, HEIGHT)
  const want = readGrid("raymarch")
  const differs =
    want === null ? "no golden tests/gfx/grids/raymarch.txt" : gridDifference(want, grid, TOLERANCE)
  console.log(
    `      raymarch browser worst cell: ${worstCell(want, grid)} from tests/gfx/grids/raymarch.txt, ${nativeGrid === null ? "not drawn" : worstCell(nativeGrid, grid)} from this run's native frame (tolerance ${TOLERANCE})`
  )
  check(
    "gfx: in the browser, tests/gfx/raymarch-page.ts's wasm32 ink frame reads back as tests/gfx/grids/raymarch.txt, the native ink golden",
    differs === null,
    `${differs}\n${grid}`
  )
  if (nativeGrid === null) {
    skip(
      "gfx: examples/gfx/demos/raymarch.ts was not drawn natively, so its browser grid is not matched against this run's native one"
    )
    return
  }
  const fromNative = gridDifference(nativeGrid, grid, TOLERANCE)
  check(
    "gfx: tests/gfx/raymarch-page.ts's browser ink frame matches examples/gfx/demos/raymarch.ts's native ink frame in this run",
    fromNative === null,
    `${fromNative}\n${grid}`
  )
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const nativeGrid = nativeChecks(helpers)
  browserChecks(helpers, nativeGrid)
}
