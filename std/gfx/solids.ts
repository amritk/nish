/**
 * `nish/gfx/solids` — the shapes a game needs beyond those of `nish/gfx/shapes`:
 * an open cylinder, part of a torus, a capsule, an outline spun round, a ball of
 * even triangles that may be lumpy, an outline with thickness, an outline alone
 * and a flat ring.
 *
 *     const post: f64[] = [0.0, 0.0, 0.3, 0.0, 0.3, 0.0, 0.1, 1.0, 0.0, 1.2]
 *     const shape: GfxShape = latheShape(post, 24)
 *     IDS[1] = gfxMesh(shape.vertices, shape.indices)
 *
 * Each call gives a `GfxShape` in the layout `shapeAttributes` tells a shader, and
 * follows the rules of `nish/gfx/shapes`: y up, every triangle
 * counter-clockwise from the side its surface faces, and picture coordinates
 * with v down from the top. Every call makes new arrays, so a shape is built
 * once, in `App.setup`. An outline or a profile stays where its points put it.
 * Every other shape has its middle at 0, 0, 0, which for part of a torus is the
 * middle of its ring.
 *
 * **What cannot be built is refused, never mended.** A size that is not a positive
 * finite number, a count outside its range, an array of an odd length or over its
 * limit, or a shape past 200000 vertices or triangles gives a shape with two empty
 * arrays, which `gfxMesh` refuses with -1. This differs from `nish/gfx/shapes`, which
 * holds a step count to its range. No function here has a panic site.
 *
 * The numbers of an outline or a profile are rounded to `f32` before anything
 * else, because that is what a vertex holds.
 *
 * The curved shapes are worked from their parametric equations, as in M. do
 * Carmo, "Differential Geometry of Curves and Surfaces", section 2-3. An outline
 * is cut into triangles by clipping ears: G. Meisters, "Polygons Have Ears",
 * American Mathematical Monthly 82 (1975), with the bookkeeping of J. O'Rourke,
 * "Computational Geometry in C", section 1.4. The ball is an icosahedron whose
 * faces are cut into even grids and pushed out to the sphere.
 */
import { noiseHash2, noiseHash3 } from "nish/gfx/noise"
import {
  blank,
  emptyShape,
  GfxShape,
  isSize,
  LARGEST,
  MOST,
  ring,
  strip,
  tips,
  triangle,
  vertex,
} from "nish/gfx/shapes"

/** A step count: the range is what proves the sums and products below stay in an `i32`. */
type Steps = integer<0, 256>

/** The most points an outline may have: cutting it up takes time that grows with their square. */
const OUTLINE: i32 = 256

/**
 * The side of `cylinderShape` with no ends, seen from outside: 2 * `around` + 2
 * vertices and 6 * `around` indices. With `top` at 0 it is the side of a cone, of
 * 2 * `around` + 1 vertices and 3 * `around` indices. From inside,
 * `GFX_CULL_BACK` drops it.
 *
 * The picture goes once round, its middle at +z and its two sides meeting at -z.
 *
 * @param top the radius of its upper end, 0 for a cone
 * @param bottom the radius of its lower end
 * @param height its size along y
 * @param around how many columns go round it, 3 to 256
 * @returns the shape, or one with empty arrays when `bottom` or `height` is not a positive finite number, `top` is neither one nor 0, or `around` is outside its range
 */
export const openCylinderShape = (top: f32, bottom: f32, height: f32, around: i32): GfxShape => {
  if (!isSize(bottom) || !isSize(height) || (top !== 0.0 && !isSize(top))) {
    return emptyShape()
  }
  const y = toF64(height) / 2.0
  const side: f64[] = [toF64(bottom), -y, toF64(top), y]
  return latheShape(side, around)
}

/**
 * Part of `torusShape`: `angle` radians of it, from the +x axis round towards -z,
 * the way `mat4RotateY` turns. The middle of the ring is at 0, 0, 0. Its two ends
 * are closed with flat discs, also when it goes all the way round. It has
 * `(around + 3) * (along + 1)` vertices and `6 * around * along + 6 * along`
 * indices. 256 by 252 is the largest of 256 steps that `gfxMesh` takes, at 65527
 * vertices.
 *
 * The picture goes once along the part and once round the tube, its upper and
 * lower edges meeting on the inside. Each end shows the disc that fits in the
 * whole picture, upright.
 *
 * @param radius from the middle of the ring to the middle of the tube
 * @param tube the radius of the tube itself, less than `radius`
 * @param around how many steps go along the part, 3 to 256
 * @param along how many steps go round the tube, 3 to 256
 * @param angle how much of the ring there is, in radians; more than 2π is held to 2π
 * @returns the shape, or one with empty arrays when a size is not a positive finite number, `tube` is not less than `radius`, the two together are too large for an `f32`, a count is outside its range, or `angle` is not above 0
 */
