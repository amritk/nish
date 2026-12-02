// The style chains (WP89 S13): test-scene.ts drawn into the scene target,
// then restyled by a chain of full-screen passes of nish/gfx/pass, on the
// demo harness. Tab steps through the chains, `--style NAME` starts on one,
// and the HUD (F1) names the one drawn. Every shader below is this file's
// own WGSL, up to six fragment passes a style:
//   none   the scene as drawn
//   neon   a threshold, a bloom blurred down to an eighth and back up,
//          a chromatic fringe and film grain
//   ink    four bands of light, colour-edge outlines, and paper noise
//   pixel  a quarter-size image in a 16-colour palette under a 4 by 4 Bayer
//          dither, scaled back up by nearest sampling
//   riso   three spot inks, each a halftone screen at its own angle and
//          printed a little out of register
//   crt    barrel curvature, scanlines, an aperture mask and a phosphor glow
// The test scene writes no depth, so the ink outlines are the colour-edge
// fallback: a jump in colour between neighbouring pixels.
//
// Every target and shader is made in setup, before the first frame: two
// targets at the window's size the passes ping-pong between, and five
// scaled ones the bloom, the glow and the pixel image use. The runner remakes
// the scaled ones on a resize. A frame only records, so stepping to another
// style allocates nothing; `--cycle N` steps every N draws, which
// tests/gfx/checks/styles.js runs for 600 frames.
//
//   --grid   after the run, print the last frame as a 16 by 9 grid of each
//            cell's mean `r,g,b`, a row a line (offscreen only)
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/styles.ts --link build/styles
//   ./build/styles --windowed --style neon
//   ./build/styles --offscreen --size 320x180 --time 1 --frames 3 --style ink --grid
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { gfxReadInput } from "nish/gfx/input"
import {
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_TARGET_SCENE,
  gfxBind,
  gfxDraw,
  gfxPass,
  gfxPassHeight,
  gfxPassPresent,
  gfxPassWidth,
  gfxShader,
  gfxTargetScaled,
  gfxUniform,
} from "nish/gfx/pass"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { argv } from "nish:process"
import {
  demoArgs,
  demoCycle,
  demoFrame,
  demoFrameEnd,
  demoFrames,
  demoFullscreen,
  demoHeight,
  demoHud,
  demoInput,
  demoNextStyle,
  demoOffscreen,
  demoReport,
  demoStart,
  demoStyle,
  demoStyled,
  demoTime,
  demoVsync,
  demoWidth,
} from "./harness.ts"
import { hudDraw, hudInput, hudSetup } from "./hud.ts"
import { drawTestScene, testSceneShader } from "./test-scene.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540
const COLUMNS: i32 = 16
const ROWS: i32 = 9

// Every pass shader's head: the one layout, and a triangle that covers the
// target. u[0].xy is the pass's size; u[0].z and u[0].w a style's two
// numbers.
const HEAD: string = `
@group(0) @binding(0) var linear: sampler;
@group(0) @binding(1) var t1: texture_2d<f32>;
@group(0) @binding(2) var t2: texture_2d<f32>;
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@group(0) @binding(5) var nearest: sampler;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
fn hash(p: vec2<f32>) -> f32 {
  var v = bitcast<vec2<u32>>(vec2<i32>(floor(p)));
  v = v * 1664525u + vec2<u32>(1013904223u);
  v.x = v.x + v.y * 1664525u;
  v.y = v.y + v.x * 1664525u;
  v = v ^ (v >> vec2<u32>(16u));
  v.x = v.x + v.y * 1664525u;
  v.y = v.y + v.x * 1664525u;
  v = v ^ (v >> vec2<u32>(16u));
  return f32(v.x >> 8u) / 16777216.0;
}
fn luma(c: vec3<f32>) -> f32 {
  return dot(c, vec3<f32>(0.2126, 0.7152, 0.0722));
}
`

