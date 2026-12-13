// The ray tracer of examples/gfx/demos/raytrace.ts (WP101 S4): glass, mirror
// and matte spheres over a checker floor under an area light, traced on the
// CPU into an accumulator that refines to a clean image while the camera is
// still. Nothing here touches the GPU, so bench/gfx-raytrace/main.ts times
// the same frames with none.
//
// A call of `raytraceSample` adds one sample to every pixel: a ray through a
// jittered point of the pixel (its centre under `raytraceSetSteady`), followed through mirror bounces and glass
// (Schlick's Fresnel picks reflection or refraction, total internal
// reflection reflects) until it meets the light, the sky or a matte
// surface. A matte surface takes one sample of the area light, its shadow
// ray passing through the glass sphere at GLASS_SHADOW of its light and
// stopped by any other, and a sky term for the light it does not trace. The
// sequence of random numbers for a sample starts from a hash of the pixel
// and the sample's index, so a pixel's samples are the same on any thread,
// in any band and at any thread count.
//
// The sphere test runs four spheres a lane each in f32x4, or one at a time
// in f32 (`raytraceSetSimd`): both compute each lane's distance by the same
// operations in the same order, so the two paths answer the same bits, the
// check "raytrace: the scalar and simd paths hash alike" in
// tests/gfx/checks/raytrace.js. Rows are traced in bands of BAND_ROWS, each
// band a call of `parallelMapInto` that answers its pixels' radiance and
// writes nothing else; the calling thread adds the answers into ACC.
// `raytraceTonemap` turns ACC into 0xRRGGBB pixels.
//
// Every value is an f32 computed in one order, so the C twin,
// bench/gfx-raytrace/frame.c, traces the same frame from the same steps.
import { parallelMapInto } from "nish/threads"
import { add, extract, f32x4, gt, mul, neg, select, splatF32x4, sqrt, sub } from "nish:simd"

/** The widest frame `raytraceSample` traces. */
export const RAYTRACE_WIDTH_MAX: i32 = 1920
/** The tallest frame `raytraceSample` traces. */
export const RAYTRACE_HEIGHT_MAX: i32 = 1080

// The accumulator: three f32 a pixel, linear red, green and blue, the sum of
// the samples taken since the last reset.
const ACC = new Float32Array(6220800)

// STATE: the frame's width and height, the samples in ACC, 1 when the
// sphere test runs one sphere at a time, so the zeroed start runs it in
// f32x4, and 1 when a sample takes the middle of every random choice, so the
// zeroed start draws them. Written on the calling thread before the bands.
const STATE = new Int32Array(5)
const S_WIDTH: i32 = 0
const S_HEIGHT: i32 = 1
const S_SAMPLES: i32 = 2
const S_SCALAR: i32 = 3
const S_STEADY: i32 = 4

// CAM: the eye, then the unit right, up and forward axes, then the tangent
// of half the vertical field of view and the width over the height.
const CAM = new Float32Array(14)
const C_EYE: i32 = 0
const C_RIGHT: i32 = 3
const C_UP: i32 = 6
const C_FWD: i32 = 9
const C_TAN: i32 = 12
const C_ASPECT: i32 = 13

// The point the camera orbits, and its vertical field of view's half
// tangent.
const AIM_X: f64 = 0.4
const AIM_Y: f64 = 0.75
const AIM_Z: f64 = 0.45
const TAN_HALF: f64 = 0.5

// The spheres, a lane each: centre, radius and radius squared. 0 is glass,
// 1 a mirror, 2 and 3 matte with the albedo in SA_R, SA_G, SA_B.
const SX = new Float32Array(4)
const SY = new Float32Array(4)
const SZ = new Float32Array(4)
const SR = new Float32Array(4)
const SR2 = new Float32Array(4)
const SA_R = new Float32Array(4)
const SA_G = new Float32Array(4)
const SA_B = new Float32Array(4)
const GLASS: i32 = 0
const MIRROR: i32 = 1
// What hit a ray when no sphere did: the floor, the light, nothing.
const FLOOR: i32 = 4
const LIGHT: i32 = 5
const NONE: i32 = -1