export const torusPartShape = (radius: f32, tube: f32, around: i32, along: i32, angle: f32): GfxShape => {
  const r = toF64(radius)
  const t = toF64(tube)
  if (!isSize(radius) || !isSize(tube) || t >= r || r + t > LARGEST || !(angle > 0.0)) {
    return emptyShape()
  }
  if (around < 3 || around > 256 || along < 3 || along > 256) {
    return emptyShape()
  }
  const columns: Steps = around
  const rows: Steps = along
  const full = toF64(angle) >= 2.0 * Math.PI
  const sweep: f64 = full ? 2.0 * Math.PI : toF64(angle)
  const side = (columns + 1) * (rows + 1)
  const shape = blank(side + (rows + 1) * 2, columns * rows * 2 + rows * 2)
  for (let row: i32 = 0; row <= rows; row++) {
    const v = toF64(row) / toF64(rows)
    // The last row is the first one again, to the bit, and so is the last column
    // of a full turn.
    const tilt: f64 = row === rows ? 0.0 : v * 2.0 * Math.PI
    const out = -Math.cos(tilt)
    const up = Math.sin(tilt)
    const first = row * (columns + 1)
    for (let column: i32 = 0; column <= columns; column++) {
      const u = toF64(column) / toF64(columns)
      const turn: f64 = full && column === columns ? 0.0 : u * sweep
      const x = Math.cos(turn)
      const z = -Math.sin(turn)
      const far = r + t * out
      vertex(shape, first + column, x * far, t * up, z * far, x * out, up, z * out, u, v)
    }
    if (row < rows) {
      strip(shape, row * columns * 2, columns, first, first + columns + 1)
    }
  }
  tubeEnd(shape, side, columns * rows * 2, rows, r, t, 0.0, -1.0)
  tubeEnd(shape, side + rows + 1, columns * rows * 2 + rows, rows, r, t, full ? 0.0 : sweep, 1.0)
  return shape
}

/**
 * A capsule standing up: a cylinder with half a ball on each end, so it is
 * `height + 2 * radius` high in all. It has
 * `2 * around + 2 * down * (around + 1)` vertices and `12 * around * down` indices:
 * 592 and 3072 at 32 by 8.
 *
 * `gfxMesh` takes a shape of at most 65536 vertices, which the largest counts
 * together pass: at 256 columns, 126 rows are the most that fit.
 *
 * The picture goes once round it, its middle at +z and its two sides meeting at
 * -z, and runs evenly from the top to the bottom along the surface.
 *
 * @param radius the radius of the cylinder and of both ends
 * @param height the size along y of the cylinder alone
 * @param around how many columns go round it, 3 to 256
 * @param down how many rows there are in each half ball, 1 to 128
 * @returns the shape, or one with empty arrays when a size is not a positive finite number, the two together are too large for an `f32`, or a count is outside its range
 */
export const capsuleShape = (radius: f32, height: f32, around: i32, down: i32): GfxShape => {
  const r = toF64(radius)
  const y = toF64(height) / 2.0
  if (!isSize(radius) || !isSize(height) || r + y > LARGEST) {
    return emptyShape()
  }
  if (around < 3 || around > 256 || down < 1 || down > 128) {
    return emptyShape()
  }
  const columns: Steps = around
  const rows: integer<0, 128> = down
  const rings = rows * 2
  const count = columns * 2 + rings * (columns + 1)
  const shape = blank(count, columns * rings * 2)
  const bend = r * (Math.PI / 2.0)
  const whole = 2.0 * bend + toF64(height)
  tips(shape, 0, columns, y + r, 0.0, 1.0, 0.0)
  for (let row: i32 = 0; row < rings; row++) {
    const first = columns + row * (columns + 1)
    if (row < rows) {
      // From one row under the pole down to the widest.
      const part = toF64(row + 1) / toF64(rows)
      const turn = part * (Math.PI / 2.0)
      const up = Math.cos(turn)
      ring(shape, first, columns, r * Math.sin(turn), y + r * up, Math.sin(turn), up, (part * bend) / whole)
    } else {
      // From the widest down to one row over the pole.
      const part = toF64(row - rows) / toF64(rows)
      const turn = part * (Math.PI / 2.0)
      const out = Math.cos(turn)
      const up = -Math.sin(turn)
      const v = ((1.0 + part) * bend + toF64(height)) / whole
      ring(shape, first, columns, r * out, r * up - y, out, up, v)
    }
    if (row > 0) {
      strip(shape, columns * (row * 2 - 1), columns, first - columns - 1, first)
    }
  }
  tips(shape, count - columns, columns, -y - r, 0.0, -1.0, 1.0)
  const low = count - columns * 2 - 1
  fan(shape, 0, columns, 0, columns, true)
  fan(shape, columns * (rings * 2 - 1), columns, count - columns, low, false)
  return shape
}

