/**
 * `nish/gfx/sweep` — shapes built along a curve of `nish/gfx/curve`: a round tube, a
 * flat ribbon and a trough, for a pipe, a road, a rail or a slide.
 *
 *     const path = curveThrough([0.0, 1.0, 0.0, 6.0, 9.0, -20.0, -4.0, 14.0, -60.0], false)
 *     const slide: GfxShape = troughShape(path, 1.5, 120, 12)
 *     IDS[1] = gfxMesh(slide.vertices, slide.indices)
 *
 * Each call gives a `GfxShape` in the layout `shapeAttributes` tells a shader, and
 * follows the rules of `nish/gfx/shapes`: y up, every triangle counter-clockwise
 * from the side its surface faces, and picture coordinates from 0 to 1, with v down
 * from the top. Every call makes new arrays, so a shape is built once, in
 * `App.setup`. It stays where the points of the curve put it.
 *
 * `along` is the number of steps from the start of the curve to its end, all of one
 * length, and v goes from 0 to 1 over them. Right and left are those of someone who
 * travels along the curve with their head up. A closed curve ends on the vertices it
 * starts with, given a second time because one vertex cannot hold both v 0 and v 1.
 *
 * **What cannot be built is refused, never mended**: a curve of length 0, a size that
 * is not a positive finite number, a count outside its range, or a shape past 200000
 * vertices or triangles or past what an `f32` holds gives a shape with two empty
 * arrays, which `gfxMesh` refuses with -1. What is not looked for is a bend tighter
 * than the radius or half the width, where the shape can fold into itself. The corners
 * of a `curveLine` are not mitred: the step across one joins its two sides. No function
 * here has a panic site.
 *
 * The rings of a tube turn about the curve as little as they can: W. Wang, B. Jüttler,
 * D. Zheng and Y. Liu, "Computation of Rotation Minimizing Frames", ACM Transactions
 * on Graphics 27 (2008), by its double reflection.
 */
import { curveAlong, curveAt, GfxCurve } from "nish/gfx/curve"
import { blank, emptyShape, GfxShape, isSize, LARGEST, MOST, strip, triangle, vertex } from "nish/gfx/shapes"

/** A step count across: the range is what proves the sums and products below stay in an `i32`. */
type Steps = integer<0, 256>

/** A step count along. Times `Steps` and 9 it still fits an `i32`. */
type Along = integer<0, 200000>

/** An axis of a place or a direction: 0 for x, 1 for y, 2 for z. */
type Axis = integer<0, 2>

/** What a ring has three numbers for: where it is, the way the curve goes there, and the side to its right. */
const PLACE: i32 = 0
const WAY: i32 = 3
const SIDE: i32 = 6

/** How many numbers a ring has. */
const RING: i32 = 9

/** How much of a direction has to be level before it has a right and a left: an `f32` rounds away less. */
const LEVEL: f64 = 0.000001

/** A shape starts at a ring this level or more: 6 degrees from straight up or down. */
const STEEP: f64 = 0.1

/** One that starts steeper goes by the first ring this level: 30 degrees from upright. */
const SLOPING: f64 = 0.5

/** Half of `MOST`: a ribbon has two vertices on each of its `along + 1` lines. */
const MOST_LINES: i32 = 100000

/**
 * A round tube along a curve, seen from outside. On an open curve its two ends
 * are closed with flat discs: it has `(along + 3) * (around + 1)` vertices and
 * `6 * around * (along + 1)` indices, 1107 and 5808 at 120 by 8. On a closed one it
 * has no ends, and `(along + 1) * (around + 1)` vertices and `6 * around * along`
 * indices. `gfxMesh` takes a shape of at most 65536 vertices.
 *
 * Its rings are carried along with the least turn about the curve, so the picture
 * does not twist. On a closed curve, what they are out by at the end is spread
 * over the whole of it. The picture goes once round, its two sides meeting
 * underneath where the curve starts, or where it is first not steep when it starts within
 * about 6 degrees of straight up or down. On a closed curve that starts so, the spreading
 * turns them a little from there. Each end shows the disc that fits in the whole picture.
 *
 * @param curve what it follows, from a maker of `nish/gfx/curve`
 * @param radius from the curve to the surface
 * @param along how many steps go along it, from 1, or from 3 on a closed curve
 * @param around how many columns go round it, 3 to 256
 * @returns the shape, or one with empty arrays when the curve has length 0, `radius` is not a positive finite number, a count is outside its range, or the shape is too large
 */