// The area light: a rectangle facing down at LIGHT_Y, from LIGHT_X0 by
// LIGHT_W along x and from LIGHT_Z0 by LIGHT_D along z, giving LE_R, LE_G,
// LE_B a unit of area.
const LIGHT_Y: f32 = 5.5
const LIGHT_X0: f32 = -1.25
const LIGHT_W: f32 = 2.5
const LIGHT_Z0: f32 = -0.75
const LIGHT_D: f32 = 1.5
const LIGHT_AREA: f32 = 3.75
const LE_R: f32 = 17.0
const LE_G: f32 = 15.5
const LE_B: f32 = 13.0

// A shadow ray through the glass sphere keeps this much of the light.
const GLASS_SHADOW: f32 = 0.55
// Glass's index of refraction, and its normal-incidence reflectance.
const GLASS_ETA: f32 = 1.5
const GLASS_F0: f32 = 0.04
// What a mirror bounce keeps.
const MIRROR_KEEP: f32 = 0.9
// How far a new ray starts off its surface; the farthest a floor hit counts.
const EPS: f32 = 0.001
const FAR: f32 = 1.0e30
const FLOOR_FAR: f32 = 80.0
// The most surfaces a ray meets.
const DEPTH_MAX: i32 = 8
// 1 / pi, for the matte surfaces' light.
const INV_PI: f32 = 0.31830987
// Rows to a band of `parallelMapInto`.
const BAND_ROWS: i32 = 2

/** Places the spheres; every frame traces the same scene. */
const sceneInit = (): void => {
  if (SX.length < 4 || SY.length < 4 || SZ.length < 4 || SR.length < 4 || SR2.length < 4) {
    return
  }
  if (SA_R.length < 4 || SA_G.length < 4 || SA_B.length < 4) {
    return
  }
  SX[0] = -1.2
  SY[0] = 1.0
  SZ[0] = 0.7
  SR[0] = 1.0
  SX[1] = 1.35
  SY[1] = 1.0
  SZ[1] = -0.6
  SR[1] = 1.0
  SX[2] = 0.35
  SY[2] = 0.5
  SZ[2] = 2.1
  SR[2] = 0.5
  SX[3] = 2.45
  SY[3] = 0.6
  SZ[3] = 1.45
  SR[3] = 0.6
  SA_R[2] = 0.85
  SA_G[2] = 0.36
  SA_B[2] = 0.12
  SA_R[3] = 0.1
  SA_G[3] = 0.55
  SA_B[3] = 0.55
  for (let k: i32 = 0; k < 4; k++) {
    SR2[k] = SR[k] * SR[k]
  }
}

/**
 * Points the camera at the scene from `yaw` and `pitch` radians around its
 * aim, `distance` units out, for frames `width` by `height`.
 *
 * @param yaw the angle around the vertical axis, 0 looking along -z
 * @param pitch the angle above the floor, kept from 0.05 to 1.45
 * @param distance units from the aim to the eye, kept from 2 to 30
 * @param width the frame's width in pixels, for its aspect
 * @param height the frame's height in pixels, for its aspect
 */
