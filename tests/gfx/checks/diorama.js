// WP89 S18's checks: examples/gfx/demos/diorama.ts, the paper theatre whose
// camera blends from a perspective orbit to an orthographic side view. Its
// frame is drawn natively offscreen at 320x180 at --time 2 and scale 1 in
// each pinned view (--view 3d, blend and 2d), and its readback, averaged into
// a 16 by 9 grid that the program prints with --grid, is matched against
// tests/gfx/grids/diorama-<view>.txt (the default ink style) and, drawn with
// --style none, against tests/gfx/grids/diorama-<view>-none.txt. The three
// views must draw three different grids. A build with the cards' cut-out
// test gone, one with their depth test against the set gone and one whose
// sort draws them nearest first must each miss a golden. A 600-frame run
// with the HUD under scripted input (--drive) must reach every input path,
// blend the camera in one second's steps and land it, leave no arena bytes
// behind, its draw hold at most DRAW_ARENA_BYTES, and its step, scene and
// post hooks hold none at their end (--held); a blend of another length and
// a mutant that allocates in each hook must be caught. The sort itself is
// run by tests/gfx/diorama-sort.ts, and a sort turned nearest first
// must make it print "bad". Each check reads the program's printed lines and
// exit status, never a tool's message. docs/security/gfx.md cites each check
// by its exact name.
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

// The pinned views and their goldens' names.
const VIEWS = [
  ["3d", "diorama-3d"],
  ["blend", "diorama-blend"],
  ["2d", "diorama-2d"],
]

// How far a cell's mean may differ in a channel from its golden: each cell
// averages 20 by 20 pixels, so one device's rounding moves it by less.
const TOLERANCE = 3

// The arena bytes a draw of diorama.ts holds between demoFrame and
// demoFrameEnd: its SpriteBatch and Camera2D, as raymarch.ts's.
const DRAW_ARENA_BYTES = 48

// Three ways to draw the cards wrong, each with the view it must show in:
// the cut-out's outside drawn rather than discarded (every card a
// rectangle), the depth test against the set gone (cards drawn through the
// cliffs and ground in front of them), and the sort turned nearest first
// (farther cards painted over nearer ones).
const GRID_MUTANTS = [
  [
    "the cards' cut-out test gone",
    "diorama-scene.ts",
    [["  if (s.w > 0.0) {\n    discard;", "  if (s.w > 1e9) {\n    discard;"]],
  ],
  [
    "the cards' depth test against the set gone",
    "diorama-scene.ts",
    [["if (depth > behind.a + 0.006) {", "if (depth > 1e9) {"]],
  ],
  [
    "its sort drawing the nearest card first",
    "diorama-sort.ts",
    [["if (dioramaKey(keys, prev) >= depth) {", "if (dioramaKey(keys, prev) <= depth) {"]],
  ],
]

// The blend at another length: each must miss one second's steps.
const BLEND_MUTANTS = [
  ["two seconds", [["const BLEND_SECONDS: f64 = 1.0", "const BLEND_SECONDS: f64 = 2.0"]]],
  ["half a second", [["const BLEND_SECONDS: f64 = 1.0", "const BLEND_SECONDS: f64 = 0.5"]]],
]

// The 600-frame run: the HUD, scripted input and each hook's held bytes.
// --drive steps once a frame, not 60 times a second of wall time, so the run
// steps exactly 600 times on any GPU (DRIVE_STEPS, which the checks assert):
// three of --drive's 184-step rounds, each with two blends of 60 steps.
const DRIVE_STEPS = 600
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

// The input paths --held counts, each of which --drive must reach.
const PATHS = ["space", "arrow", "mouseDrag", "touchDrag", "touchWalk", "tap"]

// A string list made in the scene hook and kept to its end.
const SCENE_ALLOC = [
  "  dioramaDraw()\n  holding(HELD_SCENE, start)",
  "  dioramaDraw()\n  const tag: string[] = [`${CLOCK[0]}`]\n  CLOCK[1] = CLOCK[1] + toF64(tag.length) - 1.0\n  holding(HELD_SCENE, start)",
]

