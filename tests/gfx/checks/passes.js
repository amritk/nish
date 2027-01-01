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
// tests/gfx/passes-compute.ts (S15a) steps a storage with two compute
// shaders and draws it instanced and additive, natively and in Chromium,
// and reads each refusal its declarations and frames provoke.
// tests/gfx/passes-hdr.ts (gfx-neon-trails S1) draws RGBA16F targets and a
// target with depth, a column of the frame for each behaviour, and
// tests/gfx/passes-fwidth.ts a line whose edge is `fwidth` wide. Each
// behaviour of runtime/page-gfx.mjs those two are read for has a mutant: an
// edited copy of the page that Chromium loads in its place (HDR_MUTANTS),
// or that a process of its own runs passesDrawable from (DEPTH_MUTANTS).
// docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { pathToFileURL } from "node:url"
import { passesDrawable, passStorageStages } from "../../../runtime/page-gfx.mjs"
import { writePage, writePages } from "./audio.js"
import { gfxPrefix } from "./game.js"
import { gridDifference, gridOf, matchGrid, parseGrid } from "../grid.js"

// std/gfx/pass.ts's layout, as the page reads it.
const SCENE = 8
const OP_PASS = 1
const OP_DRAW = 2
const OP_DISPATCH = 3
const COMMAND_FLOATS = 12
const SHADER_INTS = 19
const COMPUTE_INTS = 4
const TARGET_FLOATS = 7
// GFX_FORMAT_DEPTH24, which a testing shader and a target with depth both name.
const DEPTH24 = 0x2e
const BUILT = 1
const DEAD = 2
const COMMANDS_AT = 0
const DRAWS_AT = 1
const PRESENT_AT = 2
const READY_AT = 3
const TARGETS_AT = 13
const SHADERS_AT = 14
const COMPUTES_AT = 17

// The grid tests/gfx/passes.ts reads back, and how far two devices' samples
// may differ in a channel.
export const GRID = { columns: 16, rows: 9, cell: 8 }
export const WIDTH = 128
export const TOLERANCE = 2

/**
 * Fake pass storage holding `records`, each `[op, ...]` as gfxPass and
 * gfxDraw record it, with two targets and two shaders declared, shader 0
 * built and shader 1 dead, and two compute shaders, 0 built and 1 dead,
 * presenting `present`. Shader 2's and compute shader 2's slots also read
 * built, past the declared counts, so a record of either is refused by the
 * count alone. Target 1 has a depth attachment when `deep` is set, and
 * shader 0 has the depth format `depth`. Every target and shader has one sample.
 */
export const storageOf = (
  records,
  { present = SCENE, count = records.length, draws, deep = false, depth = 0 } = {}
) => {
  const state = new Float64Array(36)
  const targets = new Float64Array(8 * TARGET_FLOATS)
  targets[1 * TARGET_FLOATS + 4] = deep ? DEPTH24 : 0
  for (let t = 0; t < 8; t++) {
    targets[t * TARGET_FLOATS + 6] = 1
  }
  const computes = new Int32Array(8 * COMPUTE_INTS)
  const commands = new Float64Array(Math.max(2048, records.length) * COMMAND_FLOATS)
  const shaders = new Int32Array(32 * SHADER_INTS)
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
  shaders[0 * SHADER_INTS + 5] = depth
  shaders[1 * SHADER_INTS + 3] = DEAD
  shaders[2 * SHADER_INTS + 3] = BUILT
  for (let shader = 0; shader < 32; shader++) {
    shaders[shader * SHADER_INTS + 18] = 1
  }
  state[COMPUTES_AT] = 2
  computes[0 * COMPUTE_INTS + 3] = BUILT
  computes[1 * COMPUTE_INTS + 3] = DEAD
  computes[2 * COMPUTE_INTS + 3] = BUILT
  return {
    GFX_PASS_STATE: state,
    GFX_PASS_COMMANDS: commands,
    GFX_PASS_SHADERS: shaders,
    GFX_PASS_COMPUTES: computes,
    GFX_PASS_TARGETS: targets,
    GFX_PASS_STORAGES: Float64Array.of(64, 32, 0, 0, 0, 0, 0, 0),
  }
}

// The page's storages in these checks: two the device made.
export const STORAGES = 2

export const pass = (target) => [OP_PASS, target, 0, 0, 0, 0, 1, 0, 0, 0, 0]
export const draw = (shader, slot, b1 = -1, b2 = -1, b3 = -1, verts = 3, instances = 1, storage = -1) => [
  OP_DRAW,
  shader,
  verts,
  slot,
  b1,
  b2,
  b3,
  instances,
  storage,
  0,
  -1,
]
const dispatch = (compute, slot, x = 1, y = 1, z = 1) => [OP_DISPATCH, compute, x, y, z, slot, 0, 0, 0, 0, 0]

