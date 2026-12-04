// The particles demo's seed and step (WP89 S15) written in Nish, operation for
// operation as examples/gfx/demos/particles-kernel.ts's WGSL does them, in
// f32: the reference tests/gfx/particles-step.ts compares the GPU's
// particles with. The hash and the lattice are integers, so they agree
// exactly; the floats differ only by the rounding a GPU may do differently
// (a fused multiply-add, an inverseSqrt within its few ulps).
import {
  FIELD_CONFINE,
  FIELD_DRAG,
  FIELD_FLOW,
  FIELD_FREQ,
  FIELD_SOFT,
} from "../../examples/gfx/demos/particles-kernel"

/** The WGSL's `hash`: xor-shifts and two odd multiplies, wrapping as u32 does. */
const hash = (x: u32): u32 => {
  let h = x
  h = h ^ (h >> 16)
  h = h * 0x7feb352d
  h = h ^ (h >> 15)
  h = h * 0x846ca68b
  h = h ^ (h >> 16)
  return h
}

/** The WGSL's `unit`: a hash's top 24 bits as a float in [0, 1). */
const unit = (h: u32): f32 => {
  // 2^-24, exactly.
  const scale: f64 = 0.000000059604644775390625
  return toF32(toF64(h >> 8) * scale)
}

/** floor of an f32, exactly. */
const floorF = (x: f32): f32 => toF32(Math.floor(toF64(x)))

/** 2^-15, exactly, as an f32. */
const invHalf = (): f32 => 0.000030517578125
/** 1 as an f32. */
const oneF = (): f32 => 1.0

/** The corner gradient's x and y at (ix, iy), as the WGSL's `corner`. */
const cornerX = (ix: i32, iy: i32): f32 => {
  const h = hash(toU32(ix & 255) + hash(toU32(iy & 255)))
  return toF32(toF64(h & 0xffff)) * invHalf() - oneF()
}
const cornerY = (ix: i32, iy: i32): f32 => {
  const h = hash(toU32(ix & 255) + hash(toU32(iy & 255)))
  return toF32(toF64(h >> 16)) * invHalf() - oneF()
}

/** The WGSL's `noiseGrad` at (qx, qy), adding its (dn/dx, dn/dy) into `g`. */
const noiseGrad = (qx: f32, qy: f32, g: f32[]): void => {
  const cx = floorF(qx)
  const cy = floorF(qy)
  const ix = toI32(toF64(cx))
  const iy = toI32(toF64(cy))
  const fx = qx - cx
  const fy = qy - cy
  const one: f32 = 1.0
  // The WGSL masks ix + 1 to 8 bits as a u32; masking first agrees with it
  // and keeps the + in range.
  const x0 = ix & 255
  const y0 = iy & 255
  const x1 = (x0 + 1) & 255
  const y1 = (y0 + 1) & 255
  const g00x = cornerX(x0, y0)
  const g00y = cornerY(x0, y0)
  const g10x = cornerX(x1, y0)
  const g10y = cornerY(x1, y0)
  const g01x = cornerX(x0, y1)
  const g01y = cornerY(x0, y1)
  const g11x = cornerX(x1, y1)
  const g11y = cornerY(x1, y1)
  const n00 = g00x * fx + g00y * fy
  const n10 = g10x * (fx - one) + g10y * fy
  const n01 = g01x * fx + g01y * (fy - one)
  const n11 = g11x * (fx - one) + g11y * (fy - one)
  const six: f32 = 6.0
  const fifteen: f32 = 15.0
  const ten: f32 = 10.0
  const thirty: f32 = 30.0
  const two: f32 = 2.0
  const ux = fx * fx * fx * (fx * (fx * six - fifteen) + ten)
  const uy = fy * fy * fy * (fy * (fy * six - fifteen) + ten)
  const dux = thirty * fx * fx * (fx * (fx - two) + one)
  const duy = thirty * fy * fy * (fy * (fy - two) + one)
  const n0 = n00 + ux * (n10 - n00)
  const n1 = n01 + ux * (n11 - n01)
  const dx0 = g00x + ux * (g10x - g00x) + dux * (n10 - n00)
  const dx1 = g01x + ux * (g11x - g01x) + dux * (n11 - n01)
  const dy0 = g00y + ux * (g10y - g00y)
  const dy1 = g01y + ux * (g11y - g01y)
  if (g.length >= 2) {
    g[0] = g[0] + (dx0 + uy * (dx1 - dx0))
    g[1] = g[1] + (dy0 + uy * (dy1 - dy0) + duy * (n1 - n0))
  }
}

/** The WGSL's `pull` of an attractor at (ax, ay) on (px, py), added into `f`. */
const pull = (ax: f32, ay: f32, px: f32, py: f32, strength: f32, f: f32[]): void => {
  const dx = ax - px
  const dy = ay - py
  const r2 = dx * dx + dy * dy + toF32(FIELD_SOFT)
  const one: f64 = 1.0
  const s = toF32(one / Math.sqrt(toF64(r2)))
  const k = strength * s * s * s
  if (f.length >= 2) {
    f[0] = f[0] + dx * k
    f[1] = f[1] + dy * k
  }
}

