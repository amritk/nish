// The fluid demo's GPU half (WP101 S5): the WGSL of the stable-fluids solver
// and of the smoke's draw, and the layout of the 16 floats each dispatch and
// the draw read. The demo, examples/gfx/demos/fluid.ts, runs it every frame,
// and examples/gfx/demos/fluid-step.ts runs the same kernels on a small grid
// and compares them with examples/gfx/demos/fluid-reference.ts, the same
// solver written in Nish.
//
// The grid is nx by ny cells, row by row from the top left, y down. Seven
// storages hold it: [0] and [1] the velocity (two f32 a cell, in cells a
// second), [2] and [3] the pressure, [4] the divergence, [5] and [6] the
// density. The density is finer than the rest: FLUID_DYE cells along each
// side of a velocity cell, so the smoke's edges are sharper than the flow
// that carries them, which costs two dispatches over the finer grid, not
// the whole solve. Dye cell (x, y)'s centre sits at velocity cell
// ((x + 0.5) / FLUID_DYE - 0.5, (y + 0.5) / FLUID_DYE - 0.5). One frame of
// the solver is, in order:
//   splat       adds a stir's force to velocity 0 and its dye to density 0
//               in place, dispatched over the dye grid; the frame's first
//               splat copies density 1 (where the last frame's advect left
//               it) into density 0 as it adds
//   advectVel   velocity 0 traced back along itself into velocity 1, with
//               the smoke's lift from the dye cells each velocity cell holds
//   divergence  of velocity 1, into the divergence
//   jacobi      JACOBI times, pressure 0 into pressure 1 or back as the
//               flag in u[0].w picks; JACOBI is even, so the last lands in
//               pressure 0, which the next frame starts from
//   project     velocity 1 less the pressure's gradient, into velocity 0
//   advectDens  density 0 traced back along velocity 0 into density 1, over
//               the dye grid
// The draw reads density 1. Every kernel only gathers: a cell reads its
// source and writes its own cell of another storage (or, for splat, of its
// own), so no invocation's order can change the answer.
//
// The edges are walls: a velocity read past the edge is 0, a pressure read
// past it is the cell's own (so no pressure pushes through a wall), and a
// trace back past the edge samples the nearest edge cell.
//
// smoke: skip the module has no main; fluid.ts links it, and tests/gfx.js runs that

/** The invocations along each side of a workgroup, as the kernels' @workgroup_size says. */
export const FLUID_GROUP: i32 = 8
/** The dye cells along each side of one velocity cell. */
export const FLUID_DYE: i32 = 2
/** The Jacobi iterations a frame runs: even, so the last writes pressure 0. */
export const FLUID_JACOBI: i32 = 20
/** The floats of one stir: x, y, force x, force y, radius, dye, copy flag and the stroke's start x and y. */
export const FLUID_STIR: i32 = 9
/** The rate velocity fades at, per second: a cell keeps exp(-dt * FLUID_VEL_FADE) of it over a step of dt seconds. */
export const FLUID_VEL_FADE: f64 = 0.12
/** The rate density fades at, per second: a cell keeps exp(-dt * FLUID_DENS_FADE) of it over a step of dt seconds. */
export const FLUID_DENS_FADE: f64 = 0.36
/** The lift a unit of density gives, in cells a second a second, upward. */
export const FLUID_LIFT: f64 = 24.0

const SOLVER_HEAD: string = `
@group(0) @binding(0) var<storage, read_write> vel0: array<vec2<f32>>;
@group(0) @binding(1) var<storage, read_write> vel1: array<vec2<f32>>;
@group(0) @binding(2) var<storage, read_write> p0: array<f32>;
@group(0) @binding(3) var<storage, read_write> p1: array<f32>;
@group(0) @binding(4) var<storage, read_write> div: array<f32>;
@group(0) @binding(5) var<storage, read_write> dens0: array<f32>;
@group(0) @binding(6) var<storage, read_write> dens1: array<f32>;
@group(0) @binding(8) var<uniform> u: array<vec4<f32>, 4>;
`

/**
 * The solver's WGSL, one module with a `@compute` entry per kernel: splat,
 * advectVel, divergence, jacobi, project and advectDens. Each reads the
 * grid's size from u[0].xy and the step's dt from u[0].z.
 *
 * @returns the module's source
 */
