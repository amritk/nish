// WP89 S12b's checks: a game's own render passes. runtime/page-gfx.mjs's
// passesDrawable, which decides whether a page draws a frame's recorded
// passes, runs here over fake storage, once on a frame it must draw and once
// on each record it must refuse. tests/gfx/passes.ts is then drawn twice:
// natively offscreen through tests/gfx/passes-native.ts (under Mesa's
// lavapipe in CI's `gfx` job) and in headless Chromium through nish/page/gfx.
// Each leg's 16 by 9 grid of pixels is matched against its golden under
// tests/gfx/grids/ and the two legs against each other, within 2 a channel.
// tests/gfx/passes-scale.ts then draws natively at a forced scale of 0.5,
// for the pass viewport, the per-draw uniform offset and gfxShaderError.
// docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { passesDrawable } from "../../../runtime/page-gfx.mjs"
import { gfxPrefix } from "./game.js"
import { gridDifference, gridOf, matchGrid } from "../grid.js"

// std/gfx/pass.ts's layout, as the page reads it.
const SCENE = 8
const OP_PASS = 1
const OP_DRAW = 2
const COMMAND_FLOATS = 8
const SHADER_INTS = 4
const BUILT = 1
const DEAD = 2
const COMMANDS_AT = 0
const DRAWS_AT = 1
const PRESENT_AT = 2
const READY_AT = 3
const TARGETS_AT = 13
const SHADERS_AT = 14

// The grid tests/gfx/passes.ts reads back, and how far two devices' samples
// may differ in a channel.
const GRID = { columns: 16, rows: 9, cell: 8 }
const WIDTH = 128
const TOLERANCE = 2

/**
 * Fake pass storage holding `records`, each `[op, ...]` as gfxPass and
 * gfxDraw record it, with two targets and two shaders declared, shader 0
 * built and shader 1 dead, presenting `present`. Shader 2's slot also reads
 * built, past the declared count, so a draw of it is refused by the count
 * alone.
 */
const storageOf = (records, { present = SCENE, count = records.length, draws } = {}) => {
  const state = new Float64Array(16)
  const commands = new Float64Array(Math.max(256, records.length) * COMMAND_FLOATS)
  const shaders = new Int32Array(16 * SHADER_INTS)
  for (const [c, r] of records.entries()) {
    commands.set(r, c * COMMAND_FLOATS)
  }
  state[COMMANDS_AT] = count
  state[DRAWS_AT] = draws ?? records.filter((r) => r[0] === OP_DRAW).length
  state[PRESENT_AT] = present
  state[READY_AT] = 1
  state[TARGETS_AT] = 2
  state[SHADERS_AT] = 2
  shaders[0 * SHADER_INTS + 3] = BUILT
  shaders[1 * SHADER_INTS + 3] = DEAD
  shaders[2 * SHADER_INTS + 3] = BUILT
  return { GFX_PASS_STATE: state, GFX_PASS_COMMANDS: commands, GFX_PASS_SHADERS: shaders }
}

const pass = (target) => [OP_PASS, target, 0, 0, 0, 0, 1, 0]
const draw = (shader, slot, b1 = -1, b2 = -1, b3 = -1, verts = 3) => [
  OP_DRAW,
  shader,
  verts,
  slot,
  b1,
  b2,
  b3,
  0,
]

// The records the page must refuse: what each breaks, and the frame.
const REFUSALS = [
  ["a draw sampling its own pass's target", [pass(0), draw(0, 0, 0)]],
  ["a draw sampling the scene inside the scene's pass", [pass(SCENE), draw(0, 0, -1, -1, SCENE)]],
  ["a draw of a dead shader", [pass(0), draw(1, 0)]],
  ["a draw of a shader never declared", [pass(0), draw(2, 0)]],
  ["a draw of uniform slot 64", [pass(0), draw(0, 64)]],
  ["a draw of no vertices", [pass(0), draw(0, 0, -1, -1, -1, 0)]],
  ["a draw before any pass", [draw(0, 0, 0, 0, 0)]],
  ["an unknown op", [pass(0), [3, 0, 0, 0, 0, 0, 0, 0]]],
  ["a pass into an undeclared target", [pass(2)]],
  ["a draw binding an undeclared target", [pass(0), draw(0, 0, 5)]],
]