/**
 * An outline spun round the y axis: a post, a vase, a wheel. `profile` is x, y
 * pairs, x being how far from the axis, and it goes from the bottom up: what lies
 * to the right of the way it goes is the outside. A cup goes up its outside and then
 * down its inside.
 *
 * Normals are smooth from one point to the next. A point given twice makes a
 * sharp edge there. To close an end, start or finish on the axis, at x 0.
 *
 * It has `around + 1` vertices for each point, or `around` for a point on the
 * axis, and `6 * around` indices for each step between two points, or `3 * around`
 * when one of them is on the axis. A step between two equal points, or along the
 * axis, has none. `gfxMesh` takes a shape of at most 65536 vertices: at 256
 * columns, 255 points off the axis are the most that fit. The picture goes once round, its middle at +z and its two
 * sides meeting at -z, and its lower edge is at the first point.
 *
 * @param profile x, y pairs from the bottom up, each x at least 0
 * @param around how many columns go round it, 3 to 256
 * @returns the shape, or one with empty arrays when `profile` has an odd length, a number that is not finite, or an x below 0, when it makes no surface, when it makes more than 200000 vertices or triangles, or when `around` is outside its range
 */
export const latheShape = (profile: f64[], around: i32): GfxShape => {
  const length = toI32(profile.length)
  if (around < 3 || around > 256 || length % 2 !== 0 || length > MOST) {
    return emptyShape()
  }
  const columns: Steps = around
  let vertices: i32 = 0
  let triangles: i32 = 0
  let whole: f64 = 0.0
  for (let at: i32 = 0; at < length; at += 2) {
    const x = numberAt(profile, at)
    if (!(x >= 0.0) || x > LARGEST || !isPlace(numberAt(profile, at + 1))) {
      return emptyShape()
    }
    vertices += x === 0.0 ? columns : columns + 1
    if (at > 0) {
      whole += distance(profile, at - 2)
      const sides: integer<0, 2> = sidesOf(profile, at - 2)
      triangles += columns * sides
    }
    // Each step adds at most 512, so this stops both long before an i32 is full.
    if (vertices > MOST || triangles > MOST) {
      return emptyShape()
    }
  }
  if (triangles === 0) {
    return emptyShape()
  }
  const shape = blank(vertices, triangles)
  let first: i32 = 0
  let index: i32 = 0
  let before: i32 = 0
  let gone: f64 = 0.0
  // Which way the step before this point faces, and then the one after it.
  let ax: f64 = 0.0
  let ay: f64 = 0.0
  for (let at: i32 = 0; at < length; at += 2) {
    const x = numberAt(profile, at)
    const y = numberAt(profile, at + 1)
    if (at > 0) {
      gone += distance(profile, at - 2)
    }
    const v = 1.0 - gone / whole
    // The normal is between those of the two steps that meet here, each across
    // its own step. A step that makes no surface has no say.
    const bx = faceOut(profile, at)
    const by = faceUp(profile, at)
    const size = Math.hypot(ax + bx, ay + by)
    let out: f64 = ax
    let up: f64 = ay
    if (size > 1.0e-9) {
      out = (ax + bx) / size
      up = (ay + by) / size
    } else if (ax === 0.0 && ay === 0.0) {
      // No surface meets here: any normal of length 1 will do.
      out = 1.0
    }
    if (x === 0.0) {
      tips(shape, first, columns, y, out, up, v)
    } else {
      ring(shape, first, columns, x, y, out, up, v)
    }
    const sides: integer<0, 2> = at > 0 ? sidesOf(profile, at - 2) : 0
    if (sides === 2) {
      strip(shape, index, columns, first, before)
    } else if (sides === 1 && x === 0.0) {
      fan(shape, index, columns, first, before, true)
    } else if (sides === 1) {
      fan(shape, index, columns, before, first, false)
    }
    ax = bx
    ay = by
    index += columns * sides
    before = first
    first += x === 0.0 ? columns : columns + 1
    // Never true: these are the sums of the first loop again.
    if (index > MOST || first > MOST) {
      return emptyShape()
    }
  }
  return shape
}

