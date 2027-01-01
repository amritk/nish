/**
 * `nish/gfx/merge` — many shapes folded into one mesh, each copy with a place and
 * colours of its own, so that a house, a tree or a whole street is one draw.
 *
 *     const wall = new GfxMerge()
 *     mat4Translate(PLACE, 0.0, 1.0, -20.0)
 *     mergeShape(wall, boxShape(12.0, 2.0, 0.2), PLACE, 0x2f6b3a, 0x3f8b4a, 6.0, 1.0)
 *     IDS[1] = gfxMesh(wall.vertices(), wall.indices())
 *
 * A vertex is 11 floats, 44 bytes: the eight of a `GfxShape`, its place and its
 * normal now those of the copy, and then its colour as red, green and blue of linear
 * light. `mergeAttributes` tells a shader so. The colour is linear because that is
 * what a shader adds light in: it goes straight into the sum, and `gfxToSrgb` of
 * `nish/gfx/wgsl` turns the answer into what the frame holds.
 *
 * All of this is work for `App.setup`: a copy costs a few dozen sums a vertex, and the
 * mesh makes longer arrays as it fills. A mesh has no more than 65536 vertices, which
 * is as far as the 16-bit indices of `gfxMesh` reach. No function here has a panic site.
 *
 * A normal goes through the inverse transpose of the place, as in E. Turner,
 * "Transforming Surface Normal Vectors" (1990), here by its cofactors: the two
 * differ by the determinant, whose size the normal loses when its length is made 1.
 * Colours are turned to linear light by the curve of IEC 61966-2-1.
 */
import { GFX_VERTEX_F32X2, GFX_VERTEX_F32X3, GfxShaderDesc } from "nish/gfx/mesh"
import { GfxShape, LARGEST } from "nish/gfx/shapes"

/** The most vertices a mesh has: an index of `gfxMesh` is at most 65535. */
const VERTICES: i32 = 65536

/** The most indices `gfxMesh` holds in all. */
const INDICES: i32 = 33554432

/** How many floats a vertex of a shape is, and of a folded mesh. */
const SHAPE_FLOATS: i32 = 8
const MERGE_FLOATS: i32 = 11

/** The most floats a folded mesh holds: `VERTICES` of `MERGE_FLOATS`. */
const FLOATS: i32 = 720896

/** How small a determinant is, next to the products it sums, when rounding to `f32` alone explains it: 2^-20. */
const NOISE: f64 = 0.00000095367431640625

/**
 * A mesh being folded together, empty to begin with. `mergeShape` adds to it. It
 * can be kept from one frame of a page to the next.
 */
export class GfxMerge {
  /** @internal The vertices, and room for more. */
  floats: Float32Array
  /** @internal The indices, and room for more. */
  corners: Int32Array
  /** @internal How many vertices `floats` holds. */
  count: i32 = 0
  /** @internal How many indices `corners` holds. */
  used: i32 = 0

  /** Makes an empty mesh. */
  constructor() {
    this.floats = new Float32Array(0)
    this.corners = new Int32Array(0)
  }

  /**
   * How full the mesh is.
   *
   * @returns how many vertices it has, 0 to 65536
   */
  vertexCount(): i32 {
    return this.count
  }

  /** Empty the mesh for the next one. It keeps its room, so the next one grows no arrays. */
  clear(): void {
    this.count = 0
    this.used = 0
  }

  /**
   * The vertices to give `gfxMesh`.
   *
   * @returns a new array of 11 floats a vertex, exactly as long as the mesh
   */
  vertices(): Float32Array {
    const count = this.count
    // Never true: it proves the length.
    if (count < 0 || count > VERTICES) {
      return new Float32Array(0)
    }
    const length = count * MERGE_FLOATS
    return floatsOf(this.floats, length, length)
  }

  /**
   * The indices to give `gfxMesh`.
   *
   * @returns a new array of three a triangle, exactly as long as the mesh
   */
  indices(): Int32Array {
    return cornersOf(this.corners, this.used, this.used)
  }
}

/**
 * Tell a shader how the vertices of a `GfxMerge` are laid out: 44 bytes each, with
 * the place, the normal and the picture coordinates at locations 0, 1 and 2, as
 * `shapeAttributes` has them, and the colour at `@location(3)`, a `vec3f` of
 * linear light. An instance's own attributes then start at location 4.
 *
 * @param desc the shader description to write the layout to
 */
export const mergeAttributes = (desc: GfxShaderDesc): void => {
  desc.vertexStride = 44
  desc.attribute(GFX_VERTEX_F32X3, 0, 0)
  desc.attribute(GFX_VERTEX_F32X3, 12, 1)
  desc.attribute(GFX_VERTEX_F32X2, 24, 2)
  desc.attribute(GFX_VERTEX_F32X3, 32, 3)
}

