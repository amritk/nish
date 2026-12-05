// The particles demo's GPU half (WP89 S15): the WGSL that seeds, steps and
// draws the particles, the layout of the 16 floats each dispatch and draw
// reads, and the attractors' orbits the CPU writes into them. The demo,
// examples/gfx/demos/particles.ts, runs it every frame, and
// tests/gfx/particles-step.ts runs the same kernels on 1,024 particles
// and compares them with tests/gfx/particles-reference.ts, the same
// step written in Nish.
//
// A particle is 32 bytes, two vec4<f32>: pos (x, y, layer, 1) and vel
// (vx, vy, 0, 0). The field is the curl of a two-octave gradient noise that
// drifts with time, plus three attractors on orbits and, while the pointer is
// held, a fourth at the pointer. Every lattice value comes from an integer
// hash, so the GPU and the reference agree on it exactly; the noise repeats
// every 256 cells, so the drift wraps at 256 with no seam.
//
// The attractor mode maps every particle through a Clifford map each frame,
//   x' = sin(a y) + c cos(a x),  y' = sin(b x) + d cos(b y),
// in units scaled by S so the attractor fills the unit square. The parameters
// morph through ATTRACT_PRESETS presets, and 1 particle in 128, picked by a
// hash of its index and the frame, respawns at random each frame, so an orbit
// that collapses refills. vel holds the jump, which the draw colours by.
//
// The default draw splats: one dispatch clears a u32 sum per channel per
// pixel, and a second adds each particle's colour, scaled by splatScale and
// rounded, into its pixel's sums with atomicAdd. Integer adds commute, so the
// sums do not depend on the order the invocations run in, and the scale keeps
// count particles of weight at most 1 on one pixel within 2^32 - 1. The
// fragment pass then reads the sums back and tone-maps them. The sprite draw,
// one quad a particle, stays behind --draw sprites.

// The invocations in one workgroup, as the kernels' @workgroup_size says.
export const PARTICLE_GROUP: i32 = 256
// The bytes one particle takes: pos and vel, two vec4<f32>.
export const PARTICLE_BYTES: i32 = 32
// The floats one particle takes.
export const PARTICLE_FLOATS: i32 = 8
// The noise's period in lattice cells; the drift wraps here.
export const NOISE_PERIOD: f64 = 256.0
// The drift of the noise, in lattice cells per second.
export const NOISE_DRIFT: f64 = 0.15
// The attractors that orbit the field, besides the pointer's.
export const ATTRACTORS: i32 = 3

// The field's constants, shared by the WGSL below and the Nish reference:
// the noise's lattice cells per unit of space, the flow speed the curl sets,
// how fast a particle's velocity relaxes to it, the attractors' softening,
// and the spring that pulls a particle past radius 1 back in.
export const FIELD_FREQ: f64 = 1.75
export const FIELD_FLOW: f64 = 0.35
export const FIELD_DRAG: f64 = 1.5
export const FIELD_SOFT: f64 = 0.04
export const FIELD_CONFINE: f64 = 3.0

// The attractor mode's presets, the seconds each is held, and the share of the
// hold at its end spent morphing to the next.
export const ATTRACT_PRESETS: i32 = 5
export const ATTRACT_HOLD: f64 = 10.0
export const ATTRACT_MORPH: f64 = 0.3
// The frame counter wraps here, well inside an f32's exact integers.
export const ATTRACT_FRAMES: i32 = 1048576

/**
 * The compute kernels' WGSL. Group 0 is binding 0, the particles (read_write), and
 * binding 8, the 16 floats of this dispatch:
 *   u[0] = (dt, drift, count, pointer pull)
 *   u[1] = (pointer x, pointer y, seed, unused)
 *   u[2] = (attractor 0 x, y, attractor 1 x, y)
 *   u[3] = (attractor 2 x, y, attractor pull, unused)
 * `seed` fills particles [0, count) from the seed alone; `step` moves them by
 * one dt. `attract` reads its own layout:
 *   u[0] = (scale S, frame, count, unused)
 *   u[1] = (a, b, c, d)
 * and maps each particle once through the Clifford map.
 */
