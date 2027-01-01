// The refusals of nish/gfx's depth states (WP111 S4), without a device: what
// tests/gfx/checks/depth.js reads. It records with nish/gfx/mesh and
// nish/gfx/pass and stands in for the runner, so it runs wherever a native
// program does. Every line is one rule: what the calls the rule allows
// answered, then what each call it refuses did. A recorded call's answer is
// two digits, whether it answered true and whether the frame was still ready
// after it. The program prints and compares nothing. It does not link as it
// stands: checks/depth.js links a copy over tests/gfx/meshes-stub.ts.
import {
  GFX_VERTEX_F32X2,
  GfxShaderDesc,
  gfxDrawMesh,
  gfxMesh,
  gfxShaderFrom,
} from "nish/gfx/mesh"
import {
  GFX_BLEND_NONE,
  GFX_COMPARE_ALWAYS,
  GFX_COMPARE_EQUAL,
  GFX_COMPARE_GREATER,
  GFX_COMPARE_LESS,
  GFX_DEPTH_OFF,
  GFX_DEPTH_TEST,
  GFX_DEPTH_TEST_WRITE,
  GFX_FORMAT_DEPTH24,
  GFX_FORMAT_DEPTH32F,
  GFX_FORMAT_NONE,
  GFX_FORMAT_RGBA8,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_LOAD_KEEP,
  GFX_MAX_SHADERS,
  GFX_PASS_SHADERS,
  GFX_SHADER_COMPARE_AT,
  GFX_SHADER_INTS,
  GFX_TARGET_SCENE,
  GfxTargetDesc,
  gfxBind,
  gfxDraw,
  gfxPass,
  gfxPassBeginFrame,
  gfxPassDeclareShader,
  gfxPassDepth,
  gfxPassesReady,
  gfxPassPresent,
  gfxPassReset,
  gfxPassSceneFormat,
  gfxPassSceneSize,
  gfxPassShaderBuilt,
  gfxPassShaderDepthState,
  gfxShader,
  gfxShaderDepth,
  gfxTarget,
  gfxTargetDepth,
  gfxTargetScaled,
  gfxTargetScaledDepth,
  gfxTargetWith,
} from "nish/gfx/pass"

const WGSL: string = "// nish/gfx reads no WGSL: any text declares"
// Spelled here rather than imported, so one that moves fails a check instead
// of moving the test with it.
const SIDE: i32 = 16384
const DEPTH16: i32 = 0x2d
const NOT_EQUAL: i32 = 6

/** 1 when an id is one, 0 when it is -1. */
const ok = (id: i32): i32 => (id >= 0 ? toI32(1) : toI32(0))

/** The two digits of a recorded call that answered `answer`. */
const said = (answer: boolean): string => `${answer ? "1" : "0"}${gfxPassesReady() ? "1" : "0"}`

/** Forgets every target and shader, which the caps would otherwise count. */
const fresh = (): void => {
  gfxPassReset()
  gfxPassSceneFormat(GFX_FORMAT_RGBA8)
  gfxPassSceneSize(64, 36)
}

/** A target of the scene's format and `width` by `height`, or the scene's size over `divisor`. */
const sized = (width: i32, height: i32, divisor: i32): i32 => {
  const t = new GfxTargetDesc()
  t.width = width
  t.height = height
  t.divisor = divisor
  return gfxTargetWith(t)
}

/** A target of the scene's size with this colour and depth. */
const formatted = (format: i32, depthFormat: i32): i32 => {
  const t = new GfxTargetDesc()
  t.format = format
  t.depthFormat = depthFormat
  return gfxTargetWith(t)
}