/**
 * Put a copy of a shape in a mesh. The shape itself stays as it is, so one may be put
 * in many times. For `App.setup`, not for every frame.
 *
 * The copy's colour runs from `low` at the lowest point of the shape to `high` at its
 * highest, by height before it is placed, and is blended in linear light. A flat
 * shape that lies level takes `low` all over. Give the same colour twice for one
 * colour.
 *
 * `across` and `down` multiply the picture coordinates, so the picture shows that many
 * times where it showed once. That needs a sampler that repeats, as the one
 * `nish/gfx/image` binds does.
 *
 * A place that mirrors, such as a scale of -1 along x, turns the triangles round,
 * so what was outside stays outside.
 *
 * @param mesh the mesh to add to
 * @param shape what to copy, from `nish/gfx/shapes`, `nish/gfx/solids` or a program's own in that layout
 * @param place a 4 by 4 matrix as `nish/gfx/mat4` writes them: any mix of moves, turns, scales and shears. One that only makes the shape thin is accepted, but one that stretches it thousands of times longer one way than another may be refused as flat
 * @param low the colour at its lowest point as `0xRRGGBB`; higher bits are ignored
 * @param high the colour at its highest point as `0xRRGGBB`; higher bits are ignored
 * @param across how many times the picture shows from left to right
 * @param down how many times the picture shows from top to bottom
 * @returns whether the copy was added. `false` changes nothing in the mesh. It is for a shape that is empty, whose arrays are not whole vertices and triangles, or with an index that names no vertex; a place with fewer than 16 numbers, one that is not finite, that flattens the shape, or that has a last row other than 0, 0, 0, 1; a vertex that would hold a number that is not finite; or a mesh that would pass 65536 vertices or 33554432 indices: give `gfxMesh` what it has, `clear` it and add the shape again
 */
export const mergeShape = (
  mesh: GfxMerge,
  shape: GfxShape,
  place: Float32Array,
  low: i32,
  high: i32,
  across: f32,
  down: f32
): boolean => {
  const from = shape.vertices
  const length = toI32(from.length)
  const corners = toI32(shape.indices.length)
  if (place.length < 16 || length % SHAPE_FLOATS !== 0 || length > VERTICES * SHAPE_FLOATS) {
    return false
  }
  if (corners === 0 || corners % 3 !== 0 || corners > INDICES) {
    return false
  }
  const added = length / SHAPE_FLOATS
  const { count: first, used: start } = mesh
  // A mesh is never past either limit itself, which proves the sums below.
  if (first < 0 || first > VERTICES) {
    return false
  }
  const full = first + added
  if (full < 0 || full > VERTICES || start < 0 || start > INDICES || corners > INDICES - start) {
    return false
  }
  const m0 = toF64(place[0])
  const m1 = toF64(place[1])
  const m2 = toF64(place[2])
  const m4 = toF64(place[4])
  const m5 = toF64(place[5])
  const m6 = toF64(place[6])
  const m8 = toF64(place[8])
  const m9 = toF64(place[9])
  const m10 = toF64(place[10])
  const m12 = toF64(place[12])
  const m13 = toF64(place[13])
  const m14 = toF64(place[14])
  if (place[3] !== 0.0 || place[7] !== 0.0 || place[11] !== 0.0 || place[15] !== 1.0) {
    return false
  }
  // The cofactors of the 3 by 3 part, column by column.
  const c0 = m5 * m10 - m6 * m9
  const c1 = m6 * m8 - m4 * m10
  const c2 = m4 * m9 - m5 * m8
  const c4 = m2 * m9 - m1 * m10
  const c5 = m0 * m10 - m2 * m8
  const c6 = m1 * m8 - m0 * m9
  const c8 = m1 * m6 - m2 * m5
  const c9 = m2 * m4 - m0 * m6
  const c10 = m0 * m5 - m1 * m4
  const det = m0 * c0 + m1 * c1 + m2 * c2
  // What rounding can move `det` by grows with the products it sums, so that is its
  // measure: a flat place that was turned has a tiny determinant, not one of 0. One that
  // is NaN goes on, and no normal it gives can be put in the mesh.
  const scale =
    Math.abs(m0 * m5 * m10) +
    Math.abs(m0 * m6 * m9) +
    Math.abs(m1 * m6 * m8) +
    Math.abs(m1 * m4 * m10) +
    Math.abs(m2 * m4 * m9) +
    Math.abs(m2 * m5 * m8)
  if (Math.abs(det) <= scale * NOISE) {
    return false
  }
  const way: f64 = det < 0.0 ? -1.0 : 1.0
  let bottom: f64 = LARGEST
  let top: f64 = -LARGEST
  for (let index: i32 = 0; index < added; index++) {
    const y = floatAt(from, index * SHAPE_FLOATS + 1)
    bottom = Math.min(bottom, y)
    top = Math.max(top, y)
  }
  const foot = new Light(low)
  const head = new Light(high)

  const floats = roomFor(mesh.floats, full * MERGE_FLOATS)
  for (let index: i32 = 0; index < added; index++) {
    const at = index * SHAPE_FLOATS
    const x = floatAt(from, at)
    const y = floatAt(from, at + 1)
    const z = floatAt(from, at + 2)
    const nx = floatAt(from, at + 3)
    const ny = floatAt(from, at + 4)
    const nz = floatAt(from, at + 5)
    const ox = (c0 * nx + c4 * ny + c8 * nz) * way
    const oy = (c1 * nx + c5 * ny + c9 * nz) * way
    const oz = (c2 * nx + c6 * ny + c10 * nz) * way
    const size = Math.sqrt(ox * ox + oy * oy + oz * oz)
    // A normal of length 0 points nowhere, and keeps its length.
    const long: f64 = size > 0.0 ? size : 1.0
    const rise: f64 = top > bottom ? (y - bottom) / (top - bottom) : 0.0
    const slot = first + index
    // Never true: it proves the sums below.
    if (slot < 0 || slot >= VERTICES) {
      return false
    }
    const to = slot * MERGE_FLOATS
    const fits =
      put(floats, to, m0 * x + m4 * y + m8 * z + m12) &&
      put(floats, to + 1, m1 * x + m5 * y + m9 * z + m13) &&
      put(floats, to + 2, m2 * x + m6 * y + m10 * z + m14) &&
      put(floats, to + 3, ox / long) &&
      put(floats, to + 4, oy / long) &&
      put(floats, to + 5, oz / long) &&
      put(floats, to + 6, floatAt(from, at + 6) * toF64(across)) &&
      put(floats, to + 7, floatAt(from, at + 7) * toF64(down)) &&
      put(floats, to + 8, foot.red + (head.red - foot.red) * rise) &&
      put(floats, to + 9, foot.green + (head.green - foot.green) * rise) &&
      put(floats, to + 10, foot.blue + (head.blue - foot.blue) * rise)
    if (!fits) {
      return false
    }
  }

  const indices = cornersRoomFor(mesh.corners, start + corners)
  for (let index: i32 = 0; index < corners; index++) {
    const corner = shape.indices[index]
    if (corner < 0 || corner >= added) {
      return false
    }
    // A mirror swaps the last two corners of each triangle.
    const third = index % 3
    const other: i32 = third === 1 ? index + 1 : index - 1
    const to = start + (det > 0.0 || third === 0 ? index : other)
    if (to >= 0 && to < toI32(indices.length)) {
      indices[to] = first + corner
    }
  }
  // Only now does the mesh have the copy: all it held before is as it was.
  mesh.floats = floats
  mesh.corners = indices
  mesh.count = full
  mesh.used = start + corners
  return true
}