/**
 * A ball of `20 * 4^detail` even triangles, for a rock, a cloud or the crown of a
 * tree. With n as `2^detail`, it has `10 * (n + 1) * (n + 2)` vertices and
 * `60 * n * n` indices: 300 and 960 at `detail` 2, and 11220 and 61440 at 5.
 *
 * `lumps` moves each corner in or out by up to that share of the radius, always
 * the same way for the same `seed`. At 1 a corner may reach the middle. Normals
 * point straight out from the middle whatever `lumps` is, so a lumpy ball is lit
 * softly, as a round one.
 *
 * The picture lies as on `sphereShape`, its middle at +z, but some triangles at -z
 * run on past its right edge, to a u of 1.1 at most. Use a picture that repeats
 * across. Each of the 20 faces has vertices of its own, so each corner at a
 * pole has the u of the middle of its face.
 *
 * @param radius from its middle to its surface, before the lumps
 * @param detail how many times each side is halved, 0 to 5
 * @param lumps how far a corner may move, as a share of `radius`, 0 to 1
 * @param seed any number: another one gives other lumps
 * @returns the shape, or one with empty arrays when `radius` is not a positive finite number, `detail` or `lumps` is outside its range, or the lumps could take a corner past what an `f32` holds
 */
export const ballShape = (radius: f32, detail: i32, lumps: f32, seed: i32): GfxShape => {
  const r = toF64(radius)
  const share = toF64(lumps)
  if (!isSize(radius) || !(share >= 0.0) || share > 1.0 || r * (1.0 + share) > LARGEST) {
    return emptyShape()
  }
  if (detail < 0 || detail > 5) {
    return emptyShape()
  }
  let parts: i32 = 1
  for (let halved: i32 = 0; halved < detail; halved++) {
    parts = parts > 16 || parts < 0 ? 32 : parts * 2
  }
  const steps: integer<0, 32> = parts > 32 || parts < 0 ? 32 : parts
  const ball = new Ball(
    blank((steps + 1) * (steps + 2) * 10, steps * steps * 20),
    steps,
    r,
    share,
    toF64(seed)
  )
  // The corners are a pole at each end, five places round the upper part and five
  // round the lower, half a step on.
  const top = new Corner(0.0, 1.0)
  const bottom = new Corner(0.0, -1.0)
  for (let fifth: i32 = 0; fifth < 5; fifth++) {
    const next: i32 = fifth === 4 ? 0 : fifth + 1
    const here = toF64(fifth)
    const upper = new Corner(here, UPPER)
    const upperNext = new Corner(toF64(next), UPPER)
    const lower = new Corner(here + 0.5, -UPPER)
    const lowerNext = new Corner(toF64(next) + 0.5, -UPPER)
    ballFace(ball, fifth * 4, top, upper, upperNext, (here + 0.5) / 5.0)
    ballFace(ball, fifth * 4 + 1, upper, lower, upperNext, (here + 0.5) / 5.0)
    ballFace(ball, fifth * 4 + 2, upperNext, lower, lowerNext, (here + 1.0) / 5.0)
    ballFace(ball, fifth * 4 + 3, bottom, lowerNext, lower, (here + 1.0) / 5.0)
  }
  return ball.shape
}

/**
 * A flat outline in the x, y plane given thickness along z, half of it in front
 * and half behind. For n points it has `6 * n` vertices and `12 * n - 12` indices.
 * Each side has a flat normal of its own.
 *
 * The front shows the picture as `flatShape` does, and the back shows it the
 * right way round from behind. The sides show it once round the outline, from
 * the first point on, its upper edge at the front.
 *
 * @param outline x, y pairs: 3 to 256 points, either way round, whose edges do not cross or touch
 * @param depth its size along z
 * @returns the shape, or one with empty arrays when `depth` is not a positive finite number, or `flatShape` would refuse the outline
 */
export const extrudeShape = (outline: f64[], depth: f32): GfxShape => {
  if (!isSize(depth)) {
    return emptyShape()
  }
  const points = outlineOf(outline)
  const count = toI32(points.length) / 2
  const ears = earsOf(points)
  const flats = toI32(ears.length) / 3
  if (flats === 0 || count > OUTLINE || flats > OUTLINE) {
    return emptyShape()
  }
  const shape = blank(count * 6, flats * 2 + count * 2)
  const z = toF64(depth) / 2.0
  const box = boundsOf(points)
  let round: f64 = 0.0
  for (let point: i32 = 0; point < count; point++) {
    round += edgeOf(points, point, count)
  }
  let gone: f64 = 0.0
  for (let point: i32 = 0; point < count; point++) {
    const x = numberAt(points, point * 2)
    const y = numberAt(points, point * 2 + 1)
    const u = box.across(x)
    const v = box.down(y)
    vertex(shape, point, x, y, z, 0.0, 0.0, 1.0, u, v)
    vertex(shape, count + point, x, y, -z, 0.0, 0.0, -1.0, 1.0 - u, v)
    const next: i32 = point + 1 === count ? 0 : point + 1
    const toX = numberAt(points, next * 2)
    const toY = numberAt(points, next * 2 + 1)
    const edge = Math.hypot(toX - x, toY - y)
    const nx = (toY - y) / edge
    const ny = (x - toX) / edge
    const from = gone / round
    gone += edge
    const to = gone / round
    const first = count * 2 + point * 4
    vertex(shape, first, x, y, z, nx, ny, 0.0, from, 0.0)
    vertex(shape, first + 1, toX, toY, z, nx, ny, 0.0, to, 0.0)
    vertex(shape, first + 2, x, y, -z, nx, ny, 0.0, from, 1.0)
    vertex(shape, first + 3, toX, toY, -z, nx, ny, 0.0, to, 1.0)
    strip(shape, flats * 2 + point * 2, 1, first, first + 2)
  }
  for (let flat: i32 = 0; flat < flats; flat++) {
    const a = wholeAt(ears, flat * 3)
    const b = wholeAt(ears, flat * 3 + 1)
    const c = wholeAt(ears, flat * 3 + 2)
    // Always true: it proves the sums.
    if (a < count && b < count && c < count) {
      triangle(shape, flat, a, b, c)
      triangle(shape, flats + flat, count + a, count + c, count + b)
    }
  }
  return shape
}