export const tubeShape = (curve: GfxCurve, radius: f32, along: i32, around: i32): GfxShape => {
  const r = toF64(radius)
  if (
    along < 1 ||
    along >= MOST ||
    around < 3 ||
    around > 256 ||
    !isSize(radius) ||
    !canFollow(curve, along)
  ) {
    return emptyShape()
  }
  const ends: i32 = curve.isClosed ? 0 : 1
  const columns: Steps = around
  const rows: Along = along
  if ((rows + ends) * columns * 2 > MOST) {
    return emptyShape()
  }
  const rings = ringsOf(curve, along, r, false)
  if (toI32(rings.length) === 0) {
    return emptyShape()
  }
  const side = (rows + 1) * (columns + 1)
  const shape = blank(side + ends * 2 * (columns + 1), (rows + ends) * columns * 2)
  for (let row: i32 = 0; row <= rows; row++) {
    const first = row * (columns + 1)
    for (let column: i32 = 0; column <= columns; column++) {
      const u = toF64(column) / toF64(columns)
      // The last column is the first one again, to the bit, so no gap shows.
      const turn: f64 = column === columns ? 0.0 : u * 2.0 * Math.PI
      rim(
        shape,
        first + column,
        rings,
        row,
        Math.sin(turn),
        -Math.cos(turn),
        r,
        1.0,
        u,
        toF64(row) / toF64(rows)
      )
    }
    if (row < rows) {
      strip(shape, row * columns * 2, columns, first, first + columns + 1)
    }
  }
  if (ends > 0) {
    disc(shape, side, rows * columns * 2, rings, 0, columns, r, -1.0)
    disc(shape, side + columns + 1, (rows * 2 + 1) * columns, rings, rows, columns, r, 1.0)
  }
  return shape
}

/**
 * A flat strip along a curve, level from side to side and facing up: a road, or a
 * track. It has `2 * along + 2` vertices and `6 * along` indices, and one side: from
 * below, `GFX_CULL_BACK` drops it.
 *
 * Where the curve goes straight up or down it has no level side, and the strip keeps
 * the one it had. A curve that goes on past straight up does not turn the strip round:
 * it goes over on its back, like a track in a loop. On a closed curve that comes home
 * with the strip still on its back, it turns over in the last step. A curve that starts
 * within about 6 degrees of straight up or down has no side worth keeping, and takes the
 * one that has the strip facing up where the curve is first not steep.
 *
 * Where a curve passes close to straight up or down, the level side can swing far round
 * within a few steps, as it does in a loop that leans a little to one side.
 *
 * The picture's left side is to the right of someone who travels along the curve, and its
 * upper edge is at the start, so it is upright for someone who looks back.
 *
 * @param curve what it follows, from a maker of `nish/gfx/curve`
 * @param width its size from side to side, half on each side of the curve
 * @param along how many steps go along it, from 1, or from 3 on a closed curve
 * @returns the shape, or one with empty arrays when the curve has length 0, `width` is not a positive finite number, `along` is outside its range, or the shape is too large
 */
export const ribbonShape = (curve: GfxCurve, width: f32, along: i32): GfxShape => {
  const half = toF64(width) / 2.0
  if (along < 1 || along >= MOST_LINES || !isSize(width) || !canFollow(curve, along)) {
    return emptyShape()
  }
  const rings = ringsOf(curve, along, half, true)
  if (toI32(rings.length) === 0) {
    return emptyShape()
  }
  const rows: Along = along
  const shape = blank((rows + 1) * 2, rows * 2)
  for (let row: i32 = 0; row <= rows; row++) {
    const v = toF64(row) / toF64(rows)
    for (let column: i32 = 0; column < 2; column++) {
      const across: f64 = column === 0 ? half : -half
      vertex(
        shape,
        row * 2 + column,
        numberOf(rings, row, PLACE, 0) + numberOf(rings, row, SIDE, 0) * across,
        numberOf(rings, row, PLACE, 1) + numberOf(rings, row, SIDE, 1) * across,
        numberOf(rings, row, PLACE, 2) + numberOf(rings, row, SIDE, 2) * across,
        aboveOf(rings, row, 0),
        aboveOf(rings, row, 1),
        aboveOf(rings, row, 2),
        toF64(column),
        v
      )
    }
    if (row < rows) {
      strip(shape, row * 2, 1, row * 2, row * 2 + 2)
    }
  }
  return shape
}