export const fluidSolverWgsl = (): string => `${SOLVER_HEAD}
const VEL_FADE: f32 = ${FLUID_VEL_FADE};
const DENS_FADE: f32 = ${FLUID_DENS_FADE};
const LIFT: f32 = ${FLUID_LIFT};
const DYE: i32 = ${FLUID_DYE};

fn size() -> vec2<i32> {
  return vec2<i32>(i32(u[0].x), i32(u[0].y));
}

fn at(x: i32, y: i32) -> i32 {
  return y * size().x + x;
}

fn inside(x: i32, y: i32) -> bool {
  let n = size();
  return x >= 0 && y >= 0 && x < n.x && y < n.y;
}

fn dyeSize() -> vec2<i32> {
  return size() * DYE;
}

fn dyeAt(x: i32, y: i32) -> i32 {
  return y * dyeSize().x + x;
}

fn insideDye(x: i32, y: i32) -> bool {
  let n = dyeSize();
  return x >= 0 && y >= 0 && x < n.x && y < n.y;
}

// Where dye cell (x, y)'s centre is, in velocity cells.
fn dyeCell(x: i32, y: i32) -> vec2<f32> {
  return (vec2<f32>(f32(x), f32(y)) + vec2<f32>(0.5)) / f32(DYE) - vec2<f32>(0.5);
}

// Where the stuff at cell (x, y) was a step ago, moving at v.
fn backtrace(x: i32, y: i32, v: vec2<f32>) -> vec2<f32> {
  return vec2<f32>(f32(x), f32(y)) - u[0].z * v;
}

// The four cells around p and its fraction across them, p clamped inside a
// grid of n cells.
struct Lerp { x0: i32, y0: i32, fx: f32, fy: f32 }
fn lerpAt(p: vec2<f32>, n: vec2<i32>) -> Lerp {
  let q = clamp(p, vec2<f32>(0.0), vec2<f32>(f32(n.x - 1), f32(n.y - 1)));
  let x0 = min(i32(floor(q.x)), n.x - 2);
  let y0 = min(i32(floor(q.y)), n.y - 2);
  return Lerp(x0, y0, q.x - f32(x0), q.y - f32(y0));
}

fn sampleVel0(p: vec2<f32>) -> vec2<f32> {
  let l = lerpAt(p, size());
  let a = vel0[at(l.x0, l.y0)];
  let b = vel0[at(l.x0 + 1, l.y0)];
  let c = vel0[at(l.x0, l.y0 + 1)];
  let d = vel0[at(l.x0 + 1, l.y0 + 1)];
  return mix(mix(a, b, l.fx), mix(c, d, l.fx), l.fy);
}

// p in dye cells.
fn sampleDens0(p: vec2<f32>) -> f32 {
  let l = lerpAt(p, dyeSize());
  let a = dens0[dyeAt(l.x0, l.y0)];
  let b = dens0[dyeAt(l.x0 + 1, l.y0)];
  let c = dens0[dyeAt(l.x0, l.y0 + 1)];
  let d = dens0[dyeAt(l.x0 + 1, l.y0 + 1)];
  return mix(mix(a, b, l.fx), mix(c, d, l.fx), l.fy);
}

fn vel1At(x: i32, y: i32) -> vec2<f32> {
  if (!inside(x, y)) {
    return vec2<f32>(0.0);
  }
  return vel1[at(x, y)];
}

fn p0At(x: i32, y: i32, own: f32) -> f32 {
  if (!inside(x, y)) {
    return own;
  }
  return p0[at(x, y)];
}

fn p1At(x: i32, y: i32, own: f32) -> f32 {
  if (!inside(x, y)) {
    return own;
  }
  return p1[at(x, y)];
}

// u[1] = (x, y, force x, force y) in cells and cells a second; u[2] =
// (radius in cells, dye, 1 to copy density 1 first, start x); u[3].x = the
// start y, where the stroke began this frame. A point's weight falls off
// with its distance from the segment between the two, so a fast stroke
// leaves one trail.
fn reach(p: vec2<f32>) -> f32 {
  let a = vec2<f32>(u[2].w, u[3].x);
  let ab = u[1].xy - a;
  let t = clamp(dot(p - a, ab) / max(dot(ab, ab), 0.000001), 0.0, 1.0);
  let d = p - (a + ab * t);
  let r = u[2].x;
  return exp(-dot(d, d) / (r * r));
}

// Dispatched over the dye grid: an invocation pushes velocity cell (x, y),
// if there is one, and dyes dye cell (x, y).
@compute @workgroup_size(${FLUID_GROUP}, ${FLUID_GROUP})
fn splat(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (inside(x, y)) {
    let i = at(x, y);
    vel0[i] = vel0[i] + u[1].zw * reach(vec2<f32>(f32(x), f32(y)));
  }
  if (insideDye(x, y)) {
    let i = dyeAt(x, y);
    let was = select(dens0[i], dens1[i], u[2].z > 0.5);
    dens0[i] = was + u[2].y * reach(dyeCell(x, y));
  }
}

// The mean of density 0 over the dye cells velocity cell (x, y) holds.
fn heldDens0(x: i32, y: i32) -> f32 {
  var sum = 0.0;
  for (var j = 0; j < DYE; j++) {
    for (var k = 0; k < DYE; k++) {
      sum = sum + dens0[dyeAt(x * DYE + k, y * DYE + j)];
    }
  }
  return sum / f32(DYE * DYE);
}

@compute @workgroup_size(${FLUID_GROUP}, ${FLUID_GROUP})
fn advectVel(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (!inside(x, y)) {
    return;
  }
  let i = at(x, y);
  let v = sampleVel0(backtrace(x, y, vel0[i])) * exp(-u[0].z * VEL_FADE);
  vel1[i] = v - vec2<f32>(0.0, u[0].z * LIFT * heldDens0(x, y));
}

@compute @workgroup_size(${FLUID_GROUP}, ${FLUID_GROUP})
fn divergence(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (!inside(x, y)) {
    return;
  }
  let l = vel1At(x - 1, y).x;
  let r = vel1At(x + 1, y).x;
  let t = vel1At(x, y - 1).y;
  let b = vel1At(x, y + 1).y;
  div[at(x, y)] = 0.5 * (r - l + b - t);
}

@compute @workgroup_size(${FLUID_GROUP}, ${FLUID_GROUP})
fn jacobi(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (!inside(x, y)) {
    return;
  }
  let i = at(x, y);
  if (u[0].w < 0.5) {
    let own = p0[i];
    p1[i] = 0.25 * (p0At(x - 1, y, own) + p0At(x + 1, y, own) + p0At(x, y - 1, own) + p0At(x, y + 1, own) - div[i]);
  } else {
    let own = p1[i];
    p0[i] = 0.25 * (p1At(x - 1, y, own) + p1At(x + 1, y, own) + p1At(x, y - 1, own) + p1At(x, y + 1, own) - div[i]);
  }
}

@compute @workgroup_size(${FLUID_GROUP}, ${FLUID_GROUP})
fn project(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (!inside(x, y)) {
    return;
  }
  let i = at(x, y);
  let own = p0[i];
  let gx = p0At(x + 1, y, own) - p0At(x - 1, y, own);
  let gy = p0At(x, y + 1, own) - p0At(x, y - 1, own);
  vel0[i] = vel1[i] - 0.5 * vec2<f32>(gx, gy);
}

// Dispatched over the dye grid: velocity 0 at the dye cell's centre, mixed
// from the four velocity cells around it, carries the dye DYE times as many
// of its own cells.
@compute @workgroup_size(${FLUID_GROUP}, ${FLUID_GROUP})
fn advectDens(@builtin(global_invocation_id) g: vec3<u32>) {
  let x = i32(g.x);
  let y = i32(g.y);
  if (!insideDye(x, y)) {
    return;
  }
  let v = sampleVel0(dyeCell(x, y)) * f32(DYE);
  dens1[dyeAt(x, y)] = sampleDens0(backtrace(x, y, v)) * exp(-u[0].z * DENS_FADE);
}
`