/**
 * An outline alone, flat in the x, y plane and facing +z: a leaf, a sign, a
 * shadow. For n points it has n vertices and `3 * n - 6` indices. The picture lies
 * once over the rectangle the outline just fits in. It has one side: from
 * behind, `GFX_CULL_BACK` drops it.
 *
 * The outline may turn in and out, but its edges may not cross or touch each
 * other, and it has no holes. Not every outline that crosses itself is refused:
 * one that is not may come out with parts missing or doubled.
 *
 * @param outline x, y pairs: 3 to 256 points, either way round, whose edges do not cross or touch
 * @returns the shape, or one with empty arrays when `outline` has an odd length, fewer than 3 or more than 256 points, a number that is not finite, the same point twice in a row (the last before the first counts), no area, or a crossing that leaves no triangle to cut
 */
export const flatShape = (outline: f64[]): GfxShape => {
  const points = outlineOf(outline)
  const count = toI32(points.length) / 2
  const ears = earsOf(points)
  const flats = toI32(ears.length) / 3
  if (flats === 0) {
    return emptyShape()
  }
  const shape = blank(count, flats)
  const box = boundsOf(points)
  for (let point: i32 = 0; point < count; point++) {
    const x = numberAt(points, point * 2)
    const y = numberAt(points, point * 2 + 1)
    vertex(shape, point, x, y, 0.0, 0.0, 0.0, 1.0, box.across(x), box.down(y))
  }
  for (let flat: i32 = 0; flat < flats; flat++) {
    triangle(shape, flat, wholeAt(ears, flat * 3), wholeAt(ears, flat * 3 + 1), wholeAt(ears, flat * 3 + 2))
  }
  return shape
}

/**
 * A flat ring that lies as `planeShape` does, facing up: a marker on the ground, a
 * ripple, the ring of a planet. It has `2 * around` vertices and `6 * around`
 * indices. The picture lies over the square the ring just fits in, its upper edge
 * at the back, towards -z. It has one side: from below, `GFX_CULL_BACK` drops it.
 *
 * @param inner the radius of its hole, less than `outer`
 * @param outer the radius of its edge
 * @param around how many steps go round it, 3 to 256
 * @returns the shape, or one with empty arrays when a size is not a positive finite number, `inner` is not less than `outer`, or `around` is outside its range
 */
export const ringShape = (inner: f32, outer: f32, around: i32): GfxShape => {
  if (!isSize(inner) || !isSize(outer) || inner >= outer || around < 3 || around > 256) {
    return emptyShape()
  }
  const columns: Steps = around
  const shape = blank(columns * 2, columns * 2)
  const near = toF64(inner)
  const far = toF64(outer)
  const hole = near / far
  for (let column: i32 = 0; column < columns; column++) {
    const turn = (toF64(column) / toF64(columns)) * 2.0 * Math.PI
    const x = -Math.sin(turn)
    const z = -Math.cos(turn)
    const next: i32 = column + 1 === columns ? 0 : column + 1
    vertex(
      shape,
      column,
      x * near,
      0.0,
      z * near,
      0.0,
      1.0,
      0.0,
      0.5 + (x * hole) / 2.0,
      0.5 + (z * hole) / 2.0
    )
    vertex(shape, columns + column, x * far, 0.0, z * far, 0.0, 1.0, 0.0, 0.5 + x / 2.0, 0.5 + z / 2.0)
    triangle(shape, column * 2, column, columns + column, columns + next)
    triangle(shape, column * 2 + 1, column, columns + next, next)
  }
  return shape
}

