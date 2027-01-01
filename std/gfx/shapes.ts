/**
 * `nish/gfx/shapes` — the shapes a scene starts from: a box, a plane, a sphere,
 * a cylinder, a cone and a torus, ready for `gfxMesh`.
 *
 *     const desc = new GfxShaderDesc(WORLD_WGSL)
 *     shapeAttributes(desc)
 *     const ball: GfxShape = sphereShape(0.5, 32, 16)
 *     IDS[1] = gfxMesh(ball.vertices, ball.indices)
 *
 * A vertex is eight `f32`: where it is, x, y and z; its normal, the way the
 * surface faces there at length 1, x, y and z; and its picture coordinates, u
 * and v. `shapeAttributes` tells a shader that layout. Every shape has its
 * middle at 0, 0, 0 and y up, and every triangle is counter-clockwise seen from
 * the side its surface faces, so all of them draw under `GFX_CULL_BACK`. The
 * limit is an `f32`: with one size far smaller than another, or near the
 * smallest an `f32` holds, corners can round together, and a triangle there may
 * have no area or face any way.
 *
 * Picture coordinates run from 0 to 1, u to the right and v down from the top of
 * the picture, as `gfxTexture` stores one. Seen from outside, no shape shows its
 * picture mirrored. A shape that closes on itself has a second column of
 * vertices where u meets its start, with the same places and normals, because
 * one vertex cannot hold both u 0 and u 1.
 *
 * **Every call makes two new arrays**, so a shape is built once, in `App.setup`,
 * and moved by its instance. Its comment says how many vertices and indices it
 * makes, because `gfxMesh` answers -1 for a mesh with an index past 65535, and
 * for one that takes the meshes of a program past 4194304 vertices of this size
 * or 33554432 indices.
 *
 * A step count outside its range is held to the nearest one inside it. A size
 * that is not a positive finite number gives a shape with two empty arrays, which
 * `gfxMesh` refuses with -1; the one size that may be 0 is the `top` of
 * `cylinderShape`, for a cone. No function here has a panic site.
 *
 * The curved shapes are surfaces of revolution, worked from their parametric
 * equations and the normals those give: M. do Carmo, "Differential Geometry of
 * Curves and Surfaces", section 2-3.
 */
import { GFX_VERTEX_F32X2, GFX_VERTEX_F32X3, GfxShaderDesc } from "nish/gfx/mesh"

/** @internal The largest finite `f32`. */
export const LARGEST: f64 = 3.4028234663852886e38

/** A step count: the range is what proves the sums and products below stay in an `i32`. */
type Steps = integer<0, 256>

/** @internal The most vertices, and the most triangles, of a shape. `Steps` holds those here to 66049 and 131072. */
export const MOST: i32 = 200000

/** What each shape function gives: the two arrays `gfxMesh` takes. */
export class GfxShape {
  /** Eight floats a vertex: its place, its normal and its picture coordinates. */
  readonly vertices: Float32Array
  /** Three a triangle, each a vertex counted from 0. */
  readonly indices: Int32Array

  /**
   * Keeps the two arrays as they are. The shape functions make them; a program
   * may too, for a shape of its own in the same layout.
   *
   * @param vertices eight floats a vertex, in the order `shapeAttributes` tells
   * @param indices three a triangle, counter-clockwise from the side it faces
   */
  constructor(vertices: Float32Array, indices: Int32Array) {
    this.vertices = vertices
    this.indices = indices
  }
}

/**
 * Tell a shader how a shape's vertices are laid out: 32 bytes each, with the
 * place at `@location(0)`, the normal at `@location(1)`, both `vec3f`, and the
 * picture coordinates at `@location(2)`, a `vec2f`. An instance's own attributes
 * then start at location 3.
 *
 * @param desc the shader description to write the layout to
 */
export const shapeAttributes = (desc: GfxShaderDesc): void => {
  desc.vertexStride = 32
  desc.attribute(GFX_VERTEX_F32X3, 0, 0)
  desc.attribute(GFX_VERTEX_F32X3, 12, 1)
  desc.attribute(GFX_VERTEX_F32X2, 24, 2)
}