export const particleComputeWgsl = (): string => `
struct Particle { pos: vec4<f32>, vel: vec4<f32> }
@group(0) @binding(0) var<storage, read_write> particles: array<Particle>;
@group(0) @binding(8) var<uniform> u: array<vec4<f32>, 4>;

const FREQ: f32 = ${FIELD_FREQ};
const FLOW: f32 = ${FIELD_FLOW};
const DRAG: f32 = ${FIELD_DRAG};
const SOFT: f32 = ${FIELD_SOFT};
const CONFINE: f32 = ${FIELD_CONFINE};

// A 32-bit integer hash: xor-shifts and two odd multiplies.
fn hash(x: u32) -> u32 {
  var h = x;
  h = h ^ (h >> 16u);
  h = h * 0x7feb352du;
  h = h ^ (h >> 15u);
  h = h * 0x846ca68bu;
  h = h ^ (h >> 16u);
  return h;
}

// The top 24 bits of a hash as a float in [0, 1), exactly.
fn unit(h: u32) -> f32 {
  return f32(h >> 8u) * (1.0 / 16777216.0);
}

// The gradient at a lattice corner, each component in [-1, 1).
fn corner(ix: i32, iy: i32) -> vec2<f32> {
  let x = bitcast<u32>(ix) & 255u;
  let y = bitcast<u32>(iy) & 255u;
  let h = hash(x + hash(y));
  return vec2<f32>(f32(h & 0xffffu), f32(h >> 16u)) * (1.0 / 32768.0) - 1.0;
}

// Gradient noise at q and its derivative: (dn/dx, dn/dy).
fn noiseGrad(q: vec2<f32>) -> vec2<f32> {
  let c = floor(q);
  let ix = i32(c.x);
  let iy = i32(c.y);
  let f = q - c;
  let g00 = corner(ix, iy);
  let g10 = corner(ix + 1, iy);
  let g01 = corner(ix, iy + 1);
  let g11 = corner(ix + 1, iy + 1);
  let n00 = g00.x * f.x + g00.y * f.y;
  let n10 = g10.x * (f.x - 1.0) + g10.y * f.y;
  let n01 = g01.x * f.x + g01.y * (f.y - 1.0);
  let n11 = g11.x * (f.x - 1.0) + g11.y * (f.y - 1.0);
  let ux = f.x * f.x * f.x * (f.x * (f.x * 6.0 - 15.0) + 10.0);
  let uy = f.y * f.y * f.y * (f.y * (f.y * 6.0 - 15.0) + 10.0);
  let dux = 30.0 * f.x * f.x * (f.x * (f.x - 2.0) + 1.0);
  let duy = 30.0 * f.y * f.y * (f.y * (f.y - 2.0) + 1.0);
  let n0 = n00 + ux * (n10 - n00);
  let n1 = n01 + ux * (n11 - n01);
  let dx0 = g00.x + ux * (g10.x - g00.x) + dux * (n10 - n00);
  let dx1 = g01.x + ux * (g11.x - g01.x) + dux * (n11 - n01);
  let dy0 = g00.y + ux * (g10.y - g00.y);
  let dy1 = g01.y + ux * (g11.y - g01.y);
  let dx = dx0 + uy * (dx1 - dx0);
  let dy = dy0 + uy * (dy1 - dy0) + duy * (n1 - n0);
  return vec2<f32>(dx, dy);
}

// The pull of an attractor at a on a particle at p, softened near it.
fn pull(a: vec2<f32>, p: vec2<f32>, strength: f32) -> vec2<f32> {
  let d = a - p;
  let r2 = d.x * d.x + d.y * d.y + SOFT;
  let s = inverseSqrt(r2);
  return d * (strength * s * s * s);
}

@compute @workgroup_size(${PARTICLE_GROUP})
fn seed(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  if (i >= u32(u[0].z)) {
    return;
  }
  let h = hash(i ^ hash(u32(u[1].z)));
  let a = hash(h);
  let b = hash(a);
  let x = unit(h) * 1.8 - 0.9;
  let y = unit(a) * 1.8 - 0.9;
  particles[i] = Particle(vec4<f32>(x, y, unit(b), 1.0), vec4<f32>(0.0, 0.0, 0.0, 0.0));
}

@compute @workgroup_size(${PARTICLE_GROUP})
fn step(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  if (i >= u32(u[0].z)) {
    return;
  }
  let dt = u[0].x;
  let drift = u[0].y;
  var pt = particles[i];
  let p = pt.pos.xy;
  let v = pt.vel.xy;
  let q = vec2<f32>(p.x * FREQ + drift, p.y * FREQ - drift);
  let g1 = noiseGrad(q);
  let g2 = noiseGrad(q * 2.0 + 17.0);
  let g = g1 + g2;
  let flow = vec2<f32>(g.y, -g.x) * (FREQ * FLOW);
  var f = (flow - v) * DRAG;
  f = f + pull(u[2].xy, p, u[3].z);
  f = f + pull(u[2].zw, p, u[3].z);
  f = f + pull(u[3].xy, p, u[3].z);
  f = f + pull(u[1].xy, p, u[0].w);
  let r2 = p.x * p.x + p.y * p.y;
  f = f - p * (CONFINE * max(r2 - 1.0, 0.0));
  let nv = v + f * dt;
  let np = p + nv * dt;
  pt.pos = vec4<f32>(np, pt.pos.z, pt.pos.w);
  pt.vel = vec4<f32>(nv, 0.0, 0.0);
  particles[i] = pt;
}

@compute @workgroup_size(${PARTICLE_GROUP})
fn attract(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  if (i >= u32(u[0].z)) {
    return;
  }
  var pt = particles[i];
  let h = hash(i ^ hash(u32(u[0].y)));
  if ((h & 127u) == 0u) {
    let a = hash(h);
    let b = hash(a);
    pt.pos = vec4<f32>(unit(a) * 1.8 - 0.9, unit(b) * 1.8 - 0.9, pt.pos.z, 1.0);
    pt.vel = vec4<f32>(0.0, 0.0, 0.0, 0.0);
    particles[i] = pt;
    return;
  }
  let s = u[0].x;
  let k = u[1];
  let x = pt.pos.x * s;
  let y = pt.pos.y * s;
  let nx = (sin(k.x * y) + k.z * cos(k.x * x)) / s;
  let ny = (sin(k.y * x) + k.w * cos(k.y * y)) / s;
  pt.vel = vec4<f32>(nx - pt.pos.x, ny - pt.pos.y, 0.0, 0.0);
  pt.pos = vec4<f32>(nx, ny, pt.pos.z, 1.0);
  particles[i] = pt;
}
`