/** Declares and refuses targets. */
const targets = (): void => {
  fresh()
  console.log(`target size ${ok(sized(SIDE, SIDE, 0))} ${ok(sized(SIDE + 1, 8, 0))} ${ok(sized(8, SIDE + 1, 0))} ${ok(sized(8, 0, 1))} ${ok(sized(0, 8, 1))} ${ok(sized(-8, 8, 1))} ${ok(sized(8, -8, 1))}`)
  console.log(`target divisor ${ok(sized(0, 0, SIDE))} ${ok(sized(0, 0, 0))} ${ok(sized(0, 0, SIDE + 1))}`)
  console.log(`target depth ${ok(formatted(GFX_FORMAT_SCENE, GFX_FORMAT_DEPTH24))} ${ok(formatted(GFX_FORMAT_SCENE, GFX_FORMAT_DEPTH32F))} ${ok(formatted(GFX_FORMAT_SCENE, DEPTH16))} ${ok(formatted(GFX_FORMAT_SCENE, GFX_FORMAT_NONE))}`)
  console.log(`target colour ${ok(formatted(GFX_FORMAT_NONE, GFX_FORMAT_DEPTH32F))} ${ok(formatted(GFX_FORMAT_NONE, 0))} ${ok(formatted(GFX_FORMAT_DEPTH32F, 0))}`)
  console.log(`colourless by arguments ${ok(gfxTarget(8, 8, GFX_FORMAT_NONE))} ${ok(gfxTargetScaled(1, GFX_FORMAT_NONE))} ${ok(gfxTargetDepth(8, 8, GFX_FORMAT_NONE))} ${ok(gfxTargetScaledDepth(1, GFX_FORMAT_NONE))}`)
}

/** A shader of this depth format, compare and slope bias. */
const tested = (depthFormat: i32, compare: i32, slope: f64): i32 => {
  const s = new GfxShaderDesc(WGSL)
  s.depthFormat = depthFormat
  s.depthCompare = compare
  s.depthBiasSlope = slope
  return gfxShaderFrom(s)
}

/** A shader with no depth format and one of the fields that need one. */
const loose = (compare: i32, write: boolean, bias: i32, slope: f64): i32 => {
  const s = new GfxShaderDesc(WGSL)
  s.depthCompare = compare
  s.depthWrite = write
  s.depthBias = bias
  s.depthBiasSlope = slope
  return gfxShaderFrom(s)
}

/** A shader of this depth mode beside this depth format. */
const moded = (mode: i32, depthFormat: i32): i32 => {
  const s = new GfxShaderDesc(WGSL)
  s.depth = mode
  s.depthFormat = depthFormat
  return gfxShaderFrom(s)
}

/** A shader of this colour format, fragment entry and depth. */
const entered = (format: i32, fragment: string, mode: i32, depthFormat: i32): i32 => {
  const s = new GfxShaderDesc(WGSL)
  s.format = format
  s.fragment = fragment
  s.depth = mode
  s.depthFormat = depthFormat
  return gfxShaderFrom(s)
}

/** Whether this depth state replaces the one a shader is declared with, which writes no depth and has no bias. */
const stated = (compare: i32, slope: i32): i32 => {
  const id = gfxPassDeclareShader(WGSL, GFX_FORMAT_SCENE, GFX_BLEND_NONE, GFX_FORMAT_DEPTH32F)
  gfxPassShaderDepthState(id, compare, true, 3, slope)
  if (id < 0 || id >= GFX_MAX_SHADERS) {
    return -1
  }
  const to: i32 = id * GFX_SHADER_INTS + GFX_SHADER_COMPARE_AT
  if (to + 3 >= toI32(GFX_PASS_SHADERS.length)) {
    return -1
  }
  const kept: boolean =
    GFX_PASS_SHADERS[to] === GFX_COMPARE_ALWAYS &&
    GFX_PASS_SHADERS[to + 1] === 0 &&
    GFX_PASS_SHADERS[to + 2] === 0 &&
    GFX_PASS_SHADERS[to + 3] === 0
  return kept ? toI32(0) : toI32(1)
}

