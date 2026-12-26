// Every function of nish/gfx/wgsl, read back as numbers. Each row of a 128 by
// 72 target is one function, or one use of it, and x is what goes in: a pixel
// holds one answer as 16 bits, the high byte in red and the low in green.
// tests/gfx/checks/wgsl.js lists the rows in the same order with a reference
// written apart from the WGSL, and matches the two.
//
// Each string is drawn by a shader that joins it and no other, so a string
// that needs another does not compile here, and one last shader joins all six,
// so two that share a name do not either. A page runs the game through
// nish/page/gfx; tests/gfx/wgsl-native.ts prints the same pixels natively.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { GfxShaderDesc, gfxShaderFrom } from "nish/gfx/mesh"
import {
  GFX_COMPARE_LESS,
  GFX_FORMAT_DEPTH32F,
  GFX_FORMAT_NONE,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GfxTargetDesc,
  gfxBindDepth,
  gfxDraw,
  gfxPass,
  gfxPassPresent,
  gfxPassesReady,
  gfxShader,
  gfxShaderError,
  gfxTargetScaled,
  gfxTargetWith,
} from "nish/gfx/pass"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { WGSL_BUMP, WGSL_LIGHT, WGSL_NOISE, WGSL_SHADOW, WGSL_SRGB, WGSL_TONE } from "nish/gfx/wgsl"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72
const WORLD_W: f64 = 128.0
const WORLD_H: f64 = 72.0
const NONE: f64 = 0.0
const FULL: f64 = 1.0
/** The rows that hold an answer. */
const ROWS: i32 = 56
/** The side of the shadow map. */
const MAP_SIDE: i32 = 64

// The slots of IDS: the targets, then the shaders, the seven that fill rows last.
const FRAME: i32 = 0
const MAP: i32 = 1
const CASTER: i32 = 2
const FIRST: i32 = 3
const SHADOW: i32 = 8
const SHADERS_END: i32 = 10

/**
 * A shader's vertex entry, which covers the rows from `top` to `bottom`, and
 * `pack`, which writes a number from 0 to 1 as a pixel.
 *
 * @param top the first row
 * @param bottom the row after the last
 * @returns the WGSL
 */
const rowsWgsl = (top: i32, bottom: i32): string => `
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  var corner = array<vec2<f32>, 6>(vec2<f32>(-1.0, ${top}.0), vec2<f32>(1.0, ${top}.0), vec2<f32>(-1.0, ${bottom}.0),
    vec2<f32>(-1.0, ${bottom}.0), vec2<f32>(1.0, ${top}.0), vec2<f32>(1.0, ${bottom}.0));
  return vec4<f32>(corner[i].x, 1.0 - corner[i].y / 36.0, 0.0, 1.0);
}
fn pack(v: f32) -> vec4<f32> {
  let n = u32(round(clamp(v, 0.0, 1.0) * 65535.0));
  return vec4<f32>(f32(n >> 8u) / 255.0, f32(n & 255u) / 255.0, 0.0, 1.0);
}
`

/** Rows 0 and 1. The second holds `0.5 + 0.5 * v`, so that an answer below 0 shows. */
const TONE_ROWS: string = `
@fragment fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> {
  let t = (floor(at.x) - 8.0) / 16.0;
  if (at.y < 1.0) {
    return pack(gfxToneAces(vec3<f32>(t, 0.5, 9.0)).x);
  }
  return pack(0.5 + 0.5 * gfxToneReinhard(vec3<f32>(9.0, t, 0.5), 4.0).y);
}
`

/** Rows 2 and 3, which hold `0.5 + 0.5 * v`. */
const SRGB_ROWS: string = `
@fragment fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> {
  let t = (floor(at.x) - 4.0) / 123.0;
  if (at.y < 3.0) {
    return pack(0.5 + 0.5 * gfxToSrgb(vec3<f32>(0.5, t * abs(t), 0.0)).y);
  }
  return pack(0.5 + 0.5 * gfxFromSrgb(vec3<f32>(0.5, 0.0, t)).z);
}
`

/** Rows 4 to 9. Every place is a multiple of 1/64, which an f32 holds exactly. */
const NOISE_ROWS: string = `
@fragment fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> {
  let x = floor(at.x) - 64.0;
  let p = vec2<f32>(x * 0.171875, 3.375);
  switch (u32(at.y)) {
    case 4u: { return pack(gfxHash2(vec2<f32>(x * 0.5, -7.25))); }
    case 5u: { return pack(gfxNoise2(p)); }
    case 6u: { return pack(gfxNoise3(vec3<f32>(p, 2.25))); }
    case 7u: { return pack(gfxFbm2(p, 5)); }
    case 8u: { return pack(gfxFbm2(p, 0)); }
    default: { return pack(gfxFbm2(p, 20)); }
  }
}
`

