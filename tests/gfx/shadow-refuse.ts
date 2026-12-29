// The refusals of nish/gfx's shadow maps, samples and window passes (WP111
// S5), without a device: what tests/gfx/checks/shadow.js reads. It records
// with nish/gfx/mesh and nish/gfx/pass and stands in for the runner, so it
// runs wherever a native program does. Every line is one rule: what the calls
// the rule allows answered, then what each call it refuses did. A recorded
// call's answer is two digits, whether it answered true and whether the frame
// was still ready after it. The program prints and compares nothing.
import { gfxWindowKnown } from "nish/gfx/clock"
import { GfxShaderDesc, gfxShaderFrom } from "nish/gfx/mesh"
import {
  GFX_FORMAT_DEPTH24,
  GFX_FORMAT_DEPTH32F,
  GFX_FORMAT_NONE,
  GFX_FORMAT_RGBA8,
  GFX_FORMAT_SCENE,
  GFX_FORMAT_WINDOW,
  GFX_LOAD_CLEAR,
  GFX_LOAD_KEEP,
  GFX_MAX_SHADERS,
  GFX_PASS_SHADERS,
  GFX_PASS_STATE,
  GFX_PASS_WINDOW_DEPTH_AT,
  GFX_PASS_WINDOW_HEIGHT_AT,
  GFX_PASS_WINDOW_WIDTH_AT,
  GFX_SHADER_INTS,
  GFX_SHADER_SAMPLES_AT,
  GFX_TARGET_SCENE,
  GFX_TARGET_WINDOW,
  GfxTargetDesc,
  gfxBind,
  gfxBindDepth,
  gfxDraw,
  gfxPass,
  gfxPassBeginFrame,
  gfxPassesReady,
  gfxPassHeight,
  gfxPassPresent,
  gfxPassReset,
  gfxPassSceneFormat,
  gfxPassSceneSize,
  gfxPassShaderBuilt,
  gfxPassShaderSamples,
  gfxPassWidth,
  gfxPassWindow,
  gfxPassWindowFrame,
  gfxTargetWith,
} from "nish/gfx/pass"

const WGSL: string = "// nish/gfx reads no WGSL: any text declares"
// Spelled here rather than imported, so one that moves fails a check instead
// of moving the test with it.
const DEPTH16: i32 = 0x2d
/** The window of these frames, which is not the scene's 64 by 36. */
const WIDTH: i32 = 100
const HEIGHT: i32 = 50

/** 1 when an id is one, 0 when it is -1. */
const ok = (id: i32): i32 => (id >= 0 ? toI32(1) : toI32(0))

/** "1" for true and "0" for false. */
const digit = (answer: boolean): string => (answer ? "1" : "0")

/** The two digits of a recorded call that answered `answer`. */
const said = (answer: boolean): string => `${digit(answer)}${digit(gfxPassesReady())}`

/** Forgets every target and shader, and stands in for a runner whose window has a depth of `depth`. */
const fresh = (depth: i32): void => {
  gfxPassReset()
  gfxPassSceneFormat(GFX_FORMAT_RGBA8)
  gfxPassSceneSize(64, 36)
  gfxPassWindow(WIDTH, HEIGHT, depth)
}

/** A target of the scene's size. */
const target = (format: i32, depthFormat: i32, sampled: boolean, samples: i32): i32 => {
  const t = new GfxTargetDesc()
  t.format = format
  t.depthFormat = depthFormat
  t.sampled = sampled
  t.samples = samples
  return gfxTargetWith(t)
}

/** A colour target of this many samples. */
const multisampled = (samples: i32): i32 => target(GFX_FORMAT_SCENE, 0, false, samples)

/** A shader that has been built. */
const shader = (format: i32, depthFormat: i32, samples: i32): i32 => {
  const s = new GfxShaderDesc(WGSL)
  s.format = format
  s.depthFormat = depthFormat
  s.samples = samples
  const id: i32 = gfxShaderFrom(s)
  gfxPassShaderBuilt(id, true, [])
  return id
}