/**
 * The lower half of a pipe along a curve, open at the top and at both ends: a slide, or
 * a gutter for a ball. It is seen from inside, and from outside `GFX_CULL_BACK` drops it. The
 * curve is the middle of the pipe: the bottom is `radius` from it, square to the way it goes,
 * so straight below it only where it is level. It has `(along + 1) * (around + 1)` vertices
 * and `6 * along * around` indices: 1573 and 8640 at 120 by 12.
 *
 * Its two edges are level with one another, as those of `ribbonShape` are, and it goes over
 * on its back where that does. The picture lies as it does there, and goes once from edge
 * to edge through the bottom.
 *
 * @param curve what it follows, from a maker of `nish/gfx/curve`
 * @param radius from the curve to the surface
 * @param along how many steps go along it, from 1, or from 3 on a closed curve
 * @param around how many steps go from edge to edge, 3 to 256
 * @returns the shape, or one with empty arrays when the curve has length 0, `radius` is not a positive finite number, a count is outside its range, or the shape is too large
 */
export const troughShape = (curve: GfxCurve, radius: f32, along: i32, around: i32): GfxShape => {
  const r = toF64(radius)
  if (
    along < 1 ||
    along >= MOST ||
    around < 3 ||
    around > 256 ||
    !isSize(radius) ||
    !canFollow(curve, along)
  ) {
    return emptyShape()
  }
  const columns: Steps = around
  const rows: Along = along
  if (rows * columns * 2 > MOST) {
    return emptyShape()
  }
  const rings = ringsOf(curve, along, r, true)
  if (toI32(rings.length) === 0) {
    return emptyShape()
  }
  const shape = blank((rows + 1) * (columns + 1), rows * columns * 2)
  for (let row: i32 = 0; row <= rows; row++) {
    const first = row * (columns + 1)
    for (let column: i32 = 0; column <= columns; column++) {
      const u = toF64(column) / toF64(columns)
      const turn = u * Math.PI
      rim(
        shape,
        first + column,
        rings,
        row,
        Math.cos(turn),
        -Math.sin(turn),
        r,
        -1.0,
        u,
        toF64(row) / toF64(rows)
      )
    }
    if (row < rows) {
      strip(shape, row * columns * 2, columns, first, first + columns + 1)
    }
  }
  return shape
}

/** Whether a shape can follow a curve in this many steps. Fewer than 3 enclose nothing on a closed one. */
const canFollow = (curve: GfxCurve, along: i32): boolean =>
  curve.length > 0.0 && (along >= 3 || !curve.isClosed)

/**
 * Write a vertex of ring `row`, `right` of the way to the side and `up` of the way
 * above, at a distance of `radius`. Its normal points away from the curve when `out`
 * is 1 and towards it when it is -1.
 */
const rim = (
  shape: GfxShape,
  index: i32,
  rings: Float64Array,
  row: i32,
  right: f64,
  up: f64,
  radius: f64,
  out: f64,
  u: f64,
  v: f64
): void => {
  const x = spokeOf(rings, row, right, up, 0)
  const y = spokeOf(rings, row, right, up, 1)
  const z = spokeOf(rings, row, right, up, 2)
  vertex(
    shape,
    index,
    numberOf(rings, row, PLACE, 0) + x * radius,
    numberOf(rings, row, PLACE, 1) + y * radius,
    numberOf(rings, row, PLACE, 2) + z * radius,
    x * out,
    y * out,
    z * out,
    u,
    v
  )
}