/**
 * Rows 10 to 13 hold single answers `v` as `0.5 + 0.5 * v / (1 + abs(v))`,
 * since a highlight has no upper limit and an answer below 0 has to show.
 * Rows 14 to 29 hold half of all the light a white surface gives back, summed
 * over the half sphere, for eight roughnesses not metal and then eight metal:
 * x is how steeply it is seen. Half the sum's directions follow the cosine and
 * half the highlight, each weighed by how often either would pick it, so 1152
 * of them are enough at every roughness.
 */
const LIGHT_ROWS: string = `
const PI = 3.14159265;
fn furnace(nv: f32, rough: f32, metal: f32) -> f32 {
  let up = vec3<f32>(0.0, 0.0, 1.0);
  let v = vec3<f32>(sqrt(1.0 - nv * nv), 0.0, nv);
  let a = max(rough, 0.08) * max(rough, 0.08);
  let a2 = a * a;
  var sum = 0.0;
  for (var k = 0; k < 1152; k++) {
    let u = (f32(k % 24) + 0.5) / 24.0;
    let turn = 2.0 * PI * (f32((k / 24) % 24) + 0.5) / 24.0;
    let round = vec2<f32>(cos(turn), sin(turn));
    var l = vec3<f32>(sqrt(u) * round, sqrt(1.0 - u));
    if (k >= 576) {
      let away = 1.0 + (a2 - 1.0) * u;
      let h = vec3<f32>(sqrt(a2 * u / away) * round, sqrt((1.0 - u) / away));
      l = 2.0 * dot(v, h) * h - v;
    }
    if (l.z <= 0.0) {
      continue;
    }
    let h = normalize(l + v);
    let d = dot(h.xy, h.xy) + a2 * h.z * h.z;
    let picked = 0.5 * l.z / PI + 0.5 * (a2 / (PI * d * d)) * h.z / (4.0 * dot(v, h));
    sum += gfxLight(up, v, l, vec3<f32>(1.0), rough, metal).y / picked;
  }
  return sum / 1152.0;
}
@fragment fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> {
  let x = floor(at.x);
  let row = i32(at.y);
  if (row >= 14) {
    var roughs = array<f32, 8>(0.0, 0.05, 0.1, 0.2, 0.35, 0.5, 0.75, 1.0);
    return pack(furnace((x + 1.0) / 128.0, roughs[(row - 14) % 8], f32((row - 14) / 8)) / 2.0);
  }
  let normal = vec3<f32>(0.0, 0.6, 0.8);
  let eye = vec3<f32>(0.48, 0.6, 0.64);
  let colour = vec3<f32>(0.9, 0.5, 0.2);
  let angle = (x - 64.0) / 32.0;
  let swept = vec3<f32>(sin(angle), 0.0, cos(angle));
  var given = vec3<f32>(0.0);
  switch (row) {
    case 10: { given = gfxLight(normal, eye, vec3<f32>(-0.36, 0.48, 0.8), colour, x / 100.0, 0.0); }
    case 11: { given = gfxLight(normal, eye, vec3<f32>(-0.36, 0.48, 0.8), colour, x / 100.0, 1.0).yzx; }
    case 12: { given = gfxLight(normal, eye, swept, colour, 0.4, 0.5).zxy; }
    default: { given = gfxLight(normal, swept, eye, colour, 0.4, 0.0); }
  }
  return pack(0.5 + 0.5 * given.x / (1.0 + abs(given.x)));
}
`

/**
 * Rows 30 to 43, two for each use, because a derivative is taken over two rows
 * of pixels. Along x a pixel holds the answer's x, y and z in turn.
 */
const BUMP_ROWS: string = `
@fragment fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> {
  let p = floor(at.xy);
  let kind = i32(p.y - 30.0) / 2;
  let t = p.x / 127.0;
  var normal = vec3<f32>(0.0, 0.0, 1.0);
  var place = vec3<f32>(p.x, -p.y, 0.0) * 0.125;
  var uv = p / 64.0;
  var texel = vec3<f32>(t, 0.5, 0.9);
  if (kind == 0 || kind == 4) {
    normal = vec3<f32>(0.48, 0.6, 0.64);
    place = p.x * vec3<f32>(0.8, 0.0, -0.6) * 0.125 + p.y * vec3<f32>(0.25, -1.0, 0.75) * 0.125;
    uv = vec2<f32>(p.x * 2.0 + p.y, p.y - p.x) / 64.0;
    texel = vec3<f32>(t, 0.25, 0.9);
  }
  if (kind == 0) {
    texel = vec3<f32>(0.5, 0.5, 1.0);
  }
  if (kind == 2) {
    texel = vec3<f32>(0.5, t, 0.9);
  }
  if (kind == 3) {
    uv.x = -uv.x;
  }
  if (kind == 5) {
    uv = vec2<f32>(0.25, 0.75);
  }
  if (kind == 6) {
    place.y = -place.y;
    texel = vec3<f32>(t, 0.75, 0.9);
  }
  let turned = gfxBump(normal, place, uv, texel);
  return pack(turned[i32(p.x) % 3] * 0.5 + 0.5);
}
`