export const raytraceCamera = (yaw: f64, pitch: f64, distance: f64, width: i32, height: i32): void => {
  if (CAM.length < 14) {
    return
  }
  sceneInit()
  const p: f64 = Math.min(Math.max(pitch, 0.05), 1.45)
  const r: f64 = Math.min(Math.max(distance, 2.0), 30.0)
  const ex: f64 = AIM_X + r * Math.cos(p) * Math.sin(yaw)
  const ey: f64 = AIM_Y + r * Math.sin(p)
  const ez: f64 = AIM_Z + r * Math.cos(p) * Math.cos(yaw)
  let fx: f64 = AIM_X - ex
  let fy: f64 = AIM_Y - ey
  let fz: f64 = AIM_Z - ez
  const fl: f64 = Math.sqrt(fx * fx + fy * fy + fz * fz)
  fx = fx / fl
  fy = fy / fl
  fz = fz / fl
  // right = forward x (0, 1, 0), up = right x forward
  let rx: f64 = -fz
  let rz: f64 = fx
  const rl: f64 = Math.sqrt(rx * rx + rz * rz)
  rx = rx / rl
  rz = rz / rl
  const ux: f64 = -rz * fy
  const uy: f64 = rz * fx - rx * fz
  const uz: f64 = rx * fy
  CAM[C_EYE] = toF32(ex)
  CAM[C_EYE + 1] = toF32(ey)
  CAM[C_EYE + 2] = toF32(ez)
  CAM[C_RIGHT] = toF32(rx)
  CAM[C_RIGHT + 1] = 0.0
  CAM[C_RIGHT + 2] = toF32(rz)
  CAM[C_UP] = toF32(ux)
  CAM[C_UP + 1] = toF32(uy)
  CAM[C_UP + 2] = toF32(uz)
  CAM[C_FWD] = toF32(fx)
  CAM[C_FWD + 1] = toF32(fy)
  CAM[C_FWD + 2] = toF32(fz)
  CAM[C_TAN] = toF32(TAN_HALF)
  CAM[C_ASPECT] = height > 0 ? toF32(toF64(width) / toF64(height)) : 1.0
}

/**
 * Chooses the sphere test: four spheres at a time in f32x4, or one at a time
 * in f32. Both answer the same bits; f32x4 until this turns it off.
 *
 * @param on true for f32x4
 */
export const raytraceSetSimd = (on: boolean): void => {
  if (STATE.length > S_SCALAR) {
    STATE[S_SCALAR] = on ? 0 : 1
  }
}

/**
 * Chooses how a sample makes its random choices: drawn from the pixel's
 * sequence, or each taken as 0.5, its middle. A steady sample goes through
 * the pixel's centre, lights a matte surface from the light's centre, and
 * reflects off glass only where more than half the light does, so it has no
 * grain, hard shadows and stepped edges: the frame for a camera that moves,
 * where one drawn sample a frame is all grain. Drawn until this turns it on.
 *
 * @param on true for the steady sample
 */
export const raytraceSetSteady = (on: boolean): void => {
  if (STATE.length > S_STEADY) {
    STATE[S_STEADY] = on ? 1 : 0
  }
}

/**
 * Empties the accumulator: the next sample starts the image over, as after
 * the camera moves.
 */
export const raytraceReset = (): void => {
  if (STATE.length > S_SAMPLES) {
    STATE[S_SAMPLES] = 0
  }
}

/**
 * The samples the accumulator holds for every pixel.
 *
 * @returns the samples since the last reset or change of size
 */
export const raytraceSamples = (): i32 => (STATE.length > S_SAMPLES ? STATE[S_SAMPLES] : 0)

/** The first of a pixel's random sequence for one sample: a hash of the three. */
const seedOf = (x: i32, y: i32, sample: i32): u32 => {
  let h: u32 =
    (toU32(x & 65535) * 73856093) ^ (toU32(y & 65535) * 19349663) ^ (toU32(sample & 16777215) * 83492791)
  h = (h ^ (h >> 16)) * 2246822519
  h = (h ^ (h >> 13)) * 3266489917
  return h ^ (h >> 16)
}

/** The next state of a sequence: a 32-bit linear congruential step. */
const next = (s: u32): u32 => s * 747796405 + 2891336453

/** A state's number from 0 up to 1: PCG's output permutation, its top 24 bits. */
const unit = (s: u32): f32 => {
  const w: u32 = ((s >> ((s >> 28) + 4)) ^ s) * 277803737
  return toF32(((w >> 22) ^ w) >> 8) * 0.000000059604645
}