/** passesDrawable over fake storage: the frame it draws and each it refuses. */
const pageChecks = ({ check }) => {
  const good = storageOf(
    [pass(SCENE), draw(0, 0), pass(0), draw(0, 1, SCENE), pass(1), draw(0, 2, 0, SCENE)],
    {
      present: 1,
    }
  )
  check(
    "gfx: the page draws a frame whose passes sample only targets other than their own, from built shaders",
    passesDrawable(good) === true && good.GFX_PASS_STATE[READY_AT] === 1,
    JSON.stringify(Array.from(good.GFX_PASS_STATE))
  )
  for (const [what, records] of REFUSALS) {
    const s = storageOf(records)
    check(
      `gfx: the page refuses to draw a frame with ${what}, and marks it not ready`,
      passesDrawable(s) === false && s.GFX_PASS_STATE[READY_AT] === 0,
      JSON.stringify(records)
    )
  }
  const counted = [
    ["presenting an undeclared target", storageOf([pass(0), draw(0, 0)], { present: 2 })],
    ["of more than 256 commands", storageOf(Array.from({ length: 257 }, () => pass(0)))],
    ["of more than 64 draws", storageOf([pass(0)], { draws: 65 })],
  ]
  for (const [what, s] of counted) {
    check(
      `gfx: the page refuses to draw a frame ${what}, and marks it not ready`,
      passesDrawable(s) === false && s.GFX_PASS_STATE[READY_AT] === 0,
      JSON.stringify(Array.from(s.GFX_PASS_STATE))
    )
  }
  const unready = storageOf([pass(0), draw(0, 0)])
  unready.GFX_PASS_STATE[READY_AT] = 0
  check(
    "gfx: the page draws no frame a record already marked not ready",
    passesDrawable(unready) === false,
    ""
  )
}

/** The lines both legs' `counts` answer. */
const COUNT_LINES = [
  ["a shader that does not compile is dead, with its message", "dead 1"],
  [
    "the pass API refuses a target over 16384 wide, a 0 side, a 0 divisor, an empty shader, a texture bind of the uniform block's binding, a draw sampling its own target, a draw of a dead shader and a draw of no vertices",
    "refused 11111111",
  ],
]

/** The grid's lines of a `report`: every line after the counts. */
const gridLines = (text) => text.split("\n").slice(3).join("\n")

/** tests/gfx/passes-native.ts linked and run offscreen: its counts and grid. */
const nativeChecks = ({ check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so tests/gfx/passes.ts is not drawn natively: run scripts/fetch-gfx.sh"
    )
    return null
  }
  const dir = path.join(buildDir, "gfx-passes")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const exe = path.join(dir, "passes")
  const built = spawnSync(nish, [path.join("tests", "gfx", "passes-native.ts"), "--link", exe], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })
  check("gfx: tests/gfx/passes-native.ts links natively", built.status === 0, shown(built))
  if (built.status !== 0) {
    return null
  }
  const ran = spawnSync(exe, [], { encoding: "utf8", timeout: 120000 })
  if (ran.status === 77) {
    skip(`gfx: no GPU adapter answered (${ran.stderr.trim()}), so tests/gfx/passes.ts is not drawn natively`)
    return null
  }
  check("gfx: tests/gfx/passes-native.ts runs to 0", ran.status === 0, shown(ran))
  const lines = ran.stdout.split("\n")
  for (const [what, want] of COUNT_LINES) {
    check(`gfx: natively, ${what}`, lines.includes(want), ran.stdout)
  }
  check(
    "gfx: natively, 3 frames draw with only the first not ready, and the frames after it leave the arena as they found it",
    lines.includes("frames 3 unready 1 leftover 0"),
    ran.stdout
  )
  const grid = gridLines(ran.stdout)
  const differs = matchGrid("passes-native", grid, TOLERANCE)
  check(
    "gfx: natively, the scene's gradient, the sprite drawn into it, the two post passes and the unstyled overlay read back as tests/gfx/grids/passes-native.txt",
    differs === null,
    `${differs}\n${grid}`
  )
  const long = spawnSync(exe, ["--long"], { encoding: "utf8", timeout: 300000 })
  check(
    "gfx: natively, 600 frames of passes leave the arena as they found it after the first",
    long.status === 0 && long.stdout.split("\n").includes("frames 600 unready 1 leftover 0"),
    shown(long)
  )
  return grid
}

// What tests/gfx/passes-scale.ts prints at a forced scale of 0.5, a line
// each, and what the line must read.
const SCALE_LINES = [
  ["the frame draws at the forced scale of 0.5", "scale 0.5"],
  [
    'gfxShaderError answers "" for an id below 0, one past the last and one never declared, without a panic',
    "errors 111",
  ],
  ["a pass's full-target draw covers the drawn part of a scaled target", "inside 255,0,0"],
  [
    "the viewport keeps a pass's draw out of a scaled target right of the part the frame draws, which keeps its clear",
    "right 0,0,255",
  ],
  [
    "the viewport keeps a pass's draw out of a scaled target below the part the frame draws, which keeps its clear",
    "below 0,0,255",
  ],
  ["two draws in one pass read their own uniform blocks: the first band is green", "left-band 0,255,0"],
  ["two draws in one pass read their own uniform blocks: the second band is white", "right-band 255,255,255"],
]

/** tests/gfx/passes-scale.ts linked and run offscreen at a scale of 0.5. */
const scaleChecks = ({ check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so tests/gfx/passes-scale.ts is not drawn: run scripts/fetch-gfx.sh"
    )
    return
  }
  const dir = path.join(buildDir, "gfx-passes-scale")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const exe = path.join(dir, "passes-scale")
  const built = spawnSync(nish, [path.join("tests", "gfx", "passes-scale.ts"), "--link", exe], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })
  check("gfx: tests/gfx/passes-scale.ts links natively", built.status === 0, shown(built))
  if (built.status !== 0) {
    return
  }
  const ran = spawnSync(exe, [], { encoding: "utf8", timeout: 120000 })
  if (ran.status === 77) {
    skip(`gfx: no GPU adapter answered (${ran.stderr.trim()}), so tests/gfx/passes-scale.ts is not drawn`)
    return
  }
  check("gfx: tests/gfx/passes-scale.ts runs to 0", ran.status === 0, shown(ran))
  const lines = ran.stdout.split("\n")
  for (const [what, want] of SCALE_LINES) {
    check(`gfx: natively at a scale of 0.5, ${what}`, lines.includes(want), ran.stdout)
  }
}