/**
 * The 16 floats of a step dispatch, written into `u` at `at`: the
 * attractors' orbits at `time`, the drift wrapped to the noise's period, and
 * the pointer's pull at (px, py), 0 when it is not held.
 * @param u The floats to write into.
 * @param at The first of the 16 floats to write.
 * @param time The seconds since the demo started.
 * @param dt The seconds this step moves the particles by.
 * @param count The particles to step.
 * @param px The pointer's x, in the field's units.
 * @param py The pointer's y, in the field's units.
 * @param pointerPull The pointer's pull, 0 when it is not held.
 */
export const stepUniforms = (
  u: Float32Array,
  at: i32,
  time: f64,
  dt: f64,
  count: i32,
  px: f64,
  py: f64,
  pointerPull: f64
): void => {
  if (at < 0 || at > u.length - 16) {
    return
  }
  const drift = time * NOISE_DRIFT - Math.floor((time * NOISE_DRIFT) / NOISE_PERIOD) * NOISE_PERIOD
  u[at] = toF32(dt)
  u[at + 1] = toF32(drift)
  u[at + 2] = toF32(toF64(count))
  u[at + 3] = toF32(pointerPull)
  u[at + 4] = toF32(px)
  u[at + 5] = toF32(py)
  u[at + 6] = 0
  u[at + 7] = 0
  const t0: f64 = time * 0.37
  const t1: f64 = -(time * 0.53) + 2.4
  const t2: f64 = time * 0.81 + 4.1
  u[at + 8] = toF32(Math.cos(t0) * 0.62)
  u[at + 9] = toF32(Math.sin(t0) * 0.48)
  u[at + 10] = toF32(Math.cos(t1) * 0.55)
  u[at + 11] = toF32(Math.sin(t1) * 0.6)
  u[at + 12] = toF32(Math.cos(t2) * 0.3)
  u[at + 13] = toF32(Math.sin(t2) * 0.3)
  u[at + 14] = 0.05
  u[at + 15] = 0
}