// The records the page must refuse: what each breaks, and the frame.
const REFUSALS = [
  ["a draw sampling its own pass's target", [pass(0), draw(0, 0, 0)]],
  ["a draw sampling the scene inside the scene's pass", [pass(SCENE), draw(0, 0, -1, -1, SCENE)]],
  ["a draw of a dead shader", [pass(0), draw(1, 0)]],
  ["a draw of a shader never declared", [pass(0), draw(2, 0)]],
  ["a draw of uniform slot 512", [pass(0), draw(0, 512)]],
  ["a draw of no vertices", [pass(0), draw(0, 0, -1, -1, -1, 0)]],
  ["a draw before any pass", [draw(0, 0, 0, 0, 0)]],
  ["an unknown op", [pass(0), [6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]]],
  ["a pass into an undeclared target", [pass(2)]],
  ["a draw binding an undeclared target", [pass(0), draw(0, 0, 5)]],
  ["a draw of 0 instances", [pass(0), draw(0, 0, -1, -1, -1, 3, 0)]],
  ["a draw of 4194305 instances", [pass(0), draw(0, 0, -1, -1, -1, 3, 4194305)]],
  ["a draw binding a storage the device did not make", [pass(0), draw(0, 0, -1, -1, -1, 6, 1, STORAGES)]],
  ["a dispatch of a dead compute shader", [dispatch(1, 0), pass(0), draw(0, 1)]],
  ["a dispatch of a compute shader never declared", [dispatch(2, 0), pass(0), draw(0, 1)]],
  ["a dispatch of uniform slot 512", [dispatch(0, 512), pass(0), draw(0, 1)]],
  ["a dispatch of 65536 workgroups along x", [dispatch(0, 0, 65536, 1, 1), pass(0), draw(0, 1)]],
  ["a dispatch of 65536 workgroups along y", [dispatch(0, 0, 1, 65536, 1), pass(0), draw(0, 1)]],
  ["a dispatch of 65536 workgroups along z", [dispatch(0, 0, 1, 1, 65536), pass(0), draw(0, 1)]],
  ["a dispatch of 0 workgroups along z", [dispatch(0, 0, 1, 1, 0), pass(0), draw(0, 1)]],
  ["a dispatch of 1.5 workgroups along x", [dispatch(0, 0, 1.5, 1, 1), pass(0), draw(0, 1)]],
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
    passesDrawable(good, STORAGES) === true && good.GFX_PASS_STATE[READY_AT] === 1,
    JSON.stringify(Array.from(good.GFX_PASS_STATE))
  )
  const computed = storageOf([
    dispatch(0, 0, 4, 2, 1),
    dispatch(0, 1, 1, 1, 1),
    dispatch(0, 3, 65535, 65535, 65535),
    pass(SCENE),
    draw(0, 2, -1, -1, -1, 6, 4194304, STORAGES - 1),
  ])
  check(
    "gfx: the page draws a frame of three dispatches of a built compute shader, one of 65535 workgroups on each axis, and an instanced draw of 4194304 reading a storage it made",
    passesDrawable(computed, STORAGES) === true && computed.GFX_PASS_STATE[READY_AT] === 1,
    JSON.stringify(Array.from(computed.GFX_PASS_STATE))
  )
  const bare = storageOf([dispatch(0, 0), pass(0), draw(0, 1)])
  check(
    "gfx: the page refuses to draw a frame with a dispatch when the device made no storage, and marks it not ready",
    passesDrawable(bare, 0) === false && bare.GFX_PASS_STATE[READY_AT] === 0,
    ""
  )
  for (const [what, records] of REFUSALS) {
    const s = storageOf(records)
    check(
      `gfx: the page refuses to draw a frame with ${what}, and marks it not ready`,
      passesDrawable(s, STORAGES) === false && s.GFX_PASS_STATE[READY_AT] === 0,
      JSON.stringify(records)
    )
  }
  const counted = [
    ["presenting an undeclared target", storageOf([pass(0), draw(0, 0)], { present: 2 })],
    ["of more than 2048 commands", storageOf(Array.from({ length: 2049 }, () => pass(0)))],
    ["of more than 512 draws", storageOf([pass(0)], { draws: 513 })],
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
  const stage = { VERTEX: 1, FRAGMENT: 2 }
  const stages = [
    [{ maxStorageBuffersPerShaderStage: 8 }, 3],
    [{ maxStorageBuffersPerShaderStage: 8, maxStorageBuffersInVertexStage: 0 }, 2],
    [{ maxStorageBuffersPerShaderStage: 8, maxStorageBuffersInFragmentStage: 0 }, 1],
    [{ maxStorageBuffersPerShaderStage: 0, maxStorageBuffersInVertexStage: 4 }, 0],
  ]
  const seen = stages.map(([limits]) => passStorageStages(limits, stage))
  check(
    "gfx: the page's pass layout shows its storage to both stages, less each one the device's limits allow no storage buffer in",
    seen.every((got, i) => got === stages[i][1]),
    JSON.stringify(seen)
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
    'gfxShaderError answers "no such shader" for an id below 0, one past the last and one never declared, without a panic, and "" for each of the two shaders that compiled',
    "errors 111 compiled 11",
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
 * `file` under tests/gfx linked natively into `buildDir/<name>` and run: its
 * run, or null when it is not built or no GPU adapter answers, which a
 * failed check or a skip reports. `libraries(prefix, dir)` answers the prefix
 * the shim is built against, in place of the fetched one.
 */
export const nativeRun = (
  { check, skip, shown, nish, root, buildDir },
  file,
  name,
  libraries = (prefix) => prefix
) => {
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      `gfx: SDL3 and wgpu-native are not installed, so tests/gfx/${file} is not run: run scripts/fetch-gfx.sh`
    )
    return null
  }
  const dir = path.join(buildDir, name)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const exe = path.join(dir, name)
  const built = spawnSync(nish, [path.join("tests", "gfx", file), "--link", exe], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: libraries(prefix, dir) },
  })
  check(`gfx: tests/gfx/${file} links natively`, built.status === 0, shown(built))
  if (built.status !== 0) {
    return null
  }
  const ran = spawnSync(exe, [], { encoding: "utf8", timeout: 120000 })
  if (ran.status === 77) {
    skip(`gfx: no GPU adapter answered (${ran.stderr.trim()}), so tests/gfx/${file} is not run`)
    return null
  }
  check(`gfx: tests/gfx/${file} runs to 0, with no panic`, ran.status === 0, shown(ran))
  return ran.status === 0 ? ran : null
}

// What tests/gfx/passes-caps.ts prints, a line each, and what the line must
// read. The native build is held to no panic, so a cap guard removed alone
// leaves an index the prover cannot bound and the link check above fails;
// a cap raised by one with the arrays it sizes reads a line here wrong.
const CAPS_LINES = [
  ["8 targets are declared and a 9th answers -1", "targets 8 then -1"],
  ["32 shaders are declared and a 33rd answers -1", "shaders 32 then -1"],
  [
    "a frame that records 2049 commands keeps 2048, refuses the 2049th and is not drawn",
    "commands 2048 ready 0",
  ],
  ["a frame that records 513 draws keeps 512, refuses the 513th and is not drawn", "draws 512 ready 0"],
  ["the frame after the two refused ones, within every cap, is drawn", "after ready 1"],
  ["nish/gfx/pass's GFX_FORMAT_RGBA8_SRGB is std/gpu's GPU_FORMAT_RGBA8_SRGB", "srgb same 1"],
]

/** tests/gfx/passes-caps.ts linked and run offscreen: each cap's line. */
const capsChecks = (helpers) => {
  const ran = nativeRun(helpers, "passes-caps.ts", "passes-caps")
  if (ran === null) {
    return
  }
  const lines = ran.stdout.split("\n")
  for (const [what, want] of CAPS_LINES) {
    helpers.check(`gfx: natively, ${what}`, lines.includes(want), ran.stdout)
  }
}

// tests/gfx/passes-trail.ts's square: the places it is drawn at, the row
// through their centres, and what a sampled channel reads as lit or off.
const TRAIL_PLACES = [16, 56, 96]
const TRAIL_ROW = 36
const TRAIL_WIDTH = 128
const LIT = 200
const OFF = 50

/** The places the frame shows red, a digit each as tests/gfx/passes-trail.ts's `report` writes them. */
const trailPlaces = (pixels) =>
  TRAIL_PLACES.map((x) => {
    const at = (TRAIL_ROW * TRAIL_WIDTH + x) * 4
    const [r, g, b] = [pixels[at], pixels[at + 1], pixels[at + 2]]
    if (r > LIT && g < OFF && b < OFF) {
      return "1"
    }
    return r < OFF && g < OFF && b < OFF ? "0" : "?"
  }).join("")

