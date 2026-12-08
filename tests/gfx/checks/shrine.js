// The shrine demo's checks: examples/gfx/demos/shrine.ts, the isometric
// cliff shrine whose set is a distance field writing its depth into alpha
// and whose figures are billboard cards ranked on the GPU and depth tested
// against it. Its frame is drawn natively offscreen at 320x180 at --time 2
// and scale 1 in each pinned pose (--view 0 to 4: idle, behind a pillar,
// mid-dash, by a brazier, in front of the same pillar), and its readback,
// averaged into a 16 by 9 grid that the program prints with --grid, is
// matched against tests/gfx/grids/shrine-<view>.txt. The poses behind and in
// front of the pillar must draw different grids. The idle pose at --scale
// 0.375 must read back close to its scale-1 golden, and a build that remaps
// its projection into the drawn corner on top of the pass's viewport must
// not. A build without the
// cards' depth test must miss the golden of the pose behind it. A build
// whose GPU ranking draws the nearest card first, one with the rim light
// zeroed, one with the flicker frozen and one that ignores the figures'
// capsule shadows must each miss a pose's golden. Dropping the depth test's
// margin (0.3 / RANGE) is not among them: it only clips the few pixels of a
// card's feet into the floor the card stands on, below what a 20 by 20 cell
// shows, and the test itself is pinned by the build without it. A malformed
// flag must exit 2 with its reason on stderr and nothing on stdout. A
// 240-frame run, one round of --drive's script with the HUD, must leave no
// arena bytes behind, its draw hold more than 0 and at most DRAW_ARENA_BYTES,
// its step and scene hooks hold none at their end, make one storage and one
// compute shader, and (--held) walk under W and D, dash farther in a step
// than a walk does, land a click to move within a tile and lead the camera
// toward the cursor by more than half a unit and at most LEAD; a mutant that
// allocates in each hook, one with a second SpriteBatch in its frame, one
// that makes a storage each frame, one without the camera's lead and --drive
// at a step rate too fast for its waits must be caught. (The posed views keep
// the cursor at the window's centre, so a grid cannot see the lead.) A pose
// takes no steps: --view 2 over 30 frames moves the wanderer 0 m.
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

// The pinned poses, by --view.
const VIEWS = [0, 1, 2, 3, 4]

// How far a cell's mean may differ in a channel from its golden: each cell
// averages 20 by 20 pixels, so one device's rounding moves it by less.
const TOLERANCE = 3

// The arena bytes a draw of shrine.ts holds between demoFrame and
// demoFrameEnd: the HUD's SpriteBatch and Camera2D, as diorama.ts's.
const DRAW_ARENA_BYTES = 48

// The most a click to move may miss by, in world units: one floor tile.
const TILE = 1.0

// How far the camera leads toward the cursor at most (shrine-scene.ts's
// LEAD), and the least the run's off-centre click must lead it by.
const LEAD = 3.0
const LEAD_LEAST = 0.5

// The least the lead must reach with --drive's cursor in the window's corner,
// past LEAD: the spring settles to within 0.05 of it over the 90 steps there.
const LEAD_NEAR = 2.5

// The scale a low-scale run holds, a sixteenth step, and the most its grid
// may sit from the scale-1 golden of the same pose: the mean over the cells
// of each cell's widest channel difference. A drawn corner 120 by 67 pixels
// upscaled moves a cell's centre pixel onto a neighbouring texel, so single
// cells differ; lavapipe measured a mean of 2.4 here and 36 or more for a
// frame shrunk into the corner twice.
const LOW_SCALE = "0.375"
const LOW_SCALE_MEAN = 12

// The projection rows remapped into the drawn corner as well as the pass's
// viewport, at LOW_SCALE: the court shrunk twice into the frame's top left.
const SCALED_TWICE = [
  [
    "    UNIFORMS[i] = a * r\n    UNIFORMS[4 + i] = b * up\n",
    "    const w: f64 = i === 3 ? 1.0 : 0.0\n    UNIFORMS[i] = 0.375 * a * r - 0.625 * w\n    UNIFORMS[4 + i] = 0.375 * b * up + 0.625 * w\n",
  ],
]