/**
 * Write one flat end of a part of a torus at `turn`: the middle and then
 * `rows` vertices of the rim, from `first`, and `rows` triangles from `index`. It
 * faces on along the ring when `way` is 1 and back when it is -1.
 */
const tubeEnd = (
  shape: GfxShape,
  first: i32,
  index: i32,
  rows: Steps,
  radius: f64,
  tube: f64,
  turn: f64,
  way: f64
): void => {
  // Never true: it proves the sums below.
  if (first < 0 || first > MOST || index < 0 || index > MOST) {
    return
  }
  const x = Math.cos(turn)
  const z = -Math.sin(turn)
  const nx = z * way
  const nz = -x * way
  vertex(shape, first, x * radius, 0.0, z * radius, nx, 0.0, nz, 0.5, 0.5)
  for (let row: i32 = 0; row < rows; row++) {
    const tilt = (toF64(row) / toF64(rows)) * 2.0 * Math.PI
    const out = -Math.cos(tilt)
    const up = Math.sin(tilt)
    const far = radius + tube * out
    const here = first + 1 + row
    const next: i32 = row + 1 === rows ? first + 1 : here + 1
    vertex(shape, here, x * far, tube * up, z * far, nx, 0.0, nz, 0.5 - (out * way) / 2.0, 0.5 - up / 2.0)
    if (way > 0.0) {
      triangle(shape, index + row, first, here, next)
    } else {
      triangle(shape, index + row, first, next, here)
    }
  }
}

/**
 * Write the triangle of each column between a row of `tips` and a row of a `ring`.
 * `top` is whether the tips are the upper of the two.
 */
const fan = (shape: GfxShape, index: i32, columns: Steps, tip: i32, rim: i32, top: boolean): void => {
  // Never true: it proves the sums below.
  if (index < 0 || index > MOST || tip < 0 || tip > MOST || rim < 0 || rim > MOST) {
    return
  }
  for (let column: i32 = 0; column < columns; column++) {
    if (top) {
      triangle(shape, index + column, tip + column, rim + column, rim + column + 1)
    } else {
      triangle(shape, index + column, rim + column, tip + column, rim + column + 1)
    }
  }
}

/** Number `index` of a list as an `f32` holds it, or 0 past either end. */
const numberAt = (list: f64[], index: i32): f64 =>
  index >= 0 && index < toI32(list.length) ? toF64(toF32(list[index])) : 0.0

/** Number `index` of a list, or 0 past either end. */
const wholeAt = (list: Int32Array, index: i32): i32 =>
  index >= 0 && index < toI32(list.length) ? list[index] : 0

/** Put `value` at `index` of a list, or nowhere past either end. */
const setWhole = (list: Int32Array, index: i32, value: i32): void => {
  if (index >= 0 && index < toI32(list.length)) {
    list[index] = value
  }
}

/** Whether `x` is finite in an `f32`, which NaN is not. */
const isPlace = (x: f64): boolean => Math.abs(x) <= LARGEST

/** How far it is from the point of a profile at `at` to the one after it. */
const distance = (profile: f64[], at: i32): f64 =>
  Math.hypot(
    numberAt(profile, at + 2) - numberAt(profile, at),
    numberAt(profile, at + 3) - numberAt(profile, at + 1)
  )

/**
 * How many triangles a column of the step from the point of a profile at `at` to
 * the next has: none past either end of the profile, for two equal points or
 * along the axis, one when an end of it is on the axis, else two.
 */
const sidesOf = (profile: f64[], at: i32): integer<0, 2> => {
  if (at < 0 || at + 3 >= toI32(profile.length) || distance(profile, at) === 0.0) {
    return 0
  }
  const nearTip = numberAt(profile, at) === 0.0
  const farTip = numberAt(profile, at + 2) === 0.0
  if (nearTip && farTip) {
    return 0
  }
  return nearTip || farTip ? 1 : 2
}

/** How far out from the axis the step of a profile at `at` faces, 0 for one with no surface. */
const faceOut = (profile: f64[], at: i32): f64 =>
  sidesOf(profile, at) === 0
    ? 0.0
    : (numberAt(profile, at + 3) - numberAt(profile, at + 1)) / distance(profile, at)

/** How far up the step of a profile at `at` faces, 0 for one with no surface. */
const faceUp = (profile: f64[], at: i32): f64 =>
  sidesOf(profile, at) === 0
    ? 0.0
    : (numberAt(profile, at) - numberAt(profile, at + 2)) / distance(profile, at)

/** How high the upper five corners of an icosahedron are between its poles, at a radius of 1: 1 / √5. */
const UPPER: f64 = 0.4472135954999579

