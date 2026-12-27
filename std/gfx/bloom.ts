/**
 * `nish/gfx/bloom` — the glow round what is brighter than white, in two calls.
 *
 *     import { gfxBloom, gfxBloomSetup } from "nish/gfx/bloom"
 *
 *     gfxBloomSetup(5)                        // in App.setup, once: the levels
 *
 *     const glow = gfxBloom(hdr, 1.0)         // in a frame: the source, the threshold
 *     gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
 *     gfxBind(1, hdr)
 *     gfxBind(2, glow)                        // after gfxPass, which clears the binds
 *     gfxDraw(last, 3)                        // your own shader adds the two
 *
 * `hdr` is a target of `GFX_FORMAT_RGBA16F`, which holds light brighter than
 * 1. The glow is worked at half the scene's size and below: each level is half
 * the one above it, read through 13 taps so that a small bright point does not
 * flicker as it moves, and then each is spread back up over the one above it
 * through a 3 by 3 tent. The first level takes only what is brighter than the
 * threshold.
 *
 * `n` levels cost `n` of a program's `GFX_MAX_TARGETS` targets, 2 of its
 * `GFX_MAX_SHADERS` shaders, and `2 * n - 1` of a frame's `GFX_MAX_DRAWS`
 * draws. A program has one bloom, and nothing is made after `gfxBloomSetup`.
 *
 * How strongly to add the glow, and the tone mapping after it, are the
 * program's: `nish/gfx/wgsl`'s `WGSL_TONE` has two curves for it.
 */
import {
  GFX_BLEND_ADD,
  GFX_BLEND_NONE,
  GFX_FORMAT_RGBA16F,
  GFX_LOAD_CLEAR,
  GFX_LOAD_KEEP,
  GFX_MAX_DRAWS,
  GFX_MAX_SHADER_BYTES,
  GFX_MAX_SHADERS,
  GFX_MAX_TARGETS,
  GFX_PASS_BYTES_AT,
  GFX_PASS_DRAWS_AT,
  GFX_PASS_SHADERS,
  GFX_PASS_SHADERS_AT,
  GFX_PASS_SLOT_FLOATS,
  GFX_PASS_STATE,
  GFX_PASS_TARGETS,
  GFX_PASS_TARGETS_AT,
  GFX_PASS_UNIFORMS,
  GFX_SHADER_INTS,
  GFX_TARGET_FLOATS,
  gfxBind,
  gfxDraw,
  gfxPass,
  gfxPassHeight,
  gfxPassRefuse,
  gfxPassScale,
  gfxPassWidth,
  gfxShaderBlend,
  gfxTargetScaled,
} from "./pass"
import { renderDivisor } from "nish/gfx/scale"

/** The most levels `gfxBloomSetup` takes. */
export const GFX_BLOOM_MAX_LEVELS: i32 = 5

/** The largest half float: the brightest a source can be, so no threshold is above it. */
const THRESHOLD_MOST: f64 = 65504.0

/** The slot of `GFX_BLOOM` that holds the first level's target; the others are the ids after it. */
const FIRST_AT: i32 = 0
/** The slot of `GFX_BLOOM` that holds the number of levels, 0 before a setup. */
const LEVELS_AT: i32 = 1
/** The slot of `GFX_BLOOM` that holds the downsample's shader. */
const DOWN_AT: i32 = 2
/** The slot of `GFX_BLOOM` that holds the upsample's shader. */
const UP_AT: i32 = 3
const GFX_BLOOM = new Int32Array(4)

/** The slots of `GFX_PASS_STATE` that hold the scene's width and height. */
const SCENE_WIDTH_AT: i32 = 6
const SCENE_HEIGHT_AT: i32 = 7

/**
 * What both shaders start with: a triangle over the target, and `tap`, which
 * reads the source. `u[0].xy` is the pixels of the target that all of the
 * source goes over and `u[0].zw` the middle of the last texel the frame drew
 * in the source: under dynamic resolution what lies past it is an older
 * frame's, so a tap stops there.
 */