/** Declares and refuses shaders. */
const shaders = (): void => {
  fresh()
  const huge: f64 = 1.0e39
  const nan: f64 = 0.0 / 0.0
  console.log(`depth format ${ok(tested(GFX_FORMAT_DEPTH24, GFX_COMPARE_LESS, 0.0))} ${ok(tested(GFX_FORMAT_DEPTH32F, GFX_COMPARE_LESS, 0.0))} ${ok(tested(DEPTH16, GFX_COMPARE_LESS, 0.0))} ${ok(tested(GFX_FORMAT_NONE, GFX_COMPARE_LESS, 0.0))}`)
  console.log(`compare ${ok(tested(GFX_FORMAT_DEPTH32F, GFX_COMPARE_ALWAYS, 0.0))} ${ok(tested(GFX_FORMAT_DEPTH32F, 1, 0.0))} ${ok(tested(GFX_FORMAT_DEPTH32F, 9, 0.0))} ${ok(tested(GFX_FORMAT_DEPTH32F, NOT_EQUAL, 0.0))}`)
  console.log(`slope ${ok(tested(GFX_FORMAT_DEPTH32F, GFX_COMPARE_LESS, 1.0e38))} ${ok(tested(GFX_FORMAT_DEPTH32F, GFX_COMPARE_LESS, -1.0e38))} ${ok(tested(GFX_FORMAT_DEPTH32F, GFX_COMPARE_LESS, huge))} ${ok(tested(GFX_FORMAT_DEPTH32F, GFX_COMPARE_LESS, -huge))} ${ok(tested(GFX_FORMAT_DEPTH32F, GFX_COMPARE_LESS, nan))}`)
  console.log(`state with no depth ${ok(loose(GFX_COMPARE_LESS, false, 0, 0.0))} ${ok(loose(GFX_COMPARE_EQUAL, false, 0, 0.0))} ${ok(loose(GFX_COMPARE_LESS, true, 0, 0.0))} ${ok(loose(GFX_COMPARE_LESS, false, 1, 0.0))} ${ok(loose(GFX_COMPARE_LESS, false, 0, 1.0))}`)
  console.log(`mode ${ok(moded(GFX_DEPTH_TEST_WRITE, 0))} ${ok(moded(3, 0))} ${ok(moded(-1, 0))} ${ok(moded(GFX_DEPTH_TEST, GFX_FORMAT_DEPTH32F))}`)
  console.log(`depth only ${ok(entered(GFX_FORMAT_NONE, "", GFX_DEPTH_OFF, GFX_FORMAT_DEPTH32F))} ${ok(entered(GFX_FORMAT_SCENE, "", GFX_DEPTH_TEST_WRITE, 0))} ${ok(entered(GFX_FORMAT_SCENE, "", GFX_DEPTH_OFF, 0))} ${ok(entered(GFX_FORMAT_NONE, "fs", GFX_DEPTH_OFF, GFX_FORMAT_DEPTH32F))}`)
  console.log(`colourless shader by arguments ${ok(gfxShaderDepth(WGSL, GFX_FORMAT_NONE, GFX_BLEND_NONE, GFX_DEPTH_TEST))}`)
  const inf: i32 = f32ToBits(toF32(huge))
  console.log(`state written ${stated(GFX_COMPARE_LESS, 0)} ${stated(GFX_COMPARE_ALWAYS, f32ToBits(toF32(-1.0e38)))} ${stated(0, 0)} ${stated(1, 0)} ${stated(NOT_EQUAL, 0)} ${stated(9, 0)} ${stated(GFX_COMPARE_LESS, inf)} ${stated(GFX_COMPARE_LESS, f32ToBits(toF32(-huge)))} ${stated(GFX_COMPARE_LESS, f32ToBits(toF32(nan)))}`)
}

/** Starts a frame and a pass over `target`. */
const frame = (target: i32, load: i32): void => {
  gfxPassBeginFrame(1.0)
  gfxPass(target, load, 0.0, 0.0, 0.0, 1.0)
}

/** What gfxPassDepth(`depth`) does in a frame of one pass over `target`. */
const cleared = (target: i32, load: i32, depth: f64): string => {
  frame(target, load)
  return said(gfxPassDepth(depth))
}

/** What a draw of `shader`, one triangle, does in a pass over `target`. */
const drawn = (target: i32, shader: i32): string => {
  frame(target, GFX_LOAD_CLEAR)
  return said(gfxDraw(shader, 3))
}

/** What a mesh draw of `shader` does in a pass over `target`. */
const meshed = (target: i32, shader: i32, mesh: i32): string => {
  frame(target, GFX_LOAD_CLEAR)
  return said(gfxDrawMesh(shader, mesh, 0, 1))
}

