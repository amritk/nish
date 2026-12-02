// The particles demo's GPU half (WP89 S15): the WGSL that seeds, steps and
// draws the particles, the layout of the 16 floats each dispatch and draw
// reads, and the attractors' orbits the CPU writes into them. The demo,
// examples/gfx/demos/particles.ts, runs it every frame, and
// tests/gfx/nish/particles-step.ts runs the same kernels on 1,024 particles
// and compares them with tests/gfx/nish/particles-reference.ts, the same
// step written in Nish.
//
// A particle is 32 bytes, two vec4<f32>: pos (x, y, layer, 1) and vel
// (vx, vy, 0, 0). The field is the curl of a two-octave gradient noise that
// drifts with time, plus three attractors on orbits and, while the pointer is
// held, a fourth at the pointer. Every lattice value comes from an integer
// hash, so the GPU and the reference agree on it exactly; the noise repeats
// every 256 cells, so the drift wraps at 256 with no seam.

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

/**
 * The compute kernels' WGSL. Group 0 is binding 0, the particles (read_write), and
 * binding 1, the 16 floats of this dispatch:
 *   u[0] = (dt, drift, count, pointer pull)
 *   u[1] = (pointer x, pointer y, seed, unused)
 *   u[2] = (attractor 0 x, y, attractor 1 x, y)
 *   u[3] = (attractor 2 x, y, attractor pull, unused)
 * `seed` fills particles [0, count) from the seed alone; `step` moves them by
 * one dt.
 */
export const particleComputeWgsl = (): string => `
struct Particle { pos: vec4<f32>, vel: vec4<f32> }
@group(0) @binding(0) var<storage, read_write> particles: array<Particle>;
@group(0) @binding(1) var<uniform> u: array<vec4<f32>, 4>;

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
  u: f32[],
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
export const seedUniforms = (u: f32[], at: i32, count: i32, seed: i32): void => {
  if (at < 0 || at > u.length - 16) {
    return
  }
  for (let k = at; k < at + 16 && k < u.length; k++) {
    u[k] = 0
  }
  u[at + 2] = toF32(toF64(count))
  u[at + 6] = toF32(toF64(seed))
}