// A downsample of t1 to half its size: five taps, then what is brighter than
// u[0].z, kept in proportion (0 keeps everything).
const DOWN_WGSL: string =
  HEAD +
  `
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / u[0].xy;
  let d = 1.0 / vec2<f32>(textureDimensions(t1));
  var c = textureSample(t1, linear, uv).rgb * 4.0;
  c += textureSample(t1, linear, uv + vec2<f32>(-d.x, -d.y)).rgb;
  c += textureSample(t1, linear, uv + vec2<f32>(d.x, -d.y)).rgb;
  c += textureSample(t1, linear, uv + vec2<f32>(-d.x, d.y)).rgb;
  c += textureSample(t1, linear, uv + vec2<f32>(d.x, d.y)).rgb;
  c = c / 8.0;
  let l = max(c.r, max(c.g, c.b));
  let keep = max(l - u[0].z, 0.0) / max(l, 0.0001);
  return vec4<f32>(c * keep, 1.0);
}
`

// An upsample: t1, the smaller level, by a tent of nine taps, added to t2.
const UP_WGSL: string =
  HEAD +
  `
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / u[0].xy;
  let d = 1.0 / vec2<f32>(textureDimensions(t1));
  var c = textureSample(t1, linear, uv).rgb * 4.0;
  c += (textureSample(t1, linear, uv + vec2<f32>(d.x, 0.0)).rgb + textureSample(t1, linear, uv - vec2<f32>(d.x, 0.0)).rgb) * 2.0;
  c += (textureSample(t1, linear, uv + vec2<f32>(0.0, d.y)).rgb + textureSample(t1, linear, uv - vec2<f32>(0.0, d.y)).rgb) * 2.0;
  c += textureSample(t1, linear, uv + d).rgb + textureSample(t1, linear, uv - d).rgb;
  c += textureSample(t1, linear, uv + vec2<f32>(d.x, -d.y)).rgb + textureSample(t1, linear, uv + vec2<f32>(-d.x, d.y)).rgb;
  return vec4<f32>(c / 16.0 + textureSample(t2, linear, uv).rgb, 1.0);
}
`

// Neon: the scene dimmed and its colour pushed, the bloom of t2 added, the
// red and blue pulled apart toward the edges, and grain seeded by u[0].z.
const NEON_WGSL: string =
  HEAD +
  `
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / u[0].xy;
  let fringe = (uv - vec2<f32>(0.5, 0.5)) * 0.012;
  let r = textureSample(t1, linear, uv + fringe).r;
  let g = textureSample(t1, linear, uv).g;
  let b = textureSample(t1, linear, uv - fringe).b;
  var c = vec3<f32>(r, g, b);
  c = mix(vec3<f32>(luma(c)), c, 1.6) * 0.45;
  c += textureSample(t2, linear, uv).rgb * 0.55;
  c += (hash(p.xy + vec2<f32>(u[0].z, u[0].z * 1.7)) - 0.5) * 0.06;
  return vec4<f32>(clamp(c, vec3<f32>(0.0), vec3<f32>(1.0)), 1.0);
}
`

// Ink, the first pass: the light in u[0].z bands, each pixel's hue kept,
// laid on paper of value noise.
const CEL_WGSL: string =
  HEAD +
  `
fn noise(p: vec2<f32>) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let s = f * f * (3.0 - 2.0 * f);
  let a = mix(hash(i), hash(i + vec2<f32>(1.0, 0.0)), s.x);
  let b = mix(hash(i + vec2<f32>(0.0, 1.0)), hash(i + vec2<f32>(1.0, 1.0)), s.x);
  return mix(a, b, s.y);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / u[0].xy;
  let c = textureSample(t1, linear, uv).rgb;
  let l = luma(c);
  let bands = u[0].z;
  let step = (floor(l * bands) + 0.5) / bands;
  let tone = c / max(l, 0.02) * step;
  let fibre = noise(p.xy / 3.0) * 0.6 + noise(p.xy / 17.0) * 0.4;
  let paper = vec3<f32>(0.96, 0.93, 0.85) * (0.90 + 0.10 * fibre);
  return vec4<f32>(clamp(tone, vec3<f32>(0.0), vec3<f32>(1.0)) * paper, 1.0);
}
`

