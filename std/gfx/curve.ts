/**
 * `nish/gfx/curve` — a curve through space that is followed by distance: the path
 * of a ball, a camera or a train, or the line a shape of `nish/gfx/sweep` is
 * built along.
 *
 *     const path = curveThrough([0.0, 1.0, 0.0, 6.0, 9.0, -20.0, -4.0, 14.0, -60.0], false)
 *     // each frame
 *     curveAt(path, speed * seconds, BALL, 0) // x, y, z into BALL from element 0
 *     curveAlong(path, speed * seconds, BALL, 3) // the direction there, of length 1
 *
 * A maker measures the curve and makes its arrays, so a curve is made once, in
 * `App.setup`. `curveAt` and `curveAlong` are for every frame and allocate nothing.
 * A `GfxCurve` holds only numbers and arrays, so it can be kept in root storage.
 *
 * The points are x, y, z in one array, 2 to 256 of them, and each number is rounded
 * to `f32` first, because that is what a vertex holds. **What cannot be built is
 * refused, never mended**: fewer points or more, an array whose length is not a
 * multiple of 3, or a number that is not finite gives a curve whose `length` is 0. So do
 * points that are all in one place, or a curve that bends past what an `f32`
 * holds. No function here has a panic site.
 *
 * Every curve is kept as cubic Bézier pieces, and the four makers differ only in how
 * they find them. `curveThrough` is the centripetal Catmull-Rom spline: P. Barry and R.
 * Goldman, "A Recursive Evaluation Algorithm for a Class of Catmull-Rom Splines",
 * SIGGRAPH 1988, with the knots that C. Yuksel, S. Schaefer and J. Keyser show to
 * make no loop or cusp inside a piece, "Parameterization and Applications of Catmull-Rom
 * Curves", Computer-Aided Design 43 (2011). A piece is measured as 128 straight steps, so a
 * distance along the curve is a distance along those.
 */
import { LARGEST } from "nish/gfx/shapes"

/** Into how many straight steps a piece is cut to measure it. */
const STEPS: i32 = 128

/** The most points a curve may have. */
const POINTS: i32 = 256

/** An axis of a point: 0 for x, 1 for y, 2 for z. */
type Axis = integer<0, 2>

/** A number of points or of pieces: the range is what proves the sums below. */
type Count = integer<0, 256>

/** A step of a curve, or how many it has: 128 in each of up to 256 pieces. */
type Step = integer<0, 32768>

/** A curve that has been measured. One of the makers below makes it, and `curveAt` and `curveAlong` read it. */
export class GfxCurve {
  /** How long the curve is, or 0 for one that could not be made. */
  readonly length: f64
  /** Whether its end is its start, so that a distance past the end goes round again. */
  readonly isClosed: boolean
  /** @internal The pieces: a point, then the two control points and the end of each piece, as x, y, z. */
  readonly hull: f64[]
  /** @internal How far along the curve each step starts, and its length at the end. */
  readonly starts: Float64Array

  /** @internal Use a maker instead. */
  constructor(length: f64, isClosed: boolean, hull: f64[], starts: Float64Array) {
    this.length = length
    this.isClosed = isClosed
    this.hull = hull
    this.starts = starts
  }

  /**
   * The curve seen from the front as an outline, for `extrudeShape`, `flatShape`
   * or `latheShape` of `nish/gfx/solids`: `count` points at even distances, z left
   * out. An open curve gives both its ends. A closed one gives its start once, as
   * an outline wants. It makes a new array, so it is for `App.setup`.
   *
   * @param count how many points, 2 to 256
   * @returns x, y pairs, or an empty array when `count` is outside its range or the curve has no length
   */
  outline(count: i32): f64[] {
    const points: f64[] = []
    if (count < 2 || count > POINTS || this.length <= 0.0) {
      return points
    }
    const gaps: i32 = this.isClosed ? count : count - 1
    for (let point: i32 = 0; point < count; point++) {
      // The share comes first: at the end it is 1, which gives the end to the bit.
      const distance = (toF64(point) / toF64(gaps)) * this.length
      const step = stepAt(this, distance)
      const share = shareOf(this, step, distance)
      points.push(placeAt(this, step, share, 0))
      points.push(placeAt(this, step, share, 1))
    }
    return points
  }
}

