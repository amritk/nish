// `nish/gfx/merge`: what a copy of a shape is in a folded mesh, and what is refused.
//
// The place, the normals, the picture coordinates, the colours and the winding of a
// copy are held to numbers worked out by hand, on a shape of one triangle. Every
// refusal is held to leave the mesh as it was. The last part keeps a mesh in root
// storage between two exported calls, as a page does between two frames.
//
// The wasm32 half, tests/link/gfx_merge_wasm, is the same program.
import { mat4Compose, mat4Identity, mat4Multiply, mat4Rotate, mat4RotateY, mat4Scale, mat4Translate } from "nish/gfx/mat4"
import { GfxMerge, mergeAttributes, mergeShape } from "nish/gfx/merge"
import { GfxShaderDesc } from "nish/gfx/mesh"
import { boxShape, GfxShape, planeShape, sphereShape } from "nish/gfx/shapes"

const NOT_A_NUMBER: f32 = toF32(0.0 / 0.0)
const ENDLESS: f32 = toF32(1.0 / 0.0)

const PLACE = new Float32Array(16)
const TURN = new Float32Array(16)
const MOVE = new Float32Array(16)

const failures = new Float64Array(1)

const verdict = (name: string, ok: boolean): void => {
  if (!ok) {
    failures[0] = failures[0] + 1.0
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`)
}

const near = (got: f64, want: f64): boolean => Math.abs(got - want) <= 0.000001

const still = (): void => mat4Identity(PLACE)

/** The float at a place in an array, or NaN past its ends. */
const float = (floats: Float32Array, at: i32): f64 => (at >= 0 && at < floats.length ? toF64(floats[at]) : 0.0 / 0.0)

const corner = (indices: Int32Array, at: i32): i32 => (at >= 0 && at < indices.length ? indices[at] : -1)

/** One of the 11 numbers of a vertex, or NaN when there is no such vertex. */
const part = (floats: Float32Array, vertex: i32, offset: i32): f64 =>
  vertex >= 0 && vertex < 65536 && offset >= 0 && offset < 11 ? float(floats, vertex * 11 + offset) : 0.0 / 0.0

/** Whether the floats of a vertex from `from` on are these. */
const holds = (mesh: GfxMerge, vertex: i32, from: i32, want: f64[]): boolean => {
  const floats = mesh.vertices()
  for (let index = 0; index < want.length && index < 11; index++) {
    if (from < 0 || from > 8 || !near(part(floats, vertex, from + index), want[index])) {
      return false
    }
  }
  return true
}

const placeIs = (mesh: GfxMerge, vertex: i32, x: f64, y: f64, z: f64): boolean => holds(mesh, vertex, 0, [x, y, z])
const normalIs = (mesh: GfxMerge, vertex: i32, x: f64, y: f64, z: f64): boolean => holds(mesh, vertex, 3, [x, y, z])
const pictureIs = (mesh: GfxMerge, vertex: i32, u: f64, v: f64): boolean => holds(mesh, vertex, 6, [u, v])
const colourIs = (mesh: GfxMerge, vertex: i32, r: f64, g: f64, b: f64): boolean => holds(mesh, vertex, 8, [r, g, b])

const indicesAre = (mesh: GfxMerge, want: string): boolean => {
  const parts: string[] = []
  for (const index of mesh.indices()) {
    parts.push(`${index}`)
  }
  return parts.join(",") === want
}

const floatsOf = (values: f64[]): Float32Array => {
  const out = new Float32Array(values.length)
  for (let index = 0; index < values.length && index < out.length; index++) {
    out[index] = toF32(values[index])
  }
  return out
}

/** Three corners at the heights 0, 1 and 2, with a normal half way from +x to +y. */
const triangle = (): GfxShape => {
  const slant = Math.sqrt(0.5)
  const floats = floatsOf([
    1.0, 0.0, 0.0, slant, slant, 0.0, 0.0, 1.0,
    0.5, 1.0, 3.0, slant, slant, 0.0, 0.5, 0.5,
    0.0, 2.0, 0.0, slant, slant, 0.0, 1.0, 0.0,
  ])
  const indices = new Int32Array(3)
  indices[1] = 1
  indices[2] = 2
  return new GfxShape(floats, indices)
}

const sameFloats = (a: Float32Array, b: Float32Array): boolean => {
  if (a.length !== b.length) {
    return false
  }
  for (let index = 0; index < a.length && index < b.length; index++) {
    if (a[index] !== b[index]) {
      return false
    }
  }
  return a.length > 0
}

/** Six times the volume a closed mesh holds, which is above 0 only when its triangles face out. */
const volumeOf = (mesh: GfxMerge): f64 => {
  const floats = mesh.vertices()
  const indices = mesh.indices()
  let sum: f64 = 0.0
  for (let index = 0; index < indices.length - 2; index += 3) {
    const a = indices[index]
    const b = indices[index + 1]
    const c = indices[index + 2]
    sum += part(floats, a, 0) * (part(floats, b, 1) * part(floats, c, 2) - part(floats, b, 2) * part(floats, c, 1))
    sum += part(floats, a, 1) * (part(floats, b, 2) * part(floats, c, 0) - part(floats, b, 0) * part(floats, c, 2))
    sum += part(floats, a, 2) * (part(floats, b, 0) * part(floats, c, 1) - part(floats, b, 1) * part(floats, c, 0))
  }
  return sum
}

const checkPlaces = (): void => {
  const mesh = new GfxMerge()
  verdict("a new mesh is empty", mesh.vertexCount() === 0 && mesh.vertices().length === 0 && mesh.indices().length === 0)
  still()
  const shape = triangle()
  verdict("a copy is added", mergeShape(mesh, shape, PLACE, 0, 0, 1.0, 1.0) && mesh.vertexCount() === 3)
  const slant = Math.sqrt(0.5)
  verdict("where it was: its corners", placeIs(mesh, 0, 1.0, 0.0, 0.0) && placeIs(mesh, 1, 0.5, 1.0, 3.0))
  verdict("where it was: its normal", normalIs(mesh, 1, slant, slant, 0.0))
  verdict("where it was: its picture", pictureIs(mesh, 0, 0.0, 1.0) && pictureIs(mesh, 1, 0.5, 0.5))

  mat4Scale(PLACE, 2.0, 1.0, 0.5)
  verdict("scaled: is added", mergeShape(mesh, shape, PLACE, 0, 0, 1.0, 1.0))
  verdict("scaled: its corners", placeIs(mesh, 3, 2.0, 0.0, 0.0) && placeIs(mesh, 4, 1.0, 1.0, 1.5))
  // Twice as wide leans half as far along x: (1/2, 1), made length 1.
  verdict("scaled: its normal stays square to its surface", normalIs(mesh, 4, Math.sqrt(0.2), Math.sqrt(0.8), 0.0))

  mat4RotateY(TURN, toF32(Math.PI / 2.0))
  mat4Translate(MOVE, 10.0, 20.0, 30.0)
  mat4Multiply(PLACE, MOVE, TURN)
  verdict("turned: is added", mergeShape(mesh, shape, PLACE, 0, 0, 1.0, 1.0))
  // A quarter turn takes +x to -z and +z to +x, and the move comes after.
  verdict("turned: its corners", placeIs(mesh, 6, 10.0, 20.0, 29.0) && placeIs(mesh, 7, 13.0, 21.0, 29.5))
  verdict("turned: its normal turns and does not move", normalIs(mesh, 7, 0.0, slant, -slant))

  mat4Scale(PLACE, -1.0, 1.0, 1.0)
  verdict("mirrored: is added", mergeShape(mesh, shape, PLACE, 0, 0, 1.0, 1.0))
  verdict("mirrored: its corners", placeIs(mesh, 9, -1.0, 0.0, 0.0) && placeIs(mesh, 10, -0.5, 1.0, 3.0))
  verdict("mirrored: its normal", normalIs(mesh, 10, -slant, slant, 0.0))
  verdict("each copy has its own corners, and a mirrored one runs the other way", indicesAre(mesh, "0,1,2,3,4,5,6,7,8,9,11,10"))
  verdict("the copies before are as they were", placeIs(mesh, 0, 1.0, 0.0, 0.0) && normalIs(mesh, 1, slant, slant, 0.0))
  verdict("the shape is as it was", sameFloats(shape.vertices, triangle().vertices))
}

/** Whether the normals of every triangle stand square on it, pointing out. */
const standsOut = (mesh: GfxMerge): boolean => {
  const floats = mesh.vertices()
  const indices = mesh.indices()
  for (let index = 0; index < indices.length - 2; index += 3) {
    const a = indices[index]
    const b = indices[index + 1]
    const c = indices[index + 2]
    const ux = part(floats, b, 0) - part(floats, a, 0)
    const uy = part(floats, b, 1) - part(floats, a, 1)
    const uz = part(floats, b, 2) - part(floats, a, 2)
    const vx = part(floats, c, 0) - part(floats, a, 0)
    const vy = part(floats, c, 1) - part(floats, a, 1)
    const vz = part(floats, c, 2) - part(floats, a, 2)
    const x = uy * vz - uz * vy
    const y = uz * vx - ux * vz
    const z = ux * vy - uy * vx
    const size = Math.sqrt(x * x + y * y + z * z)
    const along = x * part(floats, a, 3) + y * part(floats, a, 4) + z * part(floats, a, 5)
    if (!(Math.abs(along / size - 1.0) < 0.00001)) {
      return false
    }
  }
  return indices.length > 0
}

const checkSolid = (name: string, scale: f64): void => {
  const mesh = new GfxMerge()
  verdict(`${name}: is added`, mergeShape(mesh, boxShape(1.0, 2.0, 3.0), PLACE, 0, 0, 1.0, 1.0))
  verdict(`${name}: its outside is outside`, Math.abs(volumeOf(mesh) / (36.0 * scale) - 1.0) < 0.00001)
  const floats = mesh.vertices()
  let long = mesh.vertexCount() > 0
  for (let vertex = 0; vertex < mesh.vertexCount(); vertex++) {
    const x = part(floats, vertex, 3)
    const y = part(floats, vertex, 4)
    const z = part(floats, vertex, 5)
    long = long && near(x * x + y * y + z * z, 1.0)
  }
  verdict(`${name}: every normal has length 1`, long)
  verdict(`${name}: every normal is square to its face`, standsOut(mesh))
}

const checkSolids = (): void => {
  mat4Scale(PLACE, -1.0, 1.0, 1.0)
  checkSolid("a box mirrored one way", 1.0)
  mat4Scale(PLACE, -1.0, -2.0, 1.0)
  checkSolid("a box mirrored two ways", 2.0)
  mat4Scale(PLACE, -1.0, -1.0, -1.0)
  checkSolid("a box mirrored three ways", 1.0)
  mat4Scale(PLACE, 0.001, 0.001, 0.001)
  checkSolid("a tiny box", 0.000000001)
  still()
  PLACE[4] = 0.5
  checkSolid("a leaning box", 1.0)
  const mixed = floatsOf([2.0, 0.5, -0.3, 0.0, 0.7, 1.5, 0.9, 0.0, -0.4, 0.6, 1.2, 0.0, 3.0, 2.0, 1.0, 1.0])
  for (let index = 0; index < PLACE.length && index < mixed.length; index++) {
    PLACE[index] = mixed[index]
  }
  checkSolid("a box leaning every way", 1.614)
  // 0, 0.6, 0, 0.8 is a turn by a quaternion of length 1.
  mat4Compose(PLACE, 5.0, 6.0, 7.0, floatsOf([0.0, 0.6, 0.0, 0.8]), 0, 2.0, 1.0, 1.0)
  checkSolid("a box moved, turned and scaled at once", 2.0)
}

const checkColours = (): void => {
  const mesh = new GfxMerge()
  const shape = triangle()
  still()
  mergeShape(mesh, shape, PLACE, 0x000000, 0xffffff, 1.0, 1.0)
  verdict("colour: low at the foot", colourIs(mesh, 0, 0.0, 0.0, 0.0))
  verdict("colour: blended in linear light half way up", colourIs(mesh, 1, 0.5, 0.5, 0.5))
  verdict("colour: high at the top", colourIs(mesh, 2, 1.0, 1.0, 1.0))
  mesh.clear()
  mergeShape(mesh, shape, PLACE, 0x336699, 0x0a0000, 1.0, 1.0)
  // 0.2, 0.4 and 0.6 of full, and 10 of 255, which is on the straight part of the curve.
  verdict("colour: red, green and blue, as linear light", colourIs(mesh, 0, 0.0331048, 0.1328683, 0.3185468))
  verdict("colour: a dark one", colourIs(mesh, 2, 0.0030353, 0.0, 0.0))
  mesh.clear()
  mergeShape(mesh, shape, PLACE, -13408615, 0x0a0000, 1.0, 1.0)
  verdict("colour: bits above the 24 are ignored", colourIs(mesh, 0, 0.0331048, 0.1328683, 0.3185468))
  mesh.clear()
  // The same triangle with its foot at 1 and its top at 3.
  const raised = triangle()
  for (let index = 1; index < 24 && index < raised.vertices.length; index += 8) {
    raised.vertices[index] += 1.0
  }
  mergeShape(mesh, raised, PLACE, 0x000000, 0xffffff, 1.0, 1.0)
  verdict("colour: low at a foot that is not at 0", colourIs(mesh, 0, 0.0, 0.0, 0.0))
  verdict("colour: half way up from there, and high at the top", colourIs(mesh, 1, 0.5, 0.5, 0.5) && colourIs(mesh, 2, 1.0, 1.0, 1.0))
  mesh.clear()
  mat4Scale(PLACE, 1.0, -3.0, 1.0)
  mergeShape(mesh, shape, PLACE, 0x000000, 0xffffff, 1.0, 1.0)
  verdict("colour: by the height before it is placed", colourIs(mesh, 0, 0.0, 0.0, 0.0) && colourIs(mesh, 2, 1.0, 1.0, 1.0))
  mesh.clear()
  still()
  mergeShape(mesh, planeShape(1.0, 1.0, 1, 1), PLACE, 0x000000, 0xffffff, 1.0, 1.0)
  verdict("colour: a level shape is low all over", colourIs(mesh, 0, 0.0, 0.0, 0.0) && colourIs(mesh, 3, 0.0, 0.0, 0.0))
}

const checkPicture = (): void => {
  const mesh = new GfxMerge()
  still()
  mergeShape(mesh, triangle(), PLACE, 0, 0, 6.0, 3.0)
  verdict("picture: 6 times across and 3 down", pictureIs(mesh, 0, 0.0, 3.0) && pictureIs(mesh, 1, 3.0, 1.5) && pictureIs(mesh, 2, 6.0, 0.0))
}

const checkArrays = (): void => {
  const mesh = new GfxMerge()
  still()
  mergeShape(mesh, sphereShape(1.0, 8, 4), PLACE, 0, 0, 1.0, 1.0)
  const before = mesh.vertices()
  const corners = mesh.indices()
  verdict("arrays: as long as the mesh", toF64(before.length) === toF64(mesh.vertexCount()) * 11.0 && corners.length === 144)
  const first = float(before, 0)
  before.fill(99.0)
  corners.fill(99)
  verdict("arrays: are new ones each time", float(mesh.vertices(), 0) === first && corner(mesh.indices(), 0) !== 99)
  const room = mesh.floats.length
  const cornerRoom = mesh.corners.length
  mesh.clear()
  verdict("clear: the mesh is empty", mesh.vertexCount() === 0 && mesh.vertices().length === 0 && mesh.indices().length === 0)
  mergeShape(mesh, triangle(), PLACE, 0, 0, 1.0, 1.0)
  verdict("clear: what comes next starts from nothing", mesh.vertexCount() === 3 && indicesAre(mesh, "0,1,2"))
  verdict("clear: the room is kept", mesh.floats.length === room && mesh.corners.length === cornerRoom)
}

/** A shape of `vertices` vertices and one triangle of its first. */
const points = (vertices: i32): GfxShape => {
  if (vertices < 0 || vertices > 100000) {
    return boxShape(0.0, 0.0, 0.0)
  }
  const floats: i32 = vertices * 8
  return new GfxShape(new Float32Array(floats), new Int32Array(3))
}

const checkFull = (): void => {
  const mesh = new GfxMerge()
  const plane = planeShape(1.0, 1.0, 1, 1)
  still()
  let added = 0
  let moves = 0
  let room = mesh.floats.length
  let cornerMoves = 0
  let cornerRoom = mesh.corners.length
  while (added < 20000 && mergeShape(mesh, plane, PLACE, 0, 0, 1.0, 1.0)) {
    added++
    if (mesh.floats.length !== room) {
      moves++
      room = mesh.floats.length
    }
    if (mesh.corners.length !== cornerRoom) {
      cornerMoves++
      cornerRoom = mesh.corners.length
    }
  }
  verdict("full: 16384 planes are 65536 vertices", added === 16384 && mesh.vertexCount() === 65536)
  verdict("full: the room grew by doubling", moves === 15 && cornerMoves === 15)
  verdict("full: the 65537th vertex is refused", !mergeShape(mesh, points(1), PLACE, 0, 0, 1.0, 1.0))
  const indices = mesh.indices()
  let most = 0
  for (const index of indices) {
    most = Math.max(most, index)
  }
  verdict("full: the mesh is as it was", mesh.vertexCount() === 65536 && indices.length === 98304 && most === 65535)
  mesh.clear()
  verdict("full: after clear it goes on", mergeShape(mesh, plane, PLACE, 0, 0, 1.0, 1.0) && mesh.vertexCount() === 4)
  // 24 vertices doubled over and over would pass the most there can be.
  const boxes = new GfxMerge()
  const box = boxShape(1.0, 1.0, 1.0)
  while (mergeShape(boxes, box, PLACE, 0, 0, 1.0, 1.0)) {}
  verdict("full: the room stops at 65536 vertices", boxes.vertexCount() === 65520 && boxes.floats.length === 720896)
  const many = new GfxMerge()
  const heap = new GfxShape(new Float32Array(8), new Int32Array(16777218))
  verdict(
    "full: and at the indices gfxMesh holds",
    mergeShape(many, heap, PLACE, 0, 0, 1.0, 1.0) &&
      mergeShape(many, triangle(), PLACE, 0, 0, 1.0, 1.0) &&
      many.corners.length === 33554432
  )
  const whole = new GfxMerge()
  verdict("full: one shape may fill it", mergeShape(whole, points(65536), PLACE, 0, 0, 1.0, 1.0))
  verdict("full: and no larger one", !mergeShape(new GfxMerge(), points(65537), PLACE, 0, 0, 1.0, 1.0))
}

/** Whether `mergeShape` refuses, and the mesh it was to add to is as it was. */
const refuses = (shape: GfxShape, place: Float32Array, across: f32, down: f32): boolean => {
  const mesh = new GfxMerge()
  still()
  mergeShape(mesh, triangle(), PLACE, 0x336699, 0x0a0000, 1.0, 1.0)
  const before = mesh.vertices()
  return (
    !mergeShape(mesh, shape, place, 0, 0, across, down) &&
    mesh.vertexCount() === 3 &&
    sameFloats(mesh.vertices(), before) &&
    indicesAre(mesh, "0,1,2")
  )
}

const refused = (name: string, shape: GfxShape, place: Float32Array): void =>
  verdict(`refused: ${name}`, refuses(shape, place, 1.0, 1.0))

const identity = (length: i32): Float32Array => {
  if (length < 0) {
    return new Float32Array(0)
  }
  const out = new Float32Array(length)
  for (let index = 0; index < 16 && index < out.length; index += 5) {
    out[index] = 1.0
  }
  return out
}

/** A place that is the identity but for one number. */
const but = (index: i32, value: f32): Float32Array => {
  const out = identity(16)
  if (index >= 0 && index < out.length) {
    out[index] = value
  }
  return out
}

/** A place whose first two columns are both `twice`, and whose third is `once`. */
const columns = (twice: f64[], once: f64[]): Float32Array => {
  const out = identity(16)
  for (let row = 0; row < 3 && row < twice.length && row < once.length && row + 8 < out.length; row++) {
    out[row] = toF32(twice[row])
    out[row + 4] = toF32(twice[row])
    out[row + 8] = toF32(once[row])
  }
  return out
}

/** A place that turns, makes the turned shape `height` times as high, and turns it again. */
const squashed = (step: f64, height: f32): Float32Array => {
  const out = new Float32Array(16)
  mat4Rotate(TURN, 0.36, 0.48, 0.8, toF32(step * 0.37))
  mat4Scale(MOVE, 1.0, height, 1.0)
  mat4Multiply(PLACE, TURN, MOVE)
  mat4Rotate(TURN, 0.8, 0.36, 0.48, toF32(step * 0.59))
  mat4Multiply(out, PLACE, TURN)
  return out
}

/** The triangle with one index changed. */
const pointing = (index: i32): GfxShape => {
  const shape = triangle()
  if (shape.indices.length > 2) {
    shape.indices[2] = index
  }
  return shape
}

const checkRefusals = (): void => {
  const shape = triangle()
  refused("an empty shape", boxShape(0.0, 1.0, 1.0), identity(16))
  refused("a shape of no indices", new GfxShape(shape.vertices, new Int32Array(0)), identity(16))
  refused("a shape of no vertices", new GfxShape(new Float32Array(0), shape.indices), identity(16))
  refused("vertices that are not 8 floats each", new GfxShape(new Float32Array(25), shape.indices), identity(16))
  refused("indices that are not three each", new GfxShape(shape.vertices, new Int32Array(4)), identity(16))
  refused("an index of -1", pointing(-1), identity(16))
  refused("an index past the vertices", pointing(3), identity(16))
  refused("an empty place", shape, new Float32Array(0))
  refused("a place of 15 numbers", shape, identity(15))
  let parts = true
  for (let index = 0; index < 16; index++) {
    parts = parts && refuses(shape, but(index, NOT_A_NUMBER), 1.0, 1.0) && refuses(shape, but(index, ENDLESS), 1.0, 1.0)
  }
  verdict("refused: a place with any one number that is NaN or infinite", parts)
  refused("a place flat along x", shape, but(0, 0.0))
  refused("a place flat along y", shape, but(5, 0.0))
  refused("a place flat along z", shape, but(10, 0.0))
  // Flat, but turned first, so its numbers are rounded and it has an inverse of noise.
  refused("a place with two equal columns", shape, columns([-1.2435654401779175, -1.4797255992889404, -0.4632604420185089], [0.3388895094394684, -1.424857258796692, 1.7572156190872192]))
  let flattened = true
  let thin = true
  for (let step = 1; step < 100; step++) {
    flattened = flattened && refuses(shape, squashed(toF64(step), 0.0), 1.0, 1.0)
    thin = thin && mergeShape(new GfxMerge(), shape, squashed(toF64(step), 0.00001), 0, 0, 1.0, 1.0)
  }
  verdict("refused: a place flat at any turn", flattened)
  verdict("a place that is only thin will do, at any turn", thin)
  mat4Scale(PLACE, 0.000000001, 0.000000001, 0.000000001)
  verdict("a place that is only small will do", mergeShape(new GfxMerge(), shape, PLACE, 0, 0, 1.0, 1.0))
  mat4Scale(PLACE, 1.0, 0.000000001, 1.0)
  verdict("and so will a place that is small one way", mergeShape(new GfxMerge(), shape, PLACE, 0, 0, 1.0, 1.0))
  refused("a place that sees in perspective", shape, but(11, -1.0))
  refused("a place whose last number is 2", shape, but(15, 2.0))
  refused("a corner past an f32", new GfxShape(floatsOf([1.0e38, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0]), new Int32Array(3)), but(0, 1.0e10))
  refused("a corner that is NaN", new GfxShape(floatsOf([0.0, 0.0 / 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0]), new Int32Array(3)), identity(16))
  refused("a normal that is NaN", new GfxShape(floatsOf([0.0, 0.0, 0.0, 0.0, 0.0 / 0.0, 0.0, 0.0, 0.0]), new Int32Array(3)), identity(16))
  verdict("refused: a picture infinitely often across", refuses(shape, identity(16), ENDLESS, 1.0))
  verdict("refused: a picture NaN times down", refuses(shape, identity(16), 1.0, NOT_A_NUMBER))
  const mesh = new GfxMerge()
  verdict("a place of more than 16 numbers will do", mergeShape(mesh, shape, identity(20), 0, 0, 1.0, 1.0))
  // Every index here is 0, which is a vertex, so it is their number that is refused.
  refused("more indices than gfxMesh holds", new GfxShape(shape.vertices, new Int32Array(33554433)), identity(16))
  refused("more indices than the mesh has left", new GfxShape(shape.vertices, new Int32Array(33554430)), identity(16))
  const loose = new GfxShape(floatsOf([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]), new Int32Array(3))
  const flat = new GfxMerge()
  verdict("a normal of length 0 is kept", mergeShape(flat, loose, identity(16), 0, 0, 1.0, 1.0) && normalIs(flat, 0, 0.0, 0.0, 0.0))
}

const checkAttributes = (): void => {
  const desc = new GfxShaderDesc("")
  mergeAttributes(desc)
  const numbers: string[] = []
  for (let index = 0; index < desc.attributes.length; index++) {
    numbers.push(`${desc.attributes[index]}`)
  }
  verdict(
    "mergeAttributes: 44 bytes a vertex, at 0, 12, 24 and 32",
    desc.vertexStride === 44 && numbers.join(",") === "30,0,0,0,30,12,1,0,29,24,2,0,30,32,3,0"
  )
}

/** A mesh the module keeps between calls. */
const KEPT = new Array<GfxMerge | null>(1)

export const begin = (): void => {
  KEPT[0] = new GfxMerge()
}

/** Adds to the mesh a call before made, so that its arrays grow in this one. */
export const addOne = (): i32 => {
  const mesh = KEPT[0]
  if (mesh === null) {
    return -1
  }
  mat4Translate(PLACE, toF32(mesh.vertexCount()), 0.0, 0.0)
  mergeShape(mesh, triangle(), PLACE, 0x336699, 0x0a0000, 1.0, 1.0)
  return mesh.vertexCount()
}

const checkKept = (): void => {
  begin()
  let counted = true
  for (let call: i32 = 1; call <= 40; call++) {
    counted = counted && addOne() === call * 3
  }
  verdict("kept between calls: it grows", counted)
  const mesh = KEPT[0]
  verdict(
    "kept between calls: it holds what each call added",
    mesh !== null && placeIs(mesh, 0, 1.0, 0.0, 0.0) && placeIs(mesh, 60, 61.0, 0.0, 0.0) && placeIs(mesh, 117, 118.0, 0.0, 0.0)
  )
}

export const main = (): void => {
  checkPlaces()
  checkSolids()
  checkColours()
  checkPicture()
  checkArrays()
  checkFull()
  checkRefusals()
  checkAttributes()
  checkKept()
  console.log(failures[0] === 0.0 ? "all checks passed" : `${failures[0]} checks failed`)
}