// Ink, the second pass: the bands of t1 under a line wherever the scene,
// t2, jumps in colour across a pixel. u[0].z is the jump a line starts at.
const LINE_WGSL: string =
  HEAD +
  `
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / u[0].xy;
  let d = 1.0 / vec2<f32>(textureDimensions(t2));
  let l = textureSample(t2, nearest, uv - vec2<f32>(d.x, 0.0)).rgb;
  let r = textureSample(t2, nearest, uv + vec2<f32>(d.x, 0.0)).rgb;
  let t = textureSample(t2, nearest, uv - vec2<f32>(0.0, d.y)).rgb;
  let b = textureSample(t2, nearest, uv + vec2<f32>(0.0, d.y)).rgb;
  let jump = length(r - l) + length(b - t);
  let edge = smoothstep(u[0].z, u[0].z * 2.0, jump);
  let c = textureSample(t1, nearest, uv).rgb;
  return vec4<f32>(mix(c, vec3<f32>(0.07, 0.06, 0.10), edge), 1.0);
}
`

// Pixel art, drawn at the small target's size: the block's colour, nudged by
// a 4 by 4 Bayer threshold, then the nearest of 16 colours.
const PIXEL_WGSL: string =
  HEAD +
  `
const PALETTE = array<vec3<f32>, 16>(
  vec3<f32>(0.05, 0.04, 0.09), vec3<f32>(0.22, 0.17, 0.28), vec3<f32>(0.47, 0.42, 0.52), vec3<f32>(0.93, 0.92, 0.88),
  vec3<f32>(0.42, 0.10, 0.12), vec3<f32>(0.84, 0.22, 0.18), vec3<f32>(0.96, 0.55, 0.30), vec3<f32>(0.98, 0.86, 0.36),
  vec3<f32>(0.14, 0.33, 0.20), vec3<f32>(0.27, 0.66, 0.30), vec3<f32>(0.62, 0.85, 0.42), vec3<f32>(0.12, 0.18, 0.42),
  vec3<f32>(0.20, 0.36, 0.86), vec3<f32>(0.42, 0.66, 0.95), vec3<f32>(0.36, 0.26, 0.18), vec3<f32>(0.70, 0.52, 0.38));
fn bayer(p: vec2<u32>) -> f32 {
  let x = p.x & 3u;
  let y = p.y & 3u;
  let v = (((x ^ y) & 1u) << 3u) | ((y & 1u) << 2u) | ((x ^ y) & 2u) | (y >> 1u);
  return (f32(v) + 0.5) / 16.0;
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / u[0].xy;
  let c = textureSample(t1, linear, uv).rgb + (bayer(vec2<u32>(p.xy)) - 0.5) * u[0].z;
  var best = PALETTE[0];
  var far = 9.0;
  for (var i = 0u; i < 16u; i++) {
    let e = c - PALETTE[i];
    let d = dot(e, e);
    if (d < far) {
      far = d;
      best = PALETTE[i];
    }
  }
  return vec4<f32>(best, 1.0);
}
`

// A copy of t1 by nearest sampling: the pixel image scaled back up.
const NEAREST_WGSL: string =
  HEAD +
  `
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  return vec4<f32>(textureSample(t1, nearest, p.xy / u[0].xy).rgb, 1.0);
}
`