/** The colour at the centre of a 64 by 36 frame, as tests/gfx/passes-full.ts's `report` names it. */
const fullColour = (pixels) => {
  const at = (18 * 64 + 32) * 4
  const [r, g, b] = [pixels[at], pixels[at + 1], pixels[at + 2]]
  if (r < OFF && g > LIT && b < OFF) {
    return "green"
  }
  if (r > LIT && g < OFF && b < OFF) {
    return "red"
  }
  return r < OFF && g < OFF && b < OFF ? "black" : "?"
}

/**
 * A prefix under `dir` like `prefix`, but whose wgpu.h has the shim print each
 * queue write to stderr first: its bytes, then the size of its buffer.
 */
export const countedLibraries = (prefix, dir) => {
  const counted = path.join(dir, "prefix")
  const webgpu = path.join(counted, "include", "webgpu")
  fs.mkdirSync(webgpu, { recursive: true })
  fs.symlinkSync(path.join(prefix, "lib"), path.join(counted, "lib"), "junction")
  fs.symlinkSync(path.join(prefix, "include", "SDL3"), path.join(counted, "include", "SDL3"), "junction")
  fs.copyFileSync(path.join(prefix, "include", "webgpu", "webgpu.h"), path.join(webgpu, "webgpu.h"))
  fs.copyFileSync(path.join(prefix, "include", "webgpu", "wgpu.h"), path.join(webgpu, "wgpu-real.h"))
  fs.writeFileSync(
    path.join(webgpu, "wgpu.h"),
    [
      "#ifndef COUNTED_WGPU_H",
      "#define COUNTED_WGPU_H",
      "#include <stdio.h>",
      '#include "wgpu-real.h"',
      "static inline void counted_write(WGPUQueue q, WGPUBuffer b, uint64_t at, const void *data, size_t bytes) {",
      '  fprintf(stderr, "write %llu of %llu\\n", (unsigned long long)bytes,',
      "          (unsigned long long)wgpuBufferGetSize(b));",
      "  wgpuQueueWriteBuffer(q, b, at, data, bytes);",
      "}",
      "#define wgpuQueueWriteBuffer counted_write",
      "#endif",
      "",
    ].join("\n")
  )
  return counted
}

// The bytes of the native runner's uniform buffer: 512 slots of 256.
const UNIFORM_BUFFER_BYTES = 131072

/**
 * tests/gfx/passes-few-native.ts linked against `countedLibraries` and run:
 * each of its 4 frames of two draws writes two uniform slots, 128 floats, and
 * not the whole array.
 */
const fewChecks = (helpers) => {
  const ran = nativeRun(helpers, "passes-few-native.ts", "passes-few", countedLibraries)
  if (ran === null) {
    return
  }
  const writes = [...ran.stderr.matchAll(/^write (\d+) of (\d+)$/gm)]
  const floats = writes.filter((w) => Number(w[2]) === UNIFORM_BUFFER_BYTES).map((w) => Number(w[1]) / 4)
  helpers.check(
    "gfx: natively, a frame of two draws writes 128 floats of uniforms, its two slots and no more",
    JSON.stringify(floats) === "[128,128,128,128]",
    `floats ${JSON.stringify(floats)}\n${ran.stderr.slice(0, 2000)}`
  )
  helpers.check(
    "gfx: natively, the second of a frame's two draws reads the slot written last: the frame is green",
    ran.stdout.includes("frames 4 unready 0\ncolour 0 255 0\n"),
    ran.stdout
  )
}

/**
 * tests/gfx/passes-full.ts natively and in headless Chromium: a frame of
 * exactly 2048 commands, 512 of them draws, is drawn, and its 512th draw reads
 * the last uniform slot, at byte 130816, so the frame is green.
 */
const fullChecks = (helpers) => {
  const { has, check, skip, shown, root } = helpers
  const ran = nativeRun(helpers, "passes-full-native.ts", "passes-full")
  if (ran !== null) {
    const lines = ran.stdout.split("\n")
    check(
      "gfx: natively, a frame records exactly 2048 commands, 512 of them draws, with none refused",
      lines.includes("commands 2048 draws 512"),
      ran.stdout
    )
    check(
      "gfx: natively, every frame of exactly 2048 commands and 512 draws is drawn",
      lines.includes("frames 4 unready 0"),
      ran.stdout
    )
    check(
      "gfx: natively, the 512th draw of a frame reads the last uniform slot: the frame is green",
      lines.includes("colour green"),
      ran.stdout
    )
  }
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so tests/gfx/passes-full.ts is not built for the browser")
    return
  }
  const dir = pageBuild(helpers, "passes-full.ts", "gfx-passes-full-web")
  if (dir === null) {
    return
  }
  const read = spawnSync(
    process.execPath,
    [path.join(root, "tests", "gfx", "chromium.js"), dir, "--gfx", "--frames", "4", "--after", "counts"],
    { cwd: root, encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }
  )
  let answer = null
  try {
    answer = JSON.parse(read.stdout)
  } catch {
    answer = { error: shown(read) }
  }
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so tests/gfx/passes-full.ts is not drawn in the browser`)
    return
  }
  if (answer.adapter === false) {
    skip(
      "gfx: no GPU adapter answered (Chromium's WebGPU), so tests/gfx/passes-full.ts is not drawn in the browser"
    )
    return
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  const lines = String(answer.answered ?? "").split("\n")
  const frames = /^frames (\d+) unready (\d+)$/.exec(lines[1] ?? "")
  check(
    "gfx: nish/page/gfx draws 4 frames or more of exactly 2048 commands and 512 draws with no device error, none of them unready",
    answer.error === undefined &&
      answer.running === true &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0 &&
      lines[0] === "commands 2048 draws 512" &&
      frames !== null &&
      Number(frames[1]) >= 4 &&
      frames[2] === "0",
    detail
  )
  const colour = pixels.length === 64 * 36 * 4 ? fullColour(pixels) : "?"
  check(
    "gfx: in the browser, the 512th draw of a frame reads the last uniform slot: the frame is green",
    colour === "green",
    `colour ${colour}\n${detail}`
  )
}

/**
 * tests/gfx/passes-trail.ts natively and in headless Chromium: a scene hook
 * that records a pass only into its own target leaves the sprites to clear
 * the scene, so a moving square shows at one place, and a steady two-pass
 * post chain makes its bind groups on its first drawn frame only.
 */
const trailChecks = (helpers) => {
  const { has, check, skip, shown, root } = helpers
  const ran = nativeRun(helpers, "passes-trail-native.ts", "passes-trail")
  if (ran !== null) {
    const lines = ran.stdout.split("\n")
    check(
      "gfx: natively, a scene hook that records a pass only into its own target leaves the sprites to clear the scene: the moving square shows at its last place and nowhere it was before",
      lines.includes("red 010"),
      ran.stdout
    )
    const groups = /^groups first (\d+) later (\d+)$/.exec(lines[0] ?? "")
    check(
      "gfx: natively, a steady two-pass post chain makes its bind groups on its first drawn frame and none on the 3 frames after",
      groups !== null && Number(groups[1]) > 0 && groups[2] === "0",
      ran.stdout
    )
    check(
      "gfx: natively, every frame of tests/gfx/passes-trail.ts is drawn",
      lines.includes("frames 5 unready 0"),
      ran.stdout
    )
  }
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so tests/gfx/passes-trail.ts is not built for the browser")
    return
  }
  const dir = pageBuild(helpers, "passes-trail.ts", "gfx-passes-trail-web")
  if (dir === null) {
    return
  }
  const read = spawnSync(
    process.execPath,
    [path.join(root, "tests", "gfx", "chromium.js"), dir, "--gfx", "--frames", "5", "--after", "counts"],
    { cwd: root, encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }
  )
  let answer = null
  try {
    answer = JSON.parse(read.stdout)
  } catch {
    answer = { error: shown(read) }
  }
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so tests/gfx/passes-trail.ts is not drawn in the browser`)
    return
  }
  if (answer.adapter === false) {
    skip(
      "gfx: no GPU adapter answered (Chromium's WebGPU), so tests/gfx/passes-trail.ts is not drawn in the browser"
    )
    return
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  const lines = String(answer.answered ?? "").split("\n")
  const frames = /^frames (\d+) unready (\d+)$/.exec(lines[1] ?? "")
  check(
    "gfx: nish/page/gfx draws 5 frames or more of tests/gfx/passes-trail.ts with no device error",
    answer.error === undefined &&
      answer.running === true &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0 &&
      frames !== null &&
      Number(frames[1]) >= 5,
    detail
  )
  // The page keeps drawing until it is stopped, so the frame read back may
  // be any frame past the fifth: exactly one place is red, whichever it is.
  const red = pixels.length === TRAIL_WIDTH * 72 * 4 ? trailPlaces(pixels) : "???"
  check(
    "gfx: in the browser, a scene hook that records a pass only into its own target leaves the sprites to clear the scene: the moving square shows at one place only",
    /^[0]*1[0]*$/.test(red),
    `red ${red}\n${detail}`
  )
  const groups = /^groups first (\d+) later (\d+)$/.exec(lines[0] ?? "")
  check(
    "gfx: in the browser, a steady two-pass post chain makes its bind groups on its first drawn frame and none on the frames after",
    groups !== null && Number(groups[1]) > 0 && groups[2] === "0",
    detail
  )
}