/** A corner of an icosahedron of radius 1, `fifths` of a turn from -z by way of -x. */
class Corner {
  readonly x: f64
  readonly y: f64
  readonly z: f64

  constructor(fifths: f64, y: f64) {
    const turn = (fifths / 5.0) * 2.0 * Math.PI
    const out = Math.sqrt(1.0 - y * y)
    this.x = -Math.sin(turn) * out
    this.y = y
    this.z = -Math.cos(turn) * out
  }
}

/** A ball being made: where it goes and what its faces share. */
class Ball {
  readonly shape: GfxShape
  readonly steps: integer<0, 32>
  readonly radius: f64
  readonly lumps: f64
  readonly seed: f64

  constructor(shape: GfxShape, steps: integer<0, 32>, radius: f64, lumps: f64, seed: f64) {
    this.shape = shape
    this.steps = steps
    this.radius = radius
    this.lumps = lumps
    this.seed = seed
  }
}

/**
 * Write face `index` of a ball: a triangle of `steps` rows, from corner `a` to the
 * edge from `b` to `c`. `middle` is the u at the middle of the face.
 */
const ballFace = (ball: Ball, index: i32, a: Corner, b: Corner, c: Corner, middle: f64): void => {
  // Never true: it proves the sums below.
  if (index < 0 || index > 19) {
    return
  }
  const steps = ball.steps
  const first = index * (((steps + 1) * (steps + 2)) / 2)
  for (let row: i32 = 0; row <= steps; row++) {
    const start = first + (row * (row + 1)) / 2
    for (let column: i32 = 0; column <= row; column++) {
      const fromA = toF64(steps - row)
      const fromB = toF64(row - column)
      const fromC = toF64(column)
      // On an edge one of the three is 0, so the two faces that share it add the
      // same two numbers and agree to the bit.
      const x = a.x * fromA + b.x * fromB + c.x * fromC
      const y = a.y * fromA + b.y * fromB + c.y * fromC
      const z = a.z * fromA + b.z * fromB + c.z * fromC
      const size = Math.sqrt(x * x + y * y + z * z)
      ballVertex(ball, start + column, x / size, y / size, z / size, middle)
      if (row < steps) {
        const below = start + row + 1 + column
        // The rows above this one have 1, 3, 5, … triangles: the square of `row` in all.
        const next = index * steps * steps + row * row + column * 2
        triangle(ball.shape, next, start + column, below, below + 1)
        if (column < row) {
          triangle(ball.shape, next + 1, start + column, below + 1, start + column + 1)
        }
      }
    }
  }
}

/** Write the vertex of a ball that lies the way `x`, `y`, `z` points, at length 1. */
const ballVertex = (ball: Ball, index: i32, x: f64, y: f64, z: f64, middle: f64): void => {
  // The place is rounded to whole numbers far finer than the corners are apart,
  // so every vertex at one corner moves alike.
  const across = noiseHash2(Math.floor(x * 8192.0 + 0.5), Math.floor(y * 8192.0 + 0.5)) * 16777216.0
  const hash = noiseHash3(across, Math.floor(z * 8192.0 + 0.5), ball.seed)
  const far = ball.radius * (1.0 + ball.lumps * (hash * 2.0 - 1.0))
  const out = Math.hypot(x, z)
  let u: f64 = middle
  if (out > 1.0e-9) {
    const past = Math.atan2(-x, -z) / (2.0 * Math.PI) - middle
    u = middle + past - Math.floor(past + 0.5)
  }
  vertex(ball.shape, index, x * far, y * far, z * far, x, y, z, u, Math.atan2(out, y) / Math.PI)
}

/** The rectangle an outline just fits in, which the picture lies over. */
class Bounds {
  left: f64 = LARGEST
  right: f64 = -LARGEST
  low: f64 = LARGEST
  high: f64 = -LARGEST

  across(x: f64): f64 {
    return (x - this.left) / (this.right - this.left)
  }

  down(y: f64): f64 {
    return (this.high - y) / (this.high - this.low)
  }
}

const boundsOf = (points: f64[]): Bounds => {
  const box = new Bounds()
  const count = toI32(points.length) / 2
  for (let point: i32 = 0; point < count && point < OUTLINE; point++) {
    const x = numberAt(points, point * 2)
    const y = numberAt(points, point * 2 + 1)
    box.left = Math.min(box.left, x)
    box.right = Math.max(box.right, x)
    box.low = Math.min(box.low, y)
    box.high = Math.max(box.high, y)
  }
  return box
}

/** How long the edge from point `point` of an outline of `count` to the next is. */
const edgeOf = (points: f64[], point: i32, count: i32): f64 => {
  if (point < 0 || point >= count || count > OUTLINE) {
    return 0.0
  }
  const next: i32 = point + 1 === count ? 0 : point + 1
  return Math.hypot(
    numberAt(points, next * 2) - numberAt(points, point * 2),
    numberAt(points, next * 2 + 1) - numberAt(points, point * 2 + 1)
  )
}