/** Records and refuses clear depths, draws, binds and presents. */
const passes = (): void => {
  fresh()
  const nan: f64 = 0.0 / 0.0
  const deep24 = formatted(GFX_FORMAT_SCENE, GFX_FORMAT_DEPTH24)
  const deep32 = formatted(GFX_FORMAT_SCENE, GFX_FORMAT_DEPTH32F)
  const bare = formatted(GFX_FORMAT_NONE, GFX_FORMAT_DEPTH32F)
  const flat = formatted(GFX_FORMAT_SCENE, 0)
  const plain = gfxShader(WGSL, GFX_FORMAT_SCENE)
  const on24 = tested(GFX_FORMAT_DEPTH24, GFX_COMPARE_LESS, 0.0)
  const on32 = tested(GFX_FORMAT_DEPTH32F, GFX_COMPARE_GREATER, 0.0)
  const hidden = entered(GFX_FORMAT_SCENE, "", GFX_DEPTH_OFF, GFX_FORMAT_DEPTH32F)
  const colourless = entered(GFX_FORMAT_NONE, "", GFX_DEPTH_OFF, GFX_FORMAT_DEPTH32F)
  const laid = new GfxShaderDesc(WGSL)
  laid.vertexStride = 8
  laid.attribute(GFX_VERTEX_F32X2, 0, 0)
  laid.depthFormat = GFX_FORMAT_DEPTH32F
  const mesh32 = gfxShaderFrom(laid)
  for (let id: i32 = 0; id <= mesh32 && id < 32; id++) {
    gfxPassShaderBuilt(id, true, [])
  }
  const mesh = gfxMesh([0.0, 0.0, 1.0, 0.0, 0.0, 1.0], [0, 1, 2])

  console.log(`clear depth ${cleared(deep32, GFX_LOAD_CLEAR, 0.0)} ${cleared(deep32, GFX_LOAD_CLEAR, 1.0)} ${cleared(deep32, GFX_LOAD_CLEAR, -0.5)} ${cleared(deep32, GFX_LOAD_CLEAR, 1.5)} ${cleared(deep32, GFX_LOAD_CLEAR, nan)}`)
  console.log(`clear of a kept target ${cleared(deep32, GFX_LOAD_CLEAR, 0.0)} ${cleared(deep32, GFX_LOAD_KEEP, 0.0)}`)
  console.log(`clear of no depth ${cleared(deep24, GFX_LOAD_CLEAR, 0.0)} ${cleared(flat, GFX_LOAD_CLEAR, 0.0)} ${cleared(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0)}`)
  gfxPassBeginFrame(1.0)
  const before = said(gfxPassDepth(0.0))
  frame(deep32, GFX_LOAD_CLEAR)
  gfxDraw(on32, 3)
  const after = said(gfxPassDepth(0.0))
  // A mesh draw's record holds its mesh, 0, where a pass's holds its load.
  frame(deep32, GFX_LOAD_CLEAR)
  gfxDrawMesh(mesh32, mesh, 0, 1)
  const afterMesh = said(gfxPassDepth(0.0))
  console.log(`clear out of turn ${cleared(deep32, GFX_LOAD_CLEAR, 0.0)} ${before} ${after} ${afterMesh}`)

  console.log(`draw format ${drawn(deep24, on24)} ${drawn(deep32, on32)} ${drawn(deep32, on24)} ${drawn(deep24, on32)} ${drawn(flat, on32)} ${drawn(GFX_TARGET_SCENE, on32)}`)
  console.log(`draw with no depth ${drawn(deep24, plain)} ${drawn(deep32, plain)} ${drawn(bare, plain)}`)
  console.log(`draw depth only ${drawn(deep32, hidden)} ${drawn(bare, colourless)} ${drawn(bare, hidden)} ${drawn(deep32, colourless)}`)
  console.log(`mesh format ${meshed(deep32, mesh32, mesh)} ${meshed(deep24, mesh32, mesh)} ${meshed(flat, mesh32, mesh)}`)

  frame(GFX_TARGET_SCENE, GFX_LOAD_CLEAR)
  const bound = said(gfxBind(1, deep32))
  console.log(`bind ${bound} ${said(gfxBind(1, bare))}`)
  frame(GFX_TARGET_SCENE, GFX_LOAD_CLEAR)
  const presented = said(gfxPassPresent(deep32))
  console.log(`present ${presented} ${said(gfxPassPresent(bare))}`)
}

export const main = (): i32 => {
  targets()
  shaders()
  passes()
  return 0
}
