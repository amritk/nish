// `nish/gfx/sweep`: what each shape along a curve is made of, and what each call refuses.
//
// Of every shape: how many vertices and indices it has, that every triangle faces the
// way the normals of its three corners do, that every normal has length 1, and that no
// vertex is left over. Of a tube: that it has no hole, and that its rings turn no more
// than they have to. Of a ribbon and a trough: that their sides are level, and that they
// do not flip where the curve goes straight up. Then each thing a doc comment says is
// refused, with the largest shape that is not.
//
// The wasm32 half, tests/link/gfx_sweep_wasm, is the same program.
import { curveAlong, curveAt, curveLine, curveThrough, GfxCurve } from "nish/gfx/curve"
import { GfxShape } from "nish/gfx/shapes"
import { ribbonShape, troughShape, tubeShape } from "nish/gfx/sweep"

const NOT_A_NUMBER: f32 = toF32(0.0 / 0.0)
const ENDLESS: f32 = toF32(1.0 / 0.0)
const HUGE: f32 = 3.0e38
const I32_MAX: i32 = 2147483647
const I32_MIN: i32 = -2147483648

/** The most vertices a shape here has: the largest ribbon has them all. */
const MOST: i32 = 200000

const failures = new Float64Array(1)

const verdict = (name: string, ok: boolean): void => {
  if (!ok) {
    failures[0] = failures[0] + 1.0
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`)
}

const near = (got: f64, want: f64): boolean => Math.abs(got - want) <= 0.000001

class V3 {
  readonly x: f64
  readonly y: f64
  readonly z: f64

  constructor(x: f64, y: f64, z: f64) {
    this.x = x
    this.y = y
    this.z = z
  }
}

const dot = (a: V3, b: V3): f64 => a.x * b.x + a.y * b.y + a.z * b.z
const minus = (a: V3, b: V3): V3 => new V3(a.x - b.x, a.y - b.y, a.z - b.z)
const cross = (a: V3, b: V3): V3 =>
  new V3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x)
const isNear = (a: V3, b: V3): boolean => near(a.x, b.x) && near(a.y, b.y) && near(a.z, b.z)
const isSame = (a: V3, b: V3): boolean => a.x === b.x && a.y === b.y && a.z === b.z
const lengthOf = (a: V3): f64 => Math.sqrt(dot(a, a))

const float = (shape: GfxShape, vertex: i32, field: i32): f64 => {
  if (vertex < 0 || vertex > MOST || field < 0 || field > 7) {
    return 0.0 / 0.0
  }
  const at = vertex * 8 + field
  return at < shape.vertices.length ? toF64(shape.vertices[at]) : 0.0 / 0.0
}

const placeOf = (shape: GfxShape, vertex: i32): V3 =>
  new V3(float(shape, vertex, 0), float(shape, vertex, 1), float(shape, vertex, 2))

const normalOf = (shape: GfxShape, vertex: i32): V3 =>
  new V3(float(shape, vertex, 3), float(shape, vertex, 4), float(shape, vertex, 5))

const verticesOf = (shape: GfxShape): i32 => shape.vertices.length / 8
const trianglesOf = (shape: GfxShape): i32 => shape.indices.length / 3

/** Corner `corner` of a triangle, the first again at 3. */
const cornerOf = (shape: GfxShape, triangle: i32, corner: i32): i32 => {
  if (triangle < 0 || triangle > MOST || corner < 0 || corner > 3) {
    return -1
  }
  const at = triangle * 3 + (corner % 3)
  return at < shape.indices.length ? shape.indices[at] : -1
}

/** A normal of a triangle by the way its corners go round, twice its area long. */
const faceOf = (shape: GfxShape, triangle: i32): V3 => {
  const a = placeOf(shape, cornerOf(shape, triangle, 0))
  const b = placeOf(shape, cornerOf(shape, triangle, 1))
  const c = placeOf(shape, cornerOf(shape, triangle, 2))
  return cross(minus(b, a), minus(c, a))
}

const isEmpty = (shape: GfxShape): boolean => shape.vertices.length === 0 && shape.indices.length === 0

const countsAre = (shape: GfxShape, vertices: i32, indices: i32): boolean =>
  vertices >= 0 && vertices <= MOST && shape.vertices.length === vertices * 8 && shape.indices.length === indices

/** Whether every triangle faces the way the normals of all its corners do. */
const facesOut = (shape: GfxShape): boolean => {
  for (let triangle = 0; triangle < trianglesOf(shape); triangle++) {
    const face = faceOf(shape, triangle)
    for (let corner = 0; corner < 3; corner++) {
      if (!(dot(face, normalOf(shape, cornerOf(shape, triangle, corner))) > 0.0)) {
        return false
      }
    }
  }
  return trianglesOf(shape) > 0
}

/** Whether every normal has length 1 and every picture coordinate is from 0 to 1. */
const isLit = (shape: GfxShape): boolean => {
  for (let vertex = 0; vertex < verticesOf(shape); vertex++) {
    const u = float(shape, vertex, 6)
    const v = float(shape, vertex, 7)
    if (!near(lengthOf(normalOf(shape, vertex)), 1.0) || !(u >= 0.0 && u <= 1.0 && v >= 0.0 && v <= 1.0)) {
      return false
    }
  }
  return verticesOf(shape) > 0
}

/** Whether every index names a vertex and every vertex is named. */
const allUsed = (shape: GfxShape): boolean => {
  const used = new Int32Array(MOST)
  const count = verticesOf(shape)
  for (let index: i32 = 0; index < shape.indices.length; index++) {
    const vertex = shape.indices[index]
    if (vertex < 0 || vertex >= count || vertex >= used.length) {
      return false
    }
    used[vertex] = 1
  }
  for (let vertex = 0; vertex < count && vertex < used.length; vertex++) {
    if (used[vertex] === 0) {
      return false
    }
  }
  return count > 0
}

/** How many edges of a triangle go from one place to another: looks at all of them. */
const runs = (shape: GfxShape, from: V3, to: V3): i32 => {
  let count = 0
  for (let triangle = 0; triangle < trianglesOf(shape); triangle++) {
    for (let corner = 0; corner < 3; corner++) {
      const start = placeOf(shape, cornerOf(shape, triangle, corner))
      const stop = placeOf(shape, cornerOf(shape, triangle, corner + 1))
      if (count < 9 && isSame(start, from) && isSame(stop, to)) {
        count++
      }
    }
  }
  return count
}

/** Whether each edge is run once, and once the other way but for `open` of them. Places are compared to the bit. */
const edgesMeet = (shape: GfxShape, open: i32): boolean => {
  let alone = 0
  for (let triangle = 0; triangle < trianglesOf(shape); triangle++) {
    for (let corner = 0; corner < 3; corner++) {
      const from = placeOf(shape, cornerOf(shape, triangle, corner))
      const to = placeOf(shape, cornerOf(shape, triangle, corner + 1))
      const back = runs(shape, to, from)
      if (runs(shape, from, to) !== 1 || back > 1) {
        return false
      }
      if (back === 0 && alone < MOST) {
        alone++
      }
    }
  }
  return alone === open && trianglesOf(shape) > 0
}

/** What a closed shape holds: above 0 when its triangles face outwards. */
const volumeOf = (shape: GfxShape): f64 => {
  let sum: f64 = 0.0
  for (let triangle = 0; triangle < trianglesOf(shape); triangle++) {
    sum += dot(placeOf(shape, cornerOf(shape, triangle, 0)), faceOf(shape, triangle)) / 6.0
  }
  return sum
}

const areaOf = (shape: GfxShape): f64 => {
  let sum: f64 = 0.0
  for (let triangle = 0; triangle < trianglesOf(shape); triangle++) {
    sum += lengthOf(faceOf(shape, triangle)) / 2.0
  }
  return sum
}

/** What holds of every shape. */
const checkShape = (name: string, shape: GfxShape, vertices: i32, indices: i32): void => {
  verdict(`${name}: has ${vertices} vertices and ${indices} indices`, countsAre(shape, vertices, indices))
  verdict(`${name}: every triangle faces as its normals do`, facesOut(shape))
  verdict(`${name}: every normal has length 1, every picture coordinate is in range`, isLit(shape))
  verdict(`${name}: every vertex is used`, allUsed(shape))
}

/** Closer than this, two numbers of a shape some 20 from the middle are the same `f32` but for rounding. */
const isAbout = (got: f64, want: f64): boolean => Math.abs(got - want) <= 0.00001

const isAboutAt = (a: V3, b: V3): boolean => isAbout(a.x, b.x) && isAbout(a.y, b.y) && isAbout(a.z, b.z)

const OUT = new Float32Array(3)

/** Where ring `row` of `along` steps belongs. */
const middleOf = (curve: GfxCurve, row: i32, along: i32): V3 => {
  curveAt(curve, (curve.length * toF64(row)) / toF64(along), OUT, 0)
  return new V3(toF64(OUT[0]), toF64(OUT[1]), toF64(OUT[2]))
}

/** The way the curve goes at ring `row`. */
const wayOf = (curve: GfxCurve, row: i32, along: i32): V3 => {
  curveAlong(curve, (curve.length * toF64(row)) / toF64(along), OUT, 0)
  return new V3(toF64(OUT[0]), toF64(OUT[1]), toF64(OUT[2]))
}

/** Five units towards -z. */
const straight = (): GfxCurve => curveLine([0.0, 2.0, 0.0, 0.0, 2.0, -5.0])

/** A bend that climbs, falls and turns both ways, moved by `away` along each axis. */
const climbing = (away: f64): GfxCurve => {
  const points: f64[] = [0.0, 0.0, 0.0, 4.0, 3.0, -8.0, -2.0, 7.0, -16.0, 1.0, 5.0, -24.0]
  const moved: f64[] = []
  for (const point of points) {
    moved.push(point + away)
  }
  return curveThrough(moved, false)
}

/** A closed curve that does not lie in a plane, so that a side carried round it comes back turned. */
const wavy = (): GfxCurve =>
  curveThrough([6.0, 0.0, 0.0, 0.0, 4.0, -6.0, -6.0, 0.0, 0.0, -2.0, -5.0, 6.0], true)

/** A closed curve with no two halves alike: a side carried round it comes back well turned. */
const lopsided = (): GfxCurve =>
  curveThrough([6.0, 0.0, 0.0, 0.0, 7.0, -3.0, -5.0, 0.0, -4.0, -2.0, -3.0, 6.0], true)

/** A loop upright in the plane of y and z: level, straight up, over the top, straight down and out. */
const looping = (): GfxCurve => {
  const points: f64[] = [0.0, 0.0, 10.0]
  for (let step: i32 = 0; step <= 16; step++) {
    const turn = (toF64(step) / 16.0) * 2.0 * Math.PI
    points.push(0.0)
    points.push(5.0 - 5.0 * Math.cos(turn))
    points.push(-5.0 * Math.sin(turn))
  }
  points.push(0.0)
  points.push(0.0)
  points.push(-10.0)
  return curveThrough(points, false)
}

/**
 * Whether each vertex of `rows + 1` rings of `columns + 1` is `radius` from its place on the
 * curve, with a normal that is `out` of the way from it.
 */
const surrounds = (shape: GfxShape, curve: GfxCurve, rows: i32, columns: i32, radius: f64, out: f64): boolean => {
  let vertex: i32 = 0
  for (let row: i32 = 0; row <= rows; row++) {
    const middle = middleOf(curve, row, rows)
    const way = wayOf(curve, row, rows)
    for (let column: i32 = 0; column <= columns; column++) {
      const spoke = minus(placeOf(shape, vertex), middle)
      const normal = normalOf(shape, vertex)
      const wanted = new V3((spoke.x / radius) * out, (spoke.y / radius) * out, (spoke.z / radius) * out)
      if (!isAbout(lengthOf(spoke), radius) || !isAboutAt(normal, wanted) || !isAbout(dot(spoke, way), 0.0)) {
        return false
      }
      if (
        !near(float(shape, vertex, 6), toF64(column) / toF64(columns)) ||
        !near(float(shape, vertex, 7), toF64(row) / toF64(rows))
      ) {
        return false
      }
      if (vertex < MOST) {
        vertex++
      }
    }
  }
  return rows > 0
}

/** Whether the first and the last vertex of every ring of `columns` are in one place, to the bit. */
const meetsItself = (shape: GfxShape, rows: i32, columns: i32): boolean => {
  for (let row: i32 = 0; row <= rows && row < 1000 && columns > 0 && columns < 1000; row++) {
    const from = row * columns
    if (!isSame(placeOf(shape, from), placeOf(shape, from + columns - 1))) {
      return false
    }
  }
  return true
}

/** Whether the last ring of `columns` vertices is the first again, places and normals, to the bit. */
const comesHome = (shape: GfxShape, rows: i32, columns: i32): boolean => {
  for (let column: i32 = 0; column < columns && rows < 1000 && columns < 1000; column++) {
    const last = rows * columns + column
    if (!isSame(placeOf(shape, column), placeOf(shape, last)) || !isSame(normalOf(shape, column), normalOf(shape, last))) {
      return false
    }
  }
  return true
}

const checkTube = (): void => {
  const line = straight()
  const pipe = tubeShape(line, 0.5, 4, 16)
  checkShape("tube on a line", pipe, 7 * 17, 6 * 16 * 5)
  verdict("tube on a line: is round the curve", surrounds(pipe, line, 4, 16, 0.5, 1.0))
  verdict("tube on a line: has no hole", edgesMeet(pipe, 0))
  const cut = 8.0 * Math.sin(Math.PI / 8.0) * 0.25
  verdict("tube on a line: holds what a prism of 16 sides does", isAbout(volumeOf(pipe), cut * 5.0))
  verdict("tube on a line: its picture meets underneath", isAboutAt(placeOf(pipe, 0), new V3(0.0, 1.5, 0.0)))
  verdict(
    "tube on a line: a quarter of its picture is to the right",
    isAboutAt(placeOf(pipe, 4), new V3(0.5, 2.0, 0.0))
  )
  let endsFace = true
  for (let vertex: i32 = 85; vertex < 119; vertex++) {
    const isFar = vertex >= 102
    const far: f64 = isFar ? -5.0 : 0.0
    const facing: f64 = isFar ? -1.0 : 1.0
    const place = placeOf(pipe, vertex)
    endsFace = endsFace && isNear(normalOf(pipe, vertex), new V3(0.0, 0.0, facing)) && near(place.z, far)
    // Each picture is upright and not mirrored for someone who looks at that end.
    endsFace = endsFace && isAbout(float(pipe, vertex, 6), 0.5 + place.x * facing)
    endsFace = endsFace && isAbout(float(pipe, vertex, 7), 0.5 - (place.y - 2.0))
  }
  verdict("tube on a line: its two ends are flat and hold the whole picture", endsFace)

  const bend = climbing(0.0)
  const bent = tubeShape(bend, 0.5, 24, 6)
  checkShape("tube on a bend", bent, 27 * 7, 6 * 6 * 25)
  verdict("tube on a bend: is round the curve", surrounds(bent, bend, 24, 6, 0.5, 1.0))
  verdict("tube on a bend: has no hole", edgesMeet(bent, 0) && volumeOf(bent) > 0.0)
  verdict("tube on a bend: the last column is the first, to the bit", meetsItself(bent, 24, 7))

  const up = tubeShape(curveLine([1.0, 0.0, 0.0, 1.0, 3.0, 0.0]), 1.0, 3, 8)
  checkShape("tube straight up", up, 6 * 9, 6 * 8 * 4)
  verdict("tube straight up: has no hole", edgesMeet(up, 0) && volumeOf(up) > 0.0)
}

/** How far a closed tube's first column turns from one ring to the next, at most, over steps `from` to `to`. */
const mostTurned = (shape: GfxShape, curve: GfxCurve, rows: i32, columns: i32, from: i32, to: i32): f64 => {
  let most: f64 = 0.0
  for (let row: i32 = from; row < to && row < 1000 && columns < 1000; row++) {
    const a = normalOf(shape, row * (columns + 1))
    const b = normalOf(shape, (row + 1) * (columns + 1))
    const way = wayOf(curve, row, rows)
    // What of the turn is about the curve: the rest is the curve's own.
    most = Math.max(most, Math.abs(dot(cross(a, b), way)))
  }
  return most
}

/** A few rings carry a side as far as many do, or the rings of a coarse tube would twist. */
const checkCarried = (): void => {
  const bend = climbing(0.0)
  const coarse = normalOf(tubeShape(bend, 0.5, 24, 4), 24 * 5)
  const fine = normalOf(tubeShape(bend, 0.5, 4000, 4), 4000 * 5)
  verdict("tube on a bend: 24 rings turn a side as 4000 do", dot(coarse, fine) > 0.99999)
}

/** Whether one column of a tube never turns far from one ring to the next. */
const isCalm = (shape: GfxShape, rows: i32, columns: i32, column: i32): boolean => {
  if (column < 0 || column > columns) {
    return false
  }
  for (let row: i32 = 0; row < rows && row < 10000 && columns < 1000; row++) {
    const here = row * (columns + 1) + column
    if (!(dot(normalOf(shape, here), normalOf(shape, here + columns + 1)) > 0.9)) {
      return false
    }
  }
  return rows > 0
}

/** Far from the middle an `f32` has no room for a short step, and two rings in a row are in one place. */
const checkFar = (): void => {
  const tube = tubeShape(climbing(1000000.0), 0.5, 2000, 4)
  verdict("tube far from the middle: rings in one place do not turn it over", isCalm(tube, 2000, 4, 0))
}

/** A closed curve that comes back to its start the way it left: it has a cusp there. */
const checkCusp = (): void => {
  const there = curveThrough([0.0, 0.0, 0.0, 5.0, 0.0, 0.0, 5.0, 0.0, 5.0, 5.0, 0.0, 0.0], true)
  verdict("ribbon with a cusp at its start: ends on the vertices it starts with", comesHome(ribbonShape(there, 1.0, 20), 20, 2))
  const back = curveThrough([0.0, 0.0, 0.0, 4.0, 0.0, 0.0], true)
  verdict("trough with a cusp at its start: ends on the vertices it starts with", comesHome(troughShape(back, 0.5, 20, 4), 20, 5))
  verdict("tube with a cusp at its start: ends on the vertices it starts with", comesHome(tubeShape(back, 0.5, 20, 6), 20, 7))
  // Out along a stalk, round a loop and back down the stalk: it turns straight back at its start alone,
  // and column 1, at the curve's side, has no reason to turn with it.
  const loop = curveThrough([0.0, 0.0, 0.0, 5.0, 2.0, 1.0, 8.0, 6.0, 3.0, 3.0, 9.0, -2.0, 5.0, 2.0, 1.0], true)
  const tube = tubeShape(loop, 0.5, 200, 4)
  verdict("tube with a cusp at its start: comes home on the side it left by", isCalm(tube, 200, 4, 1))
  verdict("tube with a cusp at its start: ends on the vertices it starts with, out of line", comesHome(tube, 200, 5))
}

const checkClosedTube = (): void => {
  const ring = wavy()
  const tube = tubeShape(ring, 0.5, 20, 6)
  checkShape("closed tube", tube, 21 * 7, 6 * 6 * 20)
  verdict("closed tube: has no hole and no ends", edgesMeet(tube, 0) && volumeOf(tube) > 0.0)
  verdict("closed tube: ends on the vertices it starts with", comesHome(tube, 20, 7))
  verdict("closed tube: is round the curve", surrounds(tube, ring, 20, 6, 0.5, 1.0))
  const fine = tubeShape(ring, 0.5, 200, 6)
  const inside = mostTurned(fine, ring, 200, 6, 0, 199)
  const last = mostTurned(fine, ring, 200, 6, 199, 200)
  verdict("closed tube: no ring turns by more than 2 degrees", inside < 0.035 && last < 0.035)
  const uneven = lopsided()
  const spread = tubeShape(uneven, 0.5, 200, 6)
  const most = mostTurned(spread, uneven, 200, 6, 0, 199)
  verdict(
    "closed tube: what it is out by is spread over every step",
    most > 0.002 && mostTurned(spread, uneven, 200, 6, 199, 200) < 2.0 * most
  )
  verdict("closed tube: three steps are enough", trianglesOf(tubeShape(ring, 0.1, 3, 3)) === 18)
}

/** A curve that climbs through straight up and over does not turn a tube about itself. */
const checkTubeOver = (): void => {
  const loop = curveThrough([0.0, 0.0, 0.0, 0.0, 4.0, -4.0, 0.0, 8.0, 0.0, 0.0, 4.0, 4.0], false)
  const tube = tubeShape(loop, 0.5, 40, 8)
  let isKept = true
  for (let row: i32 = 0; row <= 40; row++) {
    // Column 2 of 8 is straight to the side, all the way.
    isKept = isKept && isAboutAt(normalOf(tube, row * 9 + 2), new V3(1.0, 0.0, 0.0))
  }
  verdict("tube past straight up: is not turned about the curve", isKept)
}

/** Whether each row of a strip or a trough has its two edges level, `width` apart and even about the curve. */
const isLevel = (shape: GfxShape, curve: GfxCurve, rows: i32, columns: i32, width: f64): boolean => {
  for (let row: i32 = 0; row <= rows && row < 1000 && columns > 0 && columns < 1000; row++) {
    const right = placeOf(shape, row * (columns + 1))
    const left = placeOf(shape, row * (columns + 1) + columns)
    const middle = new V3((left.x + right.x) / 2.0, (left.y + right.y) / 2.0, (left.z + right.z) / 2.0)
    const across = minus(right, left)
    if (!isAbout(across.y, 0.0) || !isAbout(lengthOf(across), width)) {
      return false
    }
    if (!isAboutAt(middle, middleOf(curve, row, rows)) || !isAbout(dot(across, wayOf(curve, row, rows)), 0.0)) {
      return false
    }
  }
  return rows > 0
}

/** Whether the strip never turns over: each row lies nearly the way the one before does. */
const isSteady = (shape: GfxShape, rows: i32, columns: i32): boolean => {
  for (let row: i32 = 1; row <= rows && row < 1000 && columns > 0 && columns < 1000; row++) {
    const before = (row - 1) * (columns + 1)
    const here = row * (columns + 1)
    const a = minus(placeOf(shape, before), placeOf(shape, before + columns))
    const b = minus(placeOf(shape, here), placeOf(shape, here + columns))
    if (!(dot(a, b) > 0.9 * lengthOf(a) * lengthOf(b))) {
      return false
    }
  }
  return rows > 0
}

const checkRibbon = (): void => {
  const flat = ribbonShape(straight(), 3.0, 5)
  checkShape("ribbon on a line", flat, 12, 30)
  let isFlat = true
  for (let row: i32 = 0; row <= 5; row++) {
    for (let column: i32 = 0; column < 2; column++) {
      const vertex = row * 2 + column
      const x: f64 = column === 0 ? 1.5 : -1.5
      isFlat = isFlat && isAboutAt(placeOf(flat, vertex), new V3(x, 2.0, -toF64(row)))
      isFlat = isFlat && isNear(normalOf(flat, vertex), new V3(0.0, 1.0, 0.0))
      isFlat = isFlat && float(flat, vertex, 6) === toF64(column) && near(float(flat, vertex, 7), toF64(row) / 5.0)
    }
  }
  verdict("ribbon on a line: faces up, its picture from right to left and along", isFlat)
  verdict("ribbon on a line: covers its width by its length", isAbout(areaOf(flat), 15.0))

  const bend = climbing(0.0)
  const road = ribbonShape(bend, 2.0, 40)
  checkShape("ribbon on a climbing bend", road, 82, 240)
  verdict("ribbon on a climbing bend: is level from side to side", isLevel(road, bend, 40, 1, 2.0))
  let facesUp = true
  for (let vertex: i32 = 0; vertex < 82; vertex++) {
    facesUp = facesUp && normalOf(road, vertex).y > 0.0
  }
  verdict("ribbon on a climbing bend: faces up", facesUp && isSteady(road, 40, 1))

  const circuit = wavy()
  const closed = ribbonShape(circuit, 1.0, 60)
  checkShape("closed ribbon", closed, 122, 360)
  verdict("closed ribbon: ends on the vertices it starts with", comesHome(closed, 60, 2))
  verdict("closed ribbon: is level from side to side", isLevel(closed, circuit, 60, 1, 1.0))
  verdict("closed ribbon: three steps are enough", trianglesOf(ribbonShape(circuit, 1.0, 3)) === 6)
}

/** Whether every row of a ribbon has its right edge `x` to the side and its left edge as far the other way. */
const sidesAre = (shape: GfxShape, rows: i32, x: f64, z: f64): boolean => {
  for (let row: i32 = 0; row <= rows && row < 1000; row++) {
    const across = minus(placeOf(shape, row * 2), placeOf(shape, row * 2 + 1))
    if (!isAboutAt(across, new V3(x, 0.0, z))) {
      return false
    }
  }
  return rows > 0
}

const checkStraightUp = (): void => {
  const tower = curveLine([0.0, 0.0, 0.0, 0.0, 9.0, 0.0])
  const wall = ribbonShape(tower, 2.0, 6)
  checkShape("ribbon straight up", wall, 14, 36)
  verdict("ribbon straight up: lies along x when no part of the curve is level", sidesAre(wall, 6, 2.0, 0.0))

  const almost = ribbonShape(curveLine([0.0, 0.0, 0.0, 0.0, 9.0, 0.000001]), 2.0, 6)
  verdict("ribbon straight up but for rounding: lies along x too", sidesAre(almost, 6, 2.0, 0.0))

  // Leans back, slopes forward for one ring, then comes straight back down.
  const hairpin = ribbonShape(curveLine([0.0, 0.0, 0.0, -0.3, 6.0, 0.0, 5.7, 12.0, 0.0, -0.3, 6.0, 0.0]), 2.0, 4)
  verdict(
    "ribbon that leans back first: is upright on both sides of a turn straight back",
    normalOf(hairpin, 4).y > 0.5 && normalOf(hairpin, 6).y > 0.5
  )

  const first = ribbonShape(curveLine([0.0, 0.0, 0.0, 0.0, 6.0, 0.0, 6.0, 6.0, 0.0]), 2.0, 12)
  verdict("ribbon that starts straight up: has the side of the first level part", sidesAre(first, 12, 0.0, 2.0))

  const then = ribbonShape(curveLine([0.0, 0.0, 0.0, 6.0, 0.0, 0.0, 6.0, 6.0, 0.0]), 2.0, 12)
  verdict("ribbon that ends straight up: keeps the side it had", sidesAre(then, 12, 0.0, 2.0))

  const loop = looping()
  const track = ribbonShape(loop, 2.0, 200)
  verdict("ribbon round a loop: does not flip on the way up, over or down", isSteady(track, 200, 1))
  verdict("ribbon round a loop: is level all the way", isLevel(track, loop, 200, 1, 2.0))
  verdict(
    "ribbon round a loop: is on its back at the top and upright at the end",
    normalOf(track, 200).y < -0.9 && normalOf(track, 400).y > 0.9
  )

  const back = ribbonShape(curveLine([0.0, 0.0, 0.0, 4.0, 0.0, 0.0, 0.0, 0.0, 0.0]), 2.0, 8)
  let isUpright = true
  for (let vertex: i32 = 0; vertex < 18; vertex++) {
    isUpright = isUpright && near(normalOf(back, vertex).y, 1.0)
  }
  verdict("ribbon that turns straight back: stays the same way up", isUpright)

  // Along, up, back over the top on its back, and then straight back the other way.
  const over = ribbonShape(
    curveLine([0.0, 0.0, 0.0, 0.0, 0.0, -4.0, 0.0, 4.0, -4.0, 0.0, 4.0, 0.0, 0.0, 4.0, -4.0]),
    2.0,
    20
  )
  let isOver = true
  for (let vertex: i32 = 20; vertex < 42; vertex++) {
    isOver = isOver && near(normalOf(over, vertex).y, -1.0)
  }
  verdict("ribbon that turns straight back on its back: stays on its back", isOver)

  // Over on its back again, up once more, and out to the side: neither level side is nearer.
  const aside = ribbonShape(
    curveLine([0.0, 0.0, 0.0, 0.0, 0.0, -4.0, 0.0, 4.0, -4.0, 0.0, 4.0, 0.0, 0.0, 8.0, 0.0, 4.0, 8.0, 0.0]),
    2.0,
    20
  )
  let isStill = true
  for (let vertex: i32 = 34; vertex < 42; vertex++) {
    isStill = isStill && near(normalOf(aside, vertex).y, -1.0)
  }
  verdict("ribbon that leaves a climb to the side: stays on its back", isStill)

  const nearly = ribbonShape(curveLine([0.0, 0.0, 0.0, 0.0, 0.0, -4.0, 0.000001, 10.0, -4.0]), 2.0, 14)
  verdict("ribbon a hair from straight up: keeps the side it had", sidesAre(nearly, 14, 2.0, 0.0))

  const leaves = ribbonShape(curveLine([0.0, 0.0, 0.0, 0.000001, 10.0, 0.0, 0.000001, 10.0, -4.0]), 2.0, 14)
  verdict("ribbon that starts a hair from straight up: has the side of the first level part", sidesAre(leaves, 14, 2.0, 0.0))
  const steep = ribbonShape(curveLine([0.0, 0.0, 0.0, 0.05, 10.0, 0.0]), 2.0, 14)
  verdict("ribbon that climbs steeply: is level across its own way", sidesAre(steep, 14, 0.0, 2.0))

  const slide = troughShape(loop, 1.0, 200, 4)
  verdict("trough round a loop: does not flip", isSteady(slide, 200, 4))
}

/** What starts straight up or down, goes on and ends level: each shape is the right way up there. */
const startsSteep = (name: string, curve: GfxCurve): void => {
  const road = ribbonShape(curve, 1.0, 40)
  verdict(`ribbon that starts ${name}: faces up at its end`, normalOf(road, 80).y > 0.9 && normalOf(road, 81).y > 0.9)
  verdict(`ribbon that starts ${name}: does not flip, and is level`, isSteady(road, 40, 1) && isLevel(road, curve, 40, 1, 1.0))
  const slide = troughShape(curve, 0.5, 40, 4)
  verdict(
    `trough that starts ${name}: is open at the top at its end`,
    placeOf(slide, 40 * 5 + 2).y < placeOf(slide, 40 * 5).y - 0.4 && placeOf(slide, 40 * 5 + 2).y < placeOf(slide, 40 * 5 + 4).y - 0.4
  )
  const pipe = tubeShape(curve, 0.5, 40, 8)
  verdict(
    `tube that starts ${name}: its picture meets underneath at its end`,
    placeOf(pipe, 40 * 9).y < middleOf(curve, 40, 40).y - 0.45
  )
}

const checkStartsSteep = (): void => {
  startsSteep("straight down", curveThrough([0.0, 10.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -10.0], false))
  startsSteep("straight up", curveThrough([0.0, 0.0, 0.0, 0.0, 10.0, 0.0, 0.0, 10.0, -10.0], false))
  startsSteep("as a drop", curveThrough([0.0, 10.0, 0.0, 0.0, 2.0, 0.0, 0.0, 0.0, -4.0, 0.0, 0.0, -12.0], false))
  startsSteep("as a drop at a slant", curveThrough([0.0, 10.0, 0.0, 0.0, 2.0, 0.0, 3.0, 0.0, -3.0, 9.0, 0.0, -9.0], false))
  startsSteep("as a drop that leans back first", curveThrough([0.0, 10.0, 0.0, 0.0, 2.0, 0.4, 0.0, 0.0, -4.0, 0.0, 0.0, -12.0], false))

  // It turns to the side as it drops, so the side has to turn with it on the way back to the start.
  const aside = curveThrough([0.0, 10.0, 0.0, 0.3, 2.0, 0.0, 4.0, 0.0, -4.0, 8.0, 0.0, -12.0], false)
  verdict("ribbon that drops to the side: is level from its start", isLevel(ribbonShape(aside, 1.0, 40), aside, 40, 1, 1.0))
  const pipe = tubeShape(aside, 0.5, 40, 8)
  let isSquare = toI32(pipe.vertices.length) > 0
  for (let row: i32 = 0; row <= 40; row++) {
    for (let column: i32 = 0; column < 8; column++) {
      const out = minus(placeOf(pipe, row * 9 + column), middleOf(aside, row, 40))
      isSquare = isSquare && Math.abs(dot(out, wayOf(aside, row, 40))) < 0.0001 && Math.abs(lengthOf(out) - 0.5) < 0.0001
    }
  }
  verdict("tube that drops to the side: is round, and square to the curve, from its start", isSquare)

  // The part of an upright loop from 70 degrees up to its top.
  const points: f64[] = []
  for (let step: i32 = 0; step <= 11; step++) {
    const turn = ((70.0 + 10.0 * toF64(step)) * Math.PI) / 180.0
    points.push(0.0)
    points.push(5.0 - 5.0 * Math.cos(turn))
    points.push(-5.0 * Math.sin(turn))
  }
  const over = ribbonShape(curveThrough(points, false), 1.0, 40)
  verdict("ribbon that starts steep and goes over: faces up at its start", normalOf(over, 0).y > 0.25)
  verdict("ribbon that starts steep and goes over: is on its back at its end", normalOf(over, 80).y < -0.9)
}

/** Half a loop up and over, then round a wide bend and gently down to where it began. */
const overAndHome = (): GfxCurve => {
  const points: f64[] = []
  for (let step: i32 = 0; step <= 8; step++) {
    const turn = (toF64(step) / 8.0) * Math.PI
    points.push(0.0)
    points.push(5.0 - 5.0 * Math.cos(turn))
    points.push(-5.0 * Math.sin(turn))
  }
  const rest: f64[] = [
    0.0, 10.0, 8.0, 5.0, 9.5, 18.0, 3.0, 8.5, 27.0, -3.0, 7.0, 27.0, -4.0, 4.5, 18.0, 0.0, 1.0, 8.0
  ]
  for (const number of rest) {
    points.push(number)
  }
  return curveThrough(points, true)
}

const checkHomeOnItsBack = (): void => {
  const track = ribbonShape(overAndHome(), 1.0, 200)
  verdict(
    "ribbon that comes home on its back: is on its back until the last step",
    normalOf(track, 0).y > 0.9 && normalOf(track, 398).y < -0.9
  )
  verdict("ribbon that comes home on its back: ends on the vertices it starts with", comesHome(track, 200, 2))
}

const checkTrough = (): void => {
  const line = straight()
  const gutter = troughShape(line, 2.0, 5, 8)
  checkShape("trough on a line", gutter, 54, 240)
  verdict("trough on a line: faces the curve, from inside", surrounds(gutter, line, 5, 8, 2.0, -1.0))
  verdict("trough on a line: is open round its four sides", edgesMeet(gutter, 2 * 5 + 2 * 8))
  verdict(
    "trough on a line: goes from its right edge through the bottom to its left",
    isAboutAt(placeOf(gutter, 0), new V3(2.0, 2.0, 0.0)) &&
      isAboutAt(placeOf(gutter, 4), new V3(0.0, 0.0, 0.0)) &&
      isAboutAt(placeOf(gutter, 8), new V3(-2.0, 2.0, 0.0))
  )

  const bend = climbing(0.0)
  const slide = troughShape(bend, 1.0, 40, 6)
  checkShape("trough on a climbing bend", slide, 41 * 7, 6 * 40 * 6)
  verdict("trough on a climbing bend: faces the curve", surrounds(slide, bend, 40, 6, 1.0, -1.0))
  verdict("trough on a climbing bend: its edges are level", isLevel(slide, bend, 40, 6, 2.0))
  let isBelow = true
  for (let row: i32 = 0; row <= 40; row++) {
    isBelow = isBelow && placeOf(slide, row * 7 + 3).y < placeOf(slide, row * 7).y
  }
  verdict("trough on a climbing bend: its middle is below its edges", isBelow)

  const circuit = wavy()
  const closed = troughShape(circuit, 0.5, 60, 4)
  checkShape("closed trough", closed, 61 * 5, 6 * 60 * 4)
  verdict("closed trough: ends on the vertices it starts with", comesHome(closed, 60, 5))
  verdict("closed trough: three steps are enough", trianglesOf(troughShape(circuit, 0.1, 3, 3)) === 18)
}

const refused = (name: string, ok: boolean): void => {
  verdict(`refused: ${name}`, ok)
}

const noneOf = (curve: GfxCurve, size: f32, along: i32, around: i32): boolean =>
  isEmpty(tubeShape(curve, size, along, around)) &&
  isEmpty(ribbonShape(curve, size, along)) &&
  isEmpty(troughShape(curve, size, along, around))

const checkRefusals = (): void => {
  const line = straight()
  const ring = wavy()
  const point = curveLine([1.0, 1.0, 1.0, 1.0, 1.0, 1.0])
  refused("a curve of length 0", noneOf(point, 1.0, 8, 8))
  refused("a size of 0", noneOf(line, 0.0, 8, 8))
  refused("a size below 0", noneOf(line, -1.0, 8, 8))
  refused("a size that is not a number", noneOf(line, NOT_A_NUMBER, 8, 8))
  refused("a size that is not finite", noneOf(line, ENDLESS, 8, 8))
  refused("no steps along", noneOf(line, 1.0, 0, 8))
  refused("fewer than no steps along", noneOf(line, 1.0, -1, 8) && noneOf(line, 1.0, I32_MIN, 8))
  refused("the most steps an i32 holds", noneOf(line, 1.0, I32_MAX, 8))
  refused("two steps along a closed curve", noneOf(ring, 0.1, 2, 8))
  refused(
    "a tube of 2 or 257 columns",
    isEmpty(tubeShape(line, 1.0, 2, 2)) &&
      isEmpty(tubeShape(line, 1.0, 2, 257)) &&
      isEmpty(tubeShape(line, 1.0, 2, I32_MIN)) &&
      isEmpty(tubeShape(line, 1.0, 2, I32_MAX))
  )
  refused(
    "a trough of 2 or 257 columns",
    isEmpty(troughShape(line, 1.0, 2, 2)) &&
      isEmpty(troughShape(line, 1.0, 2, 257)) &&
      isEmpty(troughShape(line, 1.0, 2, I32_MIN)) &&
      isEmpty(troughShape(line, 1.0, 2, I32_MAX))
  )
  const far = curveLine([0.0, 0.0, 0.0, 3.0e38, 0.0, 0.0])
  refused("a tube past what an f32 holds", isEmpty(tubeShape(far, HUGE, 2, 4)))
  refused("a ribbon past what an f32 holds", isEmpty(ribbonShape(far, HUGE, 2)))
  refused("a trough past what an f32 holds", isEmpty(troughShape(far, HUGE, 2, 4)))
}

const checkLargest = (): void => {
  const line = straight()
  const ring = wavy()
  verdict(
    "the largest: a tube of 199998 triangles, and none of 200004",
    trianglesOf(tubeShape(line, 1.0, 33332, 3)) === 199998 && isEmpty(tubeShape(line, 1.0, 33333, 3))
  )
  verdict(
    "the largest: a closed tube of 199998 triangles, and none of 200004",
    trianglesOf(tubeShape(ring, 1.0, 33333, 3)) === 199998 && isEmpty(tubeShape(ring, 1.0, 33334, 3))
  )
  verdict(
    "the largest: a ribbon of 200000 vertices, and none of 200002",
    verticesOf(ribbonShape(line, 1.0, 99999)) === 200000 && isEmpty(ribbonShape(line, 1.0, 100000))
  )
  verdict(
    "the largest: a trough of 199998 triangles, and none of 200004",
    trianglesOf(troughShape(line, 1.0, 33333, 3)) === 199998 && isEmpty(troughShape(line, 1.0, 33334, 3))
  )
  const fine = tubeShape(line, 1.0, 1, 256)
  verdict(
    "the most columns: 256 round a tube and a trough",
    trianglesOf(fine) === 1024 && trianglesOf(troughShape(line, 1.0, 1, 256)) === 512
  )
  verdict("the fewest steps: one along a ribbon", trianglesOf(ribbonShape(line, 1.0, 1)) === 2)
}

export const main = (): void => {
  checkTube()
  checkCarried()
  checkClosedTube()
  checkFar()
  checkCusp()
  checkTubeOver()
  checkRibbon()
  checkStraightUp()
  checkStartsSteep()
  checkHomeOnItsBack()
  checkTrough()
  checkRefusals()
  checkLargest()
  console.log(failures[0] === 0.0 ? "all checks passed" : `${failures[0]} checks failed`)
}