/** A colour in linear light, each part 0 to 1. */
class Light {
  readonly red: f64
  readonly green: f64
  readonly blue: f64

  constructor(colour: i32) {
    this.red = linear((colour >> 16) & 255)
    this.green = linear((colour >> 8) & 255)
    this.blue = linear(colour & 255)
  }
}

/** One part of an sRGB colour, 0 to 255, as linear light. */
const linear = (part: i32): f64 => {
  const x = toF64(part) / 255.0
  return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)
}

/** Float `index` of a list, or 0 past either end. */
const floatAt = (list: Float32Array, index: i32): f64 =>
  index >= 0 && index < toI32(list.length) ? toF64(list[index]) : 0.0

/** Put `value` at `index` of a list, and answer whether an `f32` can hold it, which it cannot NaN. */
const put = (list: Float32Array, index: i32, value: f64): boolean => {
  if (index < 0 || index >= toI32(list.length) || !(Math.abs(value) <= LARGEST)) {
    return false
  }
  list[index] = toF32(value)
  return true
}

/** The list itself when it is `need` long, else a copy at least twice as long, up to what the largest mesh needs. */
const roomFor = (list: Float32Array, need: i32): Float32Array => {
  const length = toI32(list.length)
  if (need <= length) {
    return list
  }
  return floatsOf(list, length, length > FLOATS / 2 ? FLOATS : Math.max(need, length * 2))
}

/** As `roomFor`, for the indices. */
const cornersRoomFor = (list: Int32Array, need: i32): Int32Array => {
  const length = toI32(list.length)
  if (need <= length) {
    return list
  }
  return cornersOf(list, length, length > INDICES / 2 ? INDICES : Math.max(need, length * 2))
}

/** A new list of `length`, with the first `held` floats of another. */
const floatsOf = (list: Float32Array, held: i32, length: i32): Float32Array => {
  // Never true: it proves the length.
  if (length < 0) {
    return new Float32Array(0)
  }
  const out = new Float32Array(length)
  for (let index: i32 = 0; index < held && index < toI32(list.length) && index < toI32(out.length); index++) {
    out[index] = list[index]
  }
  return out
}

/** As `floatsOf`, for the indices. */
const cornersOf = (list: Int32Array, held: i32, length: i32): Int32Array => {
  // Never true: it proves the length.
  if (length < 0) {
    return new Int32Array(0)
  }
  const out = new Int32Array(length)
  for (let index: i32 = 0; index < held && index < toI32(list.length) && index < toI32(out.length); index++) {
    out[index] = list[index]
  }
  return out
}
