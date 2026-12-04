// WP89 S15's step check: examples/gfx/demos/particles-kernel.ts's `seed` and
// 60 `step` dispatches run on the GPU over 1,024 particles, the pointer held
// for steps 20 to 39, and the particles read back with `Buffer.readInto` and
// compared with tests/gfx/particles-reference.ts doing the same on the
// CPU. A float within REL of the reference, relative to its size plus 1,
// matches; the largest difference is printed with the verdict.
//
// Then ATTRACTS `attract` dispatches follow, the particles read back after
// each. The Clifford map is chaotic, so a GPU and the CPU part by a factor of
// e or so each step: each step is checked alone, the reference mapping the
// GPU's own particles from the step before, within ATTRACT_REL, which allows
// a GPU's sin and cos their looser accuracy.
//
// Then the splat: the stepped particles splatted into a SPLAT_W by SPLAT_H
// sum buffer that was first filled with 0xFFFFFFFF (so `clear` must run), and
// then COUNT particles stacked on one pixel at full weight, whose red sum is
// COUNT times the scale: the bound `splatScale` keeps under 2^32. Each is
// read back and compared with `splatParticles`, whose f64 sums do not wrap.
// tests/gfx/checks/particles.js links and runs it, and answers 77 as a skip
// when no adapter answers, as examples/gfx/compute.ts does.
import { GpuError, openOffscreenGpu } from "nish/gpu/context"
import { GPU_BUFFER_STORAGE, GPU_BUFFER_UNIFORM, createBuffer } from "nish/gpu/buffer"
import { createComputePipeline, createShaderModule } from "nish/gpu/pipeline"
import { createComputeBindGroup } from "nish/gpu/texture"
import { beginCompute } from "nish/gpu/frame"
import {
  PARTICLE_BYTES,
  PARTICLE_GROUP,
  SPLAT_WORDS,
  attractUniforms,
  particleComputeWgsl,
  particleSplatWgsl,
  seedUniforms,
  splatScale,
  splatUniforms,
  stepUniforms,
} from "../../examples/gfx/demos/particles-kernel"
import { attractParticles, seedParticles, splatParticles, stepParticles } from "./particles-reference"

// The particles stepped.
const COUNT: i32 = 1024
// COUNT particles' floats.
const FLOATS: i32 = 8192
// The steps, each 1/60 s.
const STEPS: i32 = 60
// The seed every particle's start is hashed from.
const SEED: i32 = 2568
// The tolerance relative to a float's size plus 1: f32 rounding that differs
// between a GPU and the CPU grows over 60 steps to about 1e-6 here.
const REL: f64 = 0.0005
// A step's seconds.
const DT: f64 = 0.016666666666666666
// Where the pointer is held, and its pull while it is.
const PX: f64 = 0.3
const PY: f64 = -0.2
const PULL: f64 = 0.4
const NONE: f64 = 0.0
// How far the reference must move from its seed for the check to mean anything.
const MOVED: f64 = 0.01
// The attract steps, each checked alone.
const ATTRACTS: i32 = 8
// ATTRACTS steps' floats.
const ATTRACT_FLOATS: i32 = 65536
// The attract steps' tolerance.
const ATTRACT_REL: f64 = 0.002
// The attract steps' first time: inside a morph, so the parameters are no preset's.
const ATTRACT_T: f64 = 8.5
// The splat's pixels: SPLAT_W * SPLAT_H, and its sums: that * SPLAT_WORDS.
const SPLAT_W: i32 = 64
const SPLAT_H: i32 = 48
const SPLAT_PIXELS_SMALL: i32 = 3072
const SPLAT_SUMS: i32 = 9216
// The splat's field-to-clip scales, hue shift and speed gain.
const SPLAT_SX: f64 = 0.6
const SPLAT_SY: f64 = 0.8
const SPLAT_HUE: f64 = 0.25
const SPLAT_GAIN: f64 = 3.0
// A sum's tolerance per particle in it, as a share of the scale: WGSL lets
// `cos` be 2^-11 off and `atan2` 4096 ulp, so a colour may be about 1e-3
// off, plus 2 for the truncation.
const SPLAT_REL: f64 = 0.002
// The sums allowed past the tolerance: a particle within a rounding of a
// pixel's edge lands on either side, which moves its 3 words in 2 pixels.
const SPLAT_MISPLACED: i32 = 24
// The pixels the splat must cover for its check to mean anything.
const SPLAT_COVERED: i32 = 200
// 2^32 - 1, the largest u32 sum.
const U32_MAX: f64 = 4294967295.0

