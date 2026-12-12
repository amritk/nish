// The raymarch scene (WP89 S14): a courtyard of stepped pavilions over a
// mirrored floor, every pixel a ray marched through one signed-distance
// function in one fragment shader. The architecture repeats every 8 units
// in x and z: an arcaded wall along each axis, four rounded pillars at every
// crossing holding a roof, a smaller tier on it and a gilded ball on top,
// each crossing's height from an integer hash of its cell. Smooth minimums
// fillet the pillars and the walls into the floor and the roof onto its
// pillars. A sun that circles with the clock lights it, with soft shadows,
// five samples of ambient occlusion, reflections off the floor, distance
// fog and a filmic tone curve; the alpha it writes is the ray's distance
// over FAR, 1 for the sky.
//
// A frame is one 64-byte uniform write and one draw of three vertices. The
// camera flies a closed Catmull-Rom spline through the arches and over the
// roofs; a mouse drag or a touch turns the view and lets it ease back on
// release. Keys 1 to 4 pick a preset of march steps, shadow samples and
// reflection bounces. Every number the frame reads lives in this module's
// typed arrays, so a step and a frame allocate nothing.
//
// raymarch.ts runs it on the demo harness; tests/gfx/raymarch-page.ts draws
// it in a page for tests/gfx/checks/raymarch.js.
// smoke: skip the module has no main; raymarch.ts links it, and tests/gfx.js runs that
import { GfxInput } from "nish/gfx/input"
import {
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_TARGET_SCENE,
  gfxDraw,
  gfxPass,
  gfxPassHeight,
  gfxPassScale,
  gfxPassWidth,
  gfxShader,
  gfxUniform,
} from "nish/gfx/pass"
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_CHAR,
  MOUSE_LEFT,
} from "nish/term"

/**
 * The scene's WGSL. u[0] is the drawn size, the camera's bank and tan of
 * half the vertical field of view; u[1] the camera and the march steps;
 * u[2] where it looks and the shadow samples; u[3] the sun's direction and
 * the bounces.
 * Every loop has a constant bound and breaks on its uniform count, and the
 * shader samples no texture, so nothing sits in non-uniform control flow.
 */