// passesDrawable's answers on a depth shader, by check name: the frame's
// records, the storage's options, and what the page must answer.
const DEPTH_FRAMES = [
  [
    "gfx: the page refuses a draw of a depth-testing shader into a target with no depth",
    [pass(0), draw(0, 0)],
    { depth: DEPTH24, deep: true },
    false,
  ],
  [
    "gfx: the page refuses a draw of a depth-testing shader into the scene, which has no depth",
    [pass(SCENE), draw(0, 0)],
    { depth: DEPTH24, deep: true },
    false,
  ],
  [
    "gfx: the page draws a depth-testing shader into a target with depth",
    [pass(1), draw(0, 0)],
    { depth: DEPTH24, deep: true },
    true,
  ],
  [
    "gfx: the page draws a depth-off shader into a target with depth",
    [pass(1), draw(0, 0)],
    { depth: 0, deep: true },
    true,
  ],
]

// The page mutants passesDrawable's depth answers kill: what each drops, its
// edit to runtime/page-gfx.mjs, and the DEPTH_FRAMES checks it fails.
const DEPTH_MUTANTS = [
  {
    guard: "passesDrawable's refusal of a depth shader in a target with no depth",
    was: "(shaders[shader * PASS_SHADER_INTS + 5] === 0 ||\n          shaders[shader * PASS_SHADER_INTS + 5] === passTargetDepth(s, target)) &&",
    to: "",
    fails: [DEPTH_FRAMES[0][0], DEPTH_FRAMES[1][0]],
  },
  {
    guard: "passTargetDepth's read of the target's own depth format",
    was: "t === PASS_TARGET_WINDOW ? s.GFX_PASS_STATE[PASS_WINDOW_DEPTH] : passTargetField(s, t, 4);",
    to: "passTargetField(s, 1, 4);",
    fails: [DEPTH_FRAMES[0][0]],
  },
  {
    guard: "passTargetDepth's answer for a target with depth",
    was: "t === PASS_TARGET_WINDOW ? s.GFX_PASS_STATE[PASS_WINDOW_DEPTH] : passTargetField(s, t, 4);",
    to: "0;",
    fails: [DEPTH_FRAMES[2][0]],
  },
  {
    guard: "passesDrawable's pass for a depth-off shader",
    was: "(shaders[shader * PASS_SHADER_INTS + 5] === 0 ||\n          shaders[shader * PASS_SHADER_INTS + 5] === passTargetDepth(s, target)) &&",
    to: "shaders[shader * PASS_SHADER_INTS + 5] === passTargetDepth(s, target) &&",
    fails: [DEPTH_FRAMES[3][0]],
  },
]

// passesDrawable from the module at argv[2] over the storages at argv[3], in
// a process of its own: one JSON line, each frame's answer by name.
const DEPTH_SCRIPT = `import fs from "node:fs"
const { passesDrawable } = await import(process.argv[2])
const out = {}
for (const [name, s, want] of JSON.parse(fs.readFileSync(process.argv[3], "utf8"))) {
  const storage = {
    GFX_PASS_STATE: Float64Array.from(s.GFX_PASS_STATE),
    GFX_PASS_COMMANDS: Float64Array.from(s.GFX_PASS_COMMANDS),
    GFX_PASS_SHADERS: Int32Array.from(s.GFX_PASS_SHADERS),
    GFX_PASS_COMPUTES: Int32Array.from(s.GFX_PASS_COMPUTES),
    GFX_PASS_TARGETS: Float64Array.from(s.GFX_PASS_TARGETS),
  }
  out[name] = passesDrawable(storage, 2) === want
}
console.log(JSON.stringify(out))
`