/**
 * Write a flat end of a tube on ring `row`: `columns + 1` vertices from `first`, the middle
 * and then the rim, and `columns` triangles from `index`. It faces along the curve when
 * `facing` is 1 and back along it when it is -1.
 */
const disc = (
  shape: GfxShape,
  first: i32,
  index: i32,
  rings: Float64Array,
  row: i32,
  columns: Steps,
  radius: f64,
  facing: f64
): void => {
  // Never true: it proves the sums below.
  if (first < 0 || first > MOST || index < 0 || index > MOST) {
    return
  }
  const nx = numberOf(rings, row, WAY, 0) * facing
  const ny = numberOf(rings, row, WAY, 1) * facing
  const nz = numberOf(rings, row, WAY, 2) * facing
  const x = numberOf(rings, row, PLACE, 0)
  const y = numberOf(rings, row, PLACE, 1)
  const z = numberOf(rings, row, PLACE, 2)
  vertex(shape, first, x, y, z, nx, ny, nz, 0.5, 0.5)
  for (let column: i32 = 0; column < columns; column++) {
    const turn = (toF64(column) / toF64(columns)) * 2.0 * Math.PI
    const right = Math.sin(turn)
    const up = -Math.cos(turn)
    const here = first + 1 + column
    const next = column + 1 === columns ? first + 1 : here + 1
    vertex(
      shape,
      here,
      x + spokeOf(rings, row, right, up, 0) * radius,
      y + spokeOf(rings, row, right, up, 1) * radius,
      z + spokeOf(rings, row, right, up, 2) * radius,
      nx,
      ny,
      nz,
      // Someone who looks at the far end is facing back, with the right side on their left.
      0.5 - (right * facing) / 2.0,
      0.5 - up / 2.0
    )
    if (facing > 0.0) {
      triangle(shape, index + column, first, next, here)
    } else {
      triangle(shape, index + column, first, here, next)
    }
  }
}

/** One number of ring `row`: of its place, its way or its side. 0 past either end. */
const numberOf = (rings: Float64Array, row: i32, what: i32, axis: Axis): f64 => {
  // Never true: it proves the sum.
  if (row < 0 || row > MOST || what < 0 || what > SIDE) {
    return 0.0
  }
  const index = row * RING + what + axis
  return index < toI32(rings.length) ? rings[index] : 0.0
}

/** Write three numbers of ring `row`. */
const write = (rings: Float64Array, row: i32, what: i32, x: f64, y: f64, z: f64): void => {
  // Never true: it proves the sums.
  if (row < 0 || row > MOST || what < 0 || what > SIDE) {
    return
  }
  const index = row * RING + what
  if (index + 2 < toI32(rings.length)) {
    rings[index] = x
    rings[index + 1] = y
    rings[index + 2] = z
  }
}

/** Write the three numbers that ring `from` has to ring `row`. */
const copyOf = (rings: Float64Array, row: i32, what: i32, from: i32): void => {
  write(
    rings,
    row,
    what,
    numberOf(rings, from, what, 0),
    numberOf(rings, from, what, 1),
    numberOf(rings, from, what, 2)
  )
}

/** One number of what is above ring `row`: its side crossed with its way, both of length 1. */
const aboveOf = (rings: Float64Array, row: i32, axis: Axis): f64 => {
  let next: Axis = 0
  let last: Axis = 1
  if (axis === 0) {
    next = 1
    last = 2
  } else if (axis === 1) {
    next = 2
    last = 0
  }
  return (
    numberOf(rings, row, SIDE, next) * numberOf(rings, row, WAY, last) -
    numberOf(rings, row, SIDE, last) * numberOf(rings, row, WAY, next)
  )
}

/** One number of what is `right` of the way to the side of ring `row` and `up` of the way above it. */
const spokeOf = (rings: Float64Array, row: i32, right: f64, up: f64, axis: Axis): f64 =>
  numberOf(rings, row, SIDE, axis) * right + aboveOf(rings, row, axis) * up

/**
 * The `along + 1` rings of a shape: where each is, the way the curve goes there and
 * the side to its right, level or carried with the least turn. It is empty when the
 * shape, `reach` from the curve, would leave what an `f32` holds.
 */