/** Begins a frame with a clearing pass into `into`. */
const frame = (into: i32): boolean => {
  gfxPassBeginFrame(1.0)
  return gfxPass(into, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
}

/** A pass that keeps what `into` holds. */
const kept = (into: i32): boolean => gfxPass(into, GFX_LOAD_KEEP, 0.0, 0.0, 0.0, 0.0)

/** What a draw of `drawn` in a frame that opens with a pass into `into` answers. */
const drawnInto = (into: i32, drawn: i32): string => {
  frame(into)
  return said(gfxDraw(drawn, 3))
}

/** The samples a shader's record holds. */
const samplesOf = (id: i32): i32 => {
  if (id < 0 || id >= GFX_MAX_SHADERS) {
    return -1
  }
  const at: i32 = id * GFX_SHADER_INTS + GFX_SHADER_SAMPLES_AT
  return at < toI32(GFX_PASS_SHADERS.length) ? GFX_PASS_SHADERS[at] : toI32(-1)
}

/** Declares and refuses targets and shaders. */
const declares = (): void => {
  fresh(0)
  console.log(`target samples ${ok(multisampled(1))} ${ok(multisampled(4))} ${ok(multisampled(0))} ${ok(multisampled(2))} ${ok(multisampled(8))}`)
  fresh(0)
  console.log(`target sampled ${ok(target(GFX_FORMAT_NONE, GFX_FORMAT_DEPTH32F, true, 1))} ${ok(target(GFX_FORMAT_SCENE, GFX_FORMAT_DEPTH24, true, 1))} ${ok(target(GFX_FORMAT_SCENE, GFX_FORMAT_DEPTH32F, false, 4))} ${ok(target(GFX_FORMAT_SCENE, 0, true, 1))} ${ok(target(GFX_FORMAT_SCENE, GFX_FORMAT_DEPTH32F, true, 4))}`)
  fresh(0)
  console.log(`shader samples ${ok(shader(0, 0, 1))} ${ok(shader(0, 0, 4))} ${ok(shader(0, 0, 0))} ${ok(shader(0, 0, 2))}`)
  console.log(`window shader samples ${ok(shader(GFX_FORMAT_WINDOW, 0, 1))} ${ok(shader(GFX_FORMAT_WINDOW, 0, 4))}`)
}

/** What the runner's own calls take. */
const runner = (): void => {
  fresh(0)
  const one: i32 = shader(0, 0, 1)
  gfxPassShaderSamples(one, 4)
  const four: i32 = samplesOf(one)
  gfxPassShaderSamples(one, 2)
  gfxPassShaderSamples(-1, 1)
  gfxPassShaderSamples(GFX_MAX_SHADERS, 1)
  console.log(`samples written ${four} ${samplesOf(one)}`)
  console.log(`window known ${digit(gfxWindowKnown(1, 0))} ${digit(gfxWindowKnown(4, GFX_FORMAT_DEPTH24))} ${digit(gfxWindowKnown(4, GFX_FORMAT_DEPTH32F))} ${digit(gfxWindowKnown(0, 0))} ${digit(gfxWindowKnown(2, 0))} ${digit(gfxWindowKnown(1, DEPTH16))}`)
  gfxPassWindow(0, -1, DEPTH16)
  const least: string = `${GFX_PASS_STATE[GFX_PASS_WINDOW_WIDTH_AT]} ${GFX_PASS_STATE[GFX_PASS_WINDOW_HEIGHT_AT]} ${GFX_PASS_STATE[GFX_PASS_WINDOW_DEPTH_AT]}`
  gfxPassWindow(WIDTH, HEIGHT, GFX_FORMAT_DEPTH32F)
  console.log(`window size ${GFX_PASS_STATE[GFX_PASS_WINDOW_WIDTH_AT]} ${GFX_PASS_STATE[GFX_PASS_WINDOW_HEIGHT_AT]} ${GFX_PASS_STATE[GFX_PASS_WINDOW_DEPTH_AT]} ${least}`)
}

/** What a frame that draws into the window may do. */
const windows = (): void => {
  fresh(0)
  const t: i32 = target(GFX_FORMAT_SCENE, 0, false, 1)
  const clears: string = said(frame(GFX_TARGET_WINDOW))
  const size: string = `${gfxPassWidth()}x${gfxPassHeight()}`
  const again: string = said(kept(GFX_TARGET_WINDOW))
  gfxPassBeginFrame(1.0)
  console.log(`window load ${clears} ${again} ${size} ${said(kept(GFX_TARGET_WINDOW))}`)

  frame(t)
  const none: string = digit(gfxPassWindowFrame())
  frame(GFX_TARGET_WINDOW)
  const drawn: string = digit(gfxPassWindowFrame())
  gfxPass(7, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 0.0)
  const refused: string = digit(gfxPassWindowFrame())
  frame(t)
  console.log(`window frame ${drawn} ${none} ${refused} ${digit(gfxPassWindowFrame())}`)

  frame(GFX_TARGET_SCENE)
  const drew: string = said(gfxPass(GFX_TARGET_WINDOW, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0))
  frame(t)
  gfxBind(1, GFX_TARGET_SCENE)
  const bound: string = said(gfxPass(GFX_TARGET_WINDOW, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0))
  frame(t)
  gfxPassPresent(t)
  const shown: string = said(gfxPass(GFX_TARGET_WINDOW, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0))
  frame(t)
  console.log(`window after ${said(gfxPass(GFX_TARGET_WINDOW, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0))} ${drew} ${bound} ${shown}`)

  frame(GFX_TARGET_WINDOW)
  const draws: string = said(gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0))
  frame(GFX_TARGET_WINDOW)
  const binds: string = said(gfxBind(1, GFX_TARGET_SCENE))
  frame(GFX_TARGET_WINDOW)
  const presents: string = said(gfxPassPresent(t))
  frame(GFX_TARGET_WINDOW)
  console.log(`window before ${said(gfxPass(t, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0))} ${draws} ${binds} ${presents}`)

  frame(t)
  const texture: string = said(gfxBind(1, GFX_TARGET_WINDOW))
  gfxPassBeginFrame(1.0)
  console.log(`window as a texture ${texture} ${said(gfxPassPresent(GFX_TARGET_WINDOW))}`)
}