/**
 * The 16 floats of a solver dispatch, written into `u` at `at`: the grid,
 * the step, the Jacobi flag and one stir. Kernels other than splat read only
 * u[0].
 *
 * @param u the floats to write into
 * @param at the first of the 16 floats to write
 * @param nx the grid's cells across
 * @param ny the grid's cells down
 * @param dt the step's seconds
 * @param flag 1 for a Jacobi step from pressure 1 into pressure 0, else 0
 * @param stir the stir's x, y, force x, force y, radius, dye, copy flag and the x and y its stroke started at, as splat reads them
 */
export const fluidUniforms = (
  u: Float32Array,
  at: i32,
  nx: i32,
  ny: i32,
  dt: f64,
  flag: f64,
  stir: Float64Array
): void => {
  if (at < 0 || at > u.length - 16 || stir.length < FLUID_STIR) {
    return
  }
  u[at] = toF32(toF64(nx))
  u[at + 1] = toF32(toF64(ny))
  u[at + 2] = toF32(dt)
  u[at + 3] = toF32(flag)
  for (let k: i32 = 0; k < FLUID_STIR && k < stir.length; k++) {
    const i = at + 4 + k
    if (i < u.length) {
      u[i] = toF32(stir[k])
    }
  }
  for (let k: i32 = 4 + FLUID_STIR; k < 16; k++) {
    const i = at + k
    if (i < u.length) {
      u[i] = 0
    }
  }
}

/** The light falls from the upper left, toward the viewer. */
const LIGHT: string = "normalize(vec3<f32>(-0.55, -0.7, 0.45))"