// Risograph: three spot inks on paper. Each takes its share of the scene's
// colour, read a little out of register, as dots on a screen of u[0].z
// pixels at its own angle, and the inks multiply where they overlap.
const RISO_WGSL: string =
  HEAD +
  `
fn screen(p: vec2<f32>, angle: f32, cell: f32, cover: f32) -> f32 {
  let r = vec2<f32>(cos(angle) * p.x - sin(angle) * p.y, sin(angle) * p.x + cos(angle) * p.y) / cell;
  let d = length(fract(r) - vec2<f32>(0.5, 0.5));
  let radius = sqrt(clamp(cover, 0.0, 1.0)) * 0.68;
  return 1.0 - smoothstep(radius - 0.06, radius + 0.06, d);
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / u[0].xy;
  let px = 1.0 / u[0].xy;
  let a = 1.0 - textureSample(t1, linear, uv + px * vec2<f32>(1.5, -1.0)).rgb;
  let b = 1.0 - textureSample(t1, linear, uv).rgb;
  let c = 1.0 - textureSample(t1, linear, uv + px * vec2<f32>(-1.0, 2.0)).rgb;
  let cell = u[0].z;
  let pink = screen(p.xy, 0.26, cell, a.g * 0.9 + a.b * 0.1);
  let teal = screen(p.xy, 1.31, cell, b.r * 0.9 + b.g * 0.1);
  let yellow = screen(p.xy, 0.79, cell, c.b * 0.9);
  var paper = vec3<f32>(0.97, 0.95, 0.90) * (0.96 + 0.04 * hash(floor(p.xy / 2.0)));
  paper *= mix(vec3<f32>(1.0), vec3<f32>(1.00, 0.36, 0.58), pink);
  paper *= mix(vec3<f32>(1.0), vec3<f32>(0.08, 0.55, 0.62), teal);
  paper *= mix(vec3<f32>(1.0), vec3<f32>(1.00, 0.88, 0.12), yellow);
  return vec4<f32>(paper, 1.0);
}
`

// CRT: the scene through a curved glass of strength u[0].z, its rows as
// scanlines, its columns through a mask of three phosphors, and the glow of
// t2 added; black past the glass's edge.
const CRT_WGSL: string =
  HEAD +
  `
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / u[0].xy;
  let q = uv * 2.0 - 1.0;
  let bent = q * (1.0 + u[0].z * dot(q, q)) / (1.0 + u[0].z * 2.0);
  let at = bent * 0.5 + 0.5;
  let inside = at.x >= 0.0 && at.x <= 1.0 && at.y >= 0.0 && at.y <= 1.0;
  var c = textureSample(t1, linear, at).rgb;
  let glow = textureSample(t2, linear, at).rgb;
  let row = at.y * u[0].y / 3.0;
  let wave = sin(row * 3.14159265);
  c *= 0.55 + 0.45 * wave * wave;
  let column = u32(p.x) % 3u;
  let mask = select(select(vec3<f32>(0.7, 0.7, 1.0), vec3<f32>(0.7, 1.0, 0.7), column == 1u), vec3<f32>(1.0, 0.7, 0.7), column == 0u);
  c *= mask * 1.25;
  c += glow * 0.35;
  let edge = 1.0 - smoothstep(0.85, 1.0, max(abs(bent.x), abs(bent.y)));
  return vec4<f32>(select(vec3<f32>(0.0), clamp(c * edge, vec3<f32>(0.0), vec3<f32>(1.0)), inside), 1.0);
}
`

// The ids setup made: [ID_SCENE] the test scene's shader, then the passes'
// shaders, then the targets. A -1 is one the runner refused.
const IDS = new Int32Array(16)
const ID_SCENE: i32 = 0
const ID_DOWN: i32 = 1
const ID_UP: i32 = 2
const ID_NEON: i32 = 3
const ID_CEL: i32 = 4
const ID_LINE: i32 = 5
const ID_PIXEL: i32 = 6
const ID_NEAREST: i32 = 7
const ID_RISO: i32 = 8
const ID_CRT: i32 = 9
// The two targets at the window's size, a and b, and the scaled ones: a
// half, a quarter and an eighth the bloom goes down through, and a quarter
// and a half it comes back up through.
const ID_A: i32 = 10
const ID_B: i32 = 11
const ID_HALF: i32 = 12
const ID_QUARTER: i32 = 13
const ID_EIGHTH: i32 = 14
const ID_UP_QUARTER: i32 = 15

// [0] the steps run, which seeds the grain, and [1] the draws since the
// last style step under --cycle.
const CLOCK = new Float64Array(2)

// The upsampled half-size bloom: its own target, after the six above.
const UP_HALF = new Int32Array(1)