/**
 * Straight lines from point to point. It turns at once at each of them: for a
 * bend, use one of the others.
 *
 * @param points x, y, z of each point, 2 to 256 points in the list; one given twice in a row makes no piece
 * @returns the curve, or one of length 0 when `points` cannot be one
 */
export const curveLine = (points: f64[]): GfxCurve => {
  const places = placesOf(points, false)
  const count = toI32(places.length) / 3
  const hull: f64[] = []
  for (let point: i32 = 0; point < count; point++) {
    if (point > 0) {
      const from = point - 1
      thirds(hull, places, from, point, 1.0)
      thirds(hull, places, from, point, 2.0)
    }
    copyPoint(hull, places, point)
  }
  return measured(hull, false)
}

/**
 * A smooth curve through every point, which makes no loops between points that are
 * close together. An open one sets off straight for its second point and arrives
 * straight from its last but one.
 *
 * @param points x, y, z of each point, 2 to 256 points in the list; one given twice in a row makes no piece, and so does a last point that is the first again when `isClosed`
 * @param isClosed whether the curve goes on from the last point to the first
 * @returns the curve, or one of length 0 when `points` cannot be one
 */
export const curveThrough = (points: f64[], isClosed: boolean): GfxCurve => {
  const places = placesOf(points, isClosed)
  const found = toI32(places.length) / 3
  const hull: f64[] = []
  if (found < 2 || found > POINTS) {
    return measured(hull, false)
  }
  const count: Count = found
  copyPoint(hull, places, 0)
  for (let from: i32 = 0; from < count; from++) {
    if (!isClosed && from + 1 === count) {
      break
    }
    const to: i32 = from + 1 < count ? from + 1 : 0
    // An end of an open curve has no neighbour: -1 makes `handle` head straight on.
    let before: i32 = from - 1
    let after: i32 = from + 2
    if (isClosed && before < 0) {
      before = count - 1
    }
    if (after >= count) {
      after = isClosed ? after - count : -1
    }
    handle(hull, places, before, from, to)
    handle(hull, places, after, to, from)
    copyPoint(hull, places, to)
  }
  return measured(hull, isClosed)
}

/**
 * Bézier pieces of one control point each: a start, then a control point and an
 * end for each piece. The curve touches the ends and leans towards the control
 * points. It is smooth from one piece to the next where the end is on the line
 * between the control points on its two sides.
 *
 * @param points x, y, z of each point: 3 points, then 2 more for each further piece, up to 255. A point given twice is kept, as it has a meaning here, but a piece whose points are all in one place is left out
 * @returns the curve, or one of length 0 when `points` cannot be one
 */
export const curveQuadratic = (points: f64[]): GfxCurve => {
  const hull: f64[] = []
  const count = countOf(points)
  if (count < 3 || count % 2 === 0) {
    return measured(hull, false)
  }
  copyPoint(hull, points, 0)
  for (let point: i32 = 2; point < count; point += 2) {
    if (isStill(points, point - 2, point)) {
      continue
    }
    // The same curve as a cubic has its control points two thirds of the way.
    thirds(hull, points, point - 2, point - 1, 2.0)
    thirds(hull, points, point, point - 1, 2.0)
    copyPoint(hull, points, point)
  }
  return measured(hull, false)
}

/**
 * Bézier pieces of two control points each, as a drawing program makes them: a
 * start, then two control points and an end for each piece. The curve leaves the
 * start towards the first control point and reaches the end from the second.
 *
 * @param points x, y, z of each point: 4 points, then 3 more for each further piece, up to 256. A point given twice is kept, as it has a meaning here, but a piece whose points are all in one place is left out
 * @returns the curve, or one of length 0 when `points` cannot be one
 */