/** passesDrawable's answers on a depth shader, and each mutant of them. */
const depthChecks = ({ check, buildDir }) => {
  for (const [name, records, options, want] of DEPTH_FRAMES) {
    check(name, passesDrawable(storageOf(records, options), STORAGES) === want)
  }
  const dir = path.join(buildDir, "gfx-passes-depth-page")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const script = path.join(dir, "depth-run.mjs")
  fs.writeFileSync(script, DEPTH_SCRIPT)
  const frames = path.join(dir, "frames.json")
  fs.writeFileSync(
    frames,
    JSON.stringify(
      DEPTH_FRAMES.map(([name, records, options, want]) => [
        name,
        Object.fromEntries(Object.entries(storageOf(records, options)).map(([k, v]) => [k, [...v]])),
        want,
      ])
    )
  )
  const run = (name, edits) => {
    const page = writePage(dir, name, edits)
    if (page.file === null) {
      return { got: null, why: page.why }
    }
    const ran = spawnSync(process.execPath, [script, pathToFileURL(page.file).href, frames], {
      encoding: "utf8",
      timeout: 60000,
    })
    try {
      return { got: JSON.parse(ran.stdout.trim().split("\n").at(-1)), why: "" }
    } catch {
      return { got: null, why: `status ${ran.status}: ${ran.stdout}${ran.stderr}` }
    }
  }
  const base = run("page-none", [])
  check(
    "gfx: passesDrawable from an unedited copy of page-gfx.mjs, in a process of its own, answers every depth frame as the page does",
    base.got !== null &&
      Object.keys(base.got).length === DEPTH_FRAMES.length &&
      Object.values(base.got).every((v) => v === true),
    base.got === null ? base.why : JSON.stringify(base.got)
  )
  DEPTH_MUTANTS.forEach((m, i) => {
    const { got, why } = run(`page-${i}`, [[m.was, m.to]])
    // A kill is each named check answering false, not a throw or a missing answer.
    check(
      `gfx: a page mutant that drops ${m.guard} fails ${m.fails.length} depth frame${m.fails.length === 1 ? "" : "s"}`,
      got !== null && m.fails.every((f) => got[f] === false),
      got === null ? why : JSON.stringify(got)
    )
  })
}

// What each 16-pixel column of tests/gfx/passes-hdr.ts's frame is green for.
const HDR_COLUMNS = [
  "a value of 8.0 written to an RGBA16F target is read back as 8.0",
  "an RGBA16F target is sampled linearly: halfway between a texel of 0 and one of 8.0 reads 4.0",
  "two additive draws of 3.0 into a cleared RGBA16F target sum to 6.0",
  "under a test-and-write shader a nearer fragment keeps its pixel from a farther one drawn after it",
  "a test-only shader writes no depth: a farther fragment drawn after it still passes",
  "a depth-off shader drawn into a target with depth neither tests nor writes",
  "GFX_LOAD_CLEAR clears depth to 1.0: a fragment farther than the last frame's still passes",
  "GFX_LOAD_KEEP keeps a target's depth: a farther fragment drawn by a second pass loses to the first pass's nearer one",
]
const HDR_WIDTH = 128
const HDR_HEIGHT = 72

/** The colour of each HDR_COLUMNS column of `pixels`, a letter each, as passes-hdr.ts's `columns` answers. */
const hdrColumns = (pixels) =>
  HDR_COLUMNS.map((_, k) => {
    const at = ((HDR_HEIGHT / 2) * HDR_WIDTH + 8 + 16 * k) * 4
    const level = (c) => {
      if (c > 200) {
        return 1
      }
      return c < 50 ? 0 : 2
    }
    const [r, g, b] = [pixels[at], pixels[at + 1], pixels[at + 2]].map(level)
    return { "010": "g", 100: "r", "001": "b", "000": "k" }[`${r}${g}${b}`] ?? "?"
  }).join("")

// The page mutants tests/gfx/passes-hdr.ts kills in Chromium: what each
// drops, its edit to runtime/page-gfx.mjs, and the columns (HDR_COLUMNS) no
// longer green. The native shim's same states have no mutant here: its lane
// does not relink runtime/gfx/nish-gfx.c (docs/security/gfx.md, GFX-30).
const HDR_MUTANTS = [
  {
    guard: "the rgba16float format of a GFX_FORMAT_RGBA16F target",
    was: 'return "rgba16float";',
    to: 'return "rgba8unorm";',
    kills: [0, 1, 2],
  },
  {
    guard: "the linear sampler at binding 0",
    was: "{ binding: 0, resource: passes.linear }",
    to: "{ binding: 0, resource: passes.nearest }",
    kills: [1],
  },
  {
    guard: "the additive blend state",
    was: 'color: { operation: "add", srcFactor: "one", dstFactor: "one" },',
    to: 'color: { operation: "add", srcFactor: "one", dstFactor: "zero" },',
    kills: [2],
  },
  {
    guard: "the less compare of a depth shader",
    was: 'depthCompare: own === 0 ? "always" : (PASS_COMPARES[compare] ?? ""),',
    to: 'depthCompare: "always",',
    kills: [3],
  },
  {
    guard: "a test-only shader's depth write being off",
    was: "depthWriteEnabled: own !== 0 && write === 1,",
    to: "depthWriteEnabled: own !== 0,",
    kills: [4],
  },
  {
    guard: "a depth-off shader's always compare",
    was: 'depthCompare: own === 0 ? "always" : (PASS_COMPARES[compare] ?? ""),',
    to: 'depthCompare: "less",',
    kills: [5],
  },
  {
    guard: "a depth-off shader's depth write being off",
    was: "depthWriteEnabled: own !== 0 && write === 1,",
    to: "depthWriteEnabled: own === 0 || write === 1,",
    kills: [5],
  },
  {
    guard: "the depth clear of a GFX_LOAD_CLEAR pass",
    was: "depthAttachment.depthLoadOp = load;",
    to: 'depthAttachment.depthLoadOp = "load";',
    kills: [6],
  },
  {
    guard: "the depth kept by a GFX_LOAD_KEEP pass",
    was: "depthAttachment.depthLoadOp = load;",
    to: 'depthAttachment.depthLoadOp = "clear";',
    kills: [7],
  },
  {
    guard: "the depth clear value of 1",
    was: "depthAttachment.depthClearValue = far >= 0 && far <= 1 ? far : 1;",
    to: "depthAttachment.depthClearValue = 0.5;",
    kills: [6],
  },
]

/**
 * The page in `dir` drawn in headless Chromium for 5 frames or more, with
 * `pageFile` in place of runtime/page-gfx.mjs when given: what chromium.js
 * answered, `{ error }` when that is not JSON.
 */
export const chromiumRead = ({ shown, root }, dir, pageFile = null) => {
  const read = spawnSync(
    process.execPath,
    [
      path.join(root, "tests", "gfx", "chromium.js"),
      dir,
      "--gfx",
      "--frames",
      "5",
      "--after",
      "counts",
      ...(pageFile === null ? [] : ["--page", pageFile]),
    ],
    { cwd: root, encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }
  )
  try {
    return JSON.parse(read.stdout)
  } catch {
    return { error: shown(read) }
  }
}

/**
 * `file` under tests/gfx built for the browser and drawn there: `{ dir,
 * answer, pixels, lines, detail }`, or null when it is not built or no GPU
 * adapter answers, which a failed check or a skip reports. It checks the
 * page drew 5 frames or more with no device error.
 */
