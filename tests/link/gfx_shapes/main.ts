// `nish/gfx/shapes`: every vertex and every triangle of each shape, at its
// smallest counts and at uneven ones, against the surface worked out here from
// where the vertex is. It builds under `--deny-panics`, so the build itself
// proves the module has no panic site.
//
// A shape has a line for each of six things: how many vertices and indices it
// has; each vertex is on the surface; its normal has length 1 and is the
// surface's own; each triangle turns counter-clockwise seen from outside; its
// picture coordinates are the ones that place has; and each edge is shared by
// two triangles that run it in opposite directions.
import { GfxShaderDesc, gfxMesh } from "nish/gfx/mesh"
import {
  boxShape,
  cylinderShape,
  GfxShape,
  planeShape,
  shapeAttributes,
  sphereShape,
  torusShape,
} from "nish/gfx/shapes"

const BOX: i32 = 0
const PLANE: i32 = 1
const SPHERE: i32 = 2
const CYLINDER: i32 = 3
const TORUS: i32 = 4

const NOT_A_NUMBER: f32 = toF32(0.0 / 0.0)
const ENDLESS: f32 = toF32(1.0 / 0.0)
const HUGE: f32 = 3.0e38
const I32_MAX: i32 = 2147483647
const I32_MIN: i32 = -2147483648

// How many checks failed.
const failures = new Float64Array(1)