export const curveCubic = (points: f64[]): GfxCurve => {
  const hull: f64[] = []
  const count = countOf(points)
  if (count < 4 || count % 3 !== 1) {
    return measured(hull, false)
  }
  copyPoint(hull, points, 0)
  for (let point: i32 = 3; point < count; point += 3) {
    if (isStill(points, point - 3, point)) {
      continue
    }
    copyPoint(hull, points, point - 2)
    copyPoint(hull, points, point - 1)
    copyPoint(hull, points, point)
  }
  return measured(hull, false)
}

/**
 * The place `distance` along the curve, as x, y, z into `out` from element `at`.
 * Equal distances are equal steps along the curve, however its points are spaced.
 * It is for every frame: it allocates nothing, which `tests/run.js`'s
 * "nish/gfx/curve: curveAt and curveAlong allocate nothing" pins on the emitted IR.
 *
 * A distance outside 0 to `length` is held to the nearer end, or goes round
 * on a closed curve. One that is not a number is the start, and so is an
 * infinite one on a closed curve. A curve of length 0 gives zeros.
 *
 * @param curve the curve, from one of the makers
 * @param distance how far along it, in the units of its points
 * @param out where the three numbers go
 * @param at the element of `out` for x
 * @returns whether the three numbers were written: `false` when `out` has no room for them at `at`, and is left alone
 */
export const curveAt = (curve: GfxCurve, distance: f64, out: Float32Array, at: i32): boolean => {
  const wanted = held(curve, distance)
  const step = stepAt(curve, wanted)
  const share = shareOf(curve, step, wanted)
  return put(
    out,
    at,
    placeAt(curve, step, share, 0),
    placeAt(curve, step, share, 1),
    placeAt(curve, step, share, 2)
  )
}

/**
 * The direction of the curve `distance` along it, of length 1, as x, y, z into
 * `out` from element `at`. It takes a distance as `curveAt` does, and is for every
 * frame: it allocates nothing, which the same check pins. At a corner
 * it is the direction before or after it.
 * A curve of length 0 gives zeros.
 *
 * @param curve the curve, from one of the makers
 * @param distance how far along it, in the units of its points
 * @param out where the three numbers go
 * @param at the element of `out` for x
 * @returns whether the three numbers were written: `false` when `out` has no room for them at `at`, and is left alone
 */
export const curveAlong = (curve: GfxCurve, distance: f64, out: Float32Array, at: i32): boolean => {
  const wanted = held(curve, distance)
  const step = stepAt(curve, wanted)
  const piece = step / STEPS
  const t = (toF64(step % STEPS) + shareOf(curve, step, wanted)) / toF64(STEPS)
  let x = slopeAt(curve, piece, t, 0)
  let y = slopeAt(curve, piece, t, 1)
  let z = slopeAt(curve, piece, t, 2)
  let size = Math.sqrt(x * x + y * y + z * z)
  // Not a comparison with 0: where a curve of decimal points stands still, rounding leaves it a slope.
  if (size <= STILL * curve.length) {
    // The curve stands still here, as at an end whose control point is on it. It has
    // a direction all the same: the one a hair further into the piece.
    const near: f64 = t < 0.5 ? t + NUDGE : t - NUDGE
    x = slopeAt(curve, piece, near, 0)
    y = slopeAt(curve, piece, near, 1)
    z = slopeAt(curve, piece, near, 2)
    size = Math.sqrt(x * x + y * y + z * z)
  }
  return size > 0.0 ? put(out, at, x / size, y / size, z / size) : put(out, at, 0.0, 0.0, 0.0)
}

/** How far into a piece `curveAlong` looks where the curve stands still: too little to see it turn. */
const NUDGE: f64 = 0.000001

/**
 * The slope a curve stands still at, as a share of its length: far more than rounding leaves, and
 * far less than `NUDGE` finds. A slope this small that is real loses nothing by looking there.
 */