/**
 * The 16 floats of a seed dispatch, written into `u` at `at`.
 * @param u The floats to write into.
 * @param at The first of the 16 floats to write.
 * @param count The particles to fill.
 * @param seed The seed every particle's start is hashed from.
 */
export const seedUniforms = (u: Float32Array, at: i32, count: i32, seed: i32): void => {
  if (at < 0 || at > u.length - 16) {
    return
  }
  for (let k = at; k < at + 16 && k < u.length; k++) {
    u[k] = 0
  }
  u[at + 2] = toF32(toF64(count))
  u[at + 6] = toF32(toF64(seed))
}

/**
 * The Clifford map's parameter `j` (0 a, 1 b, 2 c, 3 d) of preset `p`, each
 * chosen for an attractor that fills its square with no fixed point.
 * @param p The preset, 0 to ATTRACT_PRESETS - 1.
 * @param j The parameter, 0 to 3.
 * @returns The parameter, or 0 for a preset out of range.
 */
export const attractPreset = (p: i32, j: i32): f64 => {
  if (p < 0 || p >= ATTRACT_PRESETS) {
    const none: f64 = 0.0
    return none
  }
  const k = p * 4 + (j & 3)
  let v: f64 = 0.0
  switch (k) {
    case 0:
      v = -1.4
      break
    case 1:
      v = 1.6
      break
    case 2:
      v = 1.0
      break
    case 3:
      v = 0.7
      break
    case 4:
      v = 1.7
      break
    case 5:
      v = 1.7
      break
    case 6:
      v = 0.06
      break
    case 7:
      v = 1.2
      break
    case 8:
      v = 1.5
      break
    case 9:
      v = -1.8
      break
    case 10:
      v = 1.6
      break
    case 11:
      v = 0.9
      break
    case 12:
      v = -1.7
      break
    case 13:
      v = 1.8
      break
    case 14:
      v = -1.9
      break
    case 15:
      v = -0.4
      break
    case 16:
      v = -1.8
      break
    case 17:
      v = -2.0
      break
    case 18:
      v = -0.5
      break
    default:
      v = -0.9
  }
  return v
}

/**
 * The 16 floats of an attract dispatch, written into `u` at `at`: the
 * presets morphed at `time` with a smoothstep over the last ATTRACT_MORPH of
 * each hold, the scale that fits them in the unit square, and the frame the
 * respawns are hashed from.
 * @param u The floats to write into.
 * @param at The first of the 16 floats to write.
 * @param time The seconds since the mode started.
 * @param count The particles to map.
 * @param frame The frame, wrapped to ATTRACT_FRAMES here.
 */
