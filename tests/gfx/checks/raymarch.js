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
// 600-frame run with the HUD must leave no arena bytes behind. The scene's
// module, built for wasm32 by tests/gfx/raymarch-page.ts, is then drawn by
// nish/page/gfx in headless Chromium and matched against the none golden:
// chain.ts imports harness.ts, which does not link for a wasm-host page, so
// the page draws the scene unstyled.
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
// one. It is 20 rather than the styles' 3 because it compares a half-resolution
// render against a full-resolution one in the same run, not one GPU against
// another: half the rays and a quarter of the outline pixels move a cell's mean
// by up to 18 on lavapipe. Each mutant below moves one by 124 or more, six
// times this.
const SCALE_TOLERANCE = 20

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

  // A flag out of its range is refused.
  for (const [flag, value] of [
    ["--scale", "0.1"],
    ["--preset", "5"],
  ]) {
    const refused = spawnSync(exe, [...RUN, flag, value], { encoding: "utf8", timeout: 120000 })
    check(
      `gfx: examples/gfx/demos/raymarch.ts ${flag} ${value} exits 2 and draws nothing`,
      refused.status === 2 && benchOf(refused) === null,
      shown(refused)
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

  // The camera flies and the frame draws with no allocation.
  const long = ["--offscreen", "--size", "320x180", "--frames", "600", "--bench", "0", "--hud"]
  const flown = spawnSync(exe, long, { encoding: "utf8", timeout: 300000 })
  const flownBench = benchOf(flown)
  check(
    `gfx: 600 frames of examples/gfx/demos/raymarch.ts with the HUD leave no arena bytes behind (allocsPerFrame 0) and a draw holds more than 0 and at most ${DRAW_ARENA_BYTES} arena bytes (drawArenaBytes)`,
    flown.status === 0 &&
      flownBench?.frames === 600 &&
      flownBench?.allocsPerFrame === 0 &&
      flownBench?.drawArenaBytes > 0 &&
      flownBench?.drawArenaBytes <= DRAW_ARENA_BYTES,
    shown(flown)
  )
  return plain.status === 0 ? plainGrid : null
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
  const want = readGrid("raymarch-none")
  const differs =
    want === null ? "no golden tests/gfx/grids/raymarch-none.txt" : gridDifference(want, grid, TOLERANCE)
  check(
    "gfx: in the browser, tests/gfx/raymarch-page.ts's wasm32 frame reads back as tests/gfx/grids/raymarch-none.txt, the native --style none golden",
    differs === null,
    `${differs}\n${grid}`
  )
  if (nativeGrid === null) {
    skip(
      "gfx: examples/gfx/demos/raymarch.ts --style none was not drawn natively, so its browser grid is not matched against this run's native one"
    )
    return
  }
  const fromNative = gridDifference(nativeGrid, grid, TOLERANCE)
  check(
    "gfx: tests/gfx/raymarch-page.ts's browser frame matches examples/gfx/demos/raymarch.ts --style none's native frame in this run",
    fromNative === null,
    `${fromNative}\n${grid}`
  )
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const nativeGrid = nativeChecks(helpers)
  browserChecks(helpers, nativeGrid)
}