// The camera's lead dropped: the view stays on the wanderer whatever the cursor.
const LEAD_GONE = [["const LEAD: f64 = 3.0", "const LEAD: f64 = 0.0"]]

// The lead's cap raised: the camera runs past 3 units toward a far cursor.
const LEAD_RAISED = [["const LEAD: f64 = 3.0", "const LEAD: f64 = 4.5"]]

// The cards' depth test against the set, gone: the wanderer drawn over the
// pillar it stands behind in --view 1.
const DEPTH_GONE = [
  "the cards' depth test against the set gone",
  "shrine-scene.ts",
  [["if (depthOf(wp) > behind.a + MARGIN) { discard; }", "if (depthOf(wp) > 1e9) { discard; }"]],
]

// Four more ways to draw the frame wrong, each of which must miss a pose.
const GRID_MUTANTS = [
  [
    "its ranking drawing the nearest card first",
    "shrine-scene.ts",
    [["if (o > k || (o == k && j < i)) { place++; }", "if (o < k || (o == k && j < i)) { place++; }"]],
  ],
  ["the rim light zeroed", "shrine-scene.ts", [["const RIM = 1.6;", "const RIM = 0.0;"]]],
  [
    "the flames' flicker frozen",
    "shrine-scene.ts",
    [["fn flickerTime() -> f32 { return u[3].x; }", "fn flickerTime() -> f32 { return 0.0; }"]],
  ],
  [
    "the figures' capsule shadows ignored",
    "shrine-scene.ts",
    [["    sk *= capsule(", "    sk *= 1.0 + 0.0 * capsule("]],
  ],
]

// The driven run: the HUD, scripted input and each hook's held bytes, over
// one round of --drive's script (shrine-run.ts's DRIVE_ROUND: W, D, a dash,
// a click and the walk to it). --drive steps once a frame, so the run steps
// exactly DRIVE_STEPS times on any GPU. It reads back no pixels, so it draws
// 64 by 36: the arena is marched at every pixel, and lavapipe took 41 s for
// 600 frames at 320x180 against 7 s for these.
const DRIVE_STEPS = 240
const DRIVEN = ["--offscreen", "--size", "64x36", "--bench", "0", "--hud", "--held", "--drive"]
const LONG = [...DRIVEN, "--frames", `${DRIVE_STEPS}`]

// A mutant caught by what one frame holds or makes needs only a few.
const SHORT = [...DRIVEN, "--frames", "30"]

// A string list made in the scene hook (shrine-run.ts) and kept to its end.
const SCENE_ALLOC = [
  "  shrineDraw()\n  holding(HELD_SCENE, start)",
  "  shrineDraw()\n  const tag: string[] = [`${CLOCK[0]}`]\n  CLOCK[1] = CLOCK[1] + toF64(tag.length) - 1.0\n  holding(HELD_SCENE, start)",
]

// A string list made in the step hook, after gfxReadInput, kept to its end.
const STEP_ALLOC = [
  "  shrineInput(input)\n",
  "  shrineInput(input)\n  const stepTag: string[] = [`${CLOCK[0]}`]\n  CLOCK[1] = CLOCK[1] + toF64(stepTag.length) - 1.0\n",
]

// A second SpriteBatch and Camera2D in the frame, between demoFrame and demoFrameEnd.
const SECOND_BATCH = [
  "  hudDraw(batch)\n  batch.end()\n",
  "  hudDraw(batch)\n  batch.end()\n  const extra = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))\n  extra.end()\n",
]

// A storage made in the scene hook each frame, after setup.
const SCENE_STORAGE = [
  [
    'import { GFX_PASS_COMPUTES_AT, GFX_PASS_STATE, GFX_PASS_STORAGES_AT } from "nish/gfx/pass"',
    'import { GFX_PASS_COMPUTES_AT, GFX_PASS_STATE, GFX_PASS_STORAGES_AT, gfxStorage } from "nish/gfx/pass"',
  ],
  [
    "  shrineDraw()\n  holding(HELD_SCENE, start)",
    "  shrineDraw()\n  gfxStorage(4)\n  holding(HELD_SCENE, start)",
  ],
]