/** Whether the pointer is held at step k. */
const held = (k: i32): boolean => k >= 20 && k < 40

/**
 * The largest difference between `got` and `want` relative to the
 * reference's size plus 1, or 1e9 when their lengths differ.
 */
const worst = (got: f32[], want: f32[]): f64 => {
  if (got.length !== want.length) {
    const far: f64 = 1e9
    return far
  }
  let w: f64 = 0.0
  const nan: f64 = 1e9
  for (let i = 0; i < want.length && i < got.length; i++) {
    const a = toF64(got[i])
    const b = toF64(want[i])
    const d = Math.abs(a - b) / (Math.abs(b) + 1.0)
    // A NaN is never within the tolerance.
    w = d !== d ? nan : d <= w ? w : d
  }
  return w
}

/** Copies `n` floats of `src` from `from` into `dst` at `to`, stopping at either's end. */
const copy = (dst: f32[], to: i32, src: f32[], from: i32, n: i32): void => {
  let d = to
  let s = from
  for (let i = 0; i < n; i++) {
    if (d < 0 || d >= dst.length || s < 0 || s >= src.length) {
      return
    }
    dst[d] = src[s]
    d++
    s++
  }
}

/** Attract step k's 16 floats, written into `u`. */
const attractAt = (u: Float32Array, k: i32): void => {
  attractUniforms(u, 0, ATTRACT_T + toF64(k) * DT, COUNT, k)
}

/** The 16 floats in `u` as the list a buffer write takes. */
const block = (u: Float32Array): f32[] => {
  const out = new Array<f32>(16)
  for (let k = 0; k < 16 && k < u.length; k++) {
    out[k] = u[k]
  }
  return out
}

/**
 * Writes COUNT particles into `ps`, all at the origin moving at speed 1
 * along x: under hue 0 and gain 1 each one's red is the palette's 1, so a
 * pixel's red sum is COUNT times the scale, the most `splatScale` allows.
 */
const stack = (ps: f32[]): void => {
  const one: f32 = 1.0
  let at = 0
  for (let i = 0; i < COUNT; i++) {
    if (at > ps.length - 8) {
      return
    }
    ps[at] = 0
    ps[at + 1] = 0
    ps[at + 2] = 0
    ps[at + 3] = one
    ps[at + 4] = one
    ps[at + 5] = 0
    ps[at + 6] = 0
    ps[at + 7] = 0
    at += 8
  }
}

/**
 * Compares the GPU's sums `got` (u32s read as f32 bits) with the reference's
 * `want`: a sum is within the tolerance when it is within SPLAT_REL of the
 * scale `s` per particle the pixel took in `hits`, plus 2. Prints the words
 * past it, the covered pixels and the largest reference sum, and answers
 * whether at most SPLAT_MISPLACED are past it, at least `covered` pixels
 * were hit and every reference sum fits a u32.
 */