const SCREEN: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 8>;
@group(0) @binding(0) var linear: sampler;
@group(0) @binding(1) var src: texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
fn tap(uv: vec2<f32>) -> vec3<f32> {
  return textureSampleLevel(src, linear, min(uv, u[0].zw), 0.0).rgb;
}
`

/**
 * One level down: a box of four taps round the centre, and four boxes round
 * that one, weighed so the 13 sum to 1. What passes the threshold in
 * luminance is kept and the rest taken off, with the colour unchanged.
 */
const DOWN: string = `
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let t = 1.0 / vec2<f32>(textureDimensions(src));
  let uv = p.xy / u[0].xy;
  var c = tap(uv) * 0.125;
  c += (tap(uv + t * vec2<f32>(-1.0, -1.0)) + tap(uv + t * vec2<f32>(1.0, -1.0))
    + tap(uv + t * vec2<f32>(-1.0, 1.0)) + tap(uv + t * vec2<f32>(1.0, 1.0))) * 0.125;
  c += (tap(uv + t * vec2<f32>(-2.0, -2.0)) + tap(uv + t * vec2<f32>(2.0, -2.0))
    + tap(uv + t * vec2<f32>(-2.0, 2.0)) + tap(uv + t * vec2<f32>(2.0, 2.0))) * 0.03125;
  c += (tap(uv + t * vec2<f32>(0.0, -2.0)) + tap(uv + t * vec2<f32>(-2.0, 0.0))
    + tap(uv + t * vec2<f32>(2.0, 0.0)) + tap(uv + t * vec2<f32>(0.0, 2.0))) * 0.0625;
  let luma = dot(c, vec3<f32>(0.2126, 0.7152, 0.0722));
  return vec4<f32>(c * max(luma - u[1].x, 0.0) / max(luma, 0.0001), 1.0);
}
`

/** One level up: a 3 by 3 tent of the level below, which the blend adds to this one. */
const UP: string = `
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let t = 1.0 / vec2<f32>(textureDimensions(src));
  let uv = p.xy / u[0].xy;
  var c = tap(uv) * 0.25;
  c += (tap(uv + t * vec2<f32>(-1.0, 0.0)) + tap(uv + t * vec2<f32>(1.0, 0.0))
    + tap(uv + t * vec2<f32>(0.0, -1.0)) + tap(uv + t * vec2<f32>(0.0, 1.0))) * 0.125;
  c += (tap(uv + t * vec2<f32>(-1.0, -1.0)) + tap(uv + t * vec2<f32>(1.0, -1.0))
    + tap(uv + t * vec2<f32>(-1.0, 1.0)) + tap(uv + t * vec2<f32>(1.0, 1.0))) * 0.0625;
  return vec4<f32>(c, 1.0);
}
`

/** The bytes of WGSL in the shader whose fragment stage is `fragment`. */
const shaderBytes = (fragment: string): f64 => toF64(SCREEN.length) + toF64(fragment.length)

/**
 * The levels this app's `gfxBloomSetup` made, or 0. A process can run a
 * second app, whose targets and shaders start again from 0: the ids kept here
 * count only while the shader kept is declared and its WGSL is as long as the
 * bloom's. A later app with a shader of its own of just that length at just
 * that id would be taken for one with a bloom.
 */
const levelsMade = (): i32 => {
  const up: i32 = GFX_BLOOM[UP_AT]
  if (up < 0 || up >= GFX_MAX_SHADERS || toF64(up) >= GFX_PASS_STATE[GFX_PASS_SHADERS_AT]) {
    return 0
  }
  const at: i32 = up * GFX_SHADER_INTS
  if (at < 0 || at + 1 >= toI32(GFX_PASS_SHADERS.length)) {
    return 0
  }
  const bytes: f64 = toF64(GFX_PASS_SHADERS[at + 1]) - toF64(GFX_PASS_SHADERS[at])
  return bytes === shaderBytes(UP) ? GFX_BLOOM[LEVELS_AT] : 0
}

/**
 * Declares what `gfxBloom` draws with: a target of `GFX_FORMAT_RGBA16F` a
 * level, from half the scene's size down, and two shaders. Call it once, from
 * `App.setup`. More levels make a wider glow, and a brighter one, since each
 * adds its own.
 *
 * @param levels how many levels, 1 to `GFX_BLOOM_MAX_LEVELS`
 * @returns false, with nothing declared, for `levels` out of range, a program
 * that has a bloom already, or one without that many targets, two shaders or
 * the bytes of their WGSL left
 */
export const gfxBloomSetup = (levels: i32): boolean => {
  if (levels < 1 || levels > GFX_BLOOM_MAX_LEVELS || levelsMade() !== 0) {
    return false
  }
  if (
    GFX_PASS_STATE[GFX_PASS_TARGETS_AT] + toF64(levels) > toF64(GFX_MAX_TARGETS) ||
    GFX_PASS_STATE[GFX_PASS_SHADERS_AT] + 2.0 > toF64(GFX_MAX_SHADERS) ||
    GFX_PASS_STATE[GFX_PASS_BYTES_AT] + shaderBytes(DOWN) + shaderBytes(UP) > toF64(GFX_MAX_SHADER_BYTES)
  ) {
    return false
  }
  const down: i32 = gfxShaderBlend(SCREEN + DOWN, GFX_FORMAT_RGBA16F, GFX_BLEND_NONE)
  const up: i32 = gfxShaderBlend(SCREEN + UP, GFX_FORMAT_RGBA16F, GFX_BLEND_ADD)
  const first: i32 = gfxTargetScaled(2, GFX_FORMAT_RGBA16F)
  for (let i: i32 = 1; i < levels && i < GFX_BLOOM_MAX_LEVELS; i++) {
    gfxTargetScaled(2 << i, GFX_FORMAT_RGBA16F)
  }
  GFX_BLOOM[FIRST_AT] = first
  GFX_BLOOM[LEVELS_AT] = levels
  GFX_BLOOM[DOWN_AT] = down
  GFX_BLOOM[UP_AT] = up
  return true
}

/**
 * The middle of the last texel the frame drew on one side of `source`, as a
 * texture coordinate. A pass draws `ceil(active / divisor)` of a side, where
 * `active` is what the frame draws of the scene's: the side at the frame's
 * scale, rounded down, and then its share under the render divisor, rounded
 * up. `gfxPassScale()` is what is left of the width, so `slack` is more than
 * the scene's side at that scale can be over `active`.
 */
const lastDrawn = (whole: f64, scene: f64, divisor: f64, slack: f64): f64 => {
  const drawn: f64 =
    divisor >= 1.0 ? Math.max(Math.ceil((scene * gfxPassScale() - slack) / divisor), 1.0) : whole
  return (drawn - 0.5) / whole
}

/**
 * Draws `source` into `target` with `shader`. What the shader reads goes
 * straight into the draw's own copy of the uniform block, so the numbers the
 * program has set with `gfxUniform` stay as they were.
 */
const level = (source: i32, target: i32, shader: i32, load: i32, threshold: f64): boolean => {
  if (!gfxPass(target, load, 0.0, 0.0, 0.0, 1.0) || !gfxBind(1, source) || !gfxDraw(shader, 3)) {
    return false
  }
  const sceneWidth: f64 = GFX_PASS_STATE[SCENE_WIDTH_AT]
  const sceneHeight: f64 = GFX_PASS_STATE[SCENE_HEIGHT_AT]
  let width: f64 = sceneWidth
  let height: f64 = sceneHeight
  let divisor: f64 = 1.0
  if (source >= 0 && source < GFX_MAX_TARGETS) {
    const row: i32 = source * GFX_TARGET_FLOATS
    if (row >= 0 && row + 2 < toI32(GFX_PASS_TARGETS.length)) {
      width = GFX_PASS_TARGETS[row]
      height = GFX_PASS_TARGETS[row + 1]
      divisor = GFX_PASS_TARGETS[row + 2]
    }
  }
  // The scale moves in sixteenths, so rounding a height down takes at most
  // 15/16 of a pixel. Under a render divisor `d` the page's scale also has the
  // width rounded up, by as much as 1 - 1 / d of a pixel. In a scene at least
  // 16 pixels wide a height then never comes out past the last drawn texel,
  // and short of it by no more than `2 + height / width` pixels.
  const roundedUp: f64 = 1.0 - 1.0 / toF64(renderDivisor())
  const tall: f64 = 0.95 + (roundedUp * sceneHeight) / Math.max(sceneWidth, 1.0)
  const draws: i32 = toI32(GFX_PASS_STATE[GFX_PASS_DRAWS_AT])
  if (draws < 1 || draws > GFX_MAX_DRAWS) {
    return false
  }
  const at: i32 = (draws - 1) * GFX_PASS_SLOT_FLOATS
  if (at < 0 || at + 4 >= toI32(GFX_PASS_UNIFORMS.length)) {
    return false
  }
  // A target of a fixed size is drawn whole at every scale, so all of it
  // goes into the part of the level the frame draws.
  const spread: f64 = divisor >= 1.0 ? 1.0 : gfxPassScale()
  GFX_PASS_UNIFORMS[at] = toF32(toF64(gfxPassWidth()) * spread)
  GFX_PASS_UNIFORMS[at + 1] = toF32(toF64(gfxPassHeight()) * spread)
  GFX_PASS_UNIFORMS[at + 2] = toF32(lastDrawn(width, sceneWidth, divisor, 0.001))
  GFX_PASS_UNIFORMS[at + 3] = toF32(lastDrawn(height, sceneHeight, divisor, tall))
  GFX_PASS_UNIFORMS[at + 4] = toF32(threshold)
  return true
}

/**
 * Records the bloom of `source`: `2 * levels - 1` passes of one draw each.
 * Call it in the frame, after the pass that draws `source`, and open a pass
 * of your own before the next draw. What you have set with `gfxUniform` is
 * kept. A program has one glow at a time: a second call in a frame draws over
 * the first one's, so draw with that one before it.
 *
 * What is taken from a colour is the threshold in luminance, so a colour just
 * past it glows a little and one far past it a lot. The threshold is compared
 * with the 13 taps' average and not with one texel, so a lone bright texel
 * must be several times brighter than it to glow.
 *
 * @param source the target to read, a declared one with colour or `GFX_TARGET_SCENE`
 * @param threshold the luminance that starts to glow, 0 to 65504, the largest a half float holds; 1 is white
 * @returns the target that holds the glow, half the scene's size, to add to
 * your picture; or -1, and the frame is not ready, for a program that
 * has no bloom, since no `gfxBloomSetup` answered true, a source that is unknown,
 * has no colour or is one of the bloom's own, a threshold out of range, or a
 * frame without the draws left
 */
export const gfxBloom = (source: i32, threshold: f64): i32 => {
  const levels: i32 = levelsMade()
  const first: i32 = GFX_BLOOM[FIRST_AT]
  if (
    levels < 1 ||
    levels > GFX_BLOOM_MAX_LEVELS ||
    first < 0 ||
    first >= GFX_MAX_TARGETS ||
    source < 0 ||
    (source >= first && source < first + levels) ||
    !(threshold >= 0.0 && threshold <= THRESHOLD_MOST)
  ) {
    gfxPassRefuse()
    return -1
  }
  const down: i32 = GFX_BLOOM[DOWN_AT]
  const up: i32 = GFX_BLOOM[UP_AT]
  let from: i32 = source
  for (let i: i32 = 0; i < levels && i < GFX_BLOOM_MAX_LEVELS; i++) {
    if (!level(from, first + i, down, GFX_LOAD_CLEAR, i === 0 ? threshold : 0.0)) {
      return -1
    }
    from = first + i
  }
  for (let i: i32 = levels - 1; i > 0; i--) {
    if (!level(first + i, first + i - 1, up, GFX_LOAD_KEEP, 0.0)) {
      return -1
    }
  }
  return first
}