export const browserRun = (helpers, file, name) => {
  const { has, check, skip } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip(`gfx: clang or wasm-ld not on PATH, so tests/gfx/${file} is not built for the browser`)
    return null
  }
  const dir = pageBuild(helpers, file, name)
  if (dir === null) {
    return null
  }
  const answer = chromiumRead(helpers, dir)
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so tests/gfx/${file} is not drawn in the browser`)
    return null
  }
  if (answer.adapter === false) {
    skip(`gfx: no GPU adapter answered (Chromium's WebGPU), so tests/gfx/${file} is not drawn in the browser`)
    return null
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  const lines = String(answer.answered ?? "").split("\n")
  const frames = /^frames (\d+) unready (\d+)$/.exec(lines[1] ?? "")
  check(
    `gfx: nish/page/gfx draws 5 frames or more of tests/gfx/${file} with no device error`,
    answer.error === undefined &&
      answer.running === true &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0 &&
      frames !== null &&
      Number(frames[1]) >= 5,
    detail
  )
  return { dir, answer, pixels, lines, detail }
}

/**
 * tests/gfx/passes-hdr.ts natively and in headless Chromium: values above
 * 1.0 in an RGBA16F target, its linear sampling and additive blend, the
 * three depth modes in a target with depth, and the refusal of a depth
 * shader in a target with none. In Chromium each page mutant is then drawn
 * over the same build.
 */
const hdrChecks = (helpers) => {
  const { check, buildDir } = helpers
  const ran = nativeRun(helpers, "passes-hdr-native.ts", "passes-hdr")
  if (ran !== null) {
    const lines = ran.stdout.split("\n")
    const shown = /^columns (.*)$/.exec(lines[2] ?? "")?.[1] ?? ""
    HDR_COLUMNS.forEach((what, k) => {
      check(`gfx: natively, ${what}`, shown.length === HDR_COLUMNS.length && shown[k] === "g", ran.stdout)
    })
    check(
      "gfx: natively, gfxDraw refuses a depth-testing shader in a target with no depth, gfxShaderDepth answers -1 for depth mode 3, and only that frame is not drawn",
      lines[0] === "depthless 1 refused 1 unknown -1" && lines[1] === "frames 5 unready 1",
      ran.stdout
    )
  }
  const web = browserRun(helpers, "passes-hdr.ts", "gfx-passes-hdr-web")
  if (web === null) {
    return
  }
  const sized = web.pixels.length === HDR_WIDTH * HDR_HEIGHT * 4
  const shown = sized ? hdrColumns(web.pixels) : ""
  HDR_COLUMNS.forEach((what, k) => {
    check(`gfx: in the browser, ${what}`, shown[k] === "g", `columns ${shown}\n${web.detail}`)
  })
  check(
    "gfx: in the browser, gfxDraw refuses a depth-testing shader in a target with no depth, gfxShaderDepth answers -1 for depth mode 3, and only that frame is not drawn",
    web.lines[0] === "depthless 1 refused 1 unknown -1" && /^frames \d+ unready 1$/.test(web.lines[1] ?? ""),
    web.detail
  )
  const dir = path.join(buildDir, "gfx-passes-hdr-mutants")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const page = fs.readFileSync(path.join(helpers.root, "runtime", "page-gfx.mjs"), "utf8")
  HDR_MUTANTS.forEach((m, i) => {
    let got = `${JSON.stringify(m.was)} is not in page-gfx.mjs exactly once`
    let killed = false
    if (page.split(m.was).length === 2) {
      const file = path.join(dir, `page-${i}.mjs`)
      fs.writeFileSync(
        file,
        page.replace(m.was, () => m.to)
      )
      const answer = chromiumRead(helpers, web.dir, file)
      const pixels = answer.pixels ?? []
      const columns = pixels.length === HDR_WIDTH * HDR_HEIGHT * 4 ? hdrColumns(pixels) : ""
      got = `columns ${columns}\n${JSON.stringify({ ...answer, pixels: pixels.length })}`
      // A kill is a frame read back with each named column not green, not a
      // page that failed to draw.
      killed =
        answer.running === true &&
        columns.length === HDR_COLUMNS.length &&
        m.kills.every((k) => columns[k] !== "g")
    }
    check(
      `gfx: a page mutant that drops ${m.guard} loses column${m.kills.length === 1 ? "" : "s"} ${m.kills.join(", ")} of tests/gfx/passes-hdr.ts in the browser`,
      killed,
      got
    )
  })
}

/**
 * tests/gfx/passes-fwidth.ts natively and in headless Chromium: a fragment
 * shader that calls `fwidth` compiles and draws a line lit at its centre,
 * dark away from it, and partly lit across the `fwidth`-wide ramp of its edge.
 */
const fwidthChecks = (helpers) => {
  const { check } = helpers
  const ran = nativeRun(helpers, "passes-fwidth-native.ts", "passes-fwidth")
  if (ran !== null) {
    const lines = ran.stdout.split("\n")
    check(
      "gfx: natively, a pass shader that calls fwidth compiles with no error and every frame is drawn",
      lines[0] === 'error ""' && lines[1] === "frames 5 unready 0",
      ran.stdout
    )
    check(
      "gfx: natively, a line whose edge is fwidth wide is lit at its centre, partly lit on its edge and dark away from it",
      lines[2] === "line lmd",
      ran.stdout
    )
  }
  const web = browserRun(helpers, "passes-fwidth.ts", "gfx-passes-fwidth-web")
  if (web === null) {
    return
  }
  check(
    "gfx: in the browser, a pass shader that calls fwidth compiles with no error and every frame is drawn",
    web.lines[0] === 'error ""' && /^frames \d+ unready 0$/.test(web.lines[1] ?? ""),
    web.detail
  )
  const red = (x) => web.pixels[((HDR_HEIGHT / 2) * HDR_WIDTH + x) * 4] ?? -1
  const [centre, edge, far] = [red(64), red(61), red(40)]
  check(
    "gfx: in the browser, a line whose edge is fwidth wide is lit at its centre, partly lit on its edge and dark away from it",
    centre > 200 && edge >= 50 && edge <= 200 && far >= 0 && far < 50,
    `centre ${centre} edge ${edge} far ${far}\n${web.detail}`
  )
}

// The 16 by 9 grid tests/gfx/passes-compute.ts draws, as cells lit by a
// particle (1) or showing only the clear (0): each particle stepped one cell
// right of its seed, from column 1 of rows 0 to 6 and row 7's columns 1 to
// 7: particle 119 is seeded on 118's cell, so row 7 ends a column early.
const COMPUTE_LIT = [
  ...Array.from({ length: 7 }, () => "0111111111111111"),
  "0111111100000000",
  "0000000000000000",
]

/**
 * Which cells of `grid` a particle lit, a row of 0s and 1s a line: lit is
 * the draw's half red added to the clear's quarter blue, so red and blue
 * both show; a cell that is neither lit nor the clear alone reads "?".
 *
 * @param {string} grid the grid drawn
 * @returns {string[]} the rows
 */
const computeLit = (grid) =>
  parseGrid(grid).map((row) =>
    row
      .map((cell) => {
        if (cell === null) {
          return "?"
        }
        const [red, , blue] = cell
        if (blue > 40 && red > 100) {
          return "1"
        }
        return blue > 40 && red < 20 ? "0" : "?"
      })
      .join("")
  )

