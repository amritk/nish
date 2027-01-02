// `nish/gfx/curve`: where each maker's curve goes, how long it is, how evenly it is
// followed, and what each call refuses.
//
// A straight line and the points a curve goes through are compared exactly, and a
// quarter circle against the arc it stands for. Each maker is then held to its doc
// comment: repeated points, the ends, the way a closed curve goes round, and every
// list of points it says it refuses.
//
// The wasm32 half, tests/link/gfx_curve_wasm, is the same program.
import { curveAlong, curveAt, curveCubic, curveLine, curveQuadratic, curveThrough, GfxCurve } from "nish/gfx/curve"
import { extrudeShape } from "nish/gfx/solids"

const NOT_A_NUMBER: f64 = 0.0 / 0.0
const ENDLESS: f64 = 1.0 / 0.0
const HALF_ROOT: f64 = 0.7071067811865476
const I32_MAX: i32 = 2147483647
const I32_MIN: i32 = -2147483648

const failures = new Float64Array(1)

const verdict = (name: string, ok: boolean): void => {
  if (!ok) {
    failures[0] = failures[0] + 1.0
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`)
}

const near = (got: f64, want: f64, by: f64): boolean => Math.abs(got - want) <= by

/** Where a curve is, or the way it goes, as the calls write it. */
const OUT = new Float32Array(3)

const isOut = (x: f64, y: f64, z: f64): boolean =>
  toF64(OUT[0]) === toF64(toF32(x)) && toF64(OUT[1]) === toF64(toF32(y)) && toF64(OUT[2]) === toF64(toF32(z))

const isNearOut = (x: f64, y: f64, z: f64, by: f64): boolean =>
  near(toF64(OUT[0]), x, by) && near(toF64(OUT[1]), y, by) && near(toF64(OUT[2]), z, by)

/** Whether the curve is at a place, to the bit. */
const isAt = (curve: GfxCurve, distance: f64, x: f64, y: f64, z: f64): boolean =>
  curveAt(curve, distance, OUT, 0) && isOut(x, y, z)

const isNearAt = (curve: GfxCurve, distance: f64, x: f64, y: f64, z: f64, by: f64): boolean =>
  curveAt(curve, distance, OUT, 0) && isNearOut(x, y, z, by)

/** Whether the curve goes a way there, given with length 1. */
const goes = (curve: GfxCurve, distance: f64, x: f64, y: f64, z: f64): boolean =>
  curveAlong(curve, distance, OUT, 0) && isNearOut(x, y, z, 0.00001)

/** How close the curve comes to a place, looked at in 4096 steps. */
const nearest = (curve: GfxCurve, x: f64, y: f64, z: f64): f64 => {
  let least: f64 = ENDLESS
  for (let step: i32 = 0; step <= 4096; step++) {
    curveAt(curve, (toF64(step) / 4096.0) * curve.length, OUT, 0)
    const dx = toF64(OUT[0]) - x
    const dy = toF64(OUT[1]) - y
    const dz = toF64(OUT[2]) - z
    least = Math.min(least, Math.sqrt(dx * dx + dy * dy + dz * dz))
  }
  return least
}

/** The longest of 1,000 equal steps along the curve over the shortest. */
const unevenness = (curve: GfxCurve): f64 => {
  const before = new Float32Array(3)
  let least: f64 = ENDLESS
  let most: f64 = 0.0
  curveAt(curve, 0.0, before, 0)
  for (let step: i32 = 1; step <= 1000; step++) {
    curveAt(curve, (toF64(step) / 1000.0) * curve.length, OUT, 0)
    const x = toF64(OUT[0]) - toF64(before[0])
    const y = toF64(OUT[1]) - toF64(before[1])
    const z = toF64(OUT[2]) - toF64(before[2])
    const size = Math.sqrt(x * x + y * y + z * z)
    least = Math.min(least, size)
    most = Math.max(most, size)
    before[0] = OUT[0]
    before[1] = OUT[1]
    before[2] = OUT[2]
  }
  return most / least
}

/** Put in `OUT` what no call here writes. */
const spoil = (): void => {
  OUT[0] = 7.0
  OUT[1] = 7.0
  OUT[2] = 7.0
}

/** Whether a list was refused: length 0, and zeros from both calls. */
const isRefused = (curve: GfxCurve): boolean => {
  if (curve.length !== 0.0 || curve.isClosed || toI32(curve.outline(8).length) !== 0) {
    return false
  }
  spoil()
  if (!isAt(curve, 1.0, 0.0, 0.0, 0.0)) {
    return false
  }
  spoil()
  return curveAlong(curve, 1.0, OUT, 0) && isOut(0.0, 0.0, 0.0)
}

/** `count` points in a row along x. */
const row = (count: i32): f64[] => {
  const points: f64[] = []
  for (let point: i32 = 0; point < count; point++) {
    points.push(toF64(point))
    points.push(0.0)
    points.push(0.0)
  }
  return points
}

/** Whether two curves are at the same places all along, to the bit. */
const isSame = (a: GfxCurve, b: GfxCurve): boolean => {
  for (let step: i32 = 0; step <= 50; step++) {
    const distance = (toF64(step) / 50.0) * a.length
    curveAt(a, distance, OUT, 0)
    if (!isAt(b, distance, toF64(OUT[0]), toF64(OUT[1]), toF64(OUT[2]))) {
      return false
    }
  }
  return a.length > 0.0 && a.length === b.length
}

const checkLine = (): void => {
  const line = curveLine([1.0, 2.0, 3.0, 1.0, 2.0, 11.0])
  verdict("line: 8 long", line.length === 8.0 && !line.isClosed)
  let exact = true
  for (let step: i32 = 0; step <= 64; step++) {
    exact = exact && isAt(line, toF64(step) / 8.0, 1.0, 2.0, 3.0 + toF64(step) / 8.0)
  }
  verdict("line: every eighth of a unit is where it should be, exactly", exact)
  verdict("line: it goes along z", goes(line, 0.0, 0.0, 0.0, 1.0) && goes(line, 4.0, 0.0, 0.0, 1.0) && goes(line, 8.0, 0.0, 0.0, 1.0))
  const bent = curveLine([0.0, 0.0, 0.0, 3.0, 4.0, 0.0, 3.0, 4.0, 10.0])
  verdict("bent line: 5 and then 10 long", near(bent.length, 15.0, 0.000001))
  verdict(
    "bent line: halfway along each side",
    isNearAt(bent, 2.5, 1.5, 2.0, 0.0, 0.00001) && isNearAt(bent, 10.0, 3.0, 4.0, 5.0, 0.00001)
  )
  verdict(
    "bent line: it turns at once at the corner",
    goes(bent, 4.99, 0.6, 0.8, 0.0) && goes(bent, 5.01, 0.0, 0.0, 1.0) && nearest(bent, 3.0, 4.0, 0.0) < 0.002
  )
}

const checkArc = (): void => {
  // The usual cubic for a quarter circle, its control points 0.5523 of the radius along.
  const k: f64 = 0.5522847498
  const arc = curveCubic([10.0, 0.0, 0.0, 10.0, 10.0 * k, 0.0, 10.0 * k, 10.0, 0.0, 0.0, 10.0, 0.0])
  const want: f64 = 5.0 * Math.PI
  verdict("quarter circle: within 0.1% of the length of the arc", near(arc.length, want, want * 0.001))
  const half = 10.0 * HALF_ROOT
  verdict("quarter circle: halfway along it is halfway round", isNearAt(arc, arc.length / 2.0, half, half, 0.0, 0.005))
  verdict(
    "quarter circle: it goes along the circle",
    goes(arc, 0.0, 0.0, 1.0, 0.0) &&
      goes(arc, arc.length / 2.0, -HALF_ROOT, HALF_ROOT, 0.0) &&
      goes(arc, arc.length, -1.0, 0.0, 0.0)
  )
  const two = curveCubic([
    0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 2.0, 0.0, 0.0, 3.0, 0.0, 0.0, 3.0, 1.0, 0.0, 3.0, 2.0, 0.0, 3.0, 3.0, 0.0,
  ])
  verdict("cubic: a second piece goes on from the first", near(two.length, 6.0, 0.00001) && isNearAt(two, 4.5, 3.0, 1.5, 0.0, 0.00001))
}

const checkQuadratic = (): void => {
  const bow = curveQuadratic([0.0, 0.0, 0.0, 2.0, 4.0, 0.0, 4.0, 0.0, 0.0])
  // The middle of the piece is halfway from the middle of the ends to the control point.
  verdict("quadratic: it leans halfway to its control point", isNearAt(bow, bow.length / 2.0, 2.0, 2.0, 0.0, 0.00001))
  // The length of the parabola y = 2x - x * x / 2 from 0 to 4.
  const root = Math.sqrt(5.0)
  verdict("quadratic: as long as the parabola it is", near(bow.length, 2.0 * root + Math.log(2.0 + root), 0.001))
  const side = Math.sqrt(0.2)
  verdict("quadratic: it sets off towards its control point", goes(bow, 0.0, side, 2.0 * side, 0.0) && goes(bow, bow.length, side, -2.0 * side, 0.0))
  const two = curveQuadratic([0.0, 0.0, 0.0, 1.0, 1.0, 0.0, 2.0, 0.0, 0.0, 3.0, -1.0, 0.0, 4.0, 0.0, 0.0])
  verdict("quadratic: a second piece goes on from the first", isNearAt(two, two.length / 2.0, 2.0, 0.0, 0.0, 0.00001))
  const still = curveQuadratic([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 9.0])
  verdict("quadratic: a control point on the start is kept", near(still.length, 9.0, 0.000001))
  verdict("quadratic: and the curve has a direction where it stands still", goes(still, 0.0, 0.0, 0.0, 1.0))
  const stops = curveQuadratic([0.0, 0.0, 0.0, 0.0, 0.0, 9.0, 0.0, 0.0, 9.0])
  verdict("quadratic: and where it stands still at its end", goes(stops, stops.length, 0.0, 0.0, 1.0))
}

/** A piece whose points are all in one place goes nowhere, and has no direction to give. */
const checkStill = (): void => {
  const last = curveQuadratic([0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 2.0, 0.0, 0.0, 2.0, 0.0, 0.0, 2.0, 0.0, 0.0])
  verdict("quadratic: a last piece in one place leaves the end its direction", isAt(last, last.length, 2.0, 0.0, 0.0) && goes(last, last.length, 1.0, 0.0, 0.0))
  const first = curveQuadratic([2.0, 0.0, 0.0, 2.0, 0.0, 0.0, 2.0, 0.0, 0.0, 2.0, 1.0, 0.0, 2.0, 2.0, 0.0])
  verdict("quadratic: a first piece in one place leaves the start its direction", isAt(first, 0.0, 2.0, 0.0, 0.0) && goes(first, 0.0, 0.0, 1.0, 0.0))
  const cubic = curveCubic([0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 2.0, 0.0, 0.0, 3.0, 0.0, 0.0, 3.0, 0.0, 0.0, 3.0, 0.0, 0.0, 3.0, 0.0, 0.0])
  verdict("cubic: a last piece in one place leaves the end its direction", isAt(cubic, cubic.length, 3.0, 0.0, 0.0) && goes(cubic, cubic.length, 1.0, 0.0, 0.0))
  const out = curveQuadratic([0.0, 0.0, 0.0, 3.0, 0.0, 0.0, 0.0, 0.0, 0.0])
  verdict("quadratic: a piece that comes back to its start is kept", near(out.length, 3.0, 0.001) && goes(out, 0.0, 1.0, 0.0, 0.0))
  const round = curveCubic([0.0, 0.0, 0.0, 3.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0])
  const late = curveCubic([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 3.0, 0.0, 0.0, 0.0, 0.0, 0.0])
  verdict("cubic: a piece with one control point away from its start is kept", round.length > 1.0 && near(late.length, round.length, 0.000001))
  const ending = curveCubic([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 3.0, 0.0, 0.0])
  verdict("cubic: a piece whose end alone is away from its start is kept", near(ending.length, 3.0, 0.000001) && goes(ending, 0.0, 1.0, 0.0, 0.0))
}

const checkThrough = (): void => {
  const points: f64[] = [0.0, 1.0, 0.0, 6.0, 9.0, -20.0, -4.0, 14.0, -60.0, 2.0, 0.0, -95.0]
  const path = curveThrough(points, false)
  verdict(
    "through: it goes through every point",
    isAt(path, 0.0, 0.0, 1.0, 0.0) &&
      nearest(path, 6.0, 9.0, -20.0) < 0.02 &&
      nearest(path, -4.0, 14.0, -60.0) < 0.02 &&
      isAt(path, path.length, 2.0, 0.0, -95.0)
  )
  const first = Math.sqrt(36.0 + 64.0 + 400.0)
  verdict("through: it sets off straight for its second point", goes(path, 0.0, 6.0 / first, 8.0 / first, -20.0 / first))
  const last = Math.sqrt(36.0 + 196.0 + 1225.0)
  verdict("through: it arrives straight from its last but one", goes(path, path.length, 6.0 / last, -14.0 / last, -35.0 / last))
  const uneven = curveThrough([0.0, 0.0, 0.0, 2.0, 0.0, 0.0, 3.0, 2.0, 0.0, 40.0, 5.0, 0.0, 41.0, 30.0, 9.0], false)
  verdict("through: 1000 equal steps are within 1% of one another", unevenness(uneven) < 1.01)
  const straight = curveThrough([0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 9.0, 0.0, 0.0], false)
  verdict("through: points in a line give a line", near(straight.length, 9.0, 0.00001) && isNearAt(straight, 5.0, 5.0, 0.0, 0.0, 0.00001))
  // Evenly spaced knots would overshoot both close points and come back in a loop.
  const close = curveThrough([0.0, 0.0, 0.0, 10.0, 0.0, 0.0, 10.0, 0.1, 0.0, 0.0, 0.1, 0.0], false)
  let widest: f64 = 0.0
  let isRising = true
  let height: f64 = -1.0
  for (let step: i32 = 0; step <= 1000; step++) {
    curveAt(close, (toF64(step) / 1000.0) * close.length, OUT, 0)
    widest = Math.max(widest, toF64(OUT[0]))
    if (toF64(OUT[0]) > 9.999) {
      isRising = isRising && toF64(OUT[1]) >= height
      height = toF64(OUT[1])
    }
  }
  verdict("through: two close points make no loop", widest < 10.1 && isRising)
  // At the second point, gaps of 1 and 16 weigh the two ways to it 4 to 1. Equal ones would give (1, 16) and gaps as long as they are (16, 1).
  const corner = curveThrough([0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 16.0, 0.0], false)
  let at: f64 = 0.0
  for (let step: i32 = 0; step <= 20000; step++) {
    const distance = (toF64(step) / 20000.0) * 2.0
    curveAt(corner, distance, OUT, 0)
    if (toF64(OUT[0]) < 1.0) {
      at = distance
    } else {
      break
    }
  }
  const even = Math.sqrt(0.5)
  curveAlong(corner, at, OUT, 0)
  verdict("through: near and far neighbours weigh by the root of how far they are", near(toF64(OUT[0]), even, 0.001) && near(toF64(OUT[1]), even, 0.001))
  const pair = curveThrough([0.0, 0.0, 0.0, 0.0, 3.0, 4.0], false)
  verdict("through: two points are a line", near(pair.length, 5.0, 0.000001) && goes(pair, 2.0, 0.0, 0.6, 0.8))
}

/** Whether the curve goes along a line there, whichever way. */
const lies = (curve: GfxCurve, distance: f64, x: f64, y: f64, z: f64): boolean =>
  goes(curve, distance, x, y, z) || goes(curve, distance, -x, -y, -z)

/** Where a curve turns straight back its slope is 0, or would be but for the rounding of decimal points. */
const checkTurns = (): void => {
  const size = Math.sqrt(0.9 * 0.9 + 1.8 * 1.8 + 2.7 * 2.7)
  const x = 0.9 / size
  const y = 1.8 / size
  const z = 2.7 / size
  const pair = curveThrough([0.0, 0.0, 0.0, 0.9, 1.8, 2.7], true)
  const wide = curveThrough([0.0, 0.0, 0.0, 1.7, 3.4, 5.1], true)
  verdict("turns: two decimal points, closed, have a direction at each end", lies(pair, 0.0, x, y, z) && lies(wide, 0.0, x, y, z) && lies(pair, size, x, y, z))
  verdict("turns: and just beside it", lies(pair, 0.000001, x, y, z) && lies(wide, 0.000001, x, y, z))
  const back = curveThrough([0.0, 0.0, 0.0, 1.7, 3.4, 5.1, 0.6, 1.2, 1.8], false)
  const turn = Math.sqrt(1.7 * 1.7 + 3.4 * 3.4 + 5.1 * 5.1)
  const far = curveThrough([1000.3, 2000.3, 3000.3, 1002.0, 2003.7, 3005.4, 1000.9, 2001.5, 3002.1], false)
  // Out here the points themselves are rounded by 0.0001.
  curveAlong(far, turn, OUT, 0)
  const toward = Math.abs(toF64(OUT[0]) * x + toF64(OUT[1]) * y + toF64(OUT[2]) * z)
  verdict("turns: and so does one far from the origin", toward > 0.999)
  // The first point is a turn too, and distance 0 is exactly there.
  const round = curveThrough([1000.3, 2000.3, 3000.3, 1002.0, 2003.7, 3005.4, 1000.9, 2001.5, 3002.1], true)
  curveAlong(round, 0.0, OUT, 0)
  const from = Math.abs(toF64(OUT[0]) * x + toF64(OUT[1]) * y + toF64(OUT[2]) * z)
  verdict("turns: nor is the rounding out there a direction", from > 0.999)
  verdict("turns: a curve that comes back along a line has a direction where it turns", lies(back, turn, x, y, z))
  // Not quite back: 6 degrees apart, so it goes round the point, across the way it came.
  const sharp = curveThrough([0.0, 0.0, 0.0, 10.0, 0.5, 0.0, 0.0, 1.0, 0.0], false)
  curveAlong(sharp, sharp.length / 2.0, OUT, 0)
  verdict("turns: one that comes back beside itself goes round its point", toF64(OUT[1]) > 0.99)
  // Out halfway to the control point and back to the start.
  const bow = curveQuadratic([0.0, 0.0, 0.0, 0.9, 1.8, 2.7, 0.0, 0.0, 0.0])
  const bent = curveQuadratic([0.1, 0.2, 0.3, 0.9, 1.8, 2.7, 0.1, 0.2, 0.3])
  verdict("turns: a quadratic that comes back has a direction at its middle", lies(bow, bow.length / 2.0, x, y, z) && lies(bent, bent.length / 2.0, x, y, z))
}

const checkClosed = (): void => {
  const square: f64[] = [5.0, 0.0, 0.0, 0.0, 0.0, 5.0, -5.0, 0.0, 0.0, 0.0, 0.0, -5.0]
  const loop = curveThrough(square, true)
  const long = loop.length
  verdict("closed: it is marked so, and ends where it starts", loop.isClosed && isAt(loop, 0.0, 5.0, 0.0, 0.0) && isAt(loop, long, 5.0, 0.0, 0.0))
  verdict("closed: a quarter of the way is the second point", isNearAt(loop, long / 4.0, 0.0, 0.0, 5.0, 0.00001))
  verdict("closed: past its end it goes round again", isNearAt(loop, long * 1.25, 0.0, 0.0, 5.0, 0.00001) && isNearAt(loop, long * 7.5, -5.0, 0.0, 0.0, 0.00001))
  verdict("closed: before its start it goes round the other way", isNearAt(loop, long * -0.25, 0.0, 0.0, -5.0, 0.00001))
  verdict("closed: it goes on through its start without a corner", goes(loop, 0.0, 0.0, 0.0, 1.0) && goes(loop, long, 0.0, 0.0, 1.0))
  verdict("closed: a last point that is the first again counts once", isSame(loop, curveThrough([5.0, 0.0, 0.0, 0.0, 0.0, 5.0, -5.0, 0.0, 0.0, 0.0, 0.0, -5.0, 5.0, 0.0, 0.0], true)))
  verdict(
    "closed: a distance that is no number, or has no end, is the start",
    isAt(loop, NOT_A_NUMBER, 5.0, 0.0, 0.0) && isAt(loop, ENDLESS, 5.0, 0.0, 0.0) && isAt(loop, -ENDLESS, 5.0, 0.0, 0.0)
  )
  const there = curveThrough([0.0, 0.0, 0.0, 4.0, 0.0, 0.0], true)
  verdict("closed: two points are there and back", near(there.length, 8.0, 0.00001) && isNearAt(there, 6.0, 2.0, 0.0, 0.0, 0.00001))
  verdict("closed: and it has a direction at both", goes(there, 1.0, 1.0, 0.0, 0.0) && goes(there, 7.0, -1.0, 0.0, 0.0) && goes(there, 0.0, 1.0, 0.0, 0.0))
}

const checkEnds = (): void => {
  const line = curveLine([0.0, 0.0, 0.0, 0.0, 0.0, 4.0])
  verdict("open: a distance past the end is held to it", isAt(line, 4.5, 0.0, 0.0, 4.0) && isAt(line, ENDLESS, 0.0, 0.0, 4.0) && goes(line, 9.0, 0.0, 0.0, 1.0))
  verdict("open: one before the start is held to it", isAt(line, -0.5, 0.0, 0.0, 0.0) && isAt(line, -ENDLESS, 0.0, 0.0, 0.0) && goes(line, -9.0, 0.0, 0.0, 1.0))
  verdict("open: one that is no number is the start", isAt(line, NOT_A_NUMBER, 0.0, 0.0, 0.0))
}

const checkRepeats = (): void => {
  const once: f64[] = [0.0, 0.0, 0.0, 3.0, 0.0, 0.0, 3.0, 3.0, 1.0]
  const twice: f64[] = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 3.0, 0.0, 0.0, 3.0, 0.0, 0.0, 3.0, 0.0, 0.0, 3.0, 3.0, 1.0, 3.0, 3.0, 1.0]
  verdict("a point given twice in a row counts once: line", isSame(curveLine(once), curveLine(twice)))
  verdict("a point given twice in a row counts once: through", isSame(curveThrough(once, false), curveThrough(twice, false)))
  verdict("a point given twice in a row counts once: closed", isSame(curveThrough(once, true), curveThrough(twice, true)))
}

const checkOut = (): void => {
  const line = curveLine([1.0, 2.0, 3.0, 1.0, 2.0, 11.0])
  const ball = new Float32Array(7)
  for (let index: i32 = 0; index < ball.length; index++) {
    ball[index] = 9.0
  }
  verdict(
    "out: no room at an element answers false",
    !curveAt(line, 1.0, ball, 5) &&
      !curveAt(line, 1.0, ball, -1) &&
      !curveAt(line, 1.0, ball, I32_MAX) &&
      !curveAt(line, 1.0, ball, I32_MIN) &&
      !curveAlong(line, 1.0, ball, 5) &&
      !curveAlong(line, 1.0, ball, -1) &&
      !curveAt(line, 1.0, new Float32Array(2), 0) &&
      !curveAt(line, 1.0, new Float32Array(0), 0)
  )
  let isLeft = true
  for (const number of ball) {
    isLeft = isLeft && number === 9.0
  }
  verdict("out: and leaves it alone", isLeft)
  const isWritten = curveAt(line, 1.0, ball, 4) && curveAlong(line, 1.0, ball, 1)
  verdict(
    "out: three numbers go in from the element given",
    isWritten && ball[0] === 9.0 && ball[1] === 0.0 && ball[2] === 0.0 && ball[3] === 1.0 && ball[4] === 1.0 && ball[5] === 2.0 && ball[6] === 4.0
  )
}

const checkOutline = (): void => {
  const arch = curveLine([0.0, 0.0, 5.0, 0.0, 2.0, 5.0, 2.0, 2.0, 5.0, 2.0, 0.0, 5.0])
  const open = arch.outline(4)
  verdict(
    "outline: an open curve gives both ends, as x and y",
    toI32(open.length) === 8 &&
      open[0] === 0.0 &&
      open[1] === 0.0 &&
      near(open[2], 0.0, 0.00001) &&
      near(open[3], 2.0, 0.00001) &&
      near(open[4], 2.0, 0.00001) &&
      near(open[5], 2.0, 0.00001) &&
      open[6] === 2.0 &&
      open[7] === 0.0
  )
  const round = curveThrough([5.0, 0.0, 0.0, 0.0, 5.0, 0.0, -5.0, 0.0, 0.0, 0.0, -5.0, 0.0], true)
  const closed = round.outline(4)
  verdict(
    "outline: a closed one gives its start once",
    toI32(closed.length) === 8 && near(closed[2], 0.0, 0.00001) && near(closed[3], 5.0, 0.00001) && near(closed[6], 0.0, 0.00001) && near(closed[7], -5.0, 0.00001)
  )
  // Two triangles for each of the 12 sides, and 10 for each of the two ends.
  const solid = extrudeShape(round.outline(12), 1.0)
  verdict("outline: extrudeShape takes one", toI32(solid.indices.length) === (24 + 20) * 3)
  verdict("outline: 2 to 256 points", toI32(arch.outline(2).length) === 4 && toI32(arch.outline(256).length) === 512)
  verdict(
    "outline: any other count is empty",
    toI32(arch.outline(1).length) === 0 && toI32(arch.outline(257).length) === 0 && toI32(arch.outline(I32_MIN).length) === 0 && toI32(arch.outline(I32_MAX).length) === 0
  )
}

const checkRefusals = (): void => {
  const none: f64[] = []
  verdict("refused: no points, or one", isRefused(curveLine(none)) && isRefused(curveThrough(none, true)) && isRefused(curveLine(row(1))) && isRefused(curveThrough(row(1), false)))
  verdict("refused: numbers that do not come in threes", isRefused(curveLine([0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 2.0])) && isRefused(curveThrough([0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 2.0, 2.0], false)))
  verdict("taken: 256 points", near(curveLine(row(256)).length, 255.0, 0.0001) && near(curveThrough(row(256), false).length, 255.0, 0.0001))
  verdict("taken: 256 points, closed", near(curveThrough(row(256), true).length, 510.0, 1.0))
  verdict("refused: 257 points", isRefused(curveLine(row(257))) && isRefused(curveThrough(row(257), false)) && isRefused(curveThrough(row(257), true)))
  verdict("refused: points all in one place", isRefused(curveLine([1.0, 2.0, 3.0, 1.0, 2.0, 3.0])) && isRefused(curveThrough([1.0, 2.0, 3.0, 1.0, 2.0, 3.0], true)) && isRefused(curveQuadratic([1.0, 2.0, 3.0, 1.0, 2.0, 3.0, 1.0, 2.0, 3.0])))
  verdict("refused: a number that is not finite", isRefused(curveLine([0.0, 0.0, 0.0, 1.0, NOT_A_NUMBER, 1.0])) && isRefused(curveThrough([0.0, 0.0, 0.0, 1.0, 1.0, ENDLESS], false)) && isRefused(curveCubic([-ENDLESS, 0.0, 0.0, 1.0, 0.0, 0.0, 2.0, 0.0, 0.0, 3.0, 0.0, 0.0])))
  verdict("refused: a number past what an f32 holds", isRefused(curveLine([0.0, 0.0, 0.0, 1.0e39, 0.0, 0.0])))
  verdict("refused: a curve that bends past it", isRefused(curveThrough([0.0, 0.0, 0.0, 3.4e38, 0.0, 0.0, 3.4e38, 3.4e38, 0.0], false)))
  verdict("refused: a curve that bends past it, on any axis and either way", isRefused(curveThrough([0.0, 0.0, 0.0, 0.0, 3.4e38, 0.0, 3.4e38, 3.4e38, 0.0], false)) && isRefused(curveThrough([0.0, 0.0, 0.0, 0.0, 0.0, 3.4e38, 3.4e38, 0.0, 3.4e38], false)) && isRefused(curveThrough([0.0, 0.0, 0.0, -3.4e38, 0.0, 0.0, -3.4e38, 3.4e38, 0.0], false)))
  verdict("quadratic: 3 points and 2 more a piece", curveQuadratic(row(3)).length > 0.0 && curveQuadratic(row(5)).length > 0.0 && near(curveQuadratic(row(255)).length, 254.0, 0.0001))
  verdict("refused: any other count, quadratic", isRefused(curveQuadratic(row(1))) && isRefused(curveQuadratic(row(2))) && isRefused(curveQuadratic(row(4))) && isRefused(curveQuadratic(row(256))) && isRefused(curveQuadratic(row(257))))
  verdict("cubic: 4 points and 3 more a piece", curveCubic(row(4)).length > 0.0 && curveCubic(row(7)).length > 0.0 && near(curveCubic(row(256)).length, 255.0, 0.0001))
  verdict("refused: any other count, cubic", isRefused(curveCubic(row(1))) && isRefused(curveCubic(row(3))) && isRefused(curveCubic(row(5))) && isRefused(curveCubic(row(6))) && isRefused(curveCubic(row(259))))
}

/** A curve the module keeps between calls. */
const KEPT = new Array<GfxCurve | null>(1)

export const begin = (): void => {
  KEPT[0] = curveThrough([0.0, 0.0, 0.0, 0.0, 0.0, 30.0, 0.0, 0.0, 40.0], false)
}

/** Follows the curve a call before made. */
export const ride = (distance: f64): f64 => {
  const path = KEPT[0]
  if (path === null) {
    return -1.0
  }
  curveAt(path, distance, OUT, 0)
  return toF64(OUT[2])
}

const checkKept = (): void => {
  begin()
  let isHeld = true
  for (let call: i32 = 0; call <= 40; call++) {
    isHeld = isHeld && near(ride(toF64(call)), toF64(call), 0.00001)
  }
  verdict("kept between calls: later ones follow it", isHeld)
}

export const main = (): void => {
  checkLine()
  checkArc()
  checkQuadratic()
  checkStill()
  checkThrough()
  checkTurns()
  checkClosed()
  checkEnds()
  checkRepeats()
  checkOut()
  checkOutline()
  checkRefusals()
  checkKept()
  console.log(failures[0] === 0.0 ? "all checks passed" : `${failures[0]} checks failed`)
}