const ringsOf = (curve: GfxCurve, along: i32, reach: f64, isLevel: boolean): Float64Array => {
  // Never true: it proves the product.
  if (along < 1 || along >= MOST) {
    return new Float64Array(0)
  }
  const numbers = (along + 1) * RING
  // Never true: it proves the length.
  if (numbers < 0) {
    return new Float64Array(0)
  }
  const rings = new Float64Array(numbers)
  const read = new Float32Array(6)
  for (let row: i32 = 0; row <= along; row++) {
    const distance = (toF64(row) / toF64(along)) * curve.length
    curveAt(curve, distance, read, 0)
    curveAlong(curve, distance, read, 3)
    const x = toF64(read[0])
    const y = toF64(read[1])
    const z = toF64(read[2])
    if (Math.max(Math.abs(x), Math.max(Math.abs(y), Math.abs(z))) + reach > LARGEST) {
      return new Float64Array(0)
    }
    write(rings, row, PLACE, x, y, z)
    write(rings, row, WAY, toF64(read[3]), toF64(read[4]), toF64(read[5]))
  }
  const from = startOf(rings, along)
  // Whether the strip is the right way up, 1, or has gone over on its back, -1.
  let upright: f64 = 1.0
  for (let next = along; next > 0; next--) {
    if (next <= from) {
      carry(rings, next - 1, next)
      if (isLevel) {
        upright = level(rings, next - 1, next, upright)
      }
    }
  }
  upright = 1.0
  for (let row: i32 = 1; row <= along; row++) {
    if (row > from) {
      carry(rings, row, row - 1)
      if (isLevel) {
        upright = level(rings, row, row - 1, upright)
      }
    }
  }
  if (curve.isClosed) {
    if (!isLevel) {
      untwist(rings, along)
    }
    // The last ring is the first again. Its own way, the one the curve comes home by, is not the
    // first's where the two meet in a corner.
    copyOf(rings, along, WAY, 0)
    copyOf(rings, along, SIDE, 0)
  }
  return rings
}

/**
 * Give one ring its level side, the right way up, for the others to carry theirs from.
 * It is ring 0, unless the curve starts straight up or down, or nearly. There a level side
 * says little about which way up the shape goes on, so it is the first ring that is not
 * steep, or the least steep when all are. A curve that is straight up all along has the x
 * axis.
 *
 * @returns the ring
 */
const startOf = (rings: Float64Array, along: i32): i32 => {
  let from: i32 = 0
  let most = levelOf(rings, 0)
  if (most < STEEP) {
    for (let row: i32 = 1; row <= along && most < SLOPING; row++) {
      const size = levelOf(rings, row)
      if (size > most) {
        from = row
        most = size
      }
    }
  }
  if (most > LEVEL) {
    write(rings, from, SIDE, -numberOf(rings, from, WAY, 2) / most, 0.0, numberOf(rings, from, WAY, 0) / most)
  } else {
    write(rings, from, SIDE, 1.0, 0.0, 0.0)
  }
  return from
}

/** How much of the way of ring `row` is level: 1 on the flat, 0 straight up or down. */
const levelOf = (rings: Float64Array, row: i32): f64 => {
  const x = numberOf(rings, row, WAY, 0)
  const z = numberOf(rings, row, WAY, 2)
  return Math.sqrt(x * x + z * z)
}

/**
 * Carry the side of ring `before`, the one next to it, to ring `row`, with the least turn about the
 * curve: reflect it in the plane halfway between the two places, then in the one that brings the
 * reflected way onto the way here.
 */