// What tests/gfx/passes-compute.ts's refusals line holds, a digit each, by
// the guard each digit reads.
const COMPUTE_REFUSALS = [
  "gfxStorage refuses 0 bytes",
  "gfxStorage refuses 134,217,729 bytes, one past its cap",
  "gfxStorage takes 134,217,728 bytes, its cap",
  "a frame that records 513 dispatches keeps 512 and refuses the 513th",
  "a dispatch recorded after the frame's first gfxPass is refused",
  "gfxDrawInstanced refuses 4,194,305 instances, one past its cap",
  "a game declares 8 storages and a 9th answers -1",
  "a game declares 8 compute shaders and a 9th answers -1",
  "gfxShaderBlend refuses a blend no GFX_BLEND_* names",
  "a dispatch of 65,536 workgroups along x, y or z is refused, one past its cap",
  "a dispatch of 0 workgroups on an axis is refused",
  "a dispatch of a dead compute shader is refused",
  "a dispatch of a compute shader never declared, id 8 or -1, is refused",
  "gfxStorageBind refuses a storage never declared, id 8 or -2",
  "gfxDrawInstanced refuses 0 instances",
  "a dispatch of 65,535 workgroups along each axis, its cap, is taken",
  "gfxDrawInstanced takes 4,194,304 instances, its cap",
]

/**
 * The cell two additive instances overlap, row 7's column 7, against its
 * neighbour of one: twice the red over the same clear.
 *
 * @param {Function} check the suite's check
 * @param {string} where how the grid was drawn
 * @param {string} grid the grid drawn
 */
const computeOverlapCheck = (check, where, grid) => {
  const row = parseGrid(grid)[7] ?? []
  const one = row[6]
  const two = row[7]
  check(
    `gfx: ${where}, two instances drawn on one cell add their red twice over the clear, and one instance once`,
    Array.isArray(one) &&
      Array.isArray(two) &&
      Math.abs(one[0] - 128) <= 2 &&
      two[0] >= 253 &&
      Math.abs(one[2] - 64) <= 2 &&
      Math.abs(two[2] - 64) <= 2,
    grid
  )
}

/**
 * The refusals, compute and frame lines tests/gfx/passes-compute.ts's
 * `counts` answers, each checked as `where` ran it.
 */
const computeCountChecks = (check, where, answered, detail) => {
  const lines = answered.split("\n")
  const refused = /^refused ([01]{17})$/.exec(lines[0] ?? "")
  for (const [i, what] of COMPUTE_REFUSALS.entries()) {
    check(`gfx: ${where}, ${what}`, refused !== null && refused[1][i] === "1", detail)
  }
  check(
    `gfx: ${where}, a compute shader whose WGSL does not compile is dead and gfxComputeError answers its message, and a built one answers ""`,
    /^compute dead 1 /.test(lines[1] ?? ""),
    detail
  )
  check(
    `gfx: ${where}, gfxComputeError of an id no gfxCompute declared answers GFX_COMPUTE_UNDECLARED`,
    / undeclared 1$/.test(lines[1] ?? ""),
    detail
  )
  check(
    `gfx: ${where}, the scene hook's dispatches, uniforms, binds and instanced draws hold no arena bytes at its end over its start, summed over every frame`,
    / scene 0$/.test(lines[2] ?? ""),
    detail
  )
}

/**
 * tests/gfx/passes-compute.ts natively and in headless Chromium: two
 * compute shaders of one module step a storage before the frame's first
 * pass, in record order and each with the uniform block as it stood at its
 * dispatch, and one instanced additive draw reads the storage by instance.
 */