// A string list made in the step hook, after gfxReadInput, and one in the
// post hook, each kept to its hook's end.
const STEP_ALLOC = [
  "  dioramaInput(input)\n",
  "  dioramaInput(input)\n  const stepTag: string[] = [`${CLOCK[0]}`]\n  CLOCK[1] = CLOCK[1] + toF64(stepTag.length) - 1.0\n",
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

/** The run's --bench line parsed, or null. */
const benchOf = (ran) => {
  const line = (ran?.stdout ?? "").split("\n").find((l) => l.startsWith("{"))
  try {
    return line ? JSON.parse(line) : null
  } catch {
    return null
  }
}

/** The run's --held line parsed, or null. */
const heldOf = (ran) => {
  const line = (ran?.stdout ?? "").split("\n").find((l) => l.startsWith('{"stepArenaBytes"'))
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

/** Whether a --held line blends in one second's steps, from 0 to 1 or back, and lands. */
const blendsInASecond = (held) =>
  held !== null &&
  held.stepsPerSecond > 0 &&
  held.landings > 0 &&
  held.blendSteps >= held.stepsPerSecond &&
  held.blendSteps <= held.stepsPerSecond + 1

/** tests/gfx/diorama-sort.ts, linked and run, and the same with the sort turned nearest first. */
const sortChecks = ({ check, shown, nish, root, buildDir }) => {
  const exe = path.join(buildDir, "diorama-sort")
  const test = path.join("tests", "gfx", "diorama-sort.ts")
  const built = spawnSync(nish, [test, "--link", exe], { cwd: root, encoding: "utf8" })
  const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 60000 }) : built
  const lines = (ran.stdout ?? "").split("\n").filter((l) => l !== "")
  check(
    "gfx: tests/gfx/diorama-sort.ts runs examples/gfx/demos/diorama-sort.ts's sort and prints ok on each of its eight lines",
    ran.status === 0 && lines.length === 8 && lines.every((l) => l.startsWith("ok ")),
    shown(ran)
  )

  // The mutant keeps the test's relative import: both files are copied to
  // the same places under one directory.
  const dir = path.join(buildDir, "diorama-sort-mutant")
  fs.rmSync(dir, { recursive: true, force: true })
  const testCopy = path.join(dir, test)
  const sortCopy = path.join(dir, DEMOS, "diorama-sort.ts")
  fs.mkdirSync(path.dirname(testCopy), { recursive: true })
  fs.mkdirSync(path.dirname(sortCopy), { recursive: true })
  fs.copyFileSync(path.join(root, test), testCopy)
  const [from, to] = GRID_MUTANTS[2][2][0]
  const text = fs.readFileSync(path.join(root, DEMOS, "diorama-sort.ts"), "utf8")
  const applied = text.split(from).length === 2
  fs.writeFileSync(sortCopy, text.replace(from, to))
  const mutantExe = path.join(buildDir, "diorama-sort-mutant-exe")
  const mutantBuilt = applied
    ? spawnSync(nish, [testCopy, "--link", mutantExe], { cwd: root, encoding: "utf8" })
    : null
  const mutantRan =
    mutantBuilt?.status === 0 ? spawnSync(mutantExe, [], { encoding: "utf8", timeout: 60000 }) : null
  check(
    "gfx: tests/gfx/diorama-sort.ts with the sort turned nearest first prints bad and exits 1",
    mutantRan?.status === 1 && (mutantRan.stdout ?? "").split("\n").some((l) => l.startsWith("bad ")),
    applied ? shown(mutantRan ?? mutantBuilt) : "the sort's comparison is not in diorama-sort.ts exactly once"
  )
}