/**
 * A box with its own flat normal and the whole picture on each of its six
 * faces: 24 vertices and 36 indices. The picture is upright on the four sides. On
 * the top face its upper edge is at the back, towards -z, and on the bottom face
 * at the front.
 *
 * @param width its size along x
 * @param height its size along y
 * @param depth its size along z
 * @returns the shape, or one with empty arrays when a size is not a positive finite number
 */
export const boxShape = (width: f32, height: f32, depth: f32): GfxShape => {
  if (!isSize(width) || !isSize(height) || !isSize(depth)) {
    return emptyShape()
  }
  const x = toF64(width) / 2.0
  const y = toF64(height) / 2.0
  const z = toF64(depth) / 2.0
  const shape = blank(24, 12)
  // Each face is its normal, then what is to its right, seen from outside.
  face(shape, 0, x, y, z, 0.0, 0.0, 1.0, 1.0, 0.0, 0.0)
  face(shape, 1, x, y, z, 0.0, 0.0, -1.0, -1.0, 0.0, 0.0)
  face(shape, 2, x, y, z, 1.0, 0.0, 0.0, 0.0, 0.0, -1.0)
  face(shape, 3, x, y, z, -1.0, 0.0, 0.0, 0.0, 0.0, 1.0)
  face(shape, 4, x, y, z, 0.0, 1.0, 0.0, 1.0, 0.0, 0.0)
  face(shape, 5, x, y, z, 0.0, -1.0, 0.0, 1.0, 0.0, 0.0)
  return shape
}

/**
 * A flat rectangle that faces up, in a grid of `columns` by `rows`: 1 by 1 is
 * enough for a floor, and more is for a shader that moves the vertices. It has
 * `(columns + 1) * (rows + 1)` vertices and `6 * columns * rows` indices. The
 * picture lies over all of it once, its upper edge at the back, towards -z.
 *
 * It has one side: from below, `GFX_CULL_BACK` drops it.
 *
 * @param width its size along x
 * @param depth its size along z
 * @param columns how many steps cross its width, held to 1 to 256
 * @param rows how many steps cross its depth, held to 1 to 256
 * @returns the shape, or one with empty arrays when a size is not a positive finite number
 */
export const planeShape = (width: f32, depth: f32, columns: i32, rows: i32): GfxShape => {
  if (!isSize(width) || !isSize(depth)) {
    return emptyShape()
  }
  const across = held(columns, 1)
  const down = held(rows, 1)
  const shape = blank((across + 1) * (down + 1), across * down * 2)
  for (let row: i32 = 0; row <= down; row++) {
    const v = toF64(row) / toF64(down)
    const first = row * (across + 1)
    for (let column: i32 = 0; column <= across; column++) {
      const u = toF64(column) / toF64(across)
      const x = (u - 0.5) * toF64(width)
      const z = (v - 0.5) * toF64(depth)
      vertex(shape, first + column, x, 0.0, z, 0.0, 1.0, 0.0, u, v)
    }
    if (row < down) {
      strip(shape, row * across * 2, across, first, first + across + 1)
    }
  }
  return shape
}

/**
 * A sphere of `around` columns from pole to pole and `down` rows. It has
 * `(around + 1) * (down - 1) + 2 * around` vertices and `6 * around * (down - 1)`
 * indices: 559 and 2880 at 32 by 16. The middle of the picture faces +z and
 * its two sides meet at -z.
 *
 * 256 by 254 is the largest of 256 columns that `gfxMesh` takes, at 65533
 * vertices and 388608 indices: one more row takes its indices past 65535.
 *
 * Each pole is a vertex for every column, all in one place, so that each
 * triangle there has the picture coordinates of its own column.
 *
 * @param radius from its middle to its surface
 * @param around how many columns go round it, held to 3 to 256
 * @param down how many rows there are from the top to the bottom, held to 2 to 256
 * @returns the shape, or one with empty arrays when `radius` is not a positive finite number
 */