/**
 * Rows 44 to 54: a radius of 0, 2, 4 and 8 across the edge at u 0.5, 4 down the
 * one at v 0.5, off the map on every side, then slantwise over the corner where
 * those two edges meet. Off the right and the bottom it starts from the second
 * box, which reaches the map's edge there: a map read past its edge answers
 * what the edge holds, so only a box at the edge tells a place off the map.
 */
const SHADOW_ROWS: string = `
@group(0) @binding(8) var map: texture_depth_2d;
@group(0) @binding(9) var nearer: sampler_comparison;
@fragment fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> {
  let along = at.x / 128.0;
  let past = (at.x - 32.0) / 64.0;
  switch (u32(at.y)) {
    case 44u: { return pack(gfxShadowSoft(map, nearer, vec3<f32>(along, 0.25, 0.5), 0.0)); }
    case 45u: { return pack(gfxShadowSoft(map, nearer, vec3<f32>(along, 0.25, 0.5), 2.0)); }
    case 46u: { return pack(gfxShadowSoft(map, nearer, vec3<f32>(along, 0.25, 0.5), 4.0)); }
    case 47u: { return pack(gfxShadowSoft(map, nearer, vec3<f32>(along, 0.25, 0.5), 8.0)); }
    case 48u: { return pack(gfxShadowSoft(map, nearer, vec3<f32>(0.25, along, 0.5), 4.0)); }
    case 49u: { return pack(gfxShadowSoft(map, nearer, vec3<f32>(past, 0.25, 0.5), 4.0)); }
    case 50u: { return pack(gfxShadowSoft(map, nearer, vec3<f32>(0.25, past, 0.5), 4.0)); }
    case 51u: { return pack(gfxShadowSoft(map, nearer, vec3<f32>(0.25, 0.25, past), 4.0)); }
    case 52u: { return pack(gfxShadowSoft(map, nearer, vec3<f32>(past, 0.875, 0.5), 4.0)); }
    case 53u: { return pack(gfxShadowSoft(map, nearer, vec3<f32>(0.875, past, 0.5), 4.0)); }
    default: { return pack(gfxShadowSoft(map, nearer, vec3<f32>(vec2<f32>(0.25 + 0.375 * along), 0.5), 4.0)); }
  }
}
`

/** Row 55, over all six strings joined. */
const ALL_ROWS: string = `
@fragment fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> {
  return pack(gfxToSrgb(gfxToneAces(vec3<f32>((floor(at.x) - 8.0) / 16.0))).x);
}
`

/** What the light sees: a box over the upper left quarter of the map and one in its lower right corner, both at a depth of 0.3. */
const CASTER_WGSL: string = `
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  var corner = array<vec2<f32>, 6>(vec2<f32>(-1.0, 1.0), vec2<f32>(0.0, 1.0), vec2<f32>(-1.0, 0.0),
    vec2<f32>(-1.0, 0.0), vec2<f32>(0.0, 1.0), vec2<f32>(0.0, 0.0));
  let at = select(corner[i % 6u], corner[i % 6u] * 0.5 + vec2<f32>(1.0, -1.0), i >= 6u);
  return vec4<f32>(at, 0.3, 1.0);
}
`

/** The ids setup declares, at the slots named above. */
const IDS = new Int32Array(10)
/** [0] what `report`'s runApp answered. */
const STATUS = new Int32Array(1)
/** [0] the frames drawn, [1] the frames not ready. */
const STATE = new Float64Array(2)