const STILL: f64 = 0.000000000001

/** Write three numbers at `at`, or nothing and `false` when they do not fit. */
const put = (out: Float32Array, at: i32, x: f64, y: f64, z: f64): boolean => {
  const length = toI32(out.length)
  if (at < 0 || at >= length - 2) {
    return false
  }
  out[at] = toF32(x)
  out[at + 1] = toF32(y)
  out[at + 2] = toF32(z)
  return true
}

/** `distance` held to the curve, or brought round on a closed one. NaN is the start. */
const held = (curve: GfxCurve, distance: f64): f64 => {
  const length = curve.length
  if (curve.isClosed && !(distance >= 0.0 && distance <= length)) {
    const over = distance % length
    // The remainder of an infinite distance is NaN, which no comparison takes.
    if (over < 0.0) {
      return over + length
    }
    if (over > 0.0) {
      return over
    }
    return 0.0
  }
  if (distance >= length) {
    return length
  }
  if (distance > 0.0) {
    return distance
  }
  return 0.0
}

/** The step that a distance `held` to the curve is in: the last one that starts at or before it. */
const stepAt = (curve: GfxCurve, wanted: f64): Step => {
  const steps = toI32(curve.starts.length) - 1
  let low: Step = 0
  // Always within it: `measured` made the array.
  let high: Step = steps >= 0 && steps <= 32768 ? steps : 0
  while (high - low > 1) {
    const middle = (low + high) / 2
    if (startOf(curve, middle) <= wanted) {
      low = middle >= 0 && middle <= 32768 ? middle : 0
    } else {
      high = middle >= 0 && middle <= 32768 ? middle : 0
    }
  }
  return low
}

/** How much of `step` is behind a distance `held` to the curve, 0 to 1. */
const shareOf = (curve: GfxCurve, step: Step, wanted: f64): f64 => {
  // The end is the end of the last step, even when that is too short to measure.
  if (wanted >= curve.length) {
    return 1.0
  }
  const start = startOf(curve, step)
  const span = startOf(curve, step + 1) - start
  return span > 0.0 ? (wanted - start) / span : 0.0
}

/** Where step `step` starts along the curve. */
const startOf = (curve: GfxCurve, step: i32): f64 => {
  const starts = curve.starts
  return step >= 0 && step < toI32(starts.length) ? starts[step] : 0.0
}

/** One number of the place `share` of the way along a step, which is straight. */
const placeAt = (curve: GfxCurve, step: Step, share: f64, axis: Axis): f64 => {
  const piece = step / STEPS
  const within = step % STEPS
  // Weighed from both ends, so that a share of 0 and of 1 give them to the bit.
  const from = bezier(curve.hull, piece, toF64(within) / toF64(STEPS), axis)
  const to = bezier(curve.hull, piece, toF64(within + 1) / toF64(STEPS), axis)
  return from * (1.0 - share) + to * share
}

/** One number of the place at `t` of a piece, 0 to 1. */
const bezier = (hull: f64[], piece: i32, t: f64, axis: Axis): f64 => {
  const s = 1.0 - t
  const first = numberOf(hull, piece, 0, axis) * s + numberOf(hull, piece, 1, axis) * t * 3.0
  const second = numberOf(hull, piece, 2, axis) * s * 3.0 + numberOf(hull, piece, 3, axis) * t
  return first * s * s + second * t * t
}

/** One number of the direction at `t` of a piece, of no particular length. */
const slopeAt = (curve: GfxCurve, piece: i32, t: f64, axis: Axis): f64 => {
  const s = 1.0 - t
  const a = numberOf(curve.hull, piece, 0, axis)
  const b = numberOf(curve.hull, piece, 1, axis)
  const c = numberOf(curve.hull, piece, 2, axis)
  const d = numberOf(curve.hull, piece, 3, axis)
  return (b - a) * s * s + (c - b) * 2.0 * s * t + (d - c) * t * t
}

