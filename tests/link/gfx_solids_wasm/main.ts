// `nish/gfx/solids`: what each shape is made of, and what each call refuses.
//
// Of every shape: how many vertices and indices it has, that every triangle faces
// the way the normals of its three corners do, that every normal has length 1, and
// that no vertex is left over. Of a closed one: that every edge is run once each way,
// so that there is no hole, and that it holds the volume its formula gives. Of an open
// one: how many edges have no neighbour. Then the facts a caller reads about each
// shape in its doc comment, and each thing it says it refuses.
//
// The wasm32 half, tests/link/gfx_solids_wasm, is the same program.
import { mat4RotateY } from "nish/gfx/mat4"
import { cylinderShape, GfxShape } from "nish/gfx/shapes"
import {
  ballShape,
  capsuleShape,
  extrudeShape,
  flatShape,
  latheShape,
  openCylinderShape,
  ringShape,
  torusPartShape,
} from "nish/gfx/solids"

const NOT_A_NUMBER: f32 = toF32(0.0 / 0.0)
const ENDLESS: f32 = toF32(1.0 / 0.0)
const HUGE: f32 = 3.0e38
const I32_MAX: i32 = 2147483647
const I32_MIN: i32 = -2147483648

/** More vertices than any shape here has. */
const MOST: i32 = 200000

const failures = new Float64Array(1)