/** Declares the shaders and the targets, before the first frame. */
const setup = (): void => {
  IDS[ID_SCENE] = testSceneShader()
  IDS[ID_DOWN] = gfxShader(DOWN_WGSL, GFX_FORMAT_SCENE)
  IDS[ID_UP] = gfxShader(UP_WGSL, GFX_FORMAT_SCENE)
  IDS[ID_NEON] = gfxShader(NEON_WGSL, GFX_FORMAT_SCENE)
  IDS[ID_CEL] = gfxShader(CEL_WGSL, GFX_FORMAT_SCENE)
  IDS[ID_LINE] = gfxShader(LINE_WGSL, GFX_FORMAT_SCENE)
  IDS[ID_PIXEL] = gfxShader(PIXEL_WGSL, GFX_FORMAT_SCENE)
  IDS[ID_NEAREST] = gfxShader(NEAREST_WGSL, GFX_FORMAT_SCENE)
  IDS[ID_RISO] = gfxShader(RISO_WGSL, GFX_FORMAT_SCENE)
  IDS[ID_CRT] = gfxShader(CRT_WGSL, GFX_FORMAT_SCENE)
  IDS[ID_A] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  IDS[ID_B] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  IDS[ID_HALF] = gfxTargetScaled(2, GFX_FORMAT_SCENE)
  IDS[ID_QUARTER] = gfxTargetScaled(4, GFX_FORMAT_SCENE)
  IDS[ID_EIGHTH] = gfxTargetScaled(8, GFX_FORMAT_SCENE)
  IDS[ID_UP_QUARTER] = gfxTargetScaled(4, GFX_FORMAT_SCENE)
  UP_HALF[0] = gfxTargetScaled(2, GFX_FORMAT_SCENE)
}

/**
 * Opens a pass into `target`, binds `first` and `second` (-1 for none) and
 * draws the shader with id `shader` over it with the style's two numbers.
 */