/** Declares the target, the shadow map and the shaders. */
export const setup = (): void => {
  IDS[FRAME] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  const map = new GfxTargetDesc()
  map.width = MAP_SIDE
  map.height = MAP_SIDE
  map.format = GFX_FORMAT_NONE
  map.depthFormat = GFX_FORMAT_DEPTH32F
  map.sampled = true
  IDS[MAP] = gfxTargetWith(map)
  const caster = new GfxShaderDesc(CASTER_WGSL)
  caster.fragment = ""
  caster.format = GFX_FORMAT_NONE
  caster.depthFormat = GFX_FORMAT_DEPTH32F
  caster.samples = 1
  caster.depthCompare = GFX_COMPARE_LESS
  caster.depthWrite = true
  IDS[CASTER] = gfxShaderFrom(caster)

  IDS[3] = gfxShader(WGSL_TONE + rowsWgsl(0, 2) + TONE_ROWS, GFX_FORMAT_SCENE)
  IDS[4] = gfxShader(WGSL_SRGB + rowsWgsl(2, 4) + SRGB_ROWS, GFX_FORMAT_SCENE)
  IDS[5] = gfxShader(WGSL_NOISE + rowsWgsl(4, 10) + NOISE_ROWS, GFX_FORMAT_SCENE)
  IDS[6] = gfxShader(WGSL_LIGHT + rowsWgsl(10, 30) + LIGHT_ROWS, GFX_FORMAT_SCENE)
  IDS[7] = gfxShader(WGSL_BUMP + rowsWgsl(30, 44) + BUMP_ROWS, GFX_FORMAT_SCENE)
  IDS[SHADOW] = gfxShader(WGSL_SHADOW + rowsWgsl(44, 55) + SHADOW_ROWS, GFX_FORMAT_SCENE)
  const all: string = WGSL_TONE + WGSL_SRGB + WGSL_NOISE + WGSL_LIGHT + WGSL_BUMP + WGSL_SHADOW
  IDS[9] = gfxShader(all + rowsWgsl(55, 56) + ALL_ROWS, GFX_FORMAT_SCENE)
}

/**
 * Stages a black scene. It first counts the last frame when its passes were
 * not drawn.
 *
 * @param alpha the frame's place between two ticks, which nothing here reads
 */
export const draw = (alpha: f64): void => {
  if (STATE[0] >= 1.0 && !gfxPassesReady()) {
    STATE[1] = STATE[1] + FULL
  }
  const batch = new SpriteBatch(new Camera2D(WORLD_W, WORLD_H))
  batch.clear(NONE, NONE, NONE)
  batch.end()
  STATE[0] = STATE[0] + FULL
}

/**
 * Draws the shadow map, then every row, and presents them.
 *
 * @param alpha the frame's place between two ticks, which nothing here reads
 */
export const post = (alpha: f64): void => {
  gfxPass(IDS[MAP], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  gfxDraw(IDS[CASTER], 12)
  gfxPass(IDS[FRAME], GFX_LOAD_CLEAR, NONE, NONE, NONE, FULL)
  for (let s: i32 = FIRST; s < SHADERS_END; s++) {
    if (s === SHADOW) {
      gfxBindDepth(IDS[MAP])
    }
    gfxDraw(IDS[s], 6)
  }
  gfxPassPresent(IDS[FRAME])
}

/**
 * The app for `frames` frames, its hooks set: what `report` runs, and, with
 * the hooks exported by name, what nish/page/gfx calls in a page.
 *
 * @param frames how many frames an offscreen run draws
 * @returns the app, not yet run
 */
const appFor = (frames: i32): App => {
  const app = new App(draw)
  app.offscreen = true
  app.width = WIDTH
  app.height = HEIGHT
  app.frames = frames
  app.presentMode = GFX_PRESENT_FIFO
  app.setup = setup
  app.post = post
  return app
}

/**
 * Starts the app: in a page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => runApp(appFor(5))

/**
 * The counts a page reads once its frames are drawn.
 *
 * @returns the shaders' compile errors, "" for none, then the frames and those
 * not ready
 */
export const counts = (): string => {
  const errors: string[] = []
  for (let s: i32 = CASTER; s < SHADERS_END; s++) {
    errors.push(gfxShaderError(IDS[s]))
  }
  return `error "${errors.join("")}"\nframes ${STATE[0]} unready ${STATE[1]}`
}

/**
 * Runs the app offscreen for `frames` frames and answers the counts, then a
 * line for each row: its 128 numbers, 0 to 65535.
 *
 * @param frames how many frames to draw
 * @returns the lines, or "" when runApp does not answer 0
 */
export const report = (frames: i32): string => {
  const app = appFor(frames)
  STATUS[0] = runApp(app)
  if (STATUS[0] !== 0) {
    return ""
  }
  const pixels = app.pixels
  const lines: string[] = [counts()]
  for (let y: i32 = 0; y < ROWS; y++) {
    const row: string[] = []
    for (let x: i32 = 0; x < WIDTH; x++) {
      const at: i32 = (y * WIDTH + x) * 4
      if (at + 1 < toI32(pixels.length)) {
        row.push(`${toI32(pixels[at]) * 256 + toI32(pixels[at + 1])}`)
      }
    }
    lines.push(row.join(" "))
  }
  return lines.join("\n")
}

/**
 * What the last `report`'s runApp answered.
 *
 * @returns runApp's status
 */
export const status = (): i32 => STATUS[0]