/** A square root in f32: the f64 root rounded, which is the f32 root exactly. */
const root = (x: f32): f32 => toF32(Math.sqrt(toF64(x)))

/**
 * How far along the ray from (ox, oy, oz) by (dx, dy, dz) it first meets
 * sphere `k` past EPS, in f32 a step at a time, or FAR when it does not.
 */
const sphereAt = (k: i32, ox: f32, oy: f32, oz: f32, dx: f32, dy: f32, dz: f32): f32 => {
  if (k < 0 || k >= SX.length || k >= SY.length || k >= SZ.length || k >= SR2.length) {
    return FAR
  }
  const ocx: f32 = ox - SX[k]
  const ocy: f32 = oy - SY[k]
  const ocz: f32 = oz - SZ[k]
  const b: f32 = ocx * dx + ocy * dy + ocz * dz
  const c: f32 = ocx * ocx + ocy * ocy + ocz * ocz - SR2[k]
  const disc: f32 = b * b - c
  if (!(disc > 0.0)) {
    return FAR
  }
  const s: f32 = root(disc)
  const t0: f32 = -b - s
  if (t0 > EPS) {
    return t0
  }
  const t1: f32 = -b + s
  if (t1 > EPS) {
    return t1
  }
  return FAR
}

/**
 * Every sphere's distance along a ray in f32x4, a lane each: the steps of
 * `sphereAt` in its order, so each lane is the bits `sphereAt` answers.
 */
const spheresAt = (ox: f32, oy: f32, oz: f32, dx: f32, dy: f32, dz: f32): f32x4 => {
  const zero = splatF32x4(0.0)
  const ocx = sub(splatF32x4(ox), f32x4(SX[0], SX[1], SX[2], SX[3]))
  const ocy = sub(splatF32x4(oy), f32x4(SY[0], SY[1], SY[2], SY[3]))
  const ocz = sub(splatF32x4(oz), f32x4(SZ[0], SZ[1], SZ[2], SZ[3]))
  const vx = splatF32x4(dx)
  const vy = splatF32x4(dy)
  const vz = splatF32x4(dz)
  const b = add(add(mul(ocx, vx), mul(ocy, vy)), mul(ocz, vz))
  const c = sub(add(add(mul(ocx, ocx), mul(ocy, ocy)), mul(ocz, ocz)), f32x4(SR2[0], SR2[1], SR2[2], SR2[3]))
  const disc = sub(mul(b, b), c)
  const real = gt(disc, zero)
  const s = sqrt(select(real, disc, zero))
  const nb = neg(b)
  const t0 = sub(nb, s)
  const t1 = add(nb, s)
  const eps = splatF32x4(EPS)
  const far = splatF32x4(FAR)
  return select(real, select(gt(t0, eps), t0, select(gt(t1, eps), t1, far)), far)
}

/** The nearest sphere a ray meets, a lane at a time, or NONE. */
const nearestScalar = (ox: f32, oy: f32, oz: f32, dx: f32, dy: f32, dz: f32): i32 => {
  let best: f32 = FAR
  let hit: i32 = NONE
  for (let k: i32 = 0; k < 4; k++) {
    const t: f32 = sphereAt(k, ox, oy, oz, dx, dy, dz)
    if (t < best) {
      best = t
      hit = k
    }
  }
  return hit
}