// The app stepping 120 times a second, past --drive's DRIVE_WAIT.
const FAST_STEPS = [
  "  const stepsPerSecond: f64 = app.stepsPerSecond\n",
  "  app.stepsPerSecond = 120\n  const stepsPerSecond: f64 = app.stepsPerSecond\n",
]

/** The demos copied to `dir` with each `[from, to]` of `edits` applied once to `file`: whether each applied. */
const mutate = (root, dir, edits, file) => {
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

/** The run's line starting `head` parsed, or null. */
const lineOf = (ran, head) => {
  const line = (ran?.stdout ?? "").split("\n").find((l) => l.startsWith(head))
  try {
    return line ? JSON.parse(line) : null
  } catch {
    return null
  }
}
const benchOf = (ran) => lineOf(ran, '{"demo"')
const heldOf = (ran) => lineOf(ran, '{"stepArenaBytes"')

/** The grid the run printed after its --bench line. */
/** The mean over two grids' cells of each cell's widest channel difference, or infinity when they differ in shape. */
const gridMeanApart = (want, got) => {
  const a = parseGrid(want ?? "").flat()
  const b = parseGrid(got ?? "").flat()
  if (a.length === 0 || a.length !== b.length) {
    return Number.POSITIVE_INFINITY
  }
  let sum = 0
  for (let i = 0; i < a.length; i++) {
    if (a[i] === null || b[i] === null || a[i].length !== 3 || b[i].length !== 3) {
      return Number.POSITIVE_INFINITY
    }
    sum += Math.max(...a[i].map((v, k) => Math.abs(v - b[i][k])))
  }
  return sum / a.length
}

const gridOfRun = (ran) => {
  const lines = (ran?.stdout ?? "").split("\n")
  const at = lines.findIndex((l) => l.startsWith('{"demo"'))
  return at < 0 ? "" : lines.slice(at + 1).join("\n")
}

/** The native frames, their mutants, the flags, the movement and the allocations. */
const nativeChecks = ({ check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (!prefix) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so examples/gfx/demos/shrine.ts is not drawn: run scripts/fetch-gfx.sh"
    )
    return
  }
  const exe = path.join(buildDir, "shrine")
  const built = link(nish, root, prefix, path.join(DEMOS, "shrine.ts"), exe)
  check(
    "gfx: examples/gfx/demos/shrine.ts links natively on the demo harness",
    built.status === 0,
    shown(built)
  )
  if (built.status !== 0) {
    return
  }
  const view = (bin, v) => spawnSync(bin, [...RUN, "--view", `${v}`], { encoding: "utf8", timeout: 120000 })
  const first = view(exe, 0)
  if (first.status === 77) {
    skip(
      `gfx: no GPU adapter answered (${first.stderr.trim()}), so examples/gfx/demos/shrine.ts is not drawn`
    )
    return
  }

  // Each pinned pose against its golden.
  const grids = new Map()
  for (const v of VIEWS) {
    const ran = v === 0 ? first : view(exe, v)
    const grid = gridOfRun(ran)
    grids.set(v, ran.status === 0 ? grid : null)
    const bench = benchOf(ran)
    const differs =
      ran.status === 0 && bench?.demo === "shrine" && bench?.scale === 1
        ? matchGrid(`shrine-${v}`, grid, TOLERANCE)
        : "not run"
    check(
      `gfx: examples/gfx/demos/shrine.ts --view ${v} at 320x180, --time 2 and --scale 1 reads back as tests/gfx/grids/shrine-${v}.txt, its --bench line naming demo shrine at scale 1`,
      differs === null,
      `${differs}\n${shown(ran)}`
    )
  }
  check(
    "gfx: examples/gfx/demos/shrine.ts --view 1 (the wanderer behind a pillar) and --view 4 (in front of it) read back different grids",
    grids.get(1) !== null &&
      grids.get(4) !== null &&
      gridDifference(grids.get(1), grids.get(4), TOLERANCE) !== null,
    `1:\n${grids.get(1)}\n4:\n${grids.get(4)}`
  )

  // A pose holds still however many steps the run's wall clock takes: a
  // posed run steps on wall time, so without the hold the dash pose's dash
  // runs out before the third frame and its grid hangs on the GPU's speed.
  const posed = spawnSync(
    exe,
    RUN.map((a, i) => (RUN[i - 1] === "--frames" ? "30" : a)).concat(["--view", "2", "--held"]),
    { encoding: "utf8", timeout: 120000 }
  )
  const posedHeld = posed.status === 0 ? heldOf(posed) : null
  check(
    "gfx: examples/gfx/demos/shrine.ts --view 2 (mid-dash) over 30 frames walks and dashes the wanderer 0 m (--held walkDistance and dashDistance): a pose takes no steps",
    posedHeld?.walkDistance === 0 && posedHeld?.dashDistance === 0,
    `${JSON.stringify(posedHeld)}\n${shown(posed)}`
  )

  // A low scale draws the same frame, only coarser, as the scale-1 golden.
  const lowArgs = (v) =>
    RUN.map((a, i) => (RUN[i - 1] === "--scale" ? LOW_SCALE : a)).concat(["--view", `${v}`])
  const low = spawnSync(exe, lowArgs(0), { encoding: "utf8", timeout: 120000 })
  const lowApart =
    low.status === 0 && benchOf(low)?.scale === Number(LOW_SCALE)
      ? gridMeanApart(readGrid("shrine-0"), gridOfRun(low))
      : Number.POSITIVE_INFINITY
  check(
    `gfx: examples/gfx/demos/shrine.ts --view 0 at --scale ${LOW_SCALE} reads back within a mean of ${LOW_SCALE_MEAN} a cell of tests/gfx/grids/shrine-0.txt, its scale-1 golden`,
    lowApart <= LOW_SCALE_MEAN,
    `mean ${lowApart}\n${shown(low)}`
  )

  /** Builds a mutant and runs it with each argument list of `runs`: the runs, or why none ran. */
  const mutantRuns = (name, edits, file, runs) => {
    const dir = path.join(buildDir, "shrine-mutant")
    const applied = mutate(root, dir, edits, file)
    const mutantExe = path.join(buildDir, "shrine-mutant-exe")
    const linked = applied ? link(nish, root, prefix, path.join(dir, "shrine.ts"), mutantExe) : null
    if (linked?.status !== 0) {
      return {
        ran: [],
        why: applied ? shown(linked) : `a mutation's text for ${name} is not in ${file} exactly once`,
      }
    }
    const ran = runs.map((args) => spawnSync(mutantExe, args, { encoding: "utf8", timeout: 300000 }))
    return { ran, why: shown(ran[ran.length - 1]) }
  }

  // The depth test, against the pose behind the pillar.
  {
    const [name, file, edits] = DEPTH_GONE
    const { ran, why } = mutantRuns(name, edits, file, [[...RUN, "--view", "1"]])
    const want = readGrid("shrine-1")
    check(
      `gfx: examples/gfx/demos/shrine.ts with ${name} misses tests/gfx/grids/shrine-1.txt, the wanderer behind a pillar`,
      ran[0]?.status === 0 && want !== null && gridDifference(want, gridOfRun(ran[0]), TOLERANCE) !== null,
      why
    )
  }

  // The frame shrunk twice at a low scale.
  {
    const { ran, why } = mutantRuns("the scale applied twice", SCALED_TWICE, "shrine-scene.ts", [lowArgs(0)])
    const apart = ran[0]?.status === 0 ? gridMeanApart(readGrid("shrine-0"), gridOfRun(ran[0])) : Number.NaN
    check(
      `gfx: examples/gfx/demos/shrine.ts with its projection remapped into the drawn corner as well as the viewport reads back at --scale ${LOW_SCALE} more than a mean of ${LOW_SCALE_MEAN} a cell from tests/gfx/grids/shrine-0.txt`,
      apart > LOW_SCALE_MEAN,
      `mean ${apart}\n${why}`
    )
  }

  // Each other frame mutant misses at least one pose's golden: the poses are
  // drawn in order until one misses.
  for (const [name, file, edits] of GRID_MUTANTS) {
    const dir = path.join(buildDir, "shrine-mutant")
    const applied = mutate(root, dir, edits, file)
    const mutantExe = path.join(buildDir, "shrine-mutant-exe")
    const linked = applied ? link(nish, root, prefix, path.join(dir, "shrine.ts"), mutantExe) : null
    let why = applied ? shown(linked) : `a mutation's text for ${name} is not in ${file} exactly once`
    let missed = null
    for (const v of linked?.status === 0 ? VIEWS : []) {
      const ran = view(mutantExe, v)
      const want = readGrid(`shrine-${v}`)
      why = shown(ran)
      if (ran.status === 0 && want !== null && gridDifference(want, gridOfRun(ran), TOLERANCE) !== null) {
        missed = v
        break
      }
    }
    check(`gfx: examples/gfx/demos/shrine.ts with ${name} misses a pose's golden`, missed !== null, why)
    console.log(`      shrine mutant ${name}: first missed --view ${missed ?? "none"}`)
  }

  // A flag out of its range, malformed or missing its value is refused
  // before a frame is drawn, its reason on stderr and nothing on stdout.
  for (const args of [
    ["--view", "9"],
    ["--view", "1x"],
    ["--scale", "0.1"],
    ["--scale", "0.5abc"],
    ["--view"],
    ["--scale"],
  ]) {
    const refused = spawnSync(exe, ["--offscreen", "--size", "320x180", "--frames", "3", ...args], {
      encoding: "utf8",
      timeout: 120000,
    })
    check(
      `gfx: examples/gfx/demos/shrine.ts ${args.join(" ")} exits 2 with its reason on stderr and nothing on stdout`,
      refused.status === 2 && refused.stdout === "" && refused.stderr.trim() !== "",
      shown(refused)
    )
  }

  // One round of scripted input: W, D, Space and a click.
  const flown = spawnSync(exe, LONG, { encoding: "utf8", timeout: 300000 })
  const flownBench = benchOf(flown)
  const held = heldOf(flown)
  check(
    `gfx: 240 frames of examples/gfx/demos/shrine.ts with the HUD under scripted input leave no arena bytes behind (allocsPerFrame 0) and a draw holds more than 0 and at most ${DRAW_ARENA_BYTES} arena bytes (drawArenaBytes)`,
    flown.status === 0 &&
      flownBench?.frames === DRIVE_STEPS &&
      flownBench?.allocsPerFrame === 0 &&
      flownBench?.drawArenaBytes > 0 &&
      flownBench?.drawArenaBytes <= DRAW_ARENA_BYTES,
    shown(flown)
  )
  check(
    "gfx: 240 frames of examples/gfx/demos/shrine.ts under scripted input step 240 times, and its step and scene hooks each hold 0 arena bytes at their end (--held)",
    flown.status === 0 &&
      held?.scenes === DRIVE_STEPS &&
      held?.driveSteps === DRIVE_STEPS &&
      held?.stepArenaBytes === 0 &&
      held?.sceneArenaBytes === 0,
    shown(flown)
  )
  check(
    "gfx: 240 frames of examples/gfx/demos/shrine.ts under scripted input make one storage and one compute shader, in setup (--held storages, computes)",
    flown.status === 0 && held?.storages === 1 && held?.computes === 1,
    shown(flown)
  )
  check(
    "gfx: 240 frames of examples/gfx/demos/shrine.ts under scripted input walk the wanderer under W and D, and a dash step covers more than a walk step (--held walkDistance, walkStepMost, dashStepMost)",
    flown.status === 0 &&
      held?.walkDistance > 0 &&
      held?.walkStepMost > 0 &&
      held?.dashDistance > 0 &&
      held?.dashStepMost > held?.walkStepMost,
    shown(flown)
  )
  check(
    `gfx: 240 frames of examples/gfx/demos/shrine.ts under scripted input land a click to move within ${TILE} tile of the point clicked (--held clickError)`,
    flown.status === 0 && held?.clickError >= 0 && held?.clickError < TILE,
    shown(flown)
  )
  check(
    `gfx: 240 frames of examples/gfx/demos/shrine.ts under scripted input lead the camera toward the cursor by more than ${LEAD_LEAST} and at most ${LEAD} units (--held leadMost)`,
    flown.status === 0 && held?.leadMost > LEAD_LEAST && held?.leadMost <= LEAD + 1e-9,
    shown(flown)
  )
  check(
    `gfx: 240 frames of examples/gfx/demos/shrine.ts under scripted input, the cursor held in the window's corner, lead the camera by more than ${LEAD_NEAR} and at most ${LEAD} units (--held leadFar)`,
    flown.status === 0 && held?.leadFar > LEAD_NEAR && held?.leadFar <= LEAD + 1e-9,
    shown(flown)
  )
  check(
    "gfx: examples/gfx/demos/shrine.ts's shaders total at most 65536 bytes of WGSL (--held wgslBytes)",
    flown.status === 0 && held?.wgslBytes > 0 && held?.wgslBytes <= 65536,
    shown(flown)
  )

  // Each mutant must be caught by the field that measures it.
  const heldMutant = (name, edits, file, args = SHORT) => {
    const { ran, why } = mutantRuns(name, edits, file, [args])
    return {
      held: ran[0]?.status === 0 ? heldOf(ran[0]) : null,
      bench: ran[0]?.status === 0 ? benchOf(ran[0]) : null,
      why,
    }
  }
  const scene = heldMutant("the scene allocation", [SCENE_ALLOC], "shrine-run.ts")
  check(
    "gfx: examples/gfx/demos/shrine.ts with a string list made in its scene hook holds more than 0 arena bytes there (--held sceneArenaBytes)",
    scene.held !== null && scene.held.sceneArenaBytes > 0,
    scene.why
  )
  const step = heldMutant("the step allocation", [STEP_ALLOC], "shrine-run.ts")
  check(
    "gfx: examples/gfx/demos/shrine.ts with a string list made in its step hook holds more than 0 arena bytes there (--held stepArenaBytes)",
    step.held !== null && step.held.stepArenaBytes > 0,
    step.why
  )
  const second = heldMutant("the second batch", [SECOND_BATCH], "shrine-run.ts")
  check(
    `gfx: examples/gfx/demos/shrine.ts with a second SpriteBatch and Camera2D in its frame holds more than ${DRAW_ARENA_BYTES} arena bytes in a draw (drawArenaBytes)`,
    second.bench !== null && second.bench.drawArenaBytes > DRAW_ARENA_BYTES,
    second.why
  )
  const storage = heldMutant("the scene's storage", SCENE_STORAGE, "shrine-run.ts")
  check(
    "gfx: examples/gfx/demos/shrine.ts with a storage made in its scene hook makes more than one (--held storages)",
    storage.held !== null && storage.held.storages > 1,
    storage.why
  )
  const unled = heldMutant("the camera's lead", LEAD_GONE, "shrine-scene.ts", LONG)
  check(
    `gfx: examples/gfx/demos/shrine.ts with the camera's lead dropped leads it by at most ${LEAD_LEAST} units under scripted input (--held leadMost)`,
    unled.held !== null && unled.held.leadMost <= LEAD_LEAST,
    unled.why
  )
  const raised = heldMutant("the lead's cap", LEAD_RAISED, "shrine-scene.ts", LONG)
  check(
    `gfx: examples/gfx/demos/shrine.ts with the lead's cap raised to 4.5 leads the camera by more than ${LEAD} units toward the cursor in the window's corner (--held leadFar)`,
    raised.held !== null && raised.held.leadFar > LEAD + 1e-9,
    raised.why
  )
  const fast = mutantRuns("the step rate", [FAST_STEPS], "shrine.ts", [SHORT])
  check(
    "gfx: examples/gfx/demos/shrine.ts --drive at 120 steps a second, past its DRIVE_WAIT, exits 2 and draws nothing",
    fast.ran[0]?.status === 2 && fast.ran[0]?.stdout === "",
    fast.why
  )
  console.log(
    `      shrine held: ${JSON.stringify(held)}; scene mutant sceneArenaBytes ${scene.held?.sceneArenaBytes ?? "not run"}, step mutant stepArenaBytes ${step.held?.stepArenaBytes ?? "not run"}, second batch drawArenaBytes ${second.bench?.drawArenaBytes ?? "not run"}, scene storage storages ${storage.held?.storages ?? "not run"}, no lead leadMost ${unled.held?.leadMost ?? "not run"}, raised cap leadFar ${raised.held?.leadFar ?? "not run"}`
  )
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  nativeChecks(helpers)
}