/**
 * The smoke's draw: a fullscreen triangle whose fragment reads density 1 at
 * binding 6 with a cubic B-spline over the 4 by 4 cells around it, so the
 * smoke is smooth at any size with no ringing, and its gradient from the
 * same 16 taps. The gradient tilts a normal the light falls on, so a thick
 * edge facing away from it shades darker: the smoke lit from its own
 * density. The ground is dark, the smoke white, and a 4 by 4 ordered dither
 * under one 8-bit step keeps the long falloffs from banding. u[0] = (the dye grid's nx, ny,
 * the frame's pixels across, down).
 *
 * @returns the shader's source
 */
export const fluidDrawWgsl = (): string => `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
@group(0) @binding(6) var<storage, read> dens: array<f32>;
struct Out { @builtin(position) pos: vec4<f32>, @location(0) uv: vec2<f32>, };
@vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  var out: Out;
  out.pos = vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  out.uv = vec2<f32>(x, y);
  return out;
}

fn cell(x: i32, y: i32) -> f32 {
  let n = vec2<i32>(i32(u[0].x), i32(u[0].y));
  let c = clamp(vec2<i32>(x, y), vec2<i32>(0), n - vec2<i32>(1));
  return dens[c.y * n.x + c.x];
}

fn weights(t: f32) -> vec4<f32> {
  let s = 1.0 - t;
  let t2 = t * t;
  let t3 = t2 * t;
  return vec4<f32>(s * s * s, 3.0 * t3 - 6.0 * t2 + 4.0, -3.0 * t3 + 3.0 * t2 + 3.0 * t + 1.0, t3) / 6.0;
}

fn slopes(t: f32) -> vec4<f32> {
  let s = 1.0 - t;
  let t2 = t * t;
  return vec4<f32>(-0.5 * s * s, 1.5 * t2 - 2.0 * t, -1.5 * t2 + t + 0.5, 0.5 * t2);
}

// 4 by 4 Bayer thresholds, 0 to 15.
fn bayer(p: vec2<u32>) -> f32 {
  var m = array<u32, 16>(0u, 8u, 2u, 10u, 12u, 4u, 14u, 6u, 3u, 11u, 1u, 9u, 15u, 7u, 13u, 5u);
  return f32(m[(p.y & 3u) * 4u + (p.x & 3u)]);
}

@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let g = in.uv * u[0].xy - vec2<f32>(0.5);
  let base = floor(g);
  let f = g - base;
  let wx = weights(f.x);
  let wy = weights(f.y);
  let dx = slopes(f.x);
  let dy = slopes(f.y);
  var d = 0.0;
  var grad = vec2<f32>(0.0);
  for (var j = 0; j < 4; j++) {
    for (var i = 0; i < 4; i++) {
      let v = cell(i32(base.x) + i - 1, i32(base.y) + j - 1);
      d = d + v * wx[i] * wy[j];
      grad = grad + v * vec2<f32>(dx[i] * wy[j], wx[i] * dy[j]);
    }
  }
  let thick = max(d, 0.0);
  let cover = 1.0 - exp(-2.2 * thick);
  let n = normalize(vec3<f32>(-grad * 1.6, 1.0));
  let lit = clamp(dot(n, ${LIGHT}), 0.0, 1.0);
  let smoke = vec3<f32>(0.32 + 0.68 * lit) * vec3<f32>(0.97, 0.98, 1.0);
  let r = in.uv - vec2<f32>(0.5);
  let ground = vec3<f32>(0.035, 0.04, 0.05) * (1.0 - 0.6 * dot(r, r));
  let c = mix(ground, smoke, cover);
  let dither = ((bayer(vec2<u32>(in.pos.xy)) + 0.5) / 16.0 - 0.5) / 255.0;
  return vec4<f32>(c + vec3<f32>(dither), 1.0);
}
`

/**
 * The 16 floats of the smoke's draw, written into `u` at `at`.
 *
 * @param u the floats to write into
 * @param at the first of the 16 floats to write
 * @param nx the dye grid's cells across
 * @param ny the dye grid's cells down
 * @param width the frame's pixels across
 * @param height the frame's pixels down
 */
export const fluidDrawUniforms = (
  u: Float32Array,
  at: i32,
  nx: i32,
  ny: i32,
  width: f64,
  height: f64
): void => {
  if (at < 0 || at > u.length - 16) {
    return
  }
  u[at] = toF32(toF64(nx))
  u[at + 1] = toF32(toF64(ny))
  u[at + 2] = toF32(width)
  u[at + 3] = toF32(height)
  for (let k: i32 = 4; k < 16; k++) {
    const i = at + k
    if (i < u.length) {
      u[i] = 0
    }
  }
}