export const sphereShape = (radius: f32, around: i32, down: i32): GfxShape => {
  if (!isSize(radius)) {
    return emptyShape()
  }
  const columns = held(around, 3)
  const rows = held(down, 2)
  const r = toF64(radius)
  const count = (columns + 1) * (rows - 1) + 2 * columns
  const shape = blank(count, columns * (rows - 1) * 2)
  tips(shape, 0, columns, r, 0.0, 1.0, 0.0)
  for (let row: i32 = 1; row < rows; row++) {
    const v = toF64(row) / toF64(rows)
    const out = Math.sin(v * Math.PI)
    const up = Math.cos(v * Math.PI)
    const first = columns + (row - 1) * (columns + 1)
    ring(shape, first, columns, r * out, r * up, out, up, v)
    if (row > 1) {
      strip(shape, columns * (row * 2 - 3), columns, first - columns - 1, first)
    }
  }
  tips(shape, count - columns, columns, -r, 0.0, -1.0, 1.0)
  for (let column: i32 = 0; column < columns; column++) {
    const above = count - columns * 2 - 1 + column
    triangle(shape, column, column, columns + column, columns + column + 1)
    triangle(shape, columns * (rows * 2 - 3) + column, above, count - columns + column, above + 1)
  }
  return shape
}

/**
 * A cylinder with both ends closed, or a cone when `top` is 0. The two radii may
 * differ, and the normals of its side lean by as much as the side does.
 *
 * A cylinder has `4 * around + 4` vertices and `12 * around` indices: 132 and 384
 * at 32 around. A cone has `3 * around + 2` vertices and `6 * around` indices,
 * because it has no top end and no second triangle a column: 98 and 192. Its
 * tip is a vertex for every column, all in one place, and each has the normal of
 * the middle of its column, because the surface has no one normal there.
 *
 * The picture goes once round the side, its middle at +z and its two sides
 * meeting at -z. Each end shows the disc that fits in the whole picture, whose
 * upper edge is towards -z on the top end and towards +z on the bottom one.
 *
 * @param top the radius of its upper end, 0 for a cone
 * @param bottom the radius of its lower end
 * @param height its size along y
 * @param around how many columns go round it, held to 3 to 256
 * @returns the shape, or one with empty arrays when `bottom` or `height` is not a positive finite number, or `top` is neither one nor 0
 */
export const cylinderShape = (top: f32, bottom: f32, height: f32, around: i32): GfxShape => {
  const pointed = top === 0.0
  if (!isSize(bottom) || !isSize(height) || (!pointed && !isSize(top))) {
    return emptyShape()
  }
  const columns = held(around, 3)
  const upper = toF64(top)
  const lower = toF64(bottom)
  const y = toF64(height) / 2.0
  // The side goes `height` up for every `lower - upper` in, and its normal is at
  // a right angle to that.
  const lean = lower - upper
  const slant = Math.sqrt(toF64(height) * toF64(height) + lean * lean)
  const out = toF64(height) / slant
  const up = lean / slant
  if (pointed) {
    const shape = blank(columns * 3 + 2, columns * 2)
    tips(shape, 0, columns, y, out, up, 0.0)
    ring(shape, columns, columns, lower, -y, out, up, 1.0)
    for (let column: i32 = 0; column < columns; column++) {
      triangle(shape, column, column, columns + column, columns + column + 1)
    }
    end(shape, columns * 2 + 1, columns, columns, lower, -y, -1.0)
    return shape
  }
  const shape = blank(columns * 4 + 4, columns * 4)
  ring(shape, 0, columns, upper, y, out, up, 0.0)
  ring(shape, columns + 1, columns, lower, -y, out, up, 1.0)
  strip(shape, 0, columns, 0, columns + 1)
  end(shape, columns * 2 + 2, columns * 2, columns, upper, y, 1.0)
  end(shape, columns * 3 + 3, columns * 3, columns, lower, -y, -1.0)
  return shape
}

/**
 * A torus: a ring lying flat, made of a tube. It has
 * `(around + 1) * (along + 1)` vertices and `6 * around * along` indices: 561 and
 * 3072 at 32 by 16. The picture goes once round the ring, its middle at +z
 * and its two sides meeting at -z, and once round the tube, its upper and
 * lower edges meeting on the inside of the ring.
 *
 * @param radius from the middle of the ring to the middle of the tube
 * @param tube the radius of the tube itself, less than `radius`
 * @param around how many steps go round the ring, held to 3 to 256
 * @param along how many steps go round the tube, held to 3 to 256
 * @returns the shape, or one with empty arrays when a size is not a positive finite number, `tube` is not less than `radius`, or the two together are too large for an `f32`
 */