const verdict = (name: string, ok: boolean): void => {
  if (!ok) {
    failures[0] = failures[0] + 1.0
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`)
}

const near = (got: f64, want: f64): boolean => Math.abs(got - want) <= 0.000001

/** Whether `got` is within 2% of `want`, and below it: flat sides lie inside the round one they stand for. */
const nearlyFills = (got: f64, want: f64): boolean => got <= want * 1.000001 && got >= want * 0.98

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

const sameShape = (a: GfxShape, b: GfxShape): boolean => {
  if (a.vertices.length !== b.vertices.length || a.indices.length !== b.indices.length) {
    return false
  }
  for (let index: i32 = 0; index < a.vertices.length && index < b.vertices.length; index++) {
    if (a.vertices[index] !== b.vertices[index]) {
      return false
    }
  }
  for (let index: i32 = 0; index < a.indices.length && index < b.indices.length; index++) {
    if (a.indices[index] !== b.indices[index]) {
      return false
    }
  }
  return trianglesOf(a) > 0
}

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

/** Whether every normal has length 1 and every picture coordinate is from 0 to `right` across and to 1 down. */
const isLit = (shape: GfxShape, right: f64): boolean => {
  for (let vertex = 0; vertex < verticesOf(shape); vertex++) {
    const u = float(shape, vertex, 6)
    const v = float(shape, vertex, 7)
    if (!near(lengthOf(normalOf(shape, vertex)), 1.0) || !(u >= 0.0 && u <= right && v >= 0.0 && v <= 1.0)) {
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
const checkPictured = (name: string, shape: GfxShape, vertices: i32, indices: i32, right: f64): void => {
  verdict(`${name}: has ${vertices} vertices and ${indices} indices`, countsAre(shape, vertices, indices))
  verdict(`${name}: every triangle faces as its normals do`, facesOut(shape))
  verdict(`${name}: every normal has length 1, every picture coordinate is in range`, isLit(shape, right))
  verdict(`${name}: every vertex is used`, allUsed(shape))
}

const checkShape = (name: string, shape: GfxShape, vertices: i32, indices: i32): void => {
  checkPictured(name, shape, vertices, indices, 1.0)
}

/** A ball's picture may run on past its right edge, to 1.1. */
const checkBallShape = (name: string, shape: GfxShape, vertices: i32, indices: i32): void => {
  checkPictured(name, shape, vertices, indices, 1.1000001)
}

/** How far a shape reaches, each way along y. */
const reaches = (shape: GfxShape, low: f64, high: f64): boolean => {
  let bottom: f64 = 1.0e9
  let top: f64 = -1.0e9
  for (let vertex = 0; vertex < verticesOf(shape); vertex++) {
    bottom = Math.min(bottom, float(shape, vertex, 1))
    top = Math.max(top, float(shape, vertex, 1))
  }
  return near(bottom, low) && near(top, high)
}

/**
 * Whether a side goes from radius `bottom` at the foot to `top` at the top, 3 high in
 * all, and has the picture upright and normals that lean out as far as its slope does.
 */
const stands = (side: GfxShape, bottom: f64, top: f64): boolean => {
  const slope = Math.hypot(bottom - top, 3.0)
  for (let vertex = 0; vertex < verticesOf(side); vertex++) {
    const place = placeOf(side, vertex)
    const normal = normalOf(side, vertex)
    const low = place.y < 0.0
    const far: f64 = low ? bottom : top
    const out = Math.hypot(place.x, place.z)
    if (!near(Math.abs(place.y), 1.5) || !near(out, far) || !near(float(side, vertex, 7), low ? 1.0 : 0.0)) {
      return false
    }
    if (!near(normal.y, (bottom - top) / slope)) {
      return false
    }
    // On the axis there is no way out to compare with.
    if (out > 0.000001 && !near((normal.x * place.x + normal.z * place.z) / out, 3.0 / slope)) {
      return false
    }
  }
  return verticesOf(side) > 0
}

const checkOpenCylinder = (): void => {
  const side = openCylinderShape(1.0, 2.0, 3.0, 8)
  checkShape("open cylinder", side, 18, 48)
  verdict("open cylinder: both ends are open", edgesMeet(side, 16))
  verdict("open cylinder: its middle is at 0", reaches(side, -1.5, 1.5))
  // The ends of `cylinderShape` are the two fans this one leaves out.
  const whole = cylinderShape(1.0, 2.0, 3.0, 8)
  verdict("open cylinder: is cylinderShape less its ends", trianglesOf(whole) === trianglesOf(side) + 16)
  verdict("open cylinder: each radius is at its own end, the picture upright, every normal out", stands(side, 2.0, 1.0))
  verdict("open cylinder: so they are when the top is the wider", stands(openCylinderShape(2.0, 1.0, 3.0, 8), 1.0, 2.0))
  const cone = openCylinderShape(0.0, 2.0, 3.0, 8)
  checkShape("open cone", cone, 17, 24)
  verdict("open cone: only the foot is open", edgesMeet(cone, 8))
  verdict("open cone: its point is at the top", stands(cone, 2.0, 0.0))
}

const checkTorusPart = (): void => {
  const quarter = toF32(Math.PI / 2.0)
  const part = torusPartShape(2.0, 0.5, 6, 5, quarter)
  checkShape("part of a torus", part, 54, 210)
  verdict("part of a torus: is closed", edgesMeet(part, 0))
  const fine = torusPartShape(2.0, 0.5, 64, 64, quarter)
  verdict(
    "part of a torus: holds π t² r times the angle",
    nearlyFills(volumeOf(fine), (Math.PI * 0.25 * 2.0 * Math.PI) / 2.0)
  )
  // The middle of each disc comes first of its own vertices, which follow the 42 of the side.
  verdict(
    "part of a torus: begins on the +x axis, and that end faces back",
    isNear(placeOf(part, 42), new V3(2.0, 0.0, 0.0)) && isNear(normalOf(part, 42), new V3(0.0, 0.0, 1.0))
  )
  const turned = new Float32Array(16)
  mat4RotateY(turned, quarter)
  const along = new V3(toF64(turned[0]) * 2.0, toF64(turned[1]) * 2.0, toF64(turned[2]) * 2.0)
  verdict(
    "part of a torus: goes the way mat4RotateY turns, and that end faces on",
    isNear(placeOf(part, 48), along) && isNear(normalOf(part, 48), new V3(-1.0, 0.0, 0.0))
  )
  const full = torusPartShape(2.0, 0.5, 64, 32, toF32(2.0 * Math.PI))
  verdict("part of a torus: a full turn holds 2 π² t² r", nearlyFills(volumeOf(full), 2.0 * Math.PI * Math.PI * 0.5))
  verdict("part of a torus: a full turn meets itself to the bit", isSame(placeOf(full, 0), placeOf(full, 64)))
  // The 33 vertices of each disc follow the 65 by 33 of the side.
  let meets = true
  for (let vertex = 2145; vertex < 2178; vertex++) {
    meets = meets && isSame(placeOf(full, vertex), placeOf(full, vertex + 33))
  }
  verdict("part of a torus: the two discs of a full turn meet to the bit", meets)
  verdict(
    "part of a torus: more than a full turn is a full turn",
    sameShape(torusPartShape(2.0, 0.5, 64, 32, 100.0), torusPartShape(2.0, 0.5, 64, 32, ENDLESS)) &&
      near(volumeOf(torusPartShape(2.0, 0.5, 64, 32, 100.0)), volumeOf(full))
  )
}

const checkCapsule = (): void => {
  const capsule = capsuleShape(0.5, 1.0, 6, 2)
  checkShape("capsule", capsule, 40, 144)
  verdict("capsule: is closed", edgesMeet(capsule, 0))
  verdict("capsule: is height + 2 * radius high", reaches(capsule, -1.0, 1.0))
  checkShape("capsule of one row", capsuleShape(0.5, 1.0, 6, 1), 26, 72)
  const fine = capsuleShape(0.5, 1.0, 32, 8)
  verdict("capsule: is 592 vertices and 3072 indices at 32 by 8", countsAre(fine, 592, 3072))
  verdict(
    "capsule: holds π r² h + 4/3 π r³",
    nearlyFills(volumeOf(capsuleShape(0.5, 1.0, 64, 32)), Math.PI * 0.25 + Math.PI / 6.0)
  )
  // Each vertex against the centre of its own half ball, half the cylinder from the middle.
  let round = verticesOf(fine) > 0
  for (let vertex = 0; vertex < verticesOf(fine); vertex++) {
    const place = placeOf(fine, vertex)
    const end: f64 = place.y > 0.0 ? 0.5 : -0.5
    const normal = normalOf(fine, vertex)
    // A pole's vertices lie on the axis, and every other one half a radius out along its normal.
    round = round && isNear(place, new V3(normal.x * 0.5, end + normal.y * 0.5, normal.z * 0.5))
  }
  verdict("capsule: its ends are half balls", round)
  // Row by row down one side, the picture goes as far as the outline does.
  const wide = capsuleShape(2.0, 1.0, 64, 4)
  const arc = Math.PI * 2.0 + 1.0
  let even = verticesOf(wide) > 0
  for (let vertex = 0; vertex < verticesOf(wide); vertex++) {
    const normal = normalOf(wide, vertex)
    const bend = 2.0 * Math.atan2(Math.hypot(normal.x, normal.z), normal.y)
    const high: f64 = placeOf(wide, vertex).y > 0.0 ? 0.0 : 1.0
    even = even && Math.abs(float(wide, vertex, 7) - (bend + high) / arc) < 0.0005
  }
  verdict("capsule: the picture is even along the outline", even)
}

const checkLathe = (): void => {
  const cone: f64[] = [0.0, 0.0, 1.0, 0.0, 1.0, 0.0, 0.0, 3.0]
  const shape = latheShape(cone, 8)
  checkShape("lathe", shape, 34, 48)
  verdict("lathe: a profile from axis to axis is closed", edgesMeet(shape, 0))
  verdict("lathe: a cone holds 1/3 π r² h", nearlyFills(volumeOf(latheShape(cone, 64)), Math.PI))
  // 8 on the axis, then the two rings of the point given twice.
  verdict(
    "lathe: a point given twice is a sharp edge",
    isNear(normalOf(shape, 8), new V3(0.0, -1.0, 0.0)) && near(float(shape, 17, 4), 1.0 / Math.sqrt(10.0))
  )
  const bend: f64[] = [1.0, 0.0, 1.0, 1.0, 2.0, 1.0]
  const smooth = latheShape(bend, 4)
  checkShape("lathe with a bend", smooth, 15, 48)
  verdict("lathe: another point is smooth", near(float(smooth, 5, 4), -Math.sqrt(0.5)))
  verdict("lathe: the picture is even along the outline", near(float(smooth, 5, 7), 0.5))
  const cup: f64[] = [0.0, 0.0, 1.0, 0.0, 1.0, 0.0, 1.0, 2.0, 1.0, 2.0, 0.5, 2.0, 0.5, 2.0, 0.5, 1.0, 0.5, 1.0, 0.0, 1.0]
  verdict("lathe: a cup is closed", edgesMeet(latheShape(cup, 5), 0))
  verdict("lathe: a cup holds only its wall", nearlyFills(volumeOf(latheShape(cup, 64)), Math.PI * 1.75))
  // Along the axis there is no surface, and the points there have normals all the same.
  const stuck: f64[] = [0.0, -1.0, 0.0, 0.0, 1.0, 1.0]
  verdict("lathe: a step along the axis has no triangles", countsAre(latheShape(stuck, 4), 13, 12))
  verdict("lathe: every normal has length 1 there too", isLit(latheShape(stuck, 4), 1.0))
  // Out and straight back: the two normals at the turn cancel, and one of them is kept.
  const fold: f64[] = [1.0, 0.0, 1.0, 1.0, 1.0, 0.0]
  const folded = latheShape(fold, 4)
  verdict("lathe: a normal is left where two cancel", countsAre(folded, 15, 48) && isLit(folded, 1.0))
}

const radiiWithin = (shape: GfxShape, low: f64, high: f64): boolean => {
  for (let vertex = 0; vertex < verticesOf(shape); vertex++) {
    const place = placeOf(shape, vertex)
    const far = lengthOf(place)
    const normal = normalOf(shape, vertex)
    if (far < low - 0.000001 || far > high + 0.000001) {
      return false
    }
    if (!isNear(place, new V3(normal.x * far, normal.y * far, normal.z * far))) {
      return false
    }
  }
  return verticesOf(shape) > 0
}

/** Whether no triangle of a shape runs across the place where the picture meets itself. */
const noSeam = (shape: GfxShape): boolean => {
  for (let triangle = 0; triangle < trianglesOf(shape); triangle++) {
    for (let corner = 0; corner < 3; corner++) {
      const u = float(shape, cornerOf(shape, triangle, corner), 6)
      if (Math.abs(u - float(shape, cornerOf(shape, triangle, corner + 1), 6)) > 0.5) {
        return false
      }
    }
  }
  return trianglesOf(shape) > 0
}

/**
 * Whether the picture goes round a ball as the angle from -z by way of -x does, and
 * each corner on the axis has the u half way between the two others of its triangle.
 */
const wraps = (shape: GfxShape): boolean => {
  for (let triangle = 0; triangle < trianglesOf(shape); triangle++) {
    for (let corner = 0; corner < 3; corner++) {
      const vertex = cornerOf(shape, triangle, corner)
      const normal = normalOf(shape, vertex)
      const u = float(shape, vertex, 6)
      if (Math.hypot(normal.x, normal.z) > 0.000001) {
        const turns = u - Math.atan2(-normal.x, -normal.z) / (2.0 * Math.PI)
        if (Math.abs(turns - Math.round(turns)) > 0.000001) {
          return false
        }
      } else {
        const next = float(shape, cornerOf(shape, triangle, corner + 1), 6)
        const last = float(shape, cornerOf(shape, triangle, corner + 2), 6)
        if (Math.abs(u - (next + last) / 2.0) > 0.000001) {
          return false
        }
      }
    }
  }
  return trianglesOf(shape) > 0
}

const checkBall = (): void => {
  checkBallShape("ball of 20", ballShape(1.0, 0, 0.0, 0), 60, 60)
  const ball = ballShape(1.0, 2, 0.0, 0)
  checkBallShape("ball", ball, 300, 960)
  verdict("ball: is closed", edgesMeet(ball, 0))
  verdict("ball: every corner is on the sphere, its normal straight out", radiiWithin(ball, 1.0, 1.0))
  verdict("ball: no triangle crosses the seam", noSeam(ball))
  verdict("ball: the picture goes once round, and a pole is over the middle of its triangle", wraps(ball))
  const fine = ballShape(1.0, 5, 0.0, 0)
  verdict("ball: is 11220 vertices and 61440 indices at detail 5", countsAre(fine, 11220, 61440))
  verdict("ball: holds 4/3 π r³", nearlyFills(volumeOf(fine), (Math.PI * 4.0) / 3.0))
  const rock = ballShape(2.0, 2, 0.25, 7)
  checkBallShape("lumpy ball", rock, 300, 960)
  verdict("lumpy ball: is closed", edgesMeet(rock, 0))
  verdict("lumpy ball: no corner moves by more than its share", radiiWithin(rock, 1.5, 2.5))
  const whole = countsAre(rock, 300, 960)
  verdict("lumpy ball: corners do move", whole && !radiiWithin(rock, 1.7, 2.3))
  verdict("lumpy ball: some move in", whole && !radiiWithin(rock, 1.9, 2.5))
  verdict("lumpy ball: some move out", whole && !radiiWithin(rock, 1.5, 2.1))
  verdict("lumpy ball: the same seed gives the same lumps", sameShape(rock, ballShape(2.0, 2, 0.25, 7)))
  const other = ballShape(2.0, 2, 0.25, 8)
  verdict("lumpy ball: another seed gives others", countsAre(other, 300, 960) && !sameShape(rock, other))
  const least = ballShape(2.0, 2, 1.0, I32_MIN)
  const most = ballShape(2.0, 2, 1.0, I32_MAX)
  verdict(
    "lumpy ball: any seed will do",
    countsAre(least, 300, 960) && countsAre(most, 300, 960) && !sameShape(least, most)
  )
}

/** The points of an outline the other way round. */
const reversed = (outline: f64[]): f64[] => {
  const out: f64[] = []
  for (let at: i32 = toI32(outline.length) - 2; at >= 0; at -= 2) {
    if (at + 1 < toI32(outline.length)) {
      const x = outline[at]
      const y = outline[at + 1]
      out.push(x)
      out.push(y)
    }
  }
  return out
}

/** An outline of `teeth` teeth, 4 points each, that no fan from one point covers. */
const comb = (teeth: i32): f64[] => {
  const out: f64[] = [toF64(teeth), 0.0, toF64(teeth), 1.0]
  for (let tooth: i32 = teeth - 1; tooth > 0; tooth--) {
    const x = toF64(tooth)
    const points: f64[] = [x + 0.5, 1.0, x + 0.5, 5.0, x, 5.0, x, 1.0]
    for (let index: i32 = 0; index < toI32(points.length); index++) {
      out.push(points[index])
    }
  }
  out.push(0.0)
  out.push(1.0)
  out.push(0.0)
  out.push(0.0)
  return out
}

/** A star of `points` points, in and out by turns. */
const star = (points: i32): f64[] => {
  const out: f64[] = []
  for (let point: i32 = 0; point < points; point++) {
    const turn = (toF64(point) / toF64(points)) * 2.0 * Math.PI
    const far: f64 = point % 2 === 0 ? 1.0 : 0.6
    out.push(Math.cos(turn) * far)
    out.push(Math.sin(turn) * far)
  }
  return out
}

/** Whether a shape has vertices and the normal of each is +z. */
const facesFront = (shape: GfxShape): boolean => {
  for (let vertex = 0; vertex < verticesOf(shape); vertex++) {
    if (!isNear(normalOf(shape, vertex), new V3(0.0, 0.0, 1.0))) {
      return false
    }
  }
  return verticesOf(shape) > 0
}

/** Whether a flat outline is cut into triangles that all face +z and add up to `area`, both ways round. */
const covers = (outline: f64[], points: i32, area: f64): boolean => {
  const one = flatShape(outline)
  const other = flatShape(reversed(outline))
  return (
    points >= 3 &&
    points <= 256 &&
    countsAre(one, points, points * 3 - 6) &&
    countsAre(other, points, points * 3 - 6) &&
    facesOut(one) &&
    facesOut(other) &&
    facesFront(one) &&
    facesFront(other) &&
    Math.abs(areaOf(one) - area) <= 0.00001 * area &&
    Math.abs(areaOf(other) - area) <= 0.00001 * area
  )
}

/** An L: three units square but for a two by two corner, 5 in all. */
const ell = (): f64[] => {
  const out: f64[] = [0.0, 0.0, 3.0, 0.0, 3.0, 1.0, 1.0, 1.0, 1.0, 3.0, 0.0, 3.0]
  return out
}

const checkOutlines = (): void => {
  const flat = flatShape(ell())
  checkShape("flat outline", flat, 6, 12)
  verdict("flat outline: only its edge is open", edgesMeet(flat, 6))
  verdict("flat outline: stays where its points are", isNear(placeOf(flat, 2), new V3(3.0, 1.0, 0.0)))
  verdict(
    "flat outline: the picture lies over its rectangle, upright",
    near(float(flat, 4, 6), 1.0 / 3.0) && near(float(flat, 4, 7), 0.0) && near(float(flat, 0, 7), 1.0)
  )
  verdict("flat outline: the other way round is as good", covers(ell(), 6, 5.0))
  const back = flatShape(reversed(ell()))
  verdict("flat outline: the first point stays first", isNear(placeOf(back, 0), new V3(0.0, 3.0, 0.0)))
  const straight: f64[] = [0.0, 0.0, 1.0, 0.0, 2.0, 0.0, 2.0, 1.0, 2.0, 2.0, 1.0, 2.0, 0.0, 2.0, 0.0, 1.0]
  verdict("flat outline: points along a straight side are kept", covers(straight, 8, 4.0))
  verdict("flat outline: teeth of a comb", covers(comb(20), 80, 20.0 + 19.0 * 2.0))
  verdict("flat outline: a star of 256 points", covers(star(256), 256, Math.sin(Math.PI / 128.0) * 76.8))

  // A triangle with a far corner on one of its sides is no ear. In an outline that
  // keeps its edges apart that side can only be the new one, across the cut.
  const apart: f64[] = [0.0, 3.0, 0.0, 2.0, 3.0, 0.0, 4.0, 0.0, 2.0, 1.0, 1.0, 3.0]
  verdict("flat outline: a corner on the cut of an ear", covers(apart, 6, 3.0))
  // These two touch themselves, which the contract leaves open. They are here for the
  // other two sides: cutting such an ear would leave points that no ears cover.
  const first: f64[] = [4.0, 0.0, 2.0, 2.0, 2.0, 0.0, 3.0, 1.0, 1.0, 4.0, 1.0, 0.0]
  const second: f64[] = [3.0, 1.0, 3.0, 4.0, 1.0, 0.0, 4.0, 0.0, 3.0, 2.0, 2.0, 0.0]
  verdict("flat outline: a corner on one side of an ear", near(areaOf(flatShape(first)), 6.5))
  verdict("flat outline: a corner on the other side of an ear", near(areaOf(flatShape(second)), 5.5))

  const solid = extrudeShape(ell(), 2.0)
  checkShape("extruded outline", solid, 36, 60)
  verdict("extruded outline: is closed", edgesMeet(solid, 0))
  verdict("extruded outline: holds its area times its depth", near(volumeOf(solid), 10.0))
  verdict("extruded outline: so does one the other way round", near(volumeOf(extrudeShape(reversed(ell()), 2.0)), 10.0))
  verdict(
    "extruded outline: half is in front and half behind",
    near(float(solid, 0, 2), 1.0) && near(float(solid, 6, 2), -1.0)
  )
  // The first side goes along the foot of the L.
  verdict(
    "extruded outline: a side has a flat normal",
    isNear(normalOf(solid, 12), new V3(0.0, -1.0, 0.0)) && isNear(normalOf(solid, 15), new V3(0.0, -1.0, 0.0))
  )
  verdict(
    "extruded outline: the back shows the picture the right way round",
    near(float(solid, 7, 6), 0.0) && near(float(solid, 6, 6), 1.0)
  )
  verdict("extruded outline: the sides show it once round", near(float(solid, 13, 6), 0.25))
  verdict("extruded outline: 256 points", countsAre(extrudeShape(star(256), 1.0), 1536, 3060))
}

const checkRing = (): void => {
  const flat = ringShape(1.0, 2.0, 8)
  checkShape("ring", flat, 16, 48)
  verdict("ring: both edges are open", edgesMeet(flat, 16))
  verdict("ring: faces up", isNear(normalOf(flat, 0), new V3(0.0, 1.0, 0.0)) && reaches(flat, 0.0, 0.0))
  verdict("ring: covers π (R² - r²)", nearlyFills(areaOf(ringShape(1.0, 2.0, 64)), Math.PI * 3.0))
  // The first vertex of the edge is at the back, where the picture has its upper edge.
  verdict(
    "ring: the picture lies as planeShape shows it",
    isNear(placeOf(flat, 8), new V3(0.0, 0.0, -2.0)) && near(float(flat, 8, 6), 0.5) && near(float(flat, 8, 7), 0.0)
  )
}

const refused = (name: string, ok: boolean): void => {
  verdict(`refused: ${name}`, ok)
}

/** Each size of each shape, when it is `bad`. */
const checkBadSize = (name: string, bad: f32): void => {
  refused(
    `a size of ${name}`,
    isEmpty(openCylinderShape(1.0, bad, 1.0, 8)) &&
      isEmpty(openCylinderShape(1.0, 1.0, bad, 8)) &&
      isEmpty(torusPartShape(bad, 0.5, 8, 8, 1.0)) &&
      isEmpty(torusPartShape(2.0, bad, 8, 8, 1.0)) &&
      isEmpty(capsuleShape(bad, 1.0, 8, 4)) &&
      isEmpty(capsuleShape(1.0, bad, 8, 4)) &&
      isEmpty(ballShape(bad, 1, 0.0, 0)) &&
      isEmpty(extrudeShape(ell(), bad)) &&
      isEmpty(ringShape(bad, 1.0, 8)) &&
      isEmpty(ringShape(1.0, bad, 8))
  )
}

/** Every `around` and `along`, when it is `bad`. */
const checkBadCount = (bad: i32): void => {
  const post: f64[] = [1.0, 0.0, 1.0, 1.0]
  refused(
    `${bad} steps round`,
    isEmpty(openCylinderShape(1.0, 1.0, 1.0, bad)) &&
      isEmpty(torusPartShape(2.0, 0.5, bad, 8, 1.0)) &&
      isEmpty(torusPartShape(2.0, 0.5, 8, bad, 1.0)) &&
      isEmpty(capsuleShape(1.0, 1.0, bad, 4)) &&
      isEmpty(latheShape(post, bad)) &&
      isEmpty(ringShape(1.0, 2.0, bad))
  )
}

const badProfile = (name: string, profile: f64[]): void => {
  refused(`a profile ${name}`, isEmpty(latheShape(profile, 8)))
}

const badOutline = (name: string, outline: f64[]): void => {
  refused(`an outline ${name}`, isEmpty(flatShape(outline)) && isEmpty(extrudeShape(outline, 1.0)))
}

/** A straight post of `points` points. */
const post = (points: i32): f64[] => {
  const out: f64[] = []
  for (let point: i32 = 0; point < points; point++) {
    out.push(1.0)
    out.push(toF64(point))
  }
  return out
}

const checkRefusals = (): void => {
  const pipe: f64[] = [1.0, 0.0, 1.0, 1.0]
  verdict(
    "256 steps round are allowed",
    !isEmpty(openCylinderShape(1.0, 1.0, 1.0, 256)) &&
      !isEmpty(torusPartShape(2.0, 0.5, 256, 8, 1.0)) &&
      !isEmpty(torusPartShape(2.0, 0.5, 8, 256, 1.0)) &&
      !isEmpty(capsuleShape(1.0, 1.0, 256, 4)) &&
      !isEmpty(latheShape(pipe, 256)) &&
      !isEmpty(ringShape(1.0, 2.0, 256))
  )
  checkBadSize("0", 0.0)
  checkBadSize("-1", -1.0)
  checkBadSize("NaN", NOT_A_NUMBER)
  checkBadSize("infinity", ENDLESS)
  checkBadCount(2)
  checkBadCount(257)
  checkBadCount(I32_MIN)
  checkBadCount(I32_MAX)

  refused(
    "a top below 0, NaN or infinite",
    isEmpty(openCylinderShape(-1.0, 1.0, 1.0, 8)) &&
      isEmpty(openCylinderShape(NOT_A_NUMBER, 1.0, 1.0, 8)) &&
      isEmpty(openCylinderShape(ENDLESS, 1.0, 1.0, 8))
  )
  refused("a tube as thick as its ring", isEmpty(torusPartShape(1.0, 1.0, 8, 8, 1.0)))
  refused(
    "an angle of 0, below it or NaN",
    isEmpty(torusPartShape(2.0, 0.5, 8, 8, 0.0)) &&
      isEmpty(torusPartShape(2.0, 0.5, 8, 8, -1.0)) &&
      isEmpty(torusPartShape(2.0, 0.5, 8, 8, NOT_A_NUMBER))
  )
  refused(
    "sizes that add up past an f32",
    isEmpty(torusPartShape(HUGE, 2.0e38, 8, 8, 1.0)) &&
      isEmpty(capsuleShape(HUGE, HUGE, 8, 4)) &&
      isEmpty(ballShape(HUGE, 1, 1.0, 0)) &&
      !isEmpty(ballShape(HUGE, 1, 0.0, 0))
  )
  refused(
    "a capsule of 0 or 129 rows",
    isEmpty(capsuleShape(1.0, 1.0, 8, 0)) &&
      isEmpty(capsuleShape(1.0, 1.0, 8, 129)) &&
      isEmpty(capsuleShape(1.0, 1.0, 8, I32_MAX)) &&
      !isEmpty(capsuleShape(1.0, 1.0, 256, 128))
  )
  refused(
    "a detail of -1 or 6",
    isEmpty(ballShape(1.0, -1, 0.0, 0)) && isEmpty(ballShape(1.0, 6, 0.0, 0)) && isEmpty(ballShape(1.0, I32_MAX, 0.0, 0))
  )
  refused(
    "lumps below 0, above 1 or NaN",
    isEmpty(ballShape(1.0, 1, -0.1, 0)) &&
      isEmpty(ballShape(1.0, 1, 1.1, 0)) &&
      isEmpty(ballShape(1.0, 1, NOT_A_NUMBER, 0))
  )
  refused(
    "a ring whose hole is no smaller",
    isEmpty(ringShape(1.0, 1.0, 8)) && isEmpty(ringShape(2.0, 1.0, 8))
  )

  const none: f64[] = []
  const oddOne: f64[] = [1.0, 0.0, 1.0, 1.0, 1.0]
  const onePoint: f64[] = [1.0, 0.0]
  const inside: f64[] = [1.0, 0.0, -1.0, 1.0]
  const noX: f64[] = [1.0, 0.0, 0.0 / 0.0, 1.0]
  const noY: f64[] = [1.0, 0.0, 1.0, 0.0 / 0.0]
  const farX: f64[] = [1.0, 0.0, 1.0e39, 1.0]
  const farY: f64[] = [1.0, 0.0, 1.0, -1.0e39]
  const still: f64[] = [1.0, 0.0, 1.0, 0.0]
  const axis: f64[] = [0.0, 0.0, 0.0, 1.0]
  badProfile("that is empty", none)
  badProfile("of an odd length", oddOne)
  badProfile("of one point", onePoint)
  badProfile("with an x below 0", inside)
  badProfile("with an x that is NaN", noX)
  badProfile("with a y that is NaN", noY)
  badProfile("with an x past an f32", farX)
  badProfile("with a y past an f32", farY)
  badProfile("that does not move", still)
  badProfile("that stays on the axis", axis)
  // At 256 round, 391 points are 199680 triangles and 392 are 200192.
  refused(
    "a profile of more than 200000 triangles",
    isEmpty(latheShape(post(392), 256)) && countsAre(latheShape(post(391), 256), 100487, 599040)
  )
  const thick: f64[] = [1.0, 0.0]
  for (let point: i32 = 1; point < 50000; point++) {
    thick.push(1.0)
    thick.push(1.0)
  }
  const fits = countsAre(latheShape(thick, 3), 200000, 18)
  thick.push(1.0)
  thick.push(1.0)
  refused("a profile of more than 200000 vertices", fits && isEmpty(latheShape(thick, 3)))
  refused("a profile past the longest there is", isEmpty(latheShape(post(100001), 3)))

  const two: f64[] = [0.0, 0.0, 1.0, 0.0]
  const oddThree: f64[] = [0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0]
  const holed: f64[] = [0.0, 0.0, 1.0, 0.0, 1.0, 0.0 / 0.0]
  const far: f64[] = [0.0, 0.0, 1.0e39, 0.0, 1.0, 1.0]
  const twice: f64[] = [0.0, 0.0, 1.0, 0.0, 1.0, 0.0, 1.0, 1.0]
  // These two are one point as `f32`, which is what a vertex holds.
  const close: f64[] = [0.0, 0.0, 1.0, 0.0, 1.000000000001, 0.0, 1.0, 1.0]
  const closed: f64[] = [0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 0.0]
  const line: f64[] = [0.0, 0.0, 1.0, 0.0, 2.0, 0.0]
  const bow: f64[] = [0.0, 0.0, 1.0, 1.0, 1.0, 0.0, 0.0, 1.0]
  badOutline("that is empty", none)
  badOutline("of two points", two)
  badOutline("of an odd length", oddThree)
  badOutline("with a number that is NaN", holed)
  badOutline("with a number past an f32", far)
  badOutline("with a point given twice", twice)
  badOutline("with two points that round to one", close)
  badOutline("that ends where it begins", closed)
  badOutline("with no area", line)
  badOutline("of two equal halves that cross", bow)
  badOutline("of 257 points", star(257))
  // A corner that lies on another side leaves no ear, whichever point comes first.
  const pinched: f64[] = [0.0, 0.0, 4.0, 0.0, 4.0, 4.0, 2.0, 0.0, 0.0, 4.0]
  let eachEmpty = true
  for (let from: i32 = 0; from < 10; from += 2) {
    const turned: f64[] = []
    for (let index: i32 = 0; index < 10; index++) {
      const at = (from + index) % 10
      if (at >= 0 && at < toI32(pinched.length)) {
        turned.push(pinched[at])
      }
    }
    eachEmpty = eachEmpty && isEmpty(flatShape(turned))
  }
  refused("an outline with a corner on another of its sides", eachEmpty)
}

/**
 * An outline that crosses itself may come out empty or with parts missing or doubled,
 * but every index of it is a vertex. The stars run out of ears part of the way, and the
 * outlines of five and six points do not.
 */
const checkCrossing = (): void => {
  let empty = 0
  for (let skip: i32 = 2; skip < 12; skip++) {
    const crossed: f64[] = []
    for (let point: i32 = 0; point < 25; point++) {
      const turn = (toF64((point * skip) % 25) / 25.0) * 2.0 * Math.PI
      const far = 1.0 + toF64(point % 4)
      crossed.push(Math.cos(turn) * far)
      crossed.push(Math.sin(turn) * far)
    }
    if (isEmpty(flatShape(crossed))) {
      empty++
    }
  }
  verdict("crossing outlines: one with no ear left is refused", empty === 10)
  const five: f64[] = [1.0, 4.0, 3.0, 1.0, 4.0, 3.0, 0.0, 0.0, 3.0, 2.0]
  const six: f64[] = [1.0, 4.0, 2.0, 3.0, 3.0, 2.0, 3.0, 4.0, 1.0, 0.0, 4.0, 2.0]
  const first = flatShape(five)
  const second = flatShape(six)
  verdict(
    "crossing outlines: another has all its triangles, and only vertices of its own",
    countsAre(first, 5, 9) && allUsed(first) && countsAre(second, 6, 12) && allUsed(second)
  )
}

export const main = (): void => {
  checkOpenCylinder()
  checkTorusPart()
  checkCapsule()
  checkLathe()
  checkBall()
  checkOutlines()
  checkRing()
  checkRefusals()
  checkCrossing()
  console.log(failures[0] === 0.0 ? "all checks passed" : `${failures[0]} checks failed`)
}