/** An outline counter-clockwise, its first point first, or nothing when it cannot be one. */
const outlineOf = (outline: f64[]): f64[] => {
  const none: f64[] = []
  const length = toI32(outline.length)
  if (length % 2 !== 0 || length > OUTLINE * 2) {
    return none
  }
  const count = length / 2
  let area: f64 = 0.0
  for (let point: i32 = 0; point < count; point++) {
    const x = numberAt(outline, point * 2)
    const y = numberAt(outline, point * 2 + 1)
    if (!isPlace(x) || !isPlace(y)) {
      return none
    }
    area += turnOf(outline, 0, point, point + 1 === count ? 0 : point + 1)
  }
  const points: f64[] = []
  for (let point: i32 = 0; point < count; point++) {
    const from: i32 = area > 0.0 || point === 0 ? point : count - point
    points.push(numberAt(outline, from * 2))
    points.push(numberAt(outline, from * 2 + 1))
  }
  return points
}

/** Twice the area of the triangle of three points of an outline: above 0 when it goes counter-clockwise. */
const turnOf = (points: f64[], a: i32, b: i32, c: i32): f64 => {
  // Never true: it proves the products below.
  if (a < 0 || a > OUTLINE || b < 0 || b > OUTLINE || c < 0 || c > OUTLINE) {
    return 0.0
  }
  const x = numberAt(points, a * 2)
  const y = numberAt(points, a * 2 + 1)
  return (
    (numberAt(points, b * 2) - x) * (numberAt(points, c * 2 + 1) - y) -
    (numberAt(points, b * 2 + 1) - y) * (numberAt(points, c * 2) - x)
  )
}

/**
 * Cut a counter-clockwise outline into triangles, three points each, or nothing
 * when it crosses itself so that no ear is left.
 *
 * An ear is a point whose triangle with its two neighbours lies inside the outline:
 * it turns left there, and no other point is in the triangle. Cutting one off
 * leaves an outline with a point less, and only its two neighbours can become ears
 * or stop being ones, so the whole takes time that grows with the square of the points.
 */
const earsOf = (points: f64[]): Int32Array => {
  const count = toI32(points.length) / 2
  const cuts = count - 2
  if (cuts < 1 || cuts > OUTLINE) {
    return new Int32Array(0)
  }
  const before = new Int32Array(count)
  const after = new Int32Array(count)
  const ears = new Int32Array(count)
  for (let point: i32 = 0; point < count; point++) {
    setWhole(before, point, point === 0 ? count - 1 : point - 1)
    setWhole(after, point, point + 1 === count ? 0 : point + 1)
  }
  for (let point: i32 = 0; point < count; point++) {
    setWhole(ears, point, isEar(points, before, after, point, count) ? 1 : 0)
  }
  const room = cuts * 3
  // Never true: it proves the length below.
  if (room < 0) {
    return new Int32Array(0)
  }
  const out = new Int32Array(room)
  let at: i32 = 0
  for (let cut: i32 = 0; cut < cuts; cut++) {
    const left = count - cut
    let passed: i32 = 0
    while (passed < left && wholeAt(ears, at) === 0) {
      at = wholeAt(after, at)
      passed++
    }
    if (passed === left) {
      return new Int32Array(0)
    }
    const a = wholeAt(before, at)
    const c = wholeAt(after, at)
    setWhole(out, cut * 3, a)
    setWhole(out, cut * 3 + 1, at)
    setWhole(out, cut * 3 + 2, c)
    setWhole(after, a, c)
    setWhole(before, c, a)
    setWhole(ears, a, isEar(points, before, after, a, left - 1) ? 1 : 0)
    setWhole(ears, c, isEar(points, before, after, c, left - 1) ? 1 : 0)
    at = c
  }
  return out
}

/** Whether a point is an ear of what is left of an outline, which is `left` points. */
const isEar = (points: f64[], before: Int32Array, after: Int32Array, point: i32, left: i32): boolean => {
  const a = wholeAt(before, point)
  const c = wholeAt(after, point)
  if (turnOf(points, a, point, c) <= 0.0) {
    return false
  }
  let other = wholeAt(after, c)
  // The three points of the triangle itself are not looked at.
  for (let seen: i32 = 3; seen < left; seen++) {
    if (
      turnOf(points, a, point, other) >= 0.0 &&
      turnOf(points, point, c, other) >= 0.0 &&
      turnOf(points, c, a, other) >= 0.0
    ) {
      return false
    }
    other = wholeAt(after, other)
  }
  return true
}