export const torusShape = (radius: f32, tube: f32, around: i32, along: i32): GfxShape => {
  const r = toF64(radius)
  const t = toF64(tube)
  // A tube as wide as its ring meets itself in the middle, and part of a wider
  // one would face into the shape.
  if (!isSize(radius) || !isSize(tube) || t >= r || r + t > LARGEST) {
    return emptyShape()
  }
  const columns = held(around, 3)
  const rows = held(along, 3)
  const shape = blank((columns + 1) * (rows + 1), columns * rows * 2)
  for (let row: i32 = 0; row <= rows; row++) {
    // The last row is the first one again, to the bit.
    const turn: f64 = row === rows ? 0.0 : (toF64(row) / toF64(rows)) * 2.0 * Math.PI
    const out = -Math.cos(turn)
    const up = Math.sin(turn)
    const first = row * (columns + 1)
    ring(shape, first, columns, r + t * out, t * up, out, up, toF64(row) / toF64(rows))
    if (row < rows) {
      strip(shape, row * columns * 2, columns, first, first + columns + 1)
    }
  }
  return shape
}

/** @internal What a shape function gives for a size it cannot build. */
export const emptyShape = (): GfxShape => new GfxShape(new Float32Array(0), new Int32Array(0))

/** @internal A shape of zeros, with room for this many vertices and triangles. */
export const blank = (vertices: i32, triangles: i32): GfxShape => {
  // Never true, and nor is the next one. The first proves the products and the
  // second the lengths.
  if (vertices < 0 || vertices > MOST || triangles < 0 || triangles > MOST) {
    return emptyShape()
  }
  const floats = vertices * 8
  const corners = triangles * 3
  if (floats < 0 || corners < 0) {
    return emptyShape()
  }
  return new GfxShape(new Float32Array(floats), new Int32Array(corners))
}

/** @internal Whether a size is a positive finite number, which NaN is not. */
export const isSize = (size: f32): boolean => size > 0.0 && toF64(size) <= LARGEST

/** A step count, or the nearer end of `least` to 256. */
const held = (count: i32, least: Steps): Steps => {
  if (count < least) {
    return least
  }
  // Never taken, as `least` is not negative: it is what proves the range below.
  if (count < 0) {
    return 0
  }
  return count > 256 ? 256 : count
}

/** @internal Write vertex `index`: its place, its normal and its picture coordinates. */
export const vertex = (
  shape: GfxShape,
  index: i32,
  x: f64,
  y: f64,
  z: f64,
  nx: f64,
  ny: f64,
  nz: f64,
  u: f64,
  v: f64
): void => {
  const out = shape.vertices
  // Never true here or in the helpers below: the test proves the sums after it.
  if (index < 0 || index > MOST) {
    return
  }
  const at = index * 8
  if (at + 7 >= toI32(out.length)) {
    return
  }
  out[at] = toF32(x)
  out[at + 1] = toF32(y)
  out[at + 2] = toF32(z)
  out[at + 3] = toF32(nx)
  out[at + 4] = toF32(ny)
  out[at + 5] = toF32(nz)
  out[at + 6] = toF32(u)
  out[at + 7] = toF32(v)
}

/** @internal Write triangle `index` from three vertices, counter-clockwise from outside. */
export const triangle = (shape: GfxShape, index: i32, a: i32, b: i32, c: i32): void => {
  const out = shape.indices
  if (index < 0 || index > MOST) {
    return
  }
  const at = index * 3
  if (at + 2 >= toI32(out.length)) {
    return
  }
  out[at] = a
  out[at + 1] = b
  out[at + 2] = c
}

/**
 * @internal Write the two triangles of each column between a row of `columns + 1` vertices
 * and the row below it, from triangle `index` on.
 */
export const strip = (shape: GfxShape, index: i32, columns: i32, above: i32, below: i32): void => {
  if (index < 0 || index > MOST || above < 0 || above > MOST || below < 0 || below > MOST || columns > 256) {
    return
  }
  for (let column: i32 = 0; column < columns; column++) {
    const right = column + 1
    triangle(shape, index + column * 2, above + column, below + column, below + right)
    triangle(shape, index + column * 2 + 1, above + column, below + right, above + right)
  }
}