const computeChecks = (helpers) => {
  const { has, check, skip, shown, root, buildDir } = helpers
  const ran = nativeRun(helpers, "passes-compute-native.ts", "passes-compute")
  let nativeGrid = null
  if (ran !== null) {
    const lines = ran.stdout.split("\n")
    computeCountChecks(check, "natively", ran.stdout, ran.stdout)
    check(
      "gfx: natively, 4 frames of compute passes draw with only the two refused frames not ready, and leave the arena as they found it",
      lines.includes("frames 4 unready 2 leftover 0 scene 0"),
      ran.stdout
    )
    nativeGrid = gridLines(ran.stdout)
    const lit = computeLit(nativeGrid)
    check(
      "gfx: natively, `seed` and then `step` run in record order, each reading the uniform block as it stood at its own dispatch and not the draw's: every particle shows one cell right of its seed",
      lit.join("\n") === COMPUTE_LIT.join("\n"),
      `lit:\n${lit.join("\n")}\n${nativeGrid}`
    )
    computeOverlapCheck(check, "natively", nativeGrid)
    const differs = matchGrid("passes-compute-native", nativeGrid, TOLERANCE)
    check(
      "gfx: natively, the instanced additive draw of the stepped storage reads back as tests/gfx/grids/passes-compute-native.txt",
      differs === null,
      `${differs}\n${nativeGrid}`
    )
    const long = spawnSync(path.join(buildDir, "passes-compute", "passes-compute"), ["--long"], {
      encoding: "utf8",
      timeout: 300000,
    })
    check(
      "gfx: natively, 600 frames of compute dispatches and instanced draws, their counts changing each frame, leave the arena as they found it, and no scene hook holds a byte",
      long.status === 0 && long.stdout.split("\n").includes("frames 600 unready 2 leftover 0 scene 0"),
      shown(long)
    )
  }
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so tests/gfx/passes-compute.ts is not built for the browser")
    return
  }
  const dir = pageBuild(helpers, "passes-compute.ts", "gfx-passes-compute-web")
  if (dir === null) {
    return
  }
  const read = spawnSync(
    process.execPath,
    [path.join(root, "tests", "gfx", "chromium.js"), dir, "--gfx", "--frames", "4", "--after", "counts"],
    { cwd: root, encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }
  )
  let answer = null
  try {
    answer = JSON.parse(read.stdout)
  } catch {
    answer = { error: shown(read) }
  }
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so tests/gfx/passes-compute.ts is not drawn in the browser`)
    return
  }
  if (answer.adapter === false) {
    skip(
      "gfx: no GPU adapter answered (Chromium's WebGPU), so tests/gfx/passes-compute.ts is not drawn in the browser"
    )
    return
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  const answered = String(answer.answered ?? "")
  const frames = /^frames (\d+) unready (\d+) /.exec(answered.split("\n")[2] ?? "")
  check(
    "gfx: nish/page/gfx draws 4 frames or more of tests/gfx/passes-compute.ts with no device error, and only the two refused frames not ready",
    answer.error === undefined &&
      answer.running === true &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0 &&
      frames !== null &&
      Number(frames[1]) >= 4 &&
      frames[2] === "2",
    detail
  )
  computeCountChecks(check, "in the browser", answered, detail)
  // The page keeps drawing until it is stopped, so the frame read back may
  // be any frame past the fourth: the particle count changes each frame and
  // the picture does not.
  const grid = gridOf(pixels, WIDTH, GRID)
  const lit = computeLit(grid)
  check(
    "gfx: in the browser, `seed` and then `step` run in record order, each reading the uniform block as it stood at its own dispatch and not the draw's: every particle shows one cell right of its seed",
    lit.join("\n") === COMPUTE_LIT.join("\n"),
    `lit:\n${lit.join("\n")}\n${grid}`
  )
  computeOverlapCheck(check, "in the browser", grid)
  const differs = matchGrid("passes-compute-chromium", grid, TOLERANCE)
  check(
    "gfx: in the browser, the instanced additive draw of the stepped storage reads back as tests/gfx/grids/passes-compute-chromium.txt",
    differs === null,
    `${differs}\n${grid}`
  )
  if (nativeGrid !== null) {
    const apart = gridDifference(nativeGrid, grid, TOLERANCE)
    check(
      "gfx: tests/gfx/passes-compute.ts's grid in the browser matches its native grid within 2 a channel",
      apart === null,
      `${apart}\nnative:\n${nativeGrid}\nbrowser:\n${grid}`
    )
  } else {
    skip(
      "gfx: tests/gfx/passes-compute.ts was not drawn natively, so its browser grid is not matched against a native one"
    )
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

/**
 * `file` under tests/gfx compiled for wasm32 and linked with its loader into
 * `buildDir/<name>`: the directory, or null when the build is refused, which
 * a failed check reports. `link` is what `scripts/build.sh` takes besides, as
 * `--memory`.
 */
export const pageBuild = ({ check, shown, nish, root, buildDir }, file, name, link = []) => {
  const dir = path.join(buildDir, name)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const compiled = spawnSync(
    nish,
    [
      path.join("tests", "gfx", file),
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
            ...link,
          ],
          { cwd: root, encoding: "utf8" }
        )
      : compiled
  check(
    `gfx: tests/gfx/${file} builds for wasm32 with its loader`,
    linked.status === 0 && fs.existsSync(path.join(dir, "main.wasm")),
    shown(linked)
  )
  return linked.status === 0 ? dir : null
}

/** tests/gfx/passes.ts for wasm32, drawn by nish/page/gfx in headless Chromium. */
const browserChecks = (helpers, nativeGrid) => {
  const { has, check, skip, shown, root } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so tests/gfx/passes.ts is not built for the browser")
    return
  }
  const dir = pageBuild(helpers, "passes.ts", "gfx-passes-web")
  if (dir === null) {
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

/** The line that counts a run's frames: none was left undrawn, and `leftover` is the arena bytes a frame after the first left behind. */
export const RAN = /^frames (\d+) unready 0 leftover 0$/

/** The cell of a grid's text at a column and a row. */
export const gridCell = (text, [column, row]) => text.split("\n")[row]?.split(" ")[column]

/** The grid of a page's pixels, or null for one that was not read back whole. */
const gridRead = (pixels) =>
  pixels.length === WIDTH * GRID.rows * GRID.cell * 4 ? gridOf(pixels, WIDTH, GRID) : null

/**
 * Draws the page built in `dir` from tests/gfx/`file`.ts in Chromium, and
 * holds what it drew to tests/gfx/grids/`file`.txt. `counted` is what the
 * page's program must answer after the line that counts its frames, for one
 * that answers more.
 *
 * @returns its grid, or null when it drew none
 */
export const browserGrid = (helpers, { label, file, dir, drawn = `tests/gfx/${file}.ts`, counted }) => {
  const { check, skip } = helpers
  const answer = chromiumRead(helpers, dir)
  if (answer.skip !== undefined || answer.adapter === false) {
    const why = answer.skip ?? "no GPU adapter answered (Chromium's WebGPU)"
    skip(`${label}: ${why}, so tests/gfx/${file}.ts is not drawn in a browser`)
    return null
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  const [ran, ...rest] = (answer.answered ?? "").split("\n")
  const frames = RAN.exec(ran)
  check(
    `${label}: in the browser, tests/gfx/${file}.ts runs with no error, and its frames leave the arena as they found it`,
    answer.error === undefined &&
      answer.running === true &&
      (answer.errors ?? []).length === 0 &&
      (answer.failures ?? []).length === 0 &&
      frames !== null &&
      Number(frames[1]) >= 5 &&
      (counted === undefined || rest.join("\n") === counted),
    detail
  )
  const grid = gridRead(pixels)
  const differs = grid === null ? "nothing was read back" : matchGrid(file, grid, TOLERANCE)
  check(
    `${label}: in the browser, ${drawn} reads back as tests/gfx/grids/${file}.txt`,
    differs === null,
    `${differs}\n${grid ?? detail}`
  )
  return grid
}

/**
 * Each of `mutants` drawn by the page built in `dir` from tests/gfx/`file`.ts,
 * whose cells read `grid`. A mutant edits page-gfx.mjs, or its `source`, a page
 * file that imports no other: tests/gfx/chromium.js serves one page file from
 * elsewhere, so a mutant page-gfx.mjs imports the edited `source` from `dir`,
 * which it serves at /app/.
 */
export const drawnMutants = (helpers, { file, dir, grid, mutants }) => {
  const pages = path.join(helpers.buildDir, `gfx-${file}-drawn`)
  fs.rmSync(pages, { recursive: true, force: true })
  fs.mkdirSync(pages, { recursive: true })
  mutants.forEach(({ guard, was, to, cells, source }, i) => {
    let copy = writePages(pages, `page-${i}`, [[was, to]], source)
    if (copy.file !== null && source !== undefined) {
      fs.copyFileSync(path.join(path.dirname(copy.file), source), path.join(dir, `mutant-${i}.mjs`))
      copy = writePages(pages, `page-${i}`, [[`"./${source}"`, `"/app/mutant-${i}.mjs"`]])
    }
    const answer = copy.file === null ? {} : chromiumRead(helpers, dir, copy.file)
    const pixels = answer.pixels ?? []
    const got = gridRead(pixels)
    helpers.check(
      `gfx ${file}: a page mutant that drops ${guard} changes cell${cells.length === 1 ? "" : "s"} ${cells.map((c) => c.join(",")).join(" and ")} of tests/gfx/${file}.ts in the browser`,
      // A kill is a grid read back with each named cell another colour, not a
      // page that failed to draw.
      answer.running === true && got !== null && cells.every((c) => gridCell(got, c) !== gridCell(grid, c)),
      `${copy.why}\n${got}\n${JSON.stringify({ ...answer, pixels: pixels.length })}`
    )
  })
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  pageChecks(helpers)
  requiredChecks(helpers)
  const nativeGrid = nativeChecks(helpers)
  scaleChecks(helpers)
  capsChecks(helpers)
  fullChecks(helpers)
  fewChecks(helpers)
  trailChecks(helpers)
  depthChecks(helpers)
  hdrChecks(helpers)
  fwidthChecks(helpers)
  computeChecks(helpers)
  browserChecks(helpers, nativeGrid)
}