const carry = (rings: Float64Array, row: i32, before: i32): void => {
  let sx = numberOf(rings, before, SIDE, 0)
  let sy = numberOf(rings, before, SIDE, 1)
  let sz = numberOf(rings, before, SIDE, 2)
  let wx = numberOf(rings, before, WAY, 0)
  let wy = numberOf(rings, before, WAY, 1)
  let wz = numberOf(rings, before, WAY, 2)
  let x = numberOf(rings, row, PLACE, 0) - numberOf(rings, before, PLACE, 0)
  let y = numberOf(rings, row, PLACE, 1) - numberOf(rings, before, PLACE, 1)
  let z = numberOf(rings, row, PLACE, 2) - numberOf(rings, before, PLACE, 2)
  if (x === 0.0 && y === 0.0 && z === 0.0) {
    // Two rings in one place are any step apart: take one along the way.
    x = wx
    y = wy
    z = wz
  }
  for (let mirror: i32 = 0; mirror < 2; mirror++) {
    const size = x * x + y * y + z * z
    // A way that is already right has no such plane.
    if (size > 0.0) {
      const side = (2.0 * (x * sx + y * sy + z * sz)) / size
      const way = (2.0 * (x * wx + y * wy + z * wz)) / size
      sx -= x * side
      sy -= y * side
      sz -= z * side
      wx -= x * way
      wy -= y * way
      wz -= z * way
    }
    x = numberOf(rings, row, WAY, 0) - wx
    y = numberOf(rings, row, WAY, 1) - wy
    z = numberOf(rings, row, WAY, 2) - wz
  }
  square(rings, row, sx, sy, sz)
}

/** Write a side to ring `row`, with what rounding left along the way taken out, and of length 1. */
const square = (rings: Float64Array, row: i32, x: f64, y: f64, z: f64): void => {
  const wx = numberOf(rings, row, WAY, 0)
  const wy = numberOf(rings, row, WAY, 1)
  const wz = numberOf(rings, row, WAY, 2)
  const off = x * wx + y * wy + z * wz
  const sx = x - wx * off
  const sy = y - wy * off
  const sz = z - wz * off
  const size = Math.sqrt(sx * sx + sy * sy + sz * sz)
  write(rings, row, SIDE, sx / size, sy / size, sz / size)
}

/**
 * Level the carried side of ring `row`, or give it that of ring `before` where the curve goes
 * straight up or down. Of the two level sides it takes the one nearer the carried one.
 *
 * @returns `upright` for this ring
 */
const level = (rings: Float64Array, row: i32, before: i32, upright: f64): f64 => {
  const x = -numberOf(rings, row, WAY, 2)
  const z = numberOf(rings, row, WAY, 0)
  const size = Math.sqrt(x * x + z * z)
  if (size <= LEVEL) {
    copyOf(rings, row, SIDE, before)
    return upright
  }
  const alike = (numberOf(rings, row, SIDE, 0) * x + numberOf(rings, row, SIDE, 2) * z) / size
  const turned =
    numberOf(rings, row, WAY, 0) * numberOf(rings, before, WAY, 0) +
    numberOf(rings, row, WAY, 1) * numberOf(rings, before, WAY, 1) +
    numberOf(rings, row, WAY, 2) * numberOf(rings, before, WAY, 2)
  // Straight back, or at a right angle to both, neither side is nearer: stay the same way up.
  let now: f64 = upright
  if (turned > -0.999 && Math.abs(alike) > 0.001) {
    now = alike < 0.0 ? -1.0 : 1.0
  }
  write(rings, row, SIDE, (x / size) * now, 0.0, (z / size) * now)
  return now
}

/** Spread what the last ring of a closed tube is turned by, against the first, evenly over all of them. */
const untwist = (rings: Float64Array, along: i32): void => {
  const x = numberOf(rings, 0, SIDE, 0)
  const y = numberOf(rings, 0, SIDE, 1)
  const z = numberOf(rings, 0, SIDE, 2)
  // How far the first side is to the side and above, as the last ring sees it.
  const right =
    x * numberOf(rings, along, SIDE, 0) +
    y * numberOf(rings, along, SIDE, 1) +
    z * numberOf(rings, along, SIDE, 2)
  const up = x * aboveOf(rings, along, 0) + y * aboveOf(rings, along, 1) + z * aboveOf(rings, along, 2)
  const turn = Math.atan2(up, right)
  for (let row: i32 = 1; row < along; row++) {
    const angle = (turn * toF64(row)) / toF64(along)
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    square(
      rings,
      row,
      spokeOf(rings, row, c, s, 0),
      spokeOf(rings, row, c, s, 1),
      spokeOf(rings, row, c, s, 2)
    )
  }
}