export const RAYMARCH_WGSL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
const FAR: f32 = 80.0;
const CELL: f32 = 8.0;
fn hash(c: vec2<f32>) -> f32 {
  var v = bitcast<vec2<u32>>(vec2<i32>(c));
  v = v * 1664525u + vec2<u32>(1013904223u);
  v.x = v.x + v.y * 1664525u;
  v.y = v.y + v.x * 1664525u;
  v = v ^ (v >> vec2<u32>(16u));
  v.x = v.x + v.y * 1664525u;
  v.y = v.y + v.x * 1664525u;
  v = v ^ (v >> vec2<u32>(16u));
  return f32(v.x >> 8u) / 16777216.0;
}
fn smin(a: f32, b: f32, k: f32) -> f32 {
  let h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
fn box3(p: vec3<f32>, b: vec3<f32>) -> f32 {
  let q = abs(p) - b;
  return length(max(q, vec3<f32>(0.0))) + min(max(q.x, max(q.y, q.z)), 0.0);
}
fn box2(p: vec2<f32>, b: vec2<f32>) -> f32 {
  let q = abs(p) - b;
  return length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0);
}
// A wall along one axis: 'along' runs with it, 'across' through it. Its
// arches open every 4 units, at the crossings and halfway between them.
fn arcade(along: f32, across: f32, y: f32) -> f32 {
  let wall = box3(vec3<f32>(0.0, y - 1.2, across), vec3<f32>(1.0e3, 1.2, 0.45));
  let a = abs(abs(along) - 2.0) - 2.0;
  let arch = min(length(vec2<f32>(a, y - 1.0)) - 1.1, box2(vec2<f32>(a, y), vec2<f32>(1.1, 1.0)));
  return max(wall, -arch);
}
// The crossing's height: its roof stands 2.6 to 5.6 high.
fn height(cell: vec2<f32>) -> f32 {
  return 2.6 + 3.0 * hash(cell);
}
// The distance to the scene, the material (0 floor, 1 stone, 2 gilt) and
// the distance to the gilt alone, which the march keeps the least of for
// the gilt's glow; every other caller reads .x or .xy.
fn map(p: vec3<f32>) -> vec3<f32> {
  let cell = floor((p.xz + vec2<f32>(CELL * 0.5)) / CELL);
  let l = p.xz - cell * CELL;
  let h = height(cell);
  let c = abs(l) - vec2<f32>(2.5);
  let pillars = box3(vec3<f32>(c.x, p.y - h * 0.5, c.y), vec3<f32>(0.3, h * 0.5, 0.3)) - 0.06;
  let roof = box3(vec3<f32>(l.x, p.y - h, l.y), vec3<f32>(3.0, 0.22, 3.0)) - 0.04;
  let tier = box3(vec3<f32>(l.x, p.y - h - 0.6, l.y), vec3<f32>(1.9, 0.38, 1.9)) - 0.04;
  let walls = min(arcade(l.x, l.y, p.y), arcade(l.y, l.x, p.y));
  var stone = smin(pillars, roof, 0.35);
  stone = smin(stone, tier, 0.25);
  stone = min(stone, walls);
  stone = smin(stone, p.y, 0.3);
  let ball = length(vec3<f32>(l.x, p.y - h - 1.45, l.y)) - 0.45;
  let ground = p.y;
  var d = vec3<f32>(stone, 1.0, ball);
  if (ground < d.x + 0.002) {
    d = vec3<f32>(ground, 0.0, ball);
  }
  if (ball < d.x) {
    d = vec3<f32>(ball, 2.0, ball);
  }
  return d;
}
// How far a step from 'p' may go: map sees only p's own cell, and a
// neighbour's roof stands a unit past the edge, so no step crosses further.
fn edge(p: vec3<f32>) -> f32 {
  let l = abs(p.xz - floor((p.xz + vec2<f32>(CELL * 0.5)) / CELL) * CELL);
  return CELL * 0.5 - max(l.x, l.y) + 0.9;
}
fn normal(p: vec3<f32>) -> vec3<f32> {
  let e = vec2<f32>(0.0015, -0.0015);
  return normalize(
    e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x +
    e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
}
// The ray's distance to its first hit, that hit's material and the nearest
// the ray passed to the gilt on its way, one min a step; a distance below 0
// for no hit within FAR or the steps.
fn march(ro: vec3<f32>, rd: vec3<f32>, steps: i32) -> vec3<f32> {
  var t = 0.02;
  var near = 1.0e3;
  for (var i = 0; i < 256; i = i + 1) {
    if (i >= steps) {
      break;
    }
    let q = ro + rd * t;
    let h = map(q);
    near = min(near, h.z);
    if (h.x < 0.0008 * t) {
      return vec3<f32>(t, h.y, near);
    }
    t = t + min(h.x, edge(q)) * 0.85;
    if (t > FAR) {
      break;
    }
  }
  return vec3<f32>(-1.0, 0.0, near);
}
fn shadow(ro: vec3<f32>, rd: vec3<f32>, samples: i32) -> f32 {
  var lit = 1.0;
  var t = 0.1;
  var last = 1.0e3;
  for (var i = 0; i < 64; i = i + 1) {
    if (i >= samples) {
      break;
    }
    let q = ro + rd * t;
    let h = min(map(q).x, edge(q));
    // The nearest the ray passed between this sample and the last, from the
    // two spheres' crossing, so the penumbra does not band with the step.
    let y = h * h / (2.0 * last);
    let d = sqrt(max(h * h - y * y, 0.0));
    lit = min(lit, 6.0 * d / max(t - y, 1.0e-4));
    last = max(h, 1.0e-4);
    t = t + clamp(h, 0.02, 0.15 + 0.08 * t);
    if (lit < 0.002 || t > 30.0) {
      break;
    }
  }
  return clamp(lit, 0.0, 1.0);
}
fn occlusion(p: vec3<f32>, n: vec3<f32>) -> f32 {
  var occ = 0.0;
  var weight = 1.0;
  for (var i = 0; i < 5; i = i + 1) {
    let h = 0.03 + 0.11 * f32(i);
    occ = occ + (h - map(p + n * h).x) * weight;
    weight = weight * 0.8;
  }
  return clamp(1.0 - 2.2 * occ, 0.0, 1.0);
}
// The sky: a warm horizon under a blue zenith, the horizon warmer toward
// the sun, then the sun's disc, a tight glow round it and a wide halo.
fn sky(rd: vec3<f32>, sun: vec3<f32>) -> vec3<f32> {
  let up = clamp(rd.y, 0.0, 1.0);
  let s = max(dot(rd, sun), 0.0);
  let horizon = mix(vec3<f32>(0.80, 0.80, 0.80), vec3<f32>(1.0, 0.80, 0.62), s * s);
  var c = mix(horizon, vec3<f32>(0.26, 0.42, 0.74), sqrt(up));
  let s4 = s * s * s * s;
  let s16 = s4 * s4 * s4 * s4;
  let s128 = pow(s, 128.0);
  c = c + vec3<f32>(1.0, 0.74, 0.46) * (0.22 * s4 + 0.35 * s16) + vec3<f32>(1.0, 0.86, 0.64) * 1.2 * s128;
  c = c + vec3<f32>(1.0, 0.90, 0.75) * 8.0 * smoothstep(0.9975, 0.9990, s);
  return c;
}
// The fog's colour along 'rd': the sky's horizon, lit golden toward the sun.
fn haze(rd: vec3<f32>, sun: vec3<f32>) -> vec3<f32> {
  let s = max(dot(rd, sun), 0.0);
  let s2 = s * s;
  return mix(vec3<f32>(0.66, 0.70, 0.76), vec3<f32>(1.25, 0.92, 0.62), s2 * s2 * 0.85 + 0.1);
}
// A hit's colour: sun, sky and bounce light over the material, then fog.
fn shade(p: vec3<f32>, n: vec3<f32>, rd: vec3<f32>, m: f32, t: f32, sun: vec3<f32>, samples: i32) -> vec3<f32> {
  var albedo = vec3<f32>(0.70, 0.62, 0.52);
  var shine = 0.15;
  if (m < 0.5) {
    let g = abs(fract(p.xz * 0.5) - vec2<f32>(0.5));
    let seam = smoothstep(0.47, 0.49, max(g.x, g.y));
    albedo = mix(vec3<f32>(0.16, 0.17, 0.21), vec3<f32>(0.06, 0.06, 0.08), seam);
    shine = 0.6;
  } else if (m < 1.5) {
    let cell = floor((p.xz + vec2<f32>(CELL * 0.5)) / CELL);
    albedo = albedo * (0.82 + 0.18 * hash(cell + vec2<f32>(17.0, 5.0)));
  } else {
    albedo = vec3<f32>(0.95, 0.66, 0.22);
    shine = 0.9;
  }
  let lit = max(dot(n, sun), 0.0);
  var sunlight = 0.0;
  if (lit > 0.0) {
    sunlight = lit * shadow(p + n * 0.03, sun, samples);
  }
  let ao = occlusion(p, n);
  let skylight = (0.5 + 0.5 * n.y) * ao;
  let bounce = clamp(-n.y * 0.5 + 0.5, 0.0, 1.0) * ao * clamp(1.0 - p.y * 0.2, 0.0, 1.0);
  // sun - rd is zero only looking straight back at the sun: kept off zero.
  let toward = sun - rd;
  let halfway = toward * inverseSqrt(max(dot(toward, toward), 1.0e-8));
  let spec = pow(max(dot(n, halfway), 1.0e-4), 48.0) * sunlight * shine;
  var c = albedo * (vec3<f32>(2.6, 2.2, 1.7) * sunlight + vec3<f32>(0.28, 0.36, 0.52) * skylight +
    vec3<f32>(0.20, 0.15, 0.10) * bounce) + vec3<f32>(2.0, 1.7, 1.3) * spec;
  let fog = 1.0 - exp(-0.0012 * t * t);
  // Height fog, thickest at the floor and thinning a unit up: its density
  // integrated along the ray from where it started, 'p' less t along rd.
  let y0 = max(p.y - rd.y * t, 0.0);
  let dy = rd.y * t;
  let along = select(1.0, (1.0 - exp(-dy)) / dy, abs(dy) > 1.0e-3);
  let low = 1.0 - exp(-0.035 * exp(-y0) * t * along);
  let thick = 1.0 - (1.0 - fog) * (1.0 - low);
  return mix(c, haze(rd, sun), thick);
}
// The filmic curve, then the grade: shadows toward teal and highlights
// toward warm, a vignette from 'uv', the pixel over the drawn size, and a
// dither of under one 8-bit step from the pixel 'p', so the sky's gradient
// does not band. The alpha the fragment writes is not touched.
fn tone(x: vec3<f32>, uv: vec2<f32>, p: vec2<f32>) -> vec3<f32> {
  let y = max(x, vec3<f32>(0.0));
  var c = clamp((y * (2.51 * y + 0.03)) / (y * (2.43 * y + 0.59) + 0.14), vec3<f32>(0.0), vec3<f32>(1.0));
  let l = dot(c, vec3<f32>(0.2126, 0.7152, 0.0722));
  c = c * mix(vec3<f32>(0.90, 1.0, 1.08), vec3<f32>(1.07, 1.0, 0.90), smoothstep(0.1, 0.8, l));
  let v = 16.0 * uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y);
  c = c * (0.62 + 0.38 * pow(clamp(v, 0.0, 1.0), 0.3));
  let noise = fract(52.9829189 * fract(dot(p, vec2<f32>(0.06711056, 0.00583715))));
  return clamp(c + vec3<f32>((noise - 0.5) / 255.0), vec3<f32>(0.0), vec3<f32>(1.0));
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let size = u[0].xy;
  let ndc = vec2<f32>(2.0 * p.x / size.x - 1.0, 1.0 - 2.0 * p.y / size.y);
  let forward = normalize(u[2].xyz);
  let level = normalize(cross(forward, vec3<f32>(0.0, 1.0, 0.0)));
  let roll = u[0].z;
  let right = level * cos(roll) + cross(level, forward) * sin(roll);
  let up = cross(right, forward);
  let lens = u[0].w;
  var rd = normalize(forward + right * (ndc.x * lens * size.x / size.y) + up * (ndc.y * lens));
  var ro = u[1].xyz;
  let steps = i32(u[1].w);
  let samples = i32(u[2].w);
  let bounces = i32(u[3].w);
  let sun = normalize(u[3].xyz);
  var c = vec3<f32>(0.0);
  var mask = vec3<f32>(1.0);
  var depth = 1.0;
  var glow = 0.0;
  for (var b = 0; b < 3; b = b + 1) {
    let hit = march(ro, rd, select(steps / 2, steps, b == 0));
    // The gilt's glow: brightest where the ray grazed a ball, faded by
    // what the bounce keeps.
    glow = glow + mask.g * exp(-5.0 * max(hit.z, 0.0));
    if (hit.x < 0.0) {
      c = c + mask * sky(rd, sun);
      break;
    }
    if (b == 0) {
      depth = clamp(hit.x / FAR, 0.0, 1.0);
    }
    let q = ro + rd * hit.x;
    let n = normal(q);
    let lit = shade(q, n, rd, hit.y, hit.x, sun, select(samples / 2, samples, b == 0));
    // Stone is matte; the floor and the gilt mirror, more at a glance.
    let facing = 1.0 - clamp(dot(-rd, n), 0.0, 1.0);
    let f2 = facing * facing;
    let base = select(select(0.0, 0.45, hit.y > 1.5), 0.3, hit.y < 0.5);
    let fade = exp(-0.0012 * hit.x * hit.x);
    let mirror = select(0.0, (base + (1.0 - base) * f2 * f2 * facing) * fade, b < bounces && base > 0.0);
    c = c + mask * lit * (1.0 - mirror);
    mask = mask * mirror;
    if (mirror <= 0.0) {
      break;
    }
    ro = q + n * 0.02;
    rd = reflect(rd, n);
  }
  c = c + vec3<f32>(1.0, 0.62, 0.22) * 0.28 * glow;
  return vec4<f32>(tone(c, p.xy / size, p.xy), depth);
}
`

// The camera's spline: 13 points, x y z each, a closed loop that skims the
// mirrored floor through the arches, climbs, glides slowly over the roofs
// and dives back down. SEGMENTS holds the seconds each segment from point i
// to i + 1 takes, so the low pass is quick and the roofs are slow.
const PATH = new Float64Array(39)
const SEGMENTS = new Float64Array(13)
const POINTS: i32 = 13

// How far the camera banks into a turn, in radians per radian the path
// turns over the next segment, and the most it banks either way.
const BANK: f64 = 0.55
const BANK_LIMIT: f64 = 0.4

// The presets keys 1 to 4 pick: march steps, shadow samples, bounces.
const PRESETS = new Float64Array(12)

// The view's state: [0] the preset's key, 1 to 4, or 0 before one is
// picked, which draws DEFAULT_PRESET; [1] yaw and [2] pitch the player added,
// [3] whether a drag holds them, [4] and [5] the last pointer pixel.
const VIEW = new Float64Array(6)

// The preset drawn until one is picked.
const DEFAULT_PRESET: i32 = 3

// Tan of half the vertical field of view, 60 degrees.
const LENS: f64 = 0.5773502691896257

// How far the view tips up or down, in radians.
const PITCH_LIMIT: f64 = 1.2

// Scratch for a spline sample, x y z.
const AT = new Float64Array(3)

// What each input path did, counted in the branch that does it, for
// raymarch.ts's --held: [0] the keys that picked a preset, [1] the left
// presses that started a mouse drag, [2] the steps a touch drove the view.
const COUNTS = new Float64Array(3)

/** The keys that picked a preset, for raymarchCount. */
export const RAYMARCH_KEY_PICKS: i32 = 0

/** The left presses that started a mouse drag, for raymarchCount. */
export const RAYMARCH_MOUSE_DRAGS: i32 = 1

/** The steps a touch drove the view in, for raymarchCount. */
export const RAYMARCH_TOUCH_STEPS: i32 = 2

// The frame's sixteen uniforms, written by raymarchCamera.
const UNIFORMS = new Float64Array(16)

// The scene's shader id, from raymarchSetup.
const SHADER = new Int32Array(1)

/** Point `i` of the spline at `x`, `y`, `z`, the segment from it to the next taking `seconds`. */
const pathPoint = (i: i32, x: f64, y: f64, z: f64, seconds: f64): void => {
  PATH[i * 3] = x
  PATH[i * 3 + 1] = y
  PATH[i * 3 + 2] = z
  SEGMENTS[i] = seconds
}

/** Preset `i`, 0 to 3: `steps` march steps, `samples` shadow samples, `bounces` reflections. */
const preset = (i: i32, steps: f64, samples: f64, bounces: f64): void => {
  PRESETS[i * 3] = steps
  PRESETS[i * 3 + 1] = samples
  PRESETS[i * 3 + 2] = bounces
}

/** Point `i` of the loop, `axis` 0 to 2, wrapping. */
const point = (i: f64, axis: f64): f64 => {
  const n: f64 = toF64(POINTS)
  const k: f64 = i - Math.floor(i / n) * n
  const at: i32 = toI32(k * 3.0 + axis)
  return at >= 0 && at < PATH.length ? PATH[at] : 0.0
}

/** `a` held within PITCH_LIMIT either way. */
const clampPitch = (a: f64): f64 => Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, a))

/** The spline at `s` segments along the loop into AT. */
const splineAt = (s: f64): void => {
  const i: f64 = Math.floor(s)
  const f: f64 = s - i
  const f2: f64 = f * f
  const f3: f64 = f2 * f
  for (let axis: i32 = 0; axis < 3; axis++) {
    const p0: f64 = point(i - 1.0, toF64(axis))
    const p1: f64 = point(i, toF64(axis))
    const p2: f64 = point(i + 1.0, toF64(axis))
    const p3: f64 = point(i + 2.0, toF64(axis))
    const v: f64 =
      2.0 * p1 +
      (p2 - p0) * f +
      (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * f2 +
      (3.0 * p1 - p0 - 3.0 * p2 + p3) * f3
    AT[axis] = v * 0.5
  }
}

/** Where the clock at `seconds` stands on the loop, in segments from point 0 (the corridor's start): each segment takes its SEGMENTS seconds. */
const segmentAt = (seconds: f64): f64 => {
  let loop: f64 = 0.0
  for (let i: i32 = 0; i < POINTS; i++) {
    loop = loop + SEGMENTS[i]
  }
  if (!(loop > 0.0)) {
    return 0.0
  }
  let left: f64 = seconds - Math.floor(seconds / loop) * loop
  for (let at: i32 = 0; at < POINTS; at++) {
    const take: f64 = SEGMENTS[at]
    if (left < take) {
      return toF64(at) + left / take
    }
    left = left - take
  }
  return 0.0
}

/** The heading, about y, of the chord from the spline at `s` to `s + 0.4`; AT holds the spline at `s + 0.4` after. */
const headingAt = (s: f64): f64 => {
  splineAt(s)
  const x: f64 = AT[0]
  const z: f64 = AT[2]
  splineAt(s + 0.4)
  return Math.atan2(AT[2] - z, AT[0] - x)
}

/** `a` wrapped into -pi to pi. */
const wrapAngle = (a: f64): f64 => a - Math.round(a / (2.0 * Math.PI)) * 2.0 * Math.PI

/** Field `field` of the preset drawn: 0 the march steps, 1 the shadow samples, 2 the bounces. */
const presetField = (field: i32): f64 => {
  const at: i32 = toI32((toF64(raymarchPreset()) - 1.0) * 3.0 + toF64(field))
  return at >= 0 && at < PRESETS.length ? PRESETS[at] : 0.0
}

/**
 * Makes the scene's shader; call it from the app's setup.
 *
 * @returns the shader's id
 */
export const raymarchSetup = (): i32 => {
  pathPoint(0, 4.0, 0.9, -13.0, 2.0)
  pathPoint(1, 4.0, 0.5, -8.0, 2.0)
  pathPoint(2, 4.2, 0.45, -4.0, 2.0)
  pathPoint(3, 4.0, 0.55, 0.0, 2.4)
  pathPoint(4, 4.0, 1.6, 4.0, 3.0)
  pathPoint(5, 4.0, 8.5, 12.0, 5.0)
  pathPoint(6, 20.0, 9.5, 12.0, 5.0)
  pathPoint(7, 20.0, 9.0, -4.0, 3.0)
  pathPoint(8, 20.0, 1.2, -12.0, 2.6)
  pathPoint(9, 16.0, 1.0, -12.0, 2.4)
  pathPoint(10, 12.0, 1.1, -12.0, 2.4)
  pathPoint(11, 8.0, 1.0, -12.0, 2.2)
  pathPoint(12, 5.0, 1.0, -13.5, 2.0)
  preset(0, 48.0, 8.0, 0.0)
  preset(1, 80.0, 16.0, 1.0)
  preset(2, 128.0, 24.0, 1.0)
  preset(3, 200.0, 48.0, 2.0)
  SHADER[0] = gfxShader(RAYMARCH_WGSL, GFX_FORMAT_SCENE)
  return SHADER[0]
}

/**
 * The preset drawn, 1 to 4.
 *
 * @returns the preset's key
 */
export const raymarchPreset = (): i32 => (VIEW[0] > 0.0 ? toI32(VIEW[0]) : DEFAULT_PRESET)

/**
 * Picks preset `n`, 1 to 4; any other number is ignored.
 *
 * @param n the preset's key
 */
export const raymarchPick = (n: i32): void => {
  if (n >= 1 && n <= 4) {
    VIEW[0] = toF64(n)
  }
}

/**
 * A step's input: keys 1 to 4 pick a preset, and a left-button drag or the
 * first touch turns the view, which eases back once it is let go.
 *
 * @param input the step's input
 */
export const raymarchInput = (input: GfxInput): void => {
  const events = input.step.events
  for (let i: i32 = 0; i < events.length; i++) {
    const e = events[i]
    if (
      e.type === EVENT_KEY &&
      e.action === ACTION_PRESS &&
      e.key === KEY_CHAR &&
      e.code >= 49 &&
      e.code <= 52
    ) {
      VIEW[0] = toF64(e.code) - 48.0
      COUNTS[RAYMARCH_KEY_PICKS] = COUNTS[RAYMARCH_KEY_PICKS] + 1.0
    }
    if (e.type === EVENT_MOUSE && e.button === MOUSE_LEFT && e.action === ACTION_PRESS) {
      VIEW[3] = 1.0
      COUNTS[RAYMARCH_MOUSE_DRAGS] = COUNTS[RAYMARCH_MOUSE_DRAGS] + 1.0
      VIEW[4] = toF64(input.mouseX)
      VIEW[5] = toF64(input.mouseY)
    }
    if (e.type === EVENT_MOUSE && e.action === ACTION_RELEASE) {
      VIEW[3] = 0.0
    }
    if (e.type === EVENT_MOUSE && e.action === ACTION_MOVE && VIEW[3] > 0.0) {
      VIEW[1] = VIEW[1] + (toF64(input.mouseX) - VIEW[4]) * 0.006
      VIEW[2] = clampPitch(VIEW[2] - (toF64(input.mouseY) - VIEW[5]) * 0.006)
      VIEW[4] = toF64(input.mouseX)
      VIEW[5] = toF64(input.mouseY)
    }
  }
  const touch = input.touch(0)
  if (touch !== null && touch.down) {
    if (VIEW[3] < 2.0) {
      VIEW[3] = 2.0
    } else {
      COUNTS[RAYMARCH_TOUCH_STEPS] = COUNTS[RAYMARCH_TOUCH_STEPS] + 1.0
      VIEW[1] = VIEW[1] + (toF64(touch.x) - VIEW[4]) * 0.006
      VIEW[2] = clampPitch(VIEW[2] - (toF64(touch.y) - VIEW[5]) * 0.006)
    }
    VIEW[4] = toF64(touch.x)
    VIEW[5] = toF64(touch.y)
  } else if (VIEW[3] >= 2.0) {
    VIEW[3] = 0.0
  }
  if (VIEW[3] === 0.0) {
    VIEW[1] = VIEW[1] * 0.96
    VIEW[2] = VIEW[2] * 0.96
  }
}

/**
 * How often one input path ran, counted in the branch that runs it since
 * the program started.
 *
 * @param path RAYMARCH_KEY_PICKS, RAYMARCH_MOUSE_DRAGS or RAYMARCH_TOUCH_STEPS
 * @returns the count, or 0 for any other path
 */
export const raymarchCount = (path: i32): f64 => (path >= 0 && path < COUNTS.length ? COUNTS[path] : 0.0)

/**
 * Sets the frame's uniforms for the clock at `seconds`: the camera on the
 * spline looking along it, turned by the player's drag, the sun circling,
 * and the preset's counts.
 *
 * @param seconds the clock
 */
export const raymarchCamera = (seconds: f64): void => {
  const s: f64 = segmentAt(seconds)
  // The bank: the turn from this chord's heading to the next one's. A
  // heading that grows turns toward the screen's right, so the camera rolls
  // its right side down into it.
  const turn: f64 = wrapAngle(headingAt(s + 0.4) - headingAt(s))
  const roll: f64 = Math.max(-BANK_LIMIT, Math.min(BANK_LIMIT, -turn * BANK))
  splineAt(s + 0.4)
  const ax: f64 = AT[0]
  const ay: f64 = AT[1]
  const az: f64 = AT[2]
  splineAt(s)
  let fx: f64 = ax - AT[0]
  let fy: f64 = (ay - AT[1]) * 0.5
  let fz: f64 = az - AT[2]
  const len: f64 = Math.sqrt(fx * fx + fy * fy + fz * fz)
  const inv: f64 = len > 1.0e-6 ? 1.0 / len : 0.0
  fx = fx * inv
  fy = fy * inv
  fz = fz * inv
  // The player's turn: yaw about y, then pitch toward up.
  const yaw: f64 = Math.atan2(fz, fx) + VIEW[1]
  const pitch: f64 = clampPitch(Math.atan2(fy, Math.sqrt(fx * fx + fz * fz)) + VIEW[2])
  const flat: f64 = Math.cos(pitch)
  const sunAngle: f64 = seconds * 0.11 + 0.7
  UNIFORMS[2] = roll
  UNIFORMS[3] = LENS
  UNIFORMS[4] = AT[0]
  UNIFORMS[5] = AT[1]
  UNIFORMS[6] = AT[2]
  UNIFORMS[7] = presetField(0)
  UNIFORMS[8] = Math.cos(yaw) * flat
  UNIFORMS[9] = Math.sin(pitch)
  UNIFORMS[10] = Math.sin(yaw) * flat
  UNIFORMS[11] = presetField(1)
  UNIFORMS[12] = Math.cos(sunAngle) * 0.62
  UNIFORMS[13] = Math.sin(seconds * 0.07) * 0.2 + 0.55
  UNIFORMS[14] = Math.sin(sunAngle) * 0.62
  UNIFORMS[15] = presetField(2)
}

/**
 * Draws the scene into the scene target: one uniform write of the drawn
 * size, the part of the target the pass scale keeps, and the camera
 * raymarchCamera set, then one draw of three vertices.
 */
export const raymarchDraw = (): void => {
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  const scale: f64 = gfxPassScale()
  const w: f64 = Math.floor(toF64(gfxPassWidth()) * scale)
  const h: f64 = Math.floor(toF64(gfxPassHeight()) * scale)
  UNIFORMS[0] = w > 1.0 ? w : 1.0
  UNIFORMS[1] = h > 1.0 ? h : 1.0
  // A tall target widens the lens, so it sees across what a wide one sees
  // from top to bottom.
  const aspect: f64 = UNIFORMS[0] / UNIFORMS[1]
  UNIFORMS[3] = aspect < 1.0 ? LENS / aspect : LENS
  for (let i: i32 = 0; i < 16; i++) {
    gfxUniform(i, UNIFORMS[i])
  }
  gfxDraw(SHADER[0], 3)
}