const splatMatches = (name: string, got: f32[], want: f64[], hits: i32[], s: f64, covered: i32): boolean => {
  let past = 0
  let most: f64 = 0.0
  let worstWord: f64 = 0.0
  for (let i = 0; i < want.length && i < got.length; i++) {
    const g = toF64(toU32(f32ToBits(got[i])))
    const pixel = i / SPLAT_WORDS
    let n: f64 = 0.0
    if (pixel >= 0 && pixel < hits.length) {
      n = toF64(hits[pixel])
    }
    const d = Math.abs(g - want[i])
    if (d > n * SPLAT_REL * s + 2.0 && past < want.length) {
      if (past < 6) {
        console.log(`  word ${i}: got ${g} want ${want[i]} hits ${n}`)
      }
      past++
    }
    most = want[i] > most ? want[i] : most
    worstWord = d > worstWord ? d : worstWord
  }
  let hit = 0
  for (let p = 0; p < hits.length; p++) {
    if (hits[p] > 0 && hit < hits.length) {
      hit++
    }
  }
  const fits = most <= U32_MAX
  console.log(`${name}: ${past} sums past the tolerance, ${hit} pixels covered, largest sum ${most}, fits a u32 ${fits ? "yes" : "no"}`)
  return got.length === want.length && past <= SPLAT_MISPLACED && hit >= covered && fits
}

/**
 * Seeds and steps on the GPU, reading the particles back into `got`, then
 * splats them into `splat`, then attracts ATTRACTS times, reading each
 * step's particles into `states`, then splats COUNT stacked particles into
 * `stacked`; the Ok is 0 when every read filled.
 */