export const attractUniforms = (u: Float32Array, at: i32, time: f64, count: i32, frame: i32): void => {
  if (at < 0 || at > u.length - 16) {
    return
  }
  const cycle = ATTRACT_HOLD * toF64(ATTRACT_PRESETS)
  const t = time - Math.floor(time / cycle) * cycle
  const held = Math.floor(t / ATTRACT_HOLD)
  const p = toI32(held)
  if (p < 0 || p >= ATTRACT_PRESETS) {
    return
  }
  const n = p === ATTRACT_PRESETS - 1 ? 0 : p + 1
  const into = t / ATTRACT_HOLD - held
  const start: f64 = 1.0 - ATTRACT_MORPH
  const none: f64 = 0.0
  const three: f64 = 3.0
  const raw = into <= start ? none : (into - start) / ATTRACT_MORPH
  const m = raw * raw * (three - raw * 2.0)
  const a = attractPreset(p, 0) + (attractPreset(n, 0) - attractPreset(p, 0)) * m
  const b = attractPreset(p, 1) + (attractPreset(n, 1) - attractPreset(p, 1)) * m
  const c = attractPreset(p, 2) + (attractPreset(n, 2) - attractPreset(p, 2)) * m
  const d = attractPreset(p, 3) + (attractPreset(n, 3) - attractPreset(p, 3)) * m
  const fit: f64 = 1.15
  const unitF: f64 = 1.0
  const scale = Math.max(Math.abs(c) + unitF, Math.abs(d) + unitF) * fit
  for (let k = at; k < at + 16 && k < u.length; k++) {
    u[k] = 0
  }
  u[at] = toF32(scale)
  u[at + 1] = toF32(toF64(frame & (ATTRACT_FRAMES - 1)))
  u[at + 2] = toF32(toF64(count))
  u[at + 4] = toF32(a)
  u[at + 5] = toF32(b)
  u[at + 6] = toF32(c)
  u[at + 7] = toF32(d)
}

// The splat's accumulation holds this many pixels, 2560 by 1440: a frame
// larger than that is splatted at a scale that fits.
export const SPLAT_PIXELS: i32 = 3686400
// The words a pixel takes: its red, green and blue sums.
export const SPLAT_WORDS: i32 = 3
// The accumulation's bytes: SPLAT_PIXELS pixels of SPLAT_WORDS u32s.
export const SPLAT_BYTES: i32 = 44236800
// The largest fixed-point scale: below 2^24, so the scale and a weight times
// it are exact in an f32.
export const SPLAT_SCALE_MAX: f64 = 16777215.0

/**
 * The cosine palette the draw and the splat colour a particle by, of the
 * direction it last moved: a WGSL `palette(t)`.
 */
const PALETTE_WGSL: string = `fn palette(t: f32) -> vec3<f32> {
  let phase = vec3<f32>(0.0, 0.18, 0.42);
  return vec3<f32>(0.55, 0.45, 0.6) + vec3<f32>(0.45, 0.45, 0.4) * cos(6.2831853 * (vec3<f32>(t) + phase));
}
`

/**
 * The splat's fixed-point scale for `count` particles: a particle adds at
 * most the scale to each of a pixel's sums, so with every particle on one
 * pixel a sum reaches count times the scale, which this keeps at most
 * 2^32 - 1: no `atomicAdd` wraps. At most SPLAT_SCALE_MAX.
 * @param count The particles splatted.
 * @returns The scale, a whole number from 1 to SPLAT_SCALE_MAX.
 */
export const splatScale = (count: i32): f64 => {
  if (count <= 1) {
    return SPLAT_SCALE_MAX
  }
  return Math.max(Math.min(Math.floor(4294967295.0 / toF64(count)), SPLAT_SCALE_MAX), 1.0)
}

/**
 * The splat's compute WGSL. Group 0 is binding 0, the particles, binding 1,
 * the accumulation (SPLAT_WORDS u32 sums a pixel, row by row), and binding 8,
 * the 16 floats of this dispatch:
 *   u[0] = (count, scale, width, height)
 *   u[1] = (x scale, y scale from the field to clip space, hue shift, speed gain)
 *   u[2] = (words to clear, unused, unused, unused)
 * `clear` zeroes the first u[2].x words. `splat` adds each particle's colour,
 * the draw's, times the scale and truncated to a whole number, to the sums of
 * the pixel it falls in, with `atomicAdd`: integer sums, so the order the
 * particles land in does not change them. A particle off the frame adds nothing.
 */