/**
 * @internal Write a row of `columns + 1` vertices round the y axis, at a distance of
 * `radius` from it and a height of `y`, from vertex `first` on. The normals go
 * `out` from the axis and `up` along it. The row starts at -z and goes by way of
 * -x, which is to the right for someone outside looking in.
 */
export const ring = (
  shape: GfxShape,
  first: i32,
  columns: i32,
  radius: f64,
  y: f64,
  out: f64,
  up: f64,
  v: f64
): void => {
  if (first < 0 || first > MOST || columns < 0 || columns > 256) {
    return
  }
  for (let column: i32 = 0; column <= columns; column++) {
    const u = toF64(column) / toF64(columns)
    // The last column is the first one again, to the bit, so no gap shows.
    const turn: f64 = column === columns ? 0.0 : u * 2.0 * Math.PI
    const x = -Math.sin(turn)
    const z = -Math.cos(turn)
    vertex(shape, first + column, x * radius, y, z * radius, x * out, up, z * out, u, v)
  }
}

/**
 * @internal Write the `columns` vertices of a point on the y axis at a height of `y`, each
 * with the normal and the u of the middle of its column.
 */
export const tips = (shape: GfxShape, first: i32, columns: i32, y: f64, out: f64, up: f64, v: f64): void => {
  if (first < 0 || first > MOST || columns > 256) {
    return
  }
  for (let column: i32 = 0; column < columns; column++) {
    const u = (toF64(column) + 0.5) / toF64(columns)
    const turn = u * 2.0 * Math.PI
    vertex(shape, first + column, 0.0, y, 0.0, -Math.sin(turn) * out, up, -Math.cos(turn) * out, u, v)
  }
}

/**
 * Write one flat end of a cylinder: `columns + 1` vertices from `first`, the
 * middle and then the rim, and `columns` triangles from `index`. It faces up when
 * `up` is 1 and down when it is -1.
 */
const end = (shape: GfxShape, first: i32, index: i32, columns: Steps, radius: f64, y: f64, up: f64): void => {
  if (first < 0 || first > MOST || index < 0 || index > MOST) {
    return
  }
  vertex(shape, first, 0.0, y, 0.0, 0.0, up, 0.0, 0.5, 0.5)
  for (let column: i32 = 0; column < columns; column++) {
    const turn = (toF64(column) / toF64(columns)) * 2.0 * Math.PI
    const x = -Math.sin(turn)
    const z = -Math.cos(turn)
    const here = first + 1 + column
    const next = column + 1 === columns ? first + 1 : here + 1
    vertex(shape, here, x * radius, y, z * radius, 0.0, up, 0.0, 0.5 + x / 2.0, 0.5 + (z * up) / 2.0)
    // The rim goes counter-clockwise seen from above, and so clockwise from below.
    if (up > 0.0) {
      triangle(shape, index + column, first, here, next)
    } else {
      triangle(shape, index + column, first, next, here)
    }
  }
}

/**
 * Write face `index` of a box whose half sizes are `x`, `y` and `z`: four
 * vertices and two triangles, from the face's normal and the direction to its
 * right.
 */
const face = (
  shape: GfxShape,
  index: i32,
  x: f64,
  y: f64,
  z: f64,
  nx: f64,
  ny: f64,
  nz: f64,
  rx: f64,
  ry: f64,
  rz: f64
): void => {
  // Above is the normal crossed with right.
  const ux = ny * rz - nz * ry
  const uy = nz * rx - nx * rz
  const uz = nx * ry - ny * rx
  for (let corner: i32 = 0; corner < 4; corner++) {
    // The corners go left to right along the upper edge, then along the lower.
    const u: f64 = corner % 2 === 0 ? 0.0 : 1.0
    const v: f64 = corner < 2 ? 0.0 : 1.0
    const right = u * 2.0 - 1.0
    const above = 1.0 - v * 2.0
    vertex(
      shape,
      index * 4 + corner,
      (nx + rx * right + ux * above) * x,
      (ny + ry * right + uy * above) * y,
      (nz + rz * right + uz * above) * z,
      nx,
      ny,
      nz,
      u,
      v
    )
  }
  strip(shape, index * 2, 1, index * 4, index * 4 + 2)
}