/** The nearest sphere a ray meets, four lanes at once, or NONE. */
const nearestSimd = (ox: f32, oy: f32, oz: f32, dx: f32, dy: f32, dz: f32): i32 => {
  if (SX.length < 4 || SY.length < 4 || SZ.length < 4 || SR2.length < 4) {
    return NONE
  }
  const t = spheresAt(ox, oy, oz, dx, dy, dz)
  let best: f32 = FAR
  let hit: i32 = NONE
  const t0: f32 = extract(t, 0)
  if (t0 < best) {
    best = t0
    hit = 0
  }
  const t1: f32 = extract(t, 1)
  if (t1 < best) {
    best = t1
    hit = 1
  }
  const t2: f32 = extract(t, 2)
  if (t2 < best) {
    best = t2
    hit = 2
  }
  const t3: f32 = extract(t, 3)
  if (t3 < best) {
    hit = 3
  }
  return hit
}

/** What a sphere at distance `t` does to a shadow ray `far` long: 1 if none. */
const passes = (k: i32, t: f32, far: f32): f32 => {
  if (!(t < far)) {
    return 1.0
  }
  return k === GLASS ? GLASS_SHADOW : 0.0
}

/**
 * How much of the light a shadow ray from (ox, oy, oz) along the unit
 * (dx, dy, dz) carries `far` units: the product of what each sphere in the
 * way lets through, in sphere order.
 */
const shadow = (ox: f32, oy: f32, oz: f32, dx: f32, dy: f32, dz: f32, far: f32, simd: boolean): f32 => {
  if (simd && SX.length >= 4 && SY.length >= 4 && SZ.length >= 4 && SR2.length >= 4) {
    const t = spheresAt(ox, oy, oz, dx, dy, dz)
    return (
      passes(0, extract(t, 0), far) *
      passes(1, extract(t, 1), far) *
      passes(2, extract(t, 2), far) *
      passes(3, extract(t, 3), far)
    )
  }
  return (
    passes(0, sphereAt(0, ox, oy, oz, dx, dy, dz), far) *
    passes(1, sphereAt(1, ox, oy, oz, dx, dy, dz), far) *
    passes(2, sphereAt(2, ox, oy, oz, dx, dy, dz), far) *
    passes(3, sphereAt(3, ox, oy, oz, dx, dy, dz), far)
  )
}

/** The sky's red, green or blue for a ray rising `dy`: a lerp, horizon to zenith. */
const sky = (dy: f32, horizon: f32, zenith: f32): f32 => {
  const up: f32 = dy < 0.0 ? 0.0 : dy
  return horizon + (zenith - horizon) * up
}

/**
 * One sample of every pixel of rows `band * BAND_ROWS` on, for
 * `parallelMapInto`: three f32 a pixel, row by row, the radiance a ray
 * through a jittered point of the pixel carries back. It reads the camera,
 * the scene and STATE and writes nothing but its answer.
 */