export const particleSplatWgsl = (): string => `
struct Particle { pos: vec4<f32>, vel: vec4<f32> }
@group(0) @binding(0) var<storage, read_write> particles: array<Particle>;
@group(0) @binding(1) var<storage, read_write> acc: array<atomic<u32>>;
@group(0) @binding(8) var<uniform> u: array<vec4<f32>, 4>;
${PALETTE_WGSL}
@compute @workgroup_size(${PARTICLE_GROUP})
fn clear(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  if (i >= u32(u[2].x)) {
    return;
  }
  atomicStore(&acc[i], 0u);
}

@compute @workgroup_size(${PARTICLE_GROUP})
fn splat(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  if (i >= u32(u[0].x)) {
    return;
  }
  let p = particles[i];
  let c = p.pos.xy * u[1].xy;
  let w = u[0].z;
  let h = u[0].w;
  let fx = (c.x * 0.5 + 0.5) * w;
  let fy = (0.5 - c.y * 0.5) * h;
  if (!(fx >= 0.0 && fx < w && fy >= 0.0 && fy < h)) {
    return;
  }
  let x = min(u32(fx), u32(w) - 1u);
  let y = min(u32(fy), u32(h) - 1u);
  let speed = clamp(length(p.vel.xy) * u[1].w, 0.0, 1.0);
  // A respawned particle stands still, and WGSL leaves atan2(0, 0) to the
  // device: a still particle takes the frame's base hue, as the reference does.
  let moving = any(p.vel.xy != vec2<f32>(0.0));
  let hue = select(0.0, atan2(p.vel.y, p.vel.x), moving) * 0.15915494 + u[1].z;
  let colour = clamp(palette(hue) * (0.3 + 0.7 * speed), vec3<f32>(0.0), vec3<f32>(1.0));
  let s = u[0].y;
  let at = (y * u32(w) + x) * ${SPLAT_WORDS}u;
  atomicAdd(&acc[at], u32(colour.r * s));
  atomicAdd(&acc[at + 1u], u32(colour.g * s));
  atomicAdd(&acc[at + 2u], u32(colour.b * s));
}
`

/**
 * The 16 floats of a splat or clear dispatch, written into `u` at `at`.
 * @param u The floats to write into.
 * @param at The first of the 16 floats to write.
 * @param count The particles to splat.
 * @param width The accumulation's width in pixels.
 * @param height The accumulation's height in pixels.
 * @param sx The x scale from the field to clip space.
 * @param sy The y scale from the field to clip space.
 * @param hue The hue shift, in turns.
 * @param gain The speed gain: a jump of 1 / gain is the brightest.
 */
export const splatUniforms = (
  u: Float32Array,
  at: i32,
  count: i32,
  width: i32,
  height: i32,
  sx: f64,
  sy: f64,
  hue: f64,
  gain: f64
): void => {
  if (at < 0 || at > u.length - 16) {
    return
  }
  for (let k = at; k < at + 16 && k < u.length; k++) {
    u[k] = 0
  }
  u[at] = toF32(toF64(count))
  u[at + 1] = toF32(splatScale(count))
  u[at + 2] = toF32(toF64(width))
  u[at + 3] = toF32(toF64(height))
  u[at + 4] = toF32(sx)
  u[at + 5] = toF32(sy)
  u[at + 6] = toF32(hue)
  u[at + 7] = toF32(gain)
  u[at + 8] = toF32(toF64(width) * toF64(height) * toF64(SPLAT_WORDS))
}

/**
 * The resolve's WGSL: one full-screen triangle that reads each pixel's sums
 * from the accumulation, the storage at binding 6, and tone-maps them. The
 * brightest channel m, in particles, sets the light, 1 - exp(-sqrt(m k)),
 * and the sums' ratio its colour, so a pixel a hundred particles hit is
 * brighter than one ten hit but neither clips. Binding 4 is the draw's 16 floats:
 *   u[0] = (width, height of the accumulation, 1 / scale, k)
 *   u[1] = (brightness, unused, unused, unused)
 */