/**
 * Fills particles [0, count) of `ps` from `seed`, as the WGSL's `seed` does.
 * @param ps The particles, PARTICLE_FLOATS floats each.
 * @param count The particles to fill.
 * @param seed The seed every particle's start is hashed from.
 */
export const seedParticles = (ps: f32[], count: i32, seed: i32): void => {
  const s = hash(toU32(seed))
  const span: f32 = 1.8
  const half: f32 = 0.9
  let at = 0
  for (let i = 0; i < count; i++) {
    // PARTICLE_FLOATS, written out so the prover reads the bound.
    if (at > ps.length - 8) {
      return
    }
    const h = hash(toU32(i) ^ s)
    const a = hash(h)
    const b = hash(a)
    ps[at] = unit(h) * span - half
    ps[at + 1] = unit(a) * span - half
    ps[at + 2] = unit(b)
    ps[at + 3] = 1
    ps[at + 4] = 0
    ps[at + 5] = 0
    ps[at + 6] = 0
    ps[at + 7] = 0
    at += 8
  }
}

/**
 * Moves particles [0, count) of `ps` by one step, as the WGSL's `step` does,
 * reading the 16 floats `u` the dispatch would.
 * @param ps The particles, PARTICLE_FLOATS floats each.
 * @param count The particles to step.
 * @param u The dispatch's 16 floats (examples/gfx/demos/particles-kernel.ts's `stepUniforms`).
 */
export const stepParticles = (ps: f32[], count: i32, u: Float32Array): void => {
  if (u.length < 16) {
    return
  }
  const dt = u[0]
  const drift = u[1]
  const g: f32[] = [0, 0]
  const f: f32[] = [0, 0]
  const two: f32 = 2.0
  const offset: f32 = 17.0
  const one: f32 = 1.0
  const zero: f32 = 0.0
  const freq = toF32(FIELD_FREQ)
  const flowK = freq * toF32(FIELD_FLOW)
  const drag = toF32(FIELD_DRAG)
  const confine = toF32(FIELD_CONFINE)
  let at = 0
  for (let i = 0; i < count; i++) {
    // PARTICLE_FLOATS, written out so the prover reads the bound.
    if (at > ps.length - 8) {
      return
    }
    const px = ps[at]
    const py = ps[at + 1]
    const vx = ps[at + 4]
    const vy = ps[at + 5]
    const qx = px * freq + drift
    const qy = py * freq - drift
    g[0] = 0
    g[1] = 0
    noiseGrad(qx, qy, g)
    noiseGrad(qx * two + offset, qy * two + offset, g)
    f[0] = (g[1] * flowK - vx) * drag
    f[1] = (-g[0] * flowK - vy) * drag
    pull(u[8], u[9], px, py, u[14], f)
    pull(u[10], u[11], px, py, u[14], f)
    pull(u[12], u[13], px, py, u[14], f)
    pull(u[4], u[5], px, py, u[3], f)
    const r2 = px * px + py * py
    const c = confine * Math.max(r2 - one, zero)
    f[0] = f[0] - px * c
    f[1] = f[1] - py * c
    const nvx = vx + f[0] * dt
    const nvy = vy + f[1] * dt
    ps[at] = px + nvx * dt
    ps[at + 1] = py + nvy * dt
    ps[at + 4] = nvx
    ps[at + 5] = nvy
    ps[at + 6] = 0
    ps[at + 7] = 0
    at += 8
  }
}

/** sin of an f32, rounded to an f32. */
const sinF = (x: f32): f32 => toF32(Math.sin(toF64(x)))
/** cos of an f32, rounded to an f32. */
const cosF = (x: f32): f32 => toF32(Math.cos(toF64(x)))

/**
 * The WGSL's `attract`: particles [0, count) of `ps` mapped once through the
 * Clifford map `u` holds, 1 in 128 respawned by the hash of its index and the
 * frame. `u` is an attract dispatch's 16 floats.
 * @param ps The particles, PARTICLE_FLOATS floats each.
 * @param count The particles to map.
 * @param u The dispatch's 16 floats.
 */