const traceBand = (band: i32): f32[] => {
  const width: i32 = STATE[S_WIDTH]
  const height: i32 = STATE[S_HEIGHT]
  const sample: i32 = STATE[S_SAMPLES]
  const simd: boolean = STATE[S_SCALAR] === 0
  const steady: boolean = STATE.length > S_STEADY && STATE[S_STEADY] !== 0
  if (
    width < 1 ||
    width > RAYTRACE_WIDTH_MAX ||
    height < 1 ||
    height > RAYTRACE_HEIGHT_MAX ||
    band < 0 ||
    band > RAYTRACE_HEIGHT_MAX
  ) {
    return []
  }
  const y0: i32 = band * BAND_ROWS
  let rows: i32 = height - y0
  if (rows > BAND_ROWS) {
    rows = BAND_ROWS
  }
  if (rows < 1 || rows > BAND_ROWS) {
    return []
  }
  const count: i32 = width * rows * 3
  if (count < 1) {
    return []
  }
  const out = new Array<f32>(count)
  if (CAM.length < 14) {
    return out
  }
  const ex: f32 = CAM[C_EYE]
  const ey: f32 = CAM[C_EYE + 1]
  const ez: f32 = CAM[C_EYE + 2]
  const tan: f32 = CAM[C_TAN]
  const aspect: f32 = CAM[C_ASPECT]
  const fw: f32 = toF32(width)
  const fh: f32 = toF32(height)
  for (let row: i32 = 0; row < rows; row++) {
    const y: i32 = y0 + row
    for (let x: i32 = 0; x < width; x++) {
      let s: u32 = seedOf(x, y, sample)
      s = next(s)
      const jx: f32 = steady ? 0.5 : unit(s)
      s = next(s)
      const jy: f32 = steady ? 0.5 : unit(s)
      const u: f32 = (((toF32(x) + jx) / fw) * 2.0 - 1.0) * tan * aspect
      const v: f32 = (1.0 - ((toF32(y) + jy) / fh) * 2.0) * tan
      let dx: f32 = CAM[C_FWD] + u * CAM[C_RIGHT] + v * CAM[C_UP]
      let dy: f32 = CAM[C_FWD + 1] + u * CAM[C_RIGHT + 1] + v * CAM[C_UP + 1]
      let dz: f32 = CAM[C_FWD + 2] + u * CAM[C_RIGHT + 2] + v * CAM[C_UP + 2]
      const dl: f32 = root(dx * dx + dy * dy + dz * dz)
      dx = dx / dl
      dy = dy / dl
      dz = dz / dl
      let ox: f32 = ex
      let oy: f32 = ey
      let oz: f32 = ez
      let tr: f32 = 1.0
      let tg: f32 = 1.0
      let tb: f32 = 1.0
      let r: f32 = 0.0
      let g: f32 = 0.0
      let b: f32 = 0.0
      for (let depth: i32 = 0; depth < DEPTH_MAX; depth++) {
        let hit: i32 = simd ? nearestSimd(ox, oy, oz, dx, dy, dz) : nearestScalar(ox, oy, oz, dx, dy, dz)
        let t: f32 = sphereAt(hit, ox, oy, oz, dx, dy, dz)
        if (dy < 0.0) {
          const tp: f32 = -oy / dy
          if (tp > EPS && tp < t && tp < FLOOR_FAR) {
            t = tp
            hit = FLOOR
          }
        } else if (dy > 0.0) {
          const tl: f32 = (LIGHT_Y - oy) / dy
          if (tl > EPS && tl < t) {
            const lx: f32 = ox + tl * dx - LIGHT_X0
            const lz: f32 = oz + tl * dz - LIGHT_Z0
            if (lx >= 0.0 && lx <= LIGHT_W && lz >= 0.0 && lz <= LIGHT_D) {
              t = tl
              hit = LIGHT
            }
          }
        }
        if (hit === LIGHT) {
          // Matte surfaces sample the light themselves, so only a ray from the
          // eye or a mirror or glass bounce adds it here.
          r = r + tr * LE_R
          g = g + tg * LE_G
          b = b + tb * LE_B
          break
        }
        if (hit === NONE) {
          r = r + tr * sky(dy, 0.62, 0.2)
          g = g + tg * sky(dy, 0.68, 0.32)
          b = b + tb * sky(dy, 0.78, 0.62)
          break
        }
        const px: f32 = ox + t * dx
        const py: f32 = oy + t * dy
        const pz: f32 = oz + t * dz
        let nx: f32 = 0.0
        let ny: f32 = 1.0
        let nz: f32 = 0.0
        if (hit >= 0 && hit < 4 && hit < SX.length && hit < SY.length && hit < SZ.length && hit < SR.length) {
          nx = (px - SX[hit]) / SR[hit]
          ny = (py - SY[hit]) / SR[hit]
          nz = (pz - SZ[hit]) / SR[hit]
        }
        const dn: f32 = dx * nx + dy * ny + dz * nz
        if (hit === MIRROR) {
          dx = dx - 2.0 * dn * nx
          dy = dy - 2.0 * dn * ny
          dz = dz - 2.0 * dn * nz
          ox = px + EPS * nx
          oy = py + EPS * ny
          oz = pz + EPS * nz
          tr = tr * MIRROR_KEEP
          tg = tg * MIRROR_KEEP
          tb = tb * MIRROR_KEEP
          continue
        }
        if (hit === GLASS) {
          // Facing the ray: the normal on the side the ray comes from.
          const outside: boolean = dn < 0.0
          const fx: f32 = outside ? nx : -nx
          const fy: f32 = outside ? ny : -ny
          const fz: f32 = outside ? nz : -nz
          const cosi: f32 = outside ? -dn : dn
          const eta: f32 = outside ? 1.0 / GLASS_ETA : GLASS_ETA
          const k: f32 = 1.0 - eta * eta * (1.0 - cosi * cosi)
          const m: f32 = 1.0 - cosi
          const fresnel: f32 = GLASS_F0 + (1.0 - GLASS_F0) * m * m * m * m * m
          s = next(s)
          const pick: f32 = steady ? 0.5 : unit(s)
          if (k < 0.0 || pick < fresnel) {
            dx = dx + 2.0 * cosi * fx
            dy = dy + 2.0 * cosi * fy
            dz = dz + 2.0 * cosi * fz
            ox = px + EPS * fx
            oy = py + EPS * fy
            oz = pz + EPS * fz
          } else {
            const along: f32 = eta * cosi - root(k)
            dx = eta * dx + along * fx
            dy = eta * dy + along * fy
            dz = eta * dz + along * fz
            ox = px - EPS * fx
            oy = py - EPS * fy
            oz = pz - EPS * fz
          }
          tr = tr * 0.98
          tg = tg * 0.99
          tb = tb * 0.97
          continue
        }
        // Matte: a sphere's albedo, or the floor's checker.
        let ar: f32 = 0.0
        let ag: f32 = 0.0
        let ab: f32 = 0.0
        if (hit === FLOOR) {
          const cx: i32 = toI32(Math.floor(toF64(px)))
          const cz: i32 = toI32(Math.floor(toF64(pz)))
          if (((cx & 1) ^ (cz & 1)) === 0) {
            ar = 0.78
            ag = 0.78
            ab = 0.74
          } else {
            ar = 0.16
            ag = 0.17
            ab = 0.2
          }
        } else if (hit >= 0 && hit < SA_R.length && hit < SA_G.length && hit < SA_B.length) {
          ar = SA_R[hit]
          ag = SA_G[hit]
          ab = SA_B[hit]
        }
        s = next(s)
        const lu: f32 = steady ? 0.5 : unit(s)
        s = next(s)
        const lv: f32 = steady ? 0.5 : unit(s)
        let lx: f32 = LIGHT_X0 + lu * LIGHT_W - px
        let ly: f32 = LIGHT_Y - py
        let lz: f32 = LIGHT_Z0 + lv * LIGHT_D - pz
        const d2: f32 = lx * lx + ly * ly + lz * lz
        const dist: f32 = root(d2)
        lx = lx / dist
        ly = ly / dist
        lz = lz / dist
        const cosS: f32 = nx * lx + ny * ly + nz * lz
        if (cosS > 0.0 && ly > 0.0) {
          const sx: f32 = px + EPS * nx
          const sy: f32 = py + EPS * ny
          const sz: f32 = pz + EPS * nz
          const seen: f32 = shadow(sx, sy, sz, lx, ly, lz, dist, simd)
          const w: f32 = ((cosS * ly * LIGHT_AREA * INV_PI) / d2) * seen
          r = r + tr * ar * LE_R * w
          g = g + tg * ag * LE_G * w
          b = b + tb * ab * LE_B * w
        }
        const open: f32 = 0.5 + 0.5 * ny
        r = r + tr * ar * 0.2 * open
        g = g + tg * ag * 0.24 * open
        b = b + tb * ab * 0.32 * open
        break
      }
      const at: i32 = (row * width + x) * 3
      if (at + 2 < out.length) {
        out[at] = r
        out[at + 1] = g
        out[at + 2] = b
      }
    }
  }
  return out
}