const runGpu = (got: f32[], states: f32[], splat: f32[], stacked: f32[]): Result<i32, GpuError> => {
  using gpu = openOffscreenGpu(1, 1).orReturn()
  if (gpu.lost()) {
    const e = gpu.nextError()
    console.log(`no adapter: ${e !== null ? e.message : "none answered"}`)
    return Ok(77)
  }
  using particles = createBuffer(gpu, COUNT * PARTICLE_BYTES, GPU_BUFFER_STORAGE).orReturn()
  using params = createBuffer(gpu, 64, GPU_BUFFER_UNIFORM).orReturn()
  using shader = createShaderModule(gpu, particleComputeWgsl()).orReturn()
  using seed = createComputePipeline(gpu, shader, "seed").orReturn()
  using step = createComputePipeline(gpu, shader, "step").orReturn()
  using attract = createComputePipeline(gpu, shader, "attract").orReturn()
  using seedGroup = createComputeBindGroup(gpu, seed, 0).orReturn()
  seedGroup.bindBuffer(0, particles).orReturn()
  seedGroup.bindBuffer(8, params).orReturn()
  using stepGroup = createComputeBindGroup(gpu, step, 0).orReturn()
  stepGroup.bindBuffer(0, particles).orReturn()
  stepGroup.bindBuffer(8, params).orReturn()
  using attractGroup = createComputeBindGroup(gpu, attract, 0).orReturn()
  attractGroup.bindBuffer(0, particles).orReturn()
  attractGroup.bindBuffer(8, params).orReturn()
  using sums = createBuffer(gpu, SPLAT_SUMS * 4, GPU_BUFFER_STORAGE).orReturn()
  using splatShader = createShaderModule(gpu, particleSplatWgsl()).orReturn()
  using clear = createComputePipeline(gpu, splatShader, "clear").orReturn()
  using splatter = createComputePipeline(gpu, splatShader, "splat").orReturn()
  // `clear` reads only the sums and the block, so its layout has no binding 0.
  using clearGroup = createComputeBindGroup(gpu, clear, 0).orReturn()
  clearGroup.bindBuffer(1, sums).orReturn()
  clearGroup.bindBuffer(8, params).orReturn()
  using splatGroup = createComputeBindGroup(gpu, splatter, 0).orReturn()
  splatGroup.bindBuffer(0, particles).orReturn()
  splatGroup.bindBuffer(1, sums).orReturn()
  splatGroup.bindBuffer(8, params).orReturn()
  const groups = (COUNT + PARTICLE_GROUP - 1) / PARTICLE_GROUP
  const clearGroups = (SPLAT_SUMS + PARTICLE_GROUP - 1) / PARTICLE_GROUP
  const dirt = new Array<u32>(SPLAT_SUMS)
  for (let k = 0; k < dirt.length; k++) {
    dirt[k] = 4294967295
  }
  const u = new Float32Array(16)
  seedUniforms(u, 0, COUNT, SEED)
  params.writeF32(gpu, 0, block(u)).orReturn()
  {
    using pass = beginCompute(gpu).orReturn()
    pass.setPipeline(seed)
    pass.setBindGroup(0, seedGroup).orReturn()
    pass.dispatch(groups, 1, 1).orReturn()
  }
  // One pass per step: each pass is its own submit, so each step reads the
  // uniforms written just before it.
  for (let k = 0; k < STEPS; k++) {
    stepUniforms(u, 0, toF64(k) * DT, DT, COUNT, PX, PY, held(k) ? PULL : NONE)
    params.writeF32(gpu, 0, block(u)).orReturn()
    using pass = beginCompute(gpu).orReturn()
    pass.setPipeline(step)
    pass.setBindGroup(0, stepGroup).orReturn()
    pass.dispatch(groups, 1, 1).orReturn()
  }
  let filled = particles.readInto(gpu, got, 0).orReturn()
  // The sums start dirty, so a splat without its clear reads them.
  sums.writeU32(gpu, 0, dirt).orReturn()
  splatUniforms(u, 0, COUNT, SPLAT_W, SPLAT_H, SPLAT_SX, SPLAT_SY, SPLAT_HUE, SPLAT_GAIN)
  params.writeF32(gpu, 0, block(u)).orReturn()
  {
    using pass = beginCompute(gpu).orReturn()
    pass.setPipeline(clear)
    pass.setBindGroup(0, clearGroup).orReturn()
    pass.dispatch(clearGroups, 1, 1).orReturn()
  }
  {
    using pass = beginCompute(gpu).orReturn()
    pass.setPipeline(splatter)
    pass.setBindGroup(0, splatGroup).orReturn()
    pass.dispatch(groups, 1, 1).orReturn()
  }
  filled = sums.readInto(gpu, splat, 0).orReturn() && filled
  const one = new Array<f32>(FLOATS)
  for (let k = 0; k < ATTRACTS; k++) {
    attractAt(u, k)
    params.writeF32(gpu, 0, block(u)).orReturn()
    {
      using pass = beginCompute(gpu).orReturn()
      pass.setPipeline(attract)
      pass.setBindGroup(0, attractGroup).orReturn()
      pass.dispatch(groups, 1, 1).orReturn()
    }
    filled = particles.readInto(gpu, one, 0).orReturn() && filled
    copy(states, k * FLOATS, one, 0, FLOATS)
  }
  stack(one)
  particles.writeF32(gpu, 0, one).orReturn()
  sums.writeU32(gpu, 0, dirt).orReturn()
  splatUniforms(u, 0, COUNT, SPLAT_W, SPLAT_H, SPLAT_SX, SPLAT_SY, 0.0, 1.0)
  params.writeF32(gpu, 0, block(u)).orReturn()
  {
    using pass = beginCompute(gpu).orReturn()
    pass.setPipeline(clear)
    pass.setBindGroup(0, clearGroup).orReturn()
    pass.dispatch(clearGroups, 1, 1).orReturn()
  }
  {
    using pass = beginCompute(gpu).orReturn()
    pass.setPipeline(splatter)
    pass.setBindGroup(0, splatGroup).orReturn()
    pass.dispatch(groups, 1, 1).orReturn()
  }
  filled = sums.readInto(gpu, stacked, 0).orReturn() && filled
  const e = gpu.nextError()
  if (e !== null) {
    return Err(e)
  }
  return Ok(filled ? 0 : 1)
}

/**
 * The worst difference over the attract steps: each step's reference maps
 * the GPU's particles from the step before, `got` before the first. Prints
 * whether the reference moved them.
 */