export const particleResolveWgsl = (): string => `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@group(0) @binding(6) var<storage, read> acc: array<u32>;
struct Out {
  @builtin(position) pos: vec4<f32>,
  @location(0) uv: vec2<f32>,
};
@vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  var out: Out;
  out.pos = vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  out.uv = vec2<f32>(x, y);
  return out;
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let w = max(u32(u[0].x), 1u);
  let h = max(u32(u[0].y), 1u);
  let x = min(u32(max(in.uv.x, 0.0) * u[0].x), w - 1u);
  let y = min(u32(max(in.uv.y, 0.0) * u[0].y), h - 1u);
  let at = (y * w + x) * ${SPLAT_WORDS}u;
  let v = vec3<f32>(f32(acc[at]), f32(acc[at + 1u]), f32(acc[at + 2u])) * u[0].z;
  let m = max(v.r, max(v.g, v.b));
  if (!(m > 0.0)) {
    return vec4<f32>(0.0, 0.0, 0.0, 1.0);
  }
  let light = 1.0 - exp(-sqrt(m * u[0].w));
  return vec4<f32>(v * (light * u[1].x / m), 1.0);
}
`

/**
 * The draw's WGSL: one instanced additive quad a particle, read from the
 * storage at binding 6 by `instance_index`, 6 vertices an instance and no
 * vertex buffer. The quad is a soft dot, its colour a cosine palette of the
 * direction the particle last moved, brighter the faster it moved. Binding 4
 * is the draw's 16 floats:
 *   u[0] = (half width, half height of a dot in clip space, intensity, unused)
 *   u[1] = (x scale, y scale from the field to clip space, hue shift, speed gain)
 *
 * A fragment's colour is rounded to whole steps of the 8-bit scene. A dot's
 * edge adds far less than a step (0.0703 intensity at 2^16 particles, times
 * 0.3 for a slow one, times 0.06 at a corner pixel), and a device rounds or
 * keeps such an add as its blender likes: Metal kept them and drew a haze
 * lavapipe rounded away. A whole step adds the same on every device, and it
 * is written a quarter step past k/255, not at it: k/255 times 255 can land
 * just under k, which a truncating conversion stores as k - 1 and a rounding
 * one as k, a step lost or kept per add. Inside the step both store k.
 */
export const particleDrawWgsl = (): string => `
struct Particle { pos: vec4<f32>, vel: vec4<f32> }
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@group(0) @binding(6) var<storage, read> particles: array<Particle>;
struct Out {
  @builtin(position) pos: vec4<f32>,
  @location(0) q: vec2<f32>,
  @location(1) colour: vec3<f32>,
};
${PALETTE_WGSL}@vertex fn vs(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Out {
  var corners = array<vec2<f32>, 6>(
    vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, -1.0), vec2<f32>(-1.0, 1.0),
    vec2<f32>(-1.0, 1.0), vec2<f32>(1.0, -1.0), vec2<f32>(1.0, 1.0)
  );
  let p = particles[i];
  let q = corners[v];
  let centre = p.pos.xy * u[1].xy;
  let speed = clamp(length(p.vel.xy) * u[1].w, 0.0, 1.0);
  // A respawned particle stands still, and WGSL leaves atan2(0, 0) to the
  // device: a still particle takes the frame's base hue, as the reference does.
  let moving = any(p.vel.xy != vec2<f32>(0.0));
  let hue = select(0.0, atan2(p.vel.y, p.vel.x), moving) * 0.15915494 + u[1].z;
  var out: Out;
  out.pos = vec4<f32>(centre + q * u[0].xy, 0.0, 1.0);
  out.q = q;
  out.colour = palette(hue) * (u[0].z * (0.3 + 0.7 * speed));
  return out;
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let fall = max(exp(-2.5 * dot(in.q, in.q)) - 0.082, 0.0);
  return vec4<f32>((round(in.colour * fall * 255.0) + 0.25) / 255.0, 1.0);
}
`