const pass = (target: i32, shader: i32, first: i32, second: i32, z: f64, w: f64): void => {
  gfxPass(target, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  gfxBind(1, first)
  gfxBind(2, second)
  gfxUniform(0, toF64(gfxPassWidth()))
  gfxUniform(1, toF64(gfxPassHeight()))
  gfxUniform(2, z)
  gfxUniform(3, w)
  gfxDraw(shader, 3)
}

/** Draws the test scene into the scene target. */
const scene = (alpha: f64): void => {
  drawTestScene(IDS[ID_SCENE])
}

/** Records the chain of the style drawn this frame and presents its last pass. */
const post = (alpha: f64): void => {
  const style: i32 = demoStyle()
  const a: i32 = IDS[ID_A]
  const b: i32 = IDS[ID_B]
  if (style === 1) {
    pass(IDS[ID_HALF], IDS[ID_DOWN], GFX_TARGET_SCENE, -1, 0.55, 0.0)
    pass(IDS[ID_QUARTER], IDS[ID_DOWN], IDS[ID_HALF], -1, 0.0, 0.0)
    pass(IDS[ID_EIGHTH], IDS[ID_DOWN], IDS[ID_QUARTER], -1, 0.0, 0.0)
    pass(IDS[ID_UP_QUARTER], IDS[ID_UP], IDS[ID_EIGHTH], IDS[ID_QUARTER], 0.0, 0.0)
    pass(UP_HALF[0], IDS[ID_UP], IDS[ID_UP_QUARTER], IDS[ID_HALF], 0.0, 0.0)
    pass(a, IDS[ID_NEON], GFX_TARGET_SCENE, UP_HALF[0], CLOCK[0] % 97.0, 0.0)
    gfxPassPresent(a)
  } else if (style === 2) {
    pass(a, IDS[ID_CEL], GFX_TARGET_SCENE, -1, 4.0, 0.0)
    pass(b, IDS[ID_LINE], a, GFX_TARGET_SCENE, 0.12, 0.0)
    gfxPassPresent(b)
  } else if (style === 3) {
    pass(IDS[ID_QUARTER], IDS[ID_PIXEL], GFX_TARGET_SCENE, -1, 0.18, 0.0)
    pass(a, IDS[ID_NEAREST], IDS[ID_QUARTER], -1, 0.0, 0.0)
    gfxPassPresent(a)
  } else if (style === 4) {
    pass(a, IDS[ID_RISO], GFX_TARGET_SCENE, -1, 5.0, 0.0)
    gfxPassPresent(a)
  } else if (style === 5) {
    pass(IDS[ID_HALF], IDS[ID_DOWN], GFX_TARGET_SCENE, -1, 0.0, 0.0)
    pass(a, IDS[ID_CRT], GFX_TARGET_SCENE, IDS[ID_HALF], 0.06, 0.0)
    gfxPassPresent(a)
  } else {
    gfxPassPresent(GFX_TARGET_SCENE)
  }
}

/** A step: the input the harness and the HUD read, and the grain's clock unless `--time` fixed it. */
const tick = (): void => {
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  if (demoTime() < 0.0) {
    CLOCK[0] = CLOCK[0] + 1.0
  }
}

/**
 * A frame: the next style every `--cycle` draws, then the HUD, the only
 * sprites, over the styled scene.
 */
const frame = (alpha: f64): void => {
  demoFrame()
  const cycle: i32 = demoCycle()
  if (cycle > 0) {
    CLOCK[1] = CLOCK[1] + 1.0
    if (CLOCK[1] >= toF64(cycle)) {
      CLOCK[1] = 0.0
      demoNextStyle()
    }
  }
  const batch = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

/** `pixels`, an RGBA frame `width` by `height`, as COLUMNS by ROWS cells of each one's mean `r,g,b`. */
const gridOf = (pixels: u8[], width: f64, height: f64): string => {
  const lines: string[] = []
  const count: f64 = toF64(pixels.length)
  for (let row: f64 = 0.0; row < toF64(ROWS); row = row + 1.0) {
    const cells: string[] = []
    const y0: f64 = Math.floor((row * height) / toF64(ROWS))
    const y1: f64 = Math.floor(((row + 1.0) * height) / toF64(ROWS))
    for (let column: f64 = 0.0; column < toF64(COLUMNS); column = column + 1.0) {
      const x0: f64 = Math.floor((column * width) / toF64(COLUMNS))
      const x1: f64 = Math.floor(((column + 1.0) * width) / toF64(COLUMNS))
      let r: f64 = 0.0
      let g: f64 = 0.0
      let b: f64 = 0.0
      let n: f64 = 0.0
      for (let y: f64 = y0; y < y1; y = y + 1.0) {
        for (let x: f64 = x0; x < x1; x = x + 1.0) {
          const at: f64 = (y * width + x) * 4.0
          if (at >= 0.0 && at + 2.0 < count) {
            const i: i32 = toI32(at)
            if (i >= 0 && i < pixels.length - 2) {
              r = r + toF64(pixels[i])
              g = g + toF64(pixels[i + 1])
              b = b + toF64(pixels[i + 2])
              n = n + 1.0
            }
          }
        }
      }
      const d: f64 = n > 0.0 ? n : 1.0
      cells.push(`${Math.round(r / d)},${Math.round(g / d)},${Math.round(b / d)}`)
    }
    lines.push(cells.join(" "))
  }
  return lines.join("\n")
}

/** Runs the style chains on the harness: its flags, the loop, then the --bench line and, with --grid, the grid. */
export const main = (): i32 => {
  const args = argv
  const bad = demoArgs(args)
  if (bad !== "") {
    console.error(bad)
    return 2
  }
  let grid: boolean = false
  for (let i: i32 = 1; i < args.length; i++) {
    if (args[i] === "--grid") {
      grid = true
    }
  }
  demoStyled()
  hudSetup(demoHud())
  const app = new App(frame)
  app.step = tick
  app.setup = setup
  app.scene = scene
  app.post = post
  app.title = "styles"
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  app.offscreen = demoOffscreen()
  app.fullscreen = demoFullscreen()
  app.vsync = demoVsync()
  app.frames = demoFrames()
  // `--time T`: the grain's clock stands at T seconds of steps.
  const time = demoTime()
  if (time >= 0.0) {
    CLOCK[0] = Math.floor(time * app.stepsPerSecond)
  }
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  demoReport("styles")
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  return 0
}