export const attractParticles = (ps: f32[], count: i32, u: Float32Array): void => {
  if (u.length < 16) {
    return
  }
  const s = u[0]
  const frame = hash(toU32(toI32(toF64(u[1]))))
  const ka = u[4]
  const kb = u[5]
  const kc = u[6]
  const kd = u[7]
  const span: f32 = 1.8
  const half: f32 = 0.9
  const one: f32 = 1.0
  let at = 0
  for (let i = 0; i < count; i++) {
    // PARTICLE_FLOATS, written out so the prover reads the bound.
    if (at > ps.length - 8) {
      return
    }
    const h = hash(toU32(i) ^ frame)
    if ((h & 127) === 0) {
      const a = hash(h)
      const b = hash(a)
      ps[at] = unit(a) * span - half
      ps[at + 1] = unit(b) * span - half
      ps[at + 3] = one
      ps[at + 4] = 0
      ps[at + 5] = 0
    } else {
      const px = ps[at]
      const py = ps[at + 1]
      const x = px * s
      const y = py * s
      const nx = (sinF(ka * y) + kc * cosF(ka * x)) / s
      const ny = (sinF(kb * x) + kd * cosF(kb * y)) / s
      ps[at] = nx
      ps[at + 1] = ny
      ps[at + 3] = one
      ps[at + 4] = nx - px
      ps[at + 5] = ny - py
    }
    ps[at + 6] = 0
    ps[at + 7] = 0
    at += 8
  }
}

/** The WGSL's `atan2`, in f32, with the kernel's 0 for a still particle (0, 0). */
const atan2F = (y: f32, x: f32): f32 => toF32(Math.atan2(toF64(y), toF64(x)))

/** The WGSL's `sqrt`, in f32. */
const sqrtF = (x: f32): f32 => toF32(Math.sqrt(toF64(x)))

/** The WGSL's `clamp(x, 0, 1)`, in f32. */
const unitClamp = (x: f32): f32 => {
  const zero: f32 = 0.0
  const one: f32 = 1.0
  return x < zero ? zero : x > one ? one : x
}

/** One channel of the WGSL's `palette`: base + amp * cos(2 pi (t + phase)). */
const paletteChannel = (t: f32, base: f32, amp: f32, phase: f32): f32 => {
  const turn: f32 = 6.2831853
  return base + amp * cosF(turn * (t + phase))
}

/**
 * The WGSL's `splat`: particles [0, count) of `ps` each added to the pixel
 * it lands on, `u32(colour * scale)` per channel, as `particleSplatWgsl`
 * does. The sums are f64, so a sum past 2^32 - 1 shows here where the GPU's
 * `atomicAdd` would wrap.
 * @param ps The particles, PARTICLE_FLOATS floats each.
 * @param count The particles to splat.
 * @param u A splat dispatch's 16 floats.
 * @param sums The width by height by 3 sums, added to.
 * @param hits The particles each pixel took, added to.
 */
export const splatParticles = (ps: f32[], count: i32, u: Float32Array, sums: f64[], hits: i32[]): void => {
  if (u.length < 16) {
    return
  }
  const s = u[1]
  const w = u[2]
  const h = u[3]
  const sx = u[4]
  const sy = u[5]
  const shift = u[6]
  const gain = u[7]
  const half: f32 = 0.5
  const zero: f32 = 0.0
  const lo: f32 = 0.3
  const hi: f32 = 0.7
  const toTurns: f32 = 0.15915494
  const wf = toF64(w)
  const hf = toF64(h)
  let at = 0
  for (let i = 0; i < count; i++) {
    // PARTICLE_FLOATS, written out so the prover reads the bound.
    if (at > ps.length - 8) {
      return
    }
    const cx = ps[at] * sx
    const cy = ps[at + 1] * sy
    const vx = ps[at + 4]
    const vy = ps[at + 5]
    at += 8
    const fx = (cx * half + half) * w
    const fy = (half - cy * half) * h
    if (!(fx >= zero && fx < w && fy >= zero && fy < h)) {
      continue
    }
    const x = Math.min(Math.floor(toF64(fx)), wf - 1.0)
    const y = Math.min(Math.floor(toF64(fy)), hf - 1.0)
    const speed = unitClamp(sqrtF(vx * vx + vy * vy) * gain)
    const hue = atan2F(vy, vx) * toTurns + shift
    const k = lo + hi * speed
    const r = unitClamp(paletteChannel(hue, 0.55, 0.45, 0.0) * k)
    const g = unitClamp(paletteChannel(hue, 0.45, 0.45, 0.18) * k)
    const b = unitClamp(paletteChannel(hue, 0.6, 0.4, 0.42) * k)
    const at32 = y * wf + x
    // A pixel past the sums, or past any frame the demo draws, is skipped.
    if (!(at32 >= 0.0 && at32 < toF64(hits.length) && at32 < 16777216.0)) {
      continue
    }
    const pixel = toI32(at32)
    if (pixel < 0 || pixel >= hits.length || pixel >= 16777216) {
      continue
    }
    const word = pixel * 3
    if (word < 0 || word > sums.length - 3) {
      continue
    }
    const before = hits[pixel]
    if (before < 0 || before >= count) {
      continue
    }
    hits[pixel] = before + 1
    sums[word] = sums[word] + Math.floor(toF64(r * s))
    sums[word + 1] = sums[word + 1] + Math.floor(toF64(g * s))
    sums[word + 2] = sums[word + 2] + Math.floor(toF64(b * s))
  }
}