/**
 * startGfx over modules that each lack one of the storage names nish/gfx
 * keeps: tests/gfx/start-required.mjs, in a process of its own, prints the
 * message each refusal answered. A name the page's required list loses
 * reaches `start` instead, or fails later with another message.
 */
const requiredChecks = ({ check, shown, root }) => {
  const ran = spawnSync(process.execPath, [path.join("tests", "gfx", "start-required.mjs")], {
    cwd: root,
    encoding: "utf8",
    timeout: 60000,
  })
  let answers = {}
  try {
    answers = JSON.parse(ran.stdout)
  } catch {
    answers = {}
  }
  for (const name of ["GFX_APP", "GFX_INSTANCES", "GFX_RUNS", "GFX_FRAME"]) {
    const want = `nish/page/gfx: the module keeps no \`${name}\`; does it import nish/gfx?`
    check(
      `gfx: startGfx refuses a module that keeps no ${name}, with its message, before it starts`,
      ran.status === 0 && answers[name] === want,
      `${shown(ran)}\n${answers[name]}`
    )
  }
}

/** tests/gfx/passes.ts for wasm32, drawn by nish/page/gfx in headless Chromium. */
const browserChecks = ({ has, check, skip, shown, nish, root, buildDir }, nativeGrid) => {
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so tests/gfx/passes.ts is not built for the browser")
    return
  }
  const dir = path.join(buildDir, "gfx-passes-web")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const compiled = spawnSync(
    nish,
    [
      path.join("tests", "gfx", "passes.ts"),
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
    "gfx: tests/gfx/passes.ts builds for wasm32 with its loader",
    linked.status === 0 && fs.existsSync(path.join(dir, "main.wasm")),
    shown(linked)
  )
  if (linked.status !== 0) {
    return
  }
  const read = spawnSync(
    process.execPath,
    [path.join(root, "tests", "gfx", "chromium.js"), dir, "--gfx", "--after", "counts"],
    { cwd: root, encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }
  )
  let answer = null
  try {
    answer = JSON.parse(read.stdout)
  } catch {
    answer = { error: shown(read) }
  }
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so tests/gfx/passes.ts is not drawn in the browser`)
    return
  }
  if (answer.adapter === false) {
    skip(
      "gfx: no GPU adapter answered (Chromium's WebGPU), so tests/gfx/passes.ts is not drawn in the browser"
    )
    return
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  check(
    "gfx: nish/page/gfx makes tests/gfx/passes.ts's targets and shaders and draws its frames with no device error",
    answer.error === undefined &&
      answer.running === true &&
      answer.stats?.frames >= 3 &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0,
    detail
  )
  const lines = String(answer.answered ?? "").split("\n")
  for (const [what, want] of COUNT_LINES) {
    check(`gfx: in the browser, ${what}`, lines.includes(want), detail)
  }
  // The page keeps drawing until it is stopped, so it draws 3 frames or more.
  const frames = /^frames (\d+) unready (\d+) leftover (\d+)$/.exec(lines[2] ?? "")
  check(
    "gfx: in the browser, only the first frame is not ready, and the frames after it leave the arena as they found it",
    frames !== null && Number(frames[1]) >= 3 && frames[2] === "1" && frames[3] === "0",
    detail
  )
  if (answer.width !== WIDTH || pixels.length !== WIDTH * 72 * 4) {
    check("gfx: Chromium reads tests/gfx/passes.ts's frame back", false, detail)
    return
  }
  const grid = gridOf(pixels, WIDTH, GRID)
  const differs = matchGrid("passes-chromium", grid, TOLERANCE)
  check(
    "gfx: in the browser, the scene's gradient, the sprite drawn into it, the two post passes and the unstyled overlay read back as tests/gfx/grids/passes-chromium.txt",
    differs === null,
    `${differs}\n${grid}`
  )
  if (nativeGrid !== null) {
    const apart = gridDifference(nativeGrid, grid, TOLERANCE)
    check(
      "gfx: tests/gfx/passes.ts's grid in the browser matches its native grid within 2 a channel",
      apart === null,
      `${apart}\nnative:\n${nativeGrid}\nbrowser:\n${grid}`
    )
  } else {
    skip(
      "gfx: tests/gfx/passes.ts was not drawn natively, so its browser grid is not matched against a native one"
    )
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  pageChecks(helpers)
  requiredChecks(helpers)
  const nativeGrid = nativeChecks(helpers)
  scaleChecks(helpers)
  browserChecks(helpers, nativeGrid)
}