/** One number of point `corner` of a piece: its start, its two control points, its end. */
const numberOf = (hull: f64[], piece: i32, corner: integer<0, 3>, axis: Axis): f64 =>
  // Always true for a piece of the curve: it proves the sum.
  piece >= 0 && piece < POINTS ? numberAt(hull, (piece * 3 + corner) * 3 + axis) : 0.0

/** Number `index` of a list as an `f32` holds it, or 0 past either end. */
const roundedAt = (list: f64[], index: i32): f64 => toF64(toF32(numberAt(list, index)))

/** Number `index` of a list, or 0 past either end. */
const numberAt = (list: f64[], index: i32): f64 =>
  index >= 0 && index < toI32(list.length) ? list[index] : 0.0

/** How many points a list holds, or 0 when it cannot be a curve. */
const countOf = (points: f64[]): Count => {
  const length = toI32(points.length)
  if (length < 6 || length > POINTS * 3 || length % 3 !== 0) {
    return 0
  }
  for (let index: i32 = 0; index < length; index++) {
    // NaN is not within it either.
    if (!(Math.abs(roundedAt(points, index)) <= LARGEST)) {
      return 0
    }
  }
  const count = length / 3
  return count >= 0 && count <= 256 ? count : 0
}

/** The points of a list, each that is given twice in a row once, or none when it cannot be a curve. */
const placesOf = (points: f64[], isClosed: boolean): f64[] => {
  const places: f64[] = []
  const count = countOf(points)
  for (let point: i32 = 0; point < count; point++) {
    // On a closed curve the last point is followed by the first.
    const next: i32 = point + 1 < count ? point + 1 : 0
    const ends = next === 0 && !isClosed
    if (ends || gapOf(points, point, next) > 0.0) {
      copyPoint(places, points, point)
    }
  }
  return places
}

/** Whether points `first` to `last` are all in one place: such a piece goes nowhere, and has no direction. */
const isStill = (points: f64[], first: i32, last: i32): boolean => {
  for (let point: i32 = first; point < last; point++) {
    if (gapOf(points, first, point + 1) > 0.0) {
      return false
    }
  }
  return true
}

/** How far two points of a list are apart. */
const gapOf = (places: f64[], from: i32, to: i32): f64 => {
  if (from < 0 || from >= POINTS || to < 0 || to >= POINTS) {
    return 0.0
  }
  const x = roundedAt(places, to * 3) - roundedAt(places, from * 3)
  const y = roundedAt(places, to * 3 + 1) - roundedAt(places, from * 3 + 1)
  const z = roundedAt(places, to * 3 + 2) - roundedAt(places, from * 3 + 2)
  return Math.sqrt(x * x + y * y + z * z)
}

/** Put a point of a list at the end of `hull`. */
const copyPoint = (hull: f64[], places: f64[], point: i32): void => {
  thirds(hull, places, point, point, 0.0)
}

/** Put the point `parts` thirds of the way from one point of a list to another at the end of `hull`. */
const thirds = (hull: f64[], places: f64[], from: i32, to: i32, parts: f64): void => {
  if (from < 0 || from >= POINTS || to < 0 || to >= POINTS) {
    return
  }
  for (let axis: i32 = 0; axis < 3; axis++) {
    const start = roundedAt(places, from * 3 + axis)
    hull.push(start + ((roundedAt(places, to * 3 + axis) - start) * parts) / 3.0)
  }
}

/**
 * Put the control point beside `at` on the way to `next` at the end of `hull`,
 * with `other` the neighbour of `at` on its far side, or -1 for none.
 *
 * Barry and Goldman's pyramid with a knot for each point, as far from the last as
 * the square root of the gap between them, has this slope at a point `p` between
 * `o` and `n`, where `a` and `b` are the knot gaps to them:
 * `(n - p) / b - (n - o) / (a + b) + (p - o) / a`. The control point is a third of
 * `b` along it.
 *
 * Where the curve turns straight back the slope is 0, whatever the gaps. Points are rounded
 * to `f32`, so it comes out as a little in any direction: that little is taken for 0, and
 * the control point is `p`.
 */