const verdict = (name: string, ok: boolean): void => {
  if (!ok) {
    failures[0] = failures[0] + 1.0
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`)
}

// A NaN is near nothing: no comparison with it holds.
const near = (got: f64, want: f64): boolean => Math.abs(got - want) <= 0.000001

// A point or a direction.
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

const nearV3 = (a: V3, b: V3): boolean => near(a.x, b.x) && near(a.y, b.y) && near(a.z, b.z)

const cross = (a: V3, b: V3): V3 =>
  new V3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x)

// The most vertices or triangles any shape here has, and a bound that keeps the
// arithmetic below inside an i32.
const MOST: i32 = 200000

// Float `field` of vertex `vertex`, or NaN when the shape has no such vertex.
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

const trianglesOf = (shape: GfxShape): i32 => shape.indices.length / 3

// The vertex at corner 0, 1 or 2 of a triangle, where 3 is corner 0 again.
const cornerOf = (shape: GfxShape, triangle: i32, corner: i32): i32 => {
  if (triangle < 0 || triangle > MOST || corner < 0 || corner > 3) {
    return -1
  }
  const at = triangle * 3 + (corner % 3)
  return at < shape.indices.length ? shape.indices[at] : -1
}

// How far round the y axis a place is, from 0 to 1: from -z by way of -x.
const turnOf = (p: V3): f64 => {
  const turn = Math.atan2(-p.x, -p.z) / (2.0 * Math.PI)
  return turn < 0.0 ? turn + 1.0 : turn
}

// How far a place is from the y axis.
const farOf = (p: V3): f64 => Math.sqrt(p.x * p.x + p.z * p.z)

// The copy of a turn that is on the same side of the seam as `beside`.
const besides = (turn: f64, beside: f64): f64 =>
  turn - beside > 0.5 ? turn - 1.0 : beside - turn > 0.5 ? turn + 1.0 : turn

// What a vertex should be.
class Want {
  onSurface: boolean
  normal: V3
  u: f64
  v: f64

  constructor(onSurface: boolean, normal: V3, u: f64, v: f64) {
    this.onSurface = onSurface
    this.normal = normal
    this.u = u
    this.v = v
  }
}

// What the vertex at `p` should be, as a corner of a triangle whose middle is
// `middle` and which faces `facing`. A place where faces meet has a vertex for
// each, and the triangle says which of them this is. `reach` is how far its
// corners are from the y axis, on average: with few steps round, its middle is
// much nearer the axis than they are, and so says nothing of a side of the tube.
const wanted = (
  kind: i32,
  a: f64,
  b: f64,
  c: f64,
  p: V3,
  middle: V3,
  reach: f64,
  facing: V3
): Want => {
  if (kind === BOX) {
    const ends = Math.abs(facing.y) > 0.5
    const up = ends ? new V3(0.0, 0.0, -facing.y) : new V3(0.0, 1.0, 0.0)
    const right = cross(up, facing)
    const size = new V3(a, b, c)
    const on = near(Math.abs(p.x), a / 2.0) && near(Math.abs(p.y), b / 2.0) && near(Math.abs(p.z), c / 2.0)
    const wide = Math.abs(dot(right, size))
    const high = Math.abs(dot(up, size))
    return new Want(on, facing, 0.5 + dot(p, right) / wide, 0.5 - dot(p, up) / high)
  }
  if (kind === PLANE) {
    return new Want(p.y === 0.0, new V3(0.0, 1.0, 0.0), 0.5 + p.x / a, 0.5 + p.z / b)
  }
  const far = farOf(p)
  // A pole or a tip has a vertex for each column, at the turn of its middle.
  const round = besides(turnOf(far === 0.0 ? middle : p), turnOf(middle))
  if (kind === SPHERE) {
    const normal = new V3(p.x / a, p.y / a, p.z / a)
    return new Want(near(dot(p, p), a * a), normal, round, Math.atan2(far, p.y) / Math.PI)
  }
  if (kind === CYLINDER) {
    const end = near(Math.abs(middle.y), c / 2.0)
    if (end) {
      const radius = p.y > 0.0 ? a : b
      const sign: f64 = p.y > 0.0 ? 1.0 : -1.0
      const on = near(Math.abs(p.y), c / 2.0) && (far === 0.0 || near(far, radius))
      const u = 0.5 + p.x / radius / 2.0
      return new Want(on, new V3(0.0, sign, 0.0), u, 0.5 + (sign * p.z) / radius / 2.0)
    }
    const slant = Math.sqrt(c * c + (b - a) * (b - a))
    const turn = round * 2.0 * Math.PI
    const out = c / slant
    const normal = new V3(-Math.sin(turn) * out, (b - a) / slant, -Math.cos(turn) * out)
    const on = near(Math.abs(p.y), c / 2.0) && near(far, p.y > 0.0 ? a : b)
    return new Want(on, normal, round, p.y > 0.0 ? 0.0 : 1.0)
  }
  // Out from the middle of the tube.
  const out = far - a
  const normal = new V3(((p.x / far) * out) / b, p.y / b, ((p.z / far) * out) / b)
  const inTube = Math.atan2(p.y, -out) / (2.0 * Math.PI)
  const middleTurn = Math.atan2(middle.y, a - reach) / (2.0 * Math.PI)
  const beside = middleTurn < 0.0 ? middleTurn + 1.0 : middleTurn
  const v = besides(inTube < 0.0 ? inTube + 1.0 : inTube, beside)
  return new Want(near(out * out + p.y * p.y, b * b), normal, round, v)
}

const isSame = (a: V3, b: V3): boolean => a.x === b.x && a.y === b.y && a.z === b.z

// How many times the triangles run from one place to another. The places of two
// faces that share an edge are equal to the bit, so nothing shows between them.
const runs = (shape: GfxShape, from: V3, to: V3): i32 => {
  let count = 0
  for (let triangle = 0; triangle < trianglesOf(shape); triangle++) {
    for (let corner = 0; corner < 3; corner++) {
      const start = placeOf(shape, cornerOf(shape, triangle, corner))
      const stop = placeOf(shape, cornerOf(shape, triangle, corner + 1))
      if (isSame(start, from) && isSame(stop, to) && count < 9) {
        count++
      }
    }
  }
  return count
}

// Whether each edge is run once each way, but for `open` of them, which are run
// one way.
const edgesMeet = (shape: GfxShape, open: i32): boolean => {
  let alone = 0
  for (let triangle = 0; triangle < trianglesOf(shape); triangle++) {
    for (let corner = 0; corner < 3; corner++) {
      const start = placeOf(shape, cornerOf(shape, triangle, corner))
      const stop = placeOf(shape, cornerOf(shape, triangle, corner + 1))
      const back = runs(shape, stop, start)
      if (runs(shape, start, stop) !== 1 || back > 1) {
        return false
      }
      if (back === 0 && alone < MOST) {
        alone++
      }
    }
  }
  return alone === open
}

const countsAre = (shape: GfxShape, vertices: i32, indices: i32): boolean =>
  vertices >= 0 &&
  vertices <= MOST &&
  shape.vertices.length === vertices * 8 &&
  shape.indices.length === indices

const checkShape = (
  name: string,
  shape: GfxShape,
  kind: i32,
  a: f64,
  b: f64,
  c: f64,
  vertices: i32,
  indices: i32,
  open: i32
): void => {
  let places = true
  let normals = true
  let pictures = true
  let turns = true
  const used = new Int32Array(MOST)
  let lowU: f64 = 1.0
  let highU: f64 = 0.0
  let lowV: f64 = 1.0
  let highV: f64 = 0.0
  for (let triangle = 0; triangle < trianglesOf(shape); triangle++) {
    const p = placeOf(shape, cornerOf(shape, triangle, 0))
    const q = placeOf(shape, cornerOf(shape, triangle, 1))
    const r = placeOf(shape, cornerOf(shape, triangle, 2))
    const turned = cross(
      new V3(q.x - p.x, q.y - p.y, q.z - p.z),
      new V3(r.x - p.x, r.y - p.y, r.z - p.z)
    )
    const area = Math.sqrt(dot(turned, turned))
    if (!(area > 0.0)) {
      turns = false
    }
    const facing = new V3(turned.x / area, turned.y / area, turned.z / area)
    const middle = new V3((p.x + q.x + r.x) / 3.0, (p.y + q.y + r.y) / 3.0, (p.z + q.z + r.z) / 3.0)
    const reach = (farOf(p) + farOf(q) + farOf(r)) / 3.0
    if (kind === BOX && !(dot(facing, middle) > 0.0)) {
      turns = false
    }
    for (let corner = 0; corner < 3; corner++) {
      const vertex = cornerOf(shape, triangle, corner)
      if (vertex >= 0 && vertex < used.length) {
        used[vertex] = 1
      }
      const place = placeOf(shape, vertex)
      const normal = normalOf(shape, vertex)
      const u = float(shape, vertex, 6)
      const v = float(shape, vertex, 7)
      const want = wanted(kind, a, b, c, place, middle, reach, facing)
      if (!want.onSurface) {
        places = false
      }
      if (!near(dot(normal, normal), 1.0) || !nearV3(normal, want.normal)) {
        normals = false
      }
      if (!(dot(facing, want.normal) > 0.0)) {
        turns = false
      }
      if (!near(u, want.u) || !near(v, want.v) || !(u >= 0.0 && u <= 1.0 && v >= 0.0 && v <= 1.0)) {
        pictures = false
      }
      lowU = Math.min(lowU, u)
      highU = Math.max(highU, u)
      lowV = Math.min(lowV, v)
      highV = Math.max(highV, v)
    }
  }
  for (let vertex = 0; vertex < used.length && vertex < vertices; vertex++) {
    if (used[vertex] === 0) {
      places = false
    }
  }
  if (lowU !== 0.0 || highU !== 1.0 || lowV !== 0.0 || highV !== 1.0) {
    pictures = false
  }
  verdict(`${name}: ${vertices} vertices and ${indices} indices`, countsAre(shape, vertices, indices))
  verdict(`${name}: places`, places)
  verdict(`${name}: normals`, normals)
  verdict(`${name}: triangles`, turns)
  verdict(`${name}: picture coordinates`, pictures)
  verdict(`${name}: edges`, edgesMeet(shape, open))
}

const checkSphere = (radius: f32, around: i32, down: i32): void => {
  const vertices = (around + 1) * (down - 1) + 2 * around
  const indices = 6 * around * (down - 1)
  const shape = sphereShape(radius, around, down)
  checkShape(`sphere ${around} by ${down}`, shape, SPHERE, toF64(radius), 0.0, 0.0, vertices, indices, 0)
}

const checkCylinder = (name: string, top: f32, bottom: f32, height: f32, around: i32): void => {
  const pointed = top === 0.0
  const vertices = pointed ? 3 * around + 2 : 4 * around + 4
  const indices = pointed ? 6 * around : 12 * around
  const shape = cylinderShape(top, bottom, height, around)
  checkShape(
    `${name} of ${around}`,
    shape,
    CYLINDER,
    toF64(top),
    toF64(bottom),
    toF64(height),
    vertices,
    indices,
    0
  )
}

const checkTorus = (radius: f32, tube: f32, around: i32, along: i32): void => {
  const vertices = (around + 1) * (along + 1)
  const indices = 6 * around * along
  const shape = torusShape(radius, tube, around, along)
  checkShape(
    `torus ${around} by ${along}`,
    shape,
    TORUS,
    toF64(radius),
    toF64(tube),
    0.0,
    vertices,
    indices,
    0
  )
}

const checkPlane = (width: f32, depth: f32, columns: i32, rows: i32): void => {
  const vertices = (columns + 1) * (rows + 1)
  const indices = 6 * columns * rows
  const shape = planeShape(width, depth, columns, rows)
  checkShape(
    `plane ${columns} by ${rows}`,
    shape,
    PLANE,
    toF64(width),
    toF64(depth),
    0.0,
    vertices,
    indices,
    2 * (columns + rows)
  )
}

const sameShape = (a: GfxShape, b: GfxShape): boolean => {
  if (a.vertices.length !== b.vertices.length || a.indices.length !== b.indices.length) {
    return false
  }
  for (let i = 0; i < a.vertices.length && i < b.vertices.length; i++) {
    if (a.vertices[i] !== b.vertices[i]) {
      return false
    }
  }
  for (let i = 0; i < a.indices.length && i < b.indices.length; i++) {
    if (a.indices[i] !== b.indices[i]) {
      return false
    }
  }
  return a.indices.length > 0
}

// A step count past either end is held to it, on every argument that is one.
const checkCounts = (low: i32, high: i32): void => {
  verdict(
    `plane: ${low} and ${high} columns are held to 1 and 256`,
    sameShape(planeShape(1.0, 1.0, low, 2), planeShape(1.0, 1.0, 1, 2)) &&
      sameShape(planeShape(1.0, 1.0, high, 2), planeShape(1.0, 1.0, 256, 2))
  )
  verdict(
    `plane: ${low} and ${high} rows are held to 1 and 256`,
    sameShape(planeShape(1.0, 1.0, 2, low), planeShape(1.0, 1.0, 2, 1)) &&
      sameShape(planeShape(1.0, 1.0, 2, high), planeShape(1.0, 1.0, 2, 256))
  )
  verdict(
    `sphere: ${low} and ${high} around are held to 3 and 256`,
    sameShape(sphereShape(1.0, low, 4), sphereShape(1.0, 3, 4)) &&
      sameShape(sphereShape(1.0, high, 4), sphereShape(1.0, 256, 4))
  )
  verdict(
    `sphere: ${low} and ${high} down are held to 2 and 256`,
    sameShape(sphereShape(1.0, 4, low), sphereShape(1.0, 4, 2)) &&
      sameShape(sphereShape(1.0, 4, high), sphereShape(1.0, 4, 256))
  )
  verdict(
    `cylinder: ${low} and ${high} around are held to 3 and 256`,
    sameShape(cylinderShape(1.0, 1.0, 1.0, low), cylinderShape(1.0, 1.0, 1.0, 3)) &&
      sameShape(cylinderShape(1.0, 1.0, 1.0, high), cylinderShape(1.0, 1.0, 1.0, 256))
  )
  verdict(
    `cone: ${low} and ${high} around are held to 3 and 256`,
    sameShape(cylinderShape(0.0, 1.0, 1.0, low), cylinderShape(0.0, 1.0, 1.0, 3)) &&
      sameShape(cylinderShape(0.0, 1.0, 1.0, high), cylinderShape(0.0, 1.0, 1.0, 256))
  )
  verdict(
    `torus: ${low} and ${high} around are held to 3 and 256`,
    sameShape(torusShape(2.0, 1.0, low, 4), torusShape(2.0, 1.0, 3, 4)) &&
      sameShape(torusShape(2.0, 1.0, high, 4), torusShape(2.0, 1.0, 256, 4))
  )
  verdict(
    `torus: ${low} and ${high} along are held to 3 and 256`,
    sameShape(torusShape(2.0, 1.0, 4, low), torusShape(2.0, 1.0, 4, 3)) &&
      sameShape(torusShape(2.0, 1.0, 4, high), torusShape(2.0, 1.0, 4, 256))
  )
}

// Every count from 1 to one less than a shape's own minimum, on every argument
// that has one: a limit of 1 for them all would let these through.
const checkFewCounts = (): void => {
  for (let few: i32 = 1; few < 3; few++) {
    verdict(`sphere: ${few} around is held to 3`, sameShape(sphereShape(1.0, few, 4), sphereShape(1.0, 3, 4)))
    verdict(
      `cylinder: ${few} around is held to 3`,
      sameShape(cylinderShape(1.0, 1.0, 1.0, few), cylinderShape(1.0, 1.0, 1.0, 3))
    )
    verdict(
      `cone: ${few} around is held to 3`,
      sameShape(cylinderShape(0.0, 1.0, 1.0, few), cylinderShape(0.0, 1.0, 1.0, 3))
    )
    verdict(
      `torus: ${few} around is held to 3`,
      sameShape(torusShape(2.0, 1.0, few, 4), torusShape(2.0, 1.0, 3, 4))
    )
    verdict(
      `torus: ${few} along is held to 3`,
      sameShape(torusShape(2.0, 1.0, 4, few), torusShape(2.0, 1.0, 4, 3))
    )
  }
  verdict("sphere: 1 down is held to 2", sameShape(sphereShape(1.0, 4, 1), sphereShape(1.0, 4, 2)))
}

// The most steps are 256 and no fewer, which the comparisons above do not show.
const checkMostCounts = (): void => {
  verdict(
    "plane: 256 columns or rows are not held to fewer",
    countsAre(planeShape(1.0, 1.0, 256, 2), 771, 3072) && countsAre(planeShape(1.0, 1.0, 2, 256), 771, 3072)
  )
  verdict(
    "sphere: 256 around or down are not held to fewer",
    countsAre(sphereShape(1.0, 256, 4), 1283, 4608) && countsAre(sphereShape(1.0, 4, 256), 1283, 6120)
  )
  verdict("cylinder: 256 around are not held to fewer", countsAre(cylinderShape(1.0, 1.0, 1.0, 256), 1028, 3072))
  verdict("cone: 256 around are not held to fewer", countsAre(cylinderShape(0.0, 1.0, 1.0, 256), 770, 1536))
  verdict(
    "torus: 256 around or along are not held to fewer",
    countsAre(torusShape(2.0, 1.0, 256, 4), 1285, 6144) && countsAre(torusShape(2.0, 1.0, 4, 256), 1285, 6144)
  )
}

const isEmpty = (shape: GfxShape): boolean => countsAre(shape, 0, 0)

// A size no shape can be built from, given to each size of each shape in turn.
const checkBadSize = (name: string, bad: f32): void => {
  verdict(
    `box: ${name} gives no shape`,
    isEmpty(boxShape(bad, 1.0, 1.0)) && isEmpty(boxShape(1.0, bad, 1.0)) && isEmpty(boxShape(1.0, 1.0, bad))
  )
  verdict(
    `plane: ${name} gives no shape`,
    isEmpty(planeShape(bad, 1.0, 1, 1)) && isEmpty(planeShape(1.0, bad, 1, 1))
  )
  verdict(`sphere: ${name} gives no shape`, isEmpty(sphereShape(bad, 4, 4)))
  verdict(
    `cylinder: ${name} gives no shape`,
    isEmpty(cylinderShape(1.0, bad, 1.0, 4)) && isEmpty(cylinderShape(1.0, 1.0, bad, 4))
  )
  verdict(
    `cone: ${name} gives no shape`,
    isEmpty(cylinderShape(0.0, bad, 1.0, 4)) && isEmpty(cylinderShape(0.0, 1.0, bad, 4))
  )
  verdict(
    `torus: ${name} gives no shape`,
    isEmpty(torusShape(bad, 1.0, 4, 4)) && isEmpty(torusShape(1.0, bad, 4, 4))
  )
}

const checkBadSizes = (): void => {
  checkBadSize("a size of 0", 0.0)
  checkBadSize("a size below 0", -1.0)
  checkBadSize("NaN", NOT_A_NUMBER)
  checkBadSize("infinity", ENDLESS)
  verdict(
    "cylinder: a top below 0, NaN or infinity gives no shape",
    isEmpty(cylinderShape(-1.0, 1.0, 1.0, 4)) &&
      isEmpty(cylinderShape(NOT_A_NUMBER, 1.0, 1.0, 4)) &&
      isEmpty(cylinderShape(ENDLESS, 1.0, 1.0, 4))
  )
  // 0.99999994 is the f32 next below 1.
  verdict(
    "torus: a tube just narrower than its ring gives one",
    countsAre(torusShape(1.0, 0.99999994, 4, 4), 25, 96)
  )
  verdict("torus: a tube as wide as its ring gives no shape", isEmpty(torusShape(1.0, 1.0, 4, 4)))
  verdict("torus: a tube wider than its ring gives no shape", isEmpty(torusShape(1.0, 1.5, 4, 4)))
  verdict("torus: a ring and a tube past f32 give no shape", isEmpty(torusShape(HUGE, 2.0e38, 4, 4)))
  verdict("torus: a ring and a tube within f32 give one", !isEmpty(torusShape(HUGE, 2.0e37, 4, 4)))
}

// What the module's comments and the guide say a mesh takes of the pools.
const checkPools = (): void => {
  verdict("sphere 32 by 16 has 559 vertices and 2880 indices", countsAre(sphereShape(1.0, 32, 16), 559, 2880))
  verdict("cylinder of 32 has 132 vertices and 384 indices", countsAre(cylinderShape(1.0, 1.0, 1.0, 32), 132, 384))
  verdict("cone of 32 has 98 vertices and 192 indices", countsAre(cylinderShape(0.0, 1.0, 1.0, 32), 98, 192))
  verdict("torus 32 by 16 has 561 vertices and 3072 indices", countsAre(torusShape(2.0, 1.0, 32, 16), 561, 3072))
  const nothing = boxShape(0.0, 1.0, 1.0)
  verdict("gfxMesh refuses an empty shape", gfxMesh(nothing.vertices, nothing.indices) === -1)
  // Its 5776 vertices fit the 6144, and its 33072 indices do not fit the 32768.
  const over = sphereShape(1.0, 106, 53)
  verdict("sphere 106 by 53 has 5776 vertices and 33072 indices", countsAre(over, 5776, 33072))
  verdict("gfxMesh refuses it, with nothing else in the pool", gfxMesh(over.vertices, over.indices) === -1)
  const most = sphereShape(1.0, 104, 52)
  verdict("sphere 104 by 52 has 5563 vertices and 31824 indices", countsAre(most, 5563, 31824))
  verdict("gfxMesh takes it", gfxMesh(most.vertices, most.indices) === 0)
}

const checkAttributes = (): void => {
  const desc = new GfxShaderDesc("")
  shapeAttributes(desc)
  const numbers: string[] = []
  for (let i = 0; i < desc.attributes.length; i++) {
    numbers.push(`${desc.attributes[i]}`)
  }
  verdict(
    "shapeAttributes: 32 bytes a vertex, at 0, 12 and 24",
    desc.vertexStride === 32 && numbers.join(",") === "30,0,0,0,30,12,1,0,29,24,2,0"
  )
}

// The same shape at another size: every float but the places is the same, and
// the places are `scale` times as far.
const isScaled = (shape: GfxShape, unit: GfxShape, scale: f64): boolean => {
  if (shape.vertices.length !== unit.vertices.length || unit.vertices.length === 0) {
    return false
  }
  for (let vertex = 0; vertex < shape.vertices.length / 8; vertex++) {
    for (let field = 0; field < 8; field++) {
      const size: f64 = field < 3 ? scale : 1.0
      if (!near(float(shape, vertex, field) / size, float(unit, vertex, field))) {
        return false
      }
    }
  }
  return true
}

// Sizes whose squares an f32 cannot hold, being past its largest or below its
// smallest.
const checkScale = (name: string, scale: f32): void => {
  const by = toF64(scale)
  const two = toF32(by * 2.0)
  const half = toF32(by * 0.5)
  verdict(`box: ${name}`, isScaled(boxShape(scale, two, half), boxShape(1.0, 2.0, 0.5), by))
  verdict(`plane: ${name}`, isScaled(planeShape(scale, two, 3, 2), planeShape(1.0, 2.0, 3, 2), by))
  verdict(`sphere: ${name}`, isScaled(sphereShape(scale, 7, 5), sphereShape(1.0, 7, 5), by))
  verdict(
    `cylinder: ${name}`,
    isScaled(cylinderShape(half, scale, two, 7), cylinderShape(0.5, 1.0, 2.0, 7), by)
  )
  verdict(`cone: ${name}`, isScaled(cylinderShape(0.0, scale, two, 7), cylinderShape(0.0, 1.0, 2.0, 7), by))
  verdict(`torus: ${name}`, isScaled(torusShape(scale, half, 7, 5), torusShape(1.0, 0.5, 7, 5), by))
}

export const main = (): void => {
  checkShape("box", boxShape(2.0, 3.0, 5.0), BOX, 2.0, 3.0, 5.0, 24, 36, 0)
  checkPlane(2.0, 6.0, 1, 1)
  checkPlane(2.0, 6.0, 3, 2)
  checkSphere(1.5, 3, 2)
  checkSphere(1.5, 7, 3)
  checkSphere(0.5, 8, 5)
  checkCylinder("cylinder", 1.0, 1.0, 3.0, 3)
  checkCylinder("cylinder that narrows", 0.5, 1.5, 2.0, 7)
  checkCylinder("cylinder that widens", 1.5, 0.5, 2.0, 8)
  checkCylinder("cone", 0.0, 1.0, 2.0, 3)
  checkCylinder("cone", 0.0, 1.5, 1.0, 8)
  checkTorus(2.0, 0.5, 3, 3)
  checkTorus(1.0, 0.75, 7, 5)
  // The guide's sizes.
  checkPlane(2.0, 6.0, 32, 16)
  checkSphere(1.5, 32, 16)
  checkCylinder("cylinder", 1.0, 1.0, 3.0, 32)
  checkCylinder("cone", 0.0, 1.5, 1.0, 32)
  checkTorus(2.0, 0.5, 32, 16)
  checkFewCounts()
  checkCounts(0, 257)
  checkCounts(I32_MIN, I32_MAX)
  checkMostCounts()
  checkBadSizes()
  checkScale("a size of 1e38 changes only the places", 1.0e38)
  checkScale("a size of 1e-30 changes only the places", 1.0e-30)
  checkPools()
  checkAttributes()
  console.log(failures[0] === 0.0 ? "all checks passed" : `${failures[0]} checks failed`)
}