/**
 * Adds one sample of every pixel of a frame `width` by `height` to the
 * accumulator, in bands of rows across every core. A size other than the
 * last call's starts the accumulator over.
 *
 * @param width the frame's width, 1 to `RAYTRACE_WIDTH_MAX`
 * @param height the frame's height, 1 to `RAYTRACE_HEIGHT_MAX`
 * @returns false, adding nothing, for a size out of range
 */
export const raytraceSample = (width: i32, height: i32): boolean => {
  if (width < 1 || width > RAYTRACE_WIDTH_MAX || height < 1 || height > RAYTRACE_HEIGHT_MAX) {
    return false
  }
  if (STATE.length < 5) {
    return false
  }
  if (STATE[S_WIDTH] !== width || STATE[S_HEIGHT] !== height) {
    STATE[S_WIDTH] = width
    STATE[S_HEIGHT] = height
    STATE[S_SAMPLES] = 0
  }
  const bands: i32 = (height + BAND_ROWS - 1) / BAND_ROWS
  const ids: i32[] = []
  const answers: f32[][] = []
  for (let k: i32 = 0; k < bands; k++) {
    ids.push(k)
    answers.push([])
  }
  if (answers.length < ids.length) {
    return false
  }
  parallelMapInto(ids, answers, traceBand)
  const first: boolean = STATE[S_SAMPLES] === 0
  for (let k: i32 = 0; k < bands && k < answers.length && k < RAYTRACE_HEIGHT_MAX; k++) {
    const part = answers[k]
    const base: i32 = k * BAND_ROWS * width * 3
    for (let i: i32 = 0; i < part.length && i < ACC.length; i++) {
      const at: i32 = base + i
      if (at < ACC.length) {
        ACC[at] = first ? part[i] : ACC[at] + part[i]
      }
    }
  }
  const done: i32 = STATE[S_SAMPLES]
  STATE[S_SAMPLES] = done < 1000000000 ? done + 1 : done
  return true
}