/** The native frames, their mutants, the flags, the blend and the allocations. */
const nativeChecks = ({ check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (!prefix) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so examples/gfx/demos/diorama.ts is not drawn: run scripts/fetch-gfx.sh"
    )
    return
  }
  const exe = path.join(buildDir, "diorama")
  const built = link(nish, root, prefix, path.join(DEMOS, "diorama.ts"), exe)
  check(
    "gfx: examples/gfx/demos/diorama.ts links natively on the demo harness",
    built.status === 0,
    shown(built)
  )
  if (built.status !== 0) {
    return
  }
  const first = spawnSync(exe, [...RUN, "--view", "3d"], { encoding: "utf8", timeout: 120000 })
  if (first.status === 77) {
    skip(
      `gfx: no GPU adapter answered (${first.stderr.trim()}), so examples/gfx/demos/diorama.ts is not drawn`
    )
    return
  }

  // Each pinned view in the default ink style and in --style none, which
  // presents the scene target unchanged.
  const grids = new Map()
  const worst = []
  for (const [view, name] of VIEWS) {
    const ran =
      view === "3d" ? first : spawnSync(exe, [...RUN, "--view", view], { encoding: "utf8", timeout: 120000 })
    const grid = gridOfRun(ran)
    grids.set(view, ran.status === 0 ? grid : null)
    const bench = benchOf(ran)
    const differs =
      ran.status === 0 && bench?.demo === "diorama" && bench?.scale === 1
        ? matchGrid(name, grid, TOLERANCE)
        : "not run"
    check(
      `gfx: examples/gfx/demos/diorama.ts --view ${view} at 320x180, --time 2 and --scale 1 reads back as tests/gfx/grids/${name}.txt, its --bench line naming demo diorama at scale 1`,
      differs === null,
      `${differs}\n${shown(ran)}`
    )
    const plain = spawnSync(exe, [...RUN, "--view", view, "--style", "none"], {
      encoding: "utf8",
      timeout: 120000,
    })
    const plainGrid = gridOfRun(plain)
    const plainDiffers = plain.status === 0 ? matchGrid(`${name}-none`, plainGrid, TOLERANCE) : "not run"
    check(
      `gfx: examples/gfx/demos/diorama.ts --view ${view} --style none reads back as tests/gfx/grids/${name}-none.txt`,
      plainDiffers === null,
      `${plainDiffers}\n${shown(plain)}`
    )
    worst.push(`${view} ${worstCell(readGrid(name), grid)}/${worstCell(readGrid(`${name}-none`), plainGrid)}`)
  }

  // The blend is one interpolated projection: halfway is neither end.
  for (const [a, b] of [
    ["3d", "blend"],
    ["blend", "2d"],
    ["3d", "2d"],
  ]) {
    check(
      `gfx: examples/gfx/demos/diorama.ts --view ${a} and --view ${b} read back different grids`,
      grids.get(a) !== null &&
        grids.get(b) !== null &&
        gridDifference(grids.get(a), grids.get(b), TOLERANCE) !== null,
      `${a}:\n${grids.get(a)}\n${b}:\n${grids.get(b)}`
    )
  }

  // Each card mutant misses the golden of at least one view.
  for (const [name, file, edits] of GRID_MUTANTS) {
    const dir = path.join(buildDir, "diorama-mutant")
    const applied = mutate(root, dir, edits, file)
    const mutantExe = path.join(buildDir, "diorama-mutant-exe")
    const mutantBuilt = applied ? link(nish, root, prefix, path.join(dir, "diorama.ts"), mutantExe) : null
    const missed = []
    let why = applied ? shown(mutantBuilt) : `a mutation's text is not in ${file} exactly once`
    if (mutantBuilt?.status === 0) {
      for (const [view, golden] of VIEWS) {
        const ran = spawnSync(mutantExe, [...RUN, "--view", view], { encoding: "utf8", timeout: 120000 })
        const want = readGrid(golden)
        if (ran.status === 0 && want !== null && gridDifference(want, gridOfRun(ran), TOLERANCE) !== null) {
          missed.push(`${view} ${worstCell(want, gridOfRun(ran))}`)
        }
        why = shown(ran)
      }
    }
    check(`gfx: examples/gfx/demos/diorama.ts with ${name} misses a view's golden`, missed.length > 0, why)
    worst.push(`${name}: ${missed.length > 0 ? missed.join(", ") : "none missed"}`)
  }
  console.log(`      diorama worst cell (ink/none, tolerance ${TOLERANCE}): ${worst.join("; ")}`)

  // A flag out of its range, malformed, unknown or missing its value is
  // refused before a frame is drawn.
  for (const [flag, value, why] of [
    ["--view", "bogus", "unknown"],
    ["--scale", "0.1", "out of its range"],
    ["--scale", "0.5abc", "malformed"],
  ]) {
    const refused = spawnSync(exe, [...RUN, flag, value], { encoding: "utf8", timeout: 120000 })
    check(
      `gfx: examples/gfx/demos/diorama.ts ${flag} ${value} (${why}) exits 2 and draws nothing`,
      refused.status === 2 && benchOf(refused) === null,
      shown(refused)
    )
  }
  for (const flag of ["--view", "--scale"]) {
    const missing = spawnSync(exe, [...RUN, flag], { encoding: "utf8", timeout: 120000 })
    check(
      `gfx: examples/gfx/demos/diorama.ts ${flag} with no value exits 2 and draws nothing`,
      missing.status === 2 && benchOf(missing) === null,
      shown(missing)
    )
  }

  // The camera orbits for 600 frames under scripted input (--drive: a
  // 24-step script, then a wait of DRIVE_WAIT steps after each half so a
  // blend lands), and --held prints the most arena bytes each demo hook holds
  // at its end, how many steps each input path ran, and the longest run of
  // steps the blend moved before it landed.
  const flown = spawnSync(exe, LONG, { encoding: "utf8", timeout: 300000 })
  const flownBench = benchOf(flown)
  const held = heldOf(flown)
  check(
    `gfx: 600 frames of examples/gfx/demos/diorama.ts with the HUD under scripted input leave no arena bytes behind (allocsPerFrame 0) and a draw holds more than 0 and at most ${DRAW_ARENA_BYTES} arena bytes (drawArenaBytes)`,
    flown.status === 0 &&
      flownBench?.frames === 600 &&
      flownBench?.allocsPerFrame === 0 &&
      flownBench?.drawArenaBytes > 0 &&
      flownBench?.drawArenaBytes <= DRAW_ARENA_BYTES,
    shown(flown)
  )
  check(
    "gfx: 600 frames of examples/gfx/demos/diorama.ts under scripted input step 600 times, run every input path (Space, an arrow, a mouse drag, a touch drag, a touch walk and a tap), and its step, scene and post hooks each hold 0 arena bytes at their end (--held)",
    flown.status === 0 &&
      held?.scenes === 600 &&
      held?.driveSteps === DRIVE_STEPS &&
      PATHS.every((p) => held?.[p] > 0) &&
      held?.stepArenaBytes === 0 &&
      held?.sceneArenaBytes === 0 &&
      held?.postArenaBytes === 0,
    shown(flown)
  )
  check(
    "gfx: 600 frames of examples/gfx/demos/diorama.ts under scripted input blend the camera between its views in one second's steps and land it (--held blendSteps, landings)",
    flown.status === 0 && blendsInASecond(held),
    shown(flown)
  )

  // Each mutant must be caught by the field that measures it.
  const mutantRun = (name, edits, file) => {
    const dir = path.join(buildDir, "diorama-alloc-mutant")
    const done = mutate(root, dir, edits, file)
    const allocExe = path.join(buildDir, "diorama-alloc-mutant-exe")
    const linked = done ? link(nish, root, prefix, path.join(dir, "diorama.ts"), allocExe) : null
    const heldRun =
      linked?.status === 0 ? spawnSync(allocExe, LONG, { encoding: "utf8", timeout: 300000 }) : null
    return {
      ran: heldRun,
      why: done ? shown(heldRun ?? linked) : `a mutation's text for ${name} is not in ${file} exactly once`,
    }
  }
  const blendSeen = []
  for (const [name, edits] of BLEND_MUTANTS) {
    const run = mutantRun(name, edits, "diorama-scene.ts")
    const mutantHeld = run.ran?.status === 0 ? heldOf(run.ran) : null
    blendSeen.push(`${name} ${mutantHeld?.blendSteps ?? "not run"}`)
    check(
      `gfx: examples/gfx/demos/diorama.ts with its blend lasting ${name} misses one second's steps (--held blendSteps)`,
      mutantHeld !== null && !blendsInASecond(mutantHeld),
      run.why
    )
  }
  const sceneAlloc = mutantRun("the scene allocation", [SCENE_ALLOC], "diorama.ts")
  const sceneHeld = sceneAlloc.ran?.status === 0 ? heldOf(sceneAlloc.ran) : null
  check(
    "gfx: examples/gfx/demos/diorama.ts with a string list made in its scene hook holds more than 0 arena bytes there (--held sceneArenaBytes)",
    sceneHeld !== null && sceneHeld.sceneArenaBytes > 0,
    sceneAlloc.why
  )
  const hookAlloc = mutantRun("the step and post allocations", [STEP_ALLOC, POST_ALLOC], "diorama.ts")
  const hookHeld = hookAlloc.ran?.status === 0 ? heldOf(hookAlloc.ran) : null
  check(
    "gfx: examples/gfx/demos/diorama.ts with a string list made in its step hook holds more than 0 arena bytes there (--held stepArenaBytes)",
    hookHeld !== null && hookHeld.stepArenaBytes > 0,
    hookAlloc.why
  )
  check(
    "gfx: examples/gfx/demos/diorama.ts with a string list made in its post hook holds more than 0 arena bytes there (--held postArenaBytes)",
    hookHeld !== null && hookHeld.postArenaBytes > 0,
    hookAlloc.why
  )
  const second = mutantRun("the second batch", [SECOND_BATCH], "diorama.ts")
  const secondBench = second.ran?.status === 0 ? benchOf(second.ran) : null
  check(
    `gfx: examples/gfx/demos/diorama.ts with a second SpriteBatch and Camera2D in its frame holds more than ${DRAW_ARENA_BYTES} arena bytes in a draw (drawArenaBytes)`,
    secondBench !== null && secondBench.drawArenaBytes > DRAW_ARENA_BYTES,
    second.why
  )
  console.log(
    `      diorama held: ${JSON.stringify(held)}; blend mutants blendSteps ${blendSeen.join(", ")}; scene mutant sceneArenaBytes ${sceneHeld?.sceneArenaBytes ?? "not run"}, step and post mutant stepArenaBytes ${hookHeld?.stepArenaBytes ?? "not run"} postArenaBytes ${hookHeld?.postArenaBytes ?? "not run"}, second batch drawArenaBytes ${secondBench?.drawArenaBytes ?? "not run"}`
  )
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  sortChecks(helpers)
  nativeChecks(helpers)
}