const handle = (hull: f64[], places: f64[], other: i32, at: i32, next: i32): void => {
  if (other < 0) {
    thirds(hull, places, at, next, 1.0)
    return
  }
  if (other >= POINTS || at < 0 || at >= POINTS || next < 0 || next >= POINTS) {
    return
  }
  // Neither gap is 0: `placesOf` left no point beside its equal.
  const a = Math.sqrt(gapOf(places, other, at))
  const b = Math.sqrt(gapOf(places, at, next))
  let slope: f64 = 0.0
  let reach: f64 = 0.0
  for (let axis: i32 = 0; axis < 3; axis++) {
    const o = roundedAt(places, other * 3 + axis)
    const p = roundedAt(places, at * 3 + axis)
    const n = roundedAt(places, next * 3 + axis)
    slope += Math.abs(slopeThrough(o, p, n, a, b))
    reach += Math.abs(o) + Math.abs(p) + Math.abs(n)
  }
  // Rounding moves a point by a share of how far out it is, and the slope has that over the gaps.
  const turnsBack = slope <= (a + b) * (0.000001 + (0.0000001 * reach) / (a * b))
  for (let axis: i32 = 0; axis < 3; axis++) {
    const o = roundedAt(places, other * 3 + axis)
    const p = roundedAt(places, at * 3 + axis)
    const n = roundedAt(places, next * 3 + axis)
    hull.push(turnsBack ? p : p + (slopeThrough(o, p, n, a, b) * b) / 3.0)
  }
}

/** One axis of the slope at `p`, where `a` is the root of the gap from `o` and `b` of that to `n`. */
const slopeThrough = (o: f64, p: f64, n: f64, a: f64, b: f64): f64 =>
  (n - p) / b - (n - o) / (a + b) + (p - o) / a

/** What a maker gives for what cannot be a curve. */
const noCurve = (): GfxCurve => {
  const hull: f64[] = []
  return new GfxCurve(0.0, false, hull, new Float64Array(0))
}

/** Measure the pieces of `hull`. No pieces, or none that go anywhere, give a curve of length 0. */
const measured = (hull: f64[], isClosed: boolean): GfxCurve => {
  const found = (toI32(hull.length) - 3) / 9
  if (found < 1 || found > POINTS) {
    return noCurve()
  }
  const pieces: Count = found
  // A Bézier piece stays among its control points, so these hold for all of it.
  for (const number of hull) {
    if (!(Math.abs(number) <= LARGEST)) {
      return noCurve()
    }
  }
  const marks = pieces * STEPS + 1
  // Never true: it proves the length.
  if (marks < 0) {
    return noCurve()
  }
  const starts = new Float64Array(marks)
  let length: f64 = 0.0
  for (let piece: i32 = 0; piece < pieces; piece++) {
    let fromX = bezier(hull, piece, 0.0, 0)
    let fromY = bezier(hull, piece, 0.0, 1)
    let fromZ = bezier(hull, piece, 0.0, 2)
    for (let step: i32 = 0; step < STEPS; step++) {
      const t = toF64(step + 1) / toF64(STEPS)
      const toX = bezier(hull, piece, t, 0)
      const toY = bezier(hull, piece, t, 1)
      const toZ = bezier(hull, piece, t, 2)
      const x = toX - fromX
      const y = toY - fromY
      const z = toZ - fromZ
      length += Math.sqrt(x * x + y * y + z * z)
      fromX = toX
      fromY = toY
      fromZ = toZ
      const end = piece * STEPS + step + 1
      // Always true: it proves the index.
      if (end < toI32(starts.length)) {
        starts[end] = length
      }
    }
  }
  return length > 0.0 ? new GfxCurve(length, isClosed, hull, starts) : noCurve()
}