/** A channel's mean radiance as a byte: a filmic curve, then gamma 2. */
const toneOf = (sum: f32, scale: f32): i32 => {
  const v: f32 = sum * scale
  let a: f32 = (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14)
  if (!(a > 0.0)) {
    a = 0.0
  } else if (a > 1.0) {
    a = 1.0
  }
  return toI32(root(a) * 255.0 + 0.5)
}

/**
 * Writes the accumulator's mean, tone mapped, into `target` as 0xRRGGBB,
 * row by row, `width` to a row.
 *
 * @param target at least `width * height` pixels
 * @param width the width of the frame last sampled
 * @param height the height of the frame last sampled
 * @returns false, writing nothing, when the size is not the frame last
 *   sampled, nothing is sampled yet, or `target` is too short
 */
export const raytraceTonemap = (target: Int32Array, width: i32, height: i32): boolean => {
  if (
    STATE.length < 4 ||
    width < 1 ||
    height < 1 ||
    width > RAYTRACE_WIDTH_MAX ||
    height > RAYTRACE_HEIGHT_MAX
  ) {
    return false
  }
  if (STATE[S_WIDTH] !== width || STATE[S_HEIGHT] !== height || STATE[S_SAMPLES] < 1) {
    return false
  }
  const n: i32 = width * height
  if (target.length < n) {
    return false
  }
  const scale: f32 = 1.0 / toF32(STATE[S_SAMPLES])
  for (let i: i32 = 0; i < n && i < target.length; i++) {
    const at: i32 = i * 3
    if (at >= 0 && at + 2 < ACC.length) {
      target[i] =
        (toneOf(ACC[at], scale) << 16) | (toneOf(ACC[at + 1], scale) << 8) | toneOf(ACC[at + 2], scale)
    }
  }
  return true
}