/** Which shaders draw in which pass. */
const draws = (): void => {
  fresh(GFX_FORMAT_DEPTH32F)
  const one: i32 = multisampled(1)
  const four: i32 = multisampled(4)
  const single: i32 = shader(0, 0, 1)
  const quad: i32 = shader(0, 0, 4)
  console.log(`samples match ${drawnInto(one, single)} ${drawnInto(four, quad)} ${drawnInto(one, quad)} ${drawnInto(four, single)} ${drawnInto(GFX_TARGET_SCENE, quad)}`)
  const flat: i32 = shader(GFX_FORMAT_WINDOW, 0, 1)
  const deep: i32 = shader(GFX_FORMAT_WINDOW, GFX_FORMAT_DEPTH32F, 1)
  const other: i32 = shader(GFX_FORMAT_WINDOW, GFX_FORMAT_DEPTH24, 1)
  console.log(`window shader ${drawnInto(GFX_TARGET_WINDOW, flat)} ${drawnInto(one, flat)} ${drawnInto(GFX_TARGET_SCENE, flat)} ${drawnInto(GFX_TARGET_WINDOW, single)}`)
  console.log(`window depth ${drawnInto(GFX_TARGET_WINDOW, deep)} ${drawnInto(GFX_TARGET_WINDOW, other)}`)
}

/** What a `gfxBindDepth` of `map` answers in a pass into `into`. */
const mapped = (into: i32, map: i32): string => {
  frame(into)
  return said(gfxBindDepth(map))
}

/** Which targets are a shadow map. */
const maps = (): void => {
  fresh(GFX_FORMAT_DEPTH32F)
  const plain: i32 = target(GFX_FORMAT_SCENE, 0, false, 1)
  const map: i32 = target(GFX_FORMAT_NONE, GFX_FORMAT_DEPTH32F, true, 1)
  const lit: i32 = target(GFX_FORMAT_SCENE, GFX_FORMAT_DEPTH32F, true, 1)
  const deep: i32 = target(GFX_FORMAT_SCENE, GFX_FORMAT_DEPTH32F, false, 1)
  console.log(`bind depth ${mapped(plain, map)} ${mapped(plain, lit)} ${mapped(plain, -1)} ${mapped(plain, deep)} ${mapped(plain, plain)} ${mapped(plain, 7)} ${mapped(plain, -2)} ${mapped(plain, GFX_TARGET_SCENE)} ${mapped(plain, GFX_TARGET_WINDOW)}`)

  const drawn: i32 = shader(0, 0, 1)
  frame(lit)
  gfxBindDepth(lit)
  const own: string = said(gfxDraw(drawn, 3))
  frame(lit)
  gfxBindDepth(lit)
  gfxBindDepth(map)
  const another: string = said(gfxDraw(drawn, 3))
  frame(plain)
  gfxBindDepth(lit)
  gfxPass(lit, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  console.log(`depth of the pass ${another} ${said(gfxDraw(drawn, 3))} ${own}`)
}

export const main = (): i32 => {
  declares()
  runner()
  windows()
  draws()
  maps()
  return 0
}