const attractWorst = (got: f32[], states: f32[]): f64 => {
  const work = new Array<f32>(FLOATS)
  const before = new Array<f32>(FLOATS)
  const gpuStep = new Array<f32>(FLOATS)
  const u = new Float32Array(16)
  let w: f64 = 0.0
  let moved: f64 = 0.0
  for (let k = 0; k < ATTRACTS; k++) {
    if (k === 0) {
      copy(work, 0, got, 0, FLOATS)
    } else {
      copy(work, 0, states, (k - 1) * FLOATS, FLOATS)
    }
    copy(before, 0, work, 0, FLOATS)
    copy(gpuStep, 0, states, k * FLOATS, FLOATS)
    attractAt(u, k)
    attractParticles(work, COUNT, u)
    const d = worst(gpuStep, work)
    w = d > w || d !== d ? d : w
    const m = worst(work, before)
    moved = m > moved ? m : moved
  }
  console.log(`attract moved ${moved > MOVED ? "yes" : "no"}`)
  return w
}

export const main = (): i32 => {
  const got = new Array<f32>(FLOATS)
  const states = new Array<f32>(ATTRACT_FLOATS)
  const splat = new Array<f32>(SPLAT_SUMS)
  const stacked = new Array<f32>(SPLAT_SUMS)
  const r = runGpu(got, states, splat, stacked)
  if (r.isErr()) {
    const e = r.error
    console.error(`particles-step: gpu error ${e.kind}: ${e.message}`)
    return 1
  }
  const ran = r.unwrapOr(1)
  if (ran === 77) {
    return 77
  }
  if (ran !== 0) {
    console.log("the read did not fill")
    return 1
  }
  const want = new Array<f32>(FLOATS)
  seedParticles(want, COUNT, SEED)
  const u = new Float32Array(16)
  for (let k = 0; k < STEPS; k++) {
    stepUniforms(u, 0, toF64(k) * DT, DT, COUNT, PX, PY, held(k) ? PULL : NONE)
    stepParticles(want, COUNT, u)
  }
  // The particles moved: a step that did nothing would match a seed-only reference.
  const still = new Array<f32>(FLOATS)
  seedParticles(still, COUNT, SEED)
  const moved = worst(want, still)
  const w = worst(got, want)
  console.log(`moved ${moved > MOVED ? "yes" : "no"}`)
  const stepped = w <= REL && moved > MOVED
  console.log(
    `particles ${stepped ? "match" : "differ from"} the reference over ${STEPS} steps of ${COUNT}: worst ${w}`
  )
  const aw = attractWorst(got, states)
  const attracted = aw <= ATTRACT_REL
  console.log(
    `attract steps ${attracted ? "match" : "differ from"} the reference over ${ATTRACTS} steps of ${COUNT}: worst ${aw}`
  )
  // The splat of the GPU's stepped particles, so the step's own rounding
  // does not move a particle across a pixel's edge.
  const s = splatScale(COUNT)
  const want2 = new Array<f64>(SPLAT_SUMS)
  const hits = new Array<i32>(SPLAT_PIXELS_SMALL)
  splatUniforms(u, 0, COUNT, SPLAT_W, SPLAT_H, SPLAT_SX, SPLAT_SY, SPLAT_HUE, SPLAT_GAIN)
  splatParticles(got, COUNT, u, want2, hits)
  const splatted = splatMatches("splat", splat, want2, hits, s, SPLAT_COVERED)
  const ps = new Array<f32>(FLOATS)
  stack(ps)
  const want3 = new Array<f64>(SPLAT_SUMS)
  const hits3 = new Array<i32>(SPLAT_PIXELS_SMALL)
  splatUniforms(u, 0, COUNT, SPLAT_W, SPLAT_H, SPLAT_SX, SPLAT_SY, 0.0, 1.0)
  splatParticles(ps, COUNT, u, want3, hits3)
  const full = splatMatches("stacked splat", stacked, want3, hits3, s, 1)
  console.log(`splat ${splatted && full ? "matches" : "differs from"} the reference`)
  return stepped && attracted && splatted && full ? 0 : 1
}
