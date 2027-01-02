// examples/gfx/demos/ballpark-place.ts: what stands in the ballpark (WP117 S5).
// Every shape is made by nish/gfx/shapes, nish/gfx/solids or nish/gfx/sweep and
// folded by nish/gfx/merge into ten meshes, one for each material, so the whole
// park is ten draws, and six of them again for the shadow. Nothing here is drawn or moved after `ballparkPlace`; only
// the ball moves, along the curve this file also keeps.
//
// A metre is 1, y is up, home plate is at 0, 0, 0 and the outfield is toward -z.
// smoke: skip the module has no main; ballpark.ts links it, and tests/gfx.js runs that
import { curveAt, curveThrough } from "nish/gfx/curve"
import { mat4Identity, mat4Multiply, mat4Rotate, mat4RotateY, mat4Translate } from "nish/gfx/mat4"
import { GfxMerge, mergeShape } from "nish/gfx/merge"
import { gfxMesh } from "nish/gfx/mesh"
import { GfxShape, boxShape, cylinderShape, planeShape, sphereShape, torusShape } from "nish/gfx/shapes"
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
import { ribbonShape, troughShape, tubeShape } from "nish/gfx/sweep"
import {
  BALLPARK_BOARD,
  BALLPARK_FENCE_FAR,
  BALLPARK_FIELD,
  BALLPARK_FIELD_FRONT,
  BALLPARK_FIELD_WIDE,
  BALLPARK_SIGN,
  BALLPARK_WIRE,
} from "./ballpark-pictures.ts"

/** The parts that cast no shadow come first: the lawn round the park with its path. */
export const BALLPARK_LAWN: i32 = 0
/** The painted field. */
export const BALLPARK_GROUND: i32 = 1
/** What is painted, woven or made of wood, and the people. */
export const BALLPARK_MATTE: i32 = 2
/** The trees. */
export const BALLPARK_TREES: i32 = 3
/** What is metal or plastic. */
export const BALLPARK_GLOSS: i32 = 4
/** The sign on the fence. */
export const BALLPARK_PLAQUE: i32 = 5
/** The scoreboard's face. */
export const BALLPARK_SCORE: i32 = 6
/** The ball, the one part that moves. */
export const BALLPARK_BALL: i32 = 7
/** The lamps' bulbs, which cast no shadow because the light comes from them. */
export const BALLPARK_BULBS: i32 = 8
/** The fence's wire, which is drawn last because what is behind it shows through. */
export const BALLPARK_NET: i32 = 9
/** How many parts there are. */
export const BALLPARK_PARTS: i32 = 10

/** The numbers a part is drawn with: x, y, z, its scale, its picture or -1 for none, its glow, roughness and metal. */
export const BALLPARK_STRIDE: i32 = 8
/** Each part's numbers, `BALLPARK_STRIDE` to a part. */
export const BALLPARK_RECORDS = new Float32Array(80) // BALLPARK_PARTS * BALLPARK_STRIDE
/** Each part's mesh, and -1 for one that could not be made. */
export const BALLPARK_MESHES = new Int32Array(10) // BALLPARK_PARTS
/** The lamps' light: x, y, z and how strong, four numbers to each of four lamps. */
export const BALLPARK_LIGHTS = new Float64Array(16)

/** Where a group of shapes stands, where one shape is in it, and the two together. */
const BASE = new Float32Array(16)
const MOVE = new Float32Array(16)
const TURN = new Float32Array(16)
const PLACE = new Float32Array(16)
/** How many shapes did not fit their mesh. */
const LOST = new Int32Array(1)
/** How many equal lengths the ball's flight is kept as. */
const HOPS: i32 = 256
/**
 * The ball's place at the end of each of those lengths, and how long the flight
 * is. The curve itself is not kept: a module that keeps an object between calls
 * costs every function of the program the scope that frees what it allocates, and
 * then each frame leaves memory behind.
 */
const FLIGHT = new Float32Array(771) // 3 * (HOPS + 1)
const LENGTH = new Float64Array(1)

const STEEL: i32 = 0x8d989e
const WOOD: i32 = 0x8a5a36
const SKIN: i32 = 0xc98f68

/** The shirts of the crowd. */
const SHIRTS: readonly i32[] = [
  0xc8483c, 0xe7b64a, 0x3f78b5, 0xe8e2d2, 0x4b9a78, 0x8a5aa0, 0xe07f3a, 0x35506e,
]

/** Stands what is put next at `x`, `y`, `z`, turned `turn` radians about the vertical. */
const stand = (x: f64, y: f64, z: f64, turn: f64): void => {
  mat4Translate(MOVE, toF32(x), toF32(y), toF32(z))
  mat4RotateY(TURN, toF32(turn))
  mat4Multiply(BASE, MOVE, TURN)
}

/** Folds `shape` into `mesh` where PLACE says, with its picture repeated. */
const fold = (mesh: GfxMerge, shape: GfxShape, low: i32, high: i32, across: f64, down: f64): void => {
  if (!mergeShape(mesh, shape, PLACE, low, high, toF32(across), toF32(down))) {
    LOST[0] = 1
  }
}

/** Puts `shape` at `x`, `y`, `z` of where `stand` last stood, `low` at its foot and `high` at its top. */
const put = (mesh: GfxMerge, shape: GfxShape, x: f64, y: f64, z: f64, low: i32, high: i32): void => {
  mat4Translate(MOVE, toF32(x), toF32(y), toF32(z))
  mat4Multiply(PLACE, BASE, MOVE)
  fold(mesh, shape, low, high, 1.0, 1.0)
}

/** Puts `shape` as `put` does, first leant `turn` radians about the x axis and then `roll` about the z axis. */
const lean = (
  mesh: GfxMerge,
  shape: GfxShape,
  x: f64,
  y: f64,
  z: f64,
  turn: f64,
  roll: f64,
  color: i32
): void => {
  mat4Translate(MOVE, toF32(x), toF32(y), toF32(z))
  mat4Multiply(PLACE, BASE, MOVE)
  mat4Rotate(MOVE, toF32(0.0), toF32(0.0), toF32(1.0), toF32(roll))
  mat4Multiply(TURN, PLACE, MOVE)
  mat4Rotate(MOVE, toF32(1.0), toF32(0.0), toF32(0.0), toF32(turn))
  mat4Multiply(PLACE, TURN, MOVE)
  fold(mesh, shape, color, color, 1.0, 1.0)
}

const box = (wide: f64, high: f64, deep: f64): GfxShape => boxShape(toF32(wide), toF32(high), toF32(deep))
const ball = (radius: f64, around: i32, down: i32): GfxShape => sphereShape(toF32(radius), around, down)
const capsule = (radius: f64, high: f64): GfxShape => capsuleShape(toF32(radius), toF32(high), 8, 6)
const post = (radius: f64, high: f64): GfxShape =>
  cylinderShape(toF32(radius), toF32(radius), toF32(high), 10)

/** The outline of a rectangle `wide` by `high`, round its middle. */
const plate = (wide: f64, high: f64): f64[] => [
  -wide * 0.5,
  -high * 0.5,
  wide * 0.5,
  -high * 0.5,
  wide * 0.5,
  high * 0.5,
  -wide * 0.5,
  high * 0.5,
]

/** The fence: eight straight panels on a circle round home plate, and the sign on one of them. */
const fence = (matte: GfxMerge, gloss: GfxMerge, net: GfxMerge, plaque: GfxMerge): void => {
  const step: f64 = Math.PI / 16.0
  const wide: f64 = 2.0 * BALLPARK_FENCE_FAR * Math.tan(step * 0.5)
  // A rail's end seen along it: flat underneath and round on top.
  const rail: f64[] = [-0.14, 0.0, 0.14, 0.0]
  for (let i: i32 = 0; i <= 6; i = i + 1) {
    const turn: f64 = (toF64(i) * Math.PI) / 6.0
    rail.push(0.14 * Math.cos(turn))
    rail.push(0.06 + 0.12 * Math.sin(turn))
  }
  for (let i: i32 = 0; i < 9; i = i + 1) {
    const seam: f64 = (toF64(i) - 4.0) * step
    stand(Math.sin(seam) * BALLPARK_FENCE_FAR, 0.0, -Math.cos(seam) * BALLPARK_FENCE_FAR, -seam)
    put(gloss, post(0.07, 3.4), 0.0, 1.7, -0.1, STEEL, STEEL)
    put(gloss, ball(0.11, 10, 6), 0.0, 3.42, -0.1, STEEL, STEEL)
    if (i === 0 || i === 8) {
      put(matte, post(0.09, 8.0), 0.0, 4.0, 0.2, 0xf2c230, 0xffdc5a)
    }
    if (i < 8) {
      const turn: f64 = seam + step * 0.5
      stand(Math.sin(turn) * BALLPARK_FENCE_FAR, 0.0, -Math.cos(turn) * BALLPARK_FENCE_FAR, -turn)
      put(matte, box(wide, 1.5, 0.2), 0.0, 0.75, 0.0, 0x1d4a34, 0x2f7350)
      // A rail runs along z, so the panel's place is turned a quarter for it.
      stand(
        Math.sin(turn) * BALLPARK_FENCE_FAR,
        0.0,
        -Math.cos(turn) * BALLPARK_FENCE_FAR,
        0.5 * Math.PI - turn
      )
      put(gloss, extrudeShape(rail, toF32(wide)), 0.0, 1.5, 0.0, 0xc7642c, 0xe9b44c)
      stand(Math.sin(turn) * BALLPARK_FENCE_FAR, 0.0, -Math.cos(turn) * BALLPARK_FENCE_FAR, -turn)
      mat4Translate(MOVE, toF32(0.0), toF32(2.45), toF32(-0.1))
      mat4Multiply(PLACE, BASE, MOVE)
      fold(net, box(wide, 1.75, 0.03), 0xffffff, 0xffffff, 12.0, 3.5)
      put(gloss, box(wide, 0.05, 0.05), 0.0, 3.34, -0.1, STEEL, STEEL)
    }
  }
  // The sign hangs on the sixth panel.
  const turn: f64 = 1.5 * step
  stand(Math.sin(turn) * BALLPARK_FENCE_FAR, 0.0, -Math.cos(turn) * BALLPARK_FENCE_FAR, -turn)
  put(plaque, flatShape(plate(5.2, 1.1)), 0.0, 0.78, 0.13, 0xffffff, 0xffffff)
}

/** One person: `sits` lowers them onto their seat. */
const person = (matte: GfxMerge, x: f64, y: f64, z: f64, shirt: i32, sits: boolean): void => {
  const foot: f64 = sits ? y - 0.25 : y
  if (!sits) {
    put(matte, capsule(0.1, 0.55), x - 0.13, foot + 0.36, z, 0xd8d2c4, 0xe8e4d8)
    put(matte, capsule(0.1, 0.55), x + 0.13, foot + 0.36, z, 0xd8d2c4, 0xe8e4d8)
  }
  put(matte, capsule(0.24, 0.42), x, foot + 1.05, z, shirt, shirt)
  put(matte, ball(0.17, 10, 6), x, foot + 1.68, z, SKIN, 0x4a3226)
}

/** Seats on `rows` steps, with a crowd on them, looking along +z from where `stand` last stood. */
const seats = (matte: GfxMerge, gloss: GfxMerge, wide: f64, rows: i32, seed: i32): void => {
  let dice: i32 = seed
  const places: i32 = toI32(wide / 0.95)
  for (let row: i32 = 0; row < rows; row = row + 1) {
    const back: f64 = -toF64(row) * 1.0
    const high: f64 = 0.55 + toF64(row) * 0.6
    put(matte, box(wide, high, 1.0), 0.0, high * 0.5, back, 0x4c5a63, 0x73828b)
    put(matte, box(wide, 0.1, 0.45), 0.0, high + 0.3, back - 0.2, WOOD, 0xb07a4c)
    for (let i: i32 = 0; i < places; i = i + 1) {
      if (dice >= 0 && dice < 8191) {
        dice = (dice * 137 + 41) % 8191
      }
      const shirt: i32 = (dice >> 2) % 8
      if (dice % 5 !== 0 && shirt >= 0 && shirt < SHIRTS.length) {
        const x: f64 = (toF64(i) - (toF64(places) - 1.0) * 0.5) * 0.95 + toF64(dice % 7) * 0.03
        const lift: f64 = toF64(dice % 11) * 0.02
        person(matte, x, high + 0.1 + lift, back - 0.15, SHIRTS[shirt], dice % 9 !== 0)
      }
    }
  }
  const top: f64 = 0.55 + toF64(rows - 1) * 0.6
  const end: f64 = -toF64(rows - 1) - 0.5
  put(gloss, box(wide, 0.06, 0.06), 0.0, top + 1.1, end, STEEL, STEEL)
  for (let i: i32 = 0; i < 5; i = i + 1) {
    put(gloss, post(0.035, top + 1.1), (toF64(i) * 0.25 - 0.5) * wide, (top + 1.1) * 0.5, end, STEEL, STEEL)
  }
}

/** A lamp post with one arm over the field, and light `at` of BALLPARK_LIGHTS under it. */
const lamp = (gloss: GfxMerge, bulbs: GfxMerge, at: i32, x: f64, z: f64): void => {
  // A foot, a taper and a cap: the doubled points are its sharp edges.
  const profile: f64[] = [
    0.0, 0.0, 0.32, 0.0, 0.32, 0.0, 0.32, 0.25, 0.14, 0.5, 0.07, 6.4, 0.07, 6.4, 0.0, 6.5,
  ]
  const side: f64 = x > 0.0 ? 1.0 : -1.0
  stand(x, 0.0, z, x > 0.0 ? 0.0 : Math.PI)
  put(gloss, latheShape(profile, 12), 0.0, 0.0, 0.0, 0x39464b, 0x5b6a70)
  const arm = torusPartShape(toF32(0.7), toF32(0.05), 14, 8, toF32(Math.PI))
  lean(gloss, arm, -0.7, 6.4, 0.0, 0.5 * Math.PI, 0.0, 0x5b6a70)
  const shade = openCylinderShape(toF32(0.12), toF32(0.46), toF32(0.34), 14)
  put(gloss, shade, -1.4, 6.3, 0.0, 0x39464b, 0x39464b)
  put(bulbs, ball(0.24, 14, 8), -1.4, 6.12, 0.0, 0xffcf8a, 0xffcf8a)
  const slot: i32 = at * 4
  if (slot >= 0 && slot + 3 < BALLPARK_LIGHTS.length) {
    BALLPARK_LIGHTS[slot] = x - side * 1.4
    BALLPARK_LIGHTS[slot + 1] = 5.7
    BALLPARK_LIGHTS[slot + 2] = z
    BALLPARK_LIGHTS[slot + 3] = 70.0
  }
}

/** The stall behind the fence, under a round roof. */
const stall = (matte: GfxMerge, gloss: GfxMerge): void => {
  stand(12.0, 0.0, -36.5, -0.3)
  for (let i: i32 = 0; i < 6; i = i + 1) {
    const turn: f64 = (toF64(i) * Math.PI) / 3.0
    put(gloss, post(0.07, 3.6), Math.cos(turn) * 1.7, 1.8, Math.sin(turn) * 1.7, 0xd8d2c4, 0xf4efe2)
  }
  put(matte, openCylinderShape(toF32(1.5), toF32(1.5), toF32(1.1), 20), 0.0, 0.55, 0.0, 0x7a3b2c, 0xa9523a)
  put(matte, cylinderShape(toF32(1.65), toF32(1.65), toF32(0.1), 20), 0.0, 1.15, 0.0, 0xd8c49a, 0xe8d8b2)
  // The roof is open underneath, as an awning is, and its rim is a whole ring.
  put(matte, openCylinderShape(toF32(0.1), toF32(2.5), toF32(1.3), 24), 0.0, 4.2, 0.0, 0xd24e38, 0xf0a04c)
  put(gloss, torusShape(toF32(2.5), toF32(0.07), 32, 8), 0.0, 3.55, 0.0, 0xf4efe2, 0xf4efe2)
  put(gloss, ball(0.17, 12, 8), 0.0, 4.95, 0.0, 0xe9b44c, 0xe9b44c)
  person(matte, 0.0, 0.1, 0.0, 0xe8e2d2, false)
}

/** The playground behind the fence: a slide that winds down and a pipe to climb through. */
const playground = (matte: GfxMerge, gloss: GfxMerge): void => {
  stand(0.0, 0.0, 0.0, 0.0)
  // biome-ignore format: a point to a line reads as the path it is.
  const downPoints: f64[] = [
    19.0, 5.0, -41.0,
    20.4, 4.7, -40.6,
    22.6, 3.5, -39.0,
    23.6, 2.2, -36.6,
    26.0, 1.0, -35.6,
    28.4, 0.5, -36.4,
  ]
  const down = curveThrough(downPoints, false)
  put(gloss, troughShape(down, toF32(0.62), 40, 12), 0.0, 0.0, 0.0, 0xd8432e, 0xf0b23c)
  put(matte, box(1.9, 0.16, 1.9), 18.2, 4.42, -41.2, WOOD, WOOD)
  for (let i: i32 = 0; i < 4; i = i + 1) {
    const x: f64 = i < 2 ? 17.35 : 19.05
    const z: f64 = (i & 1) === 0 ? -42.05 : -40.35
    put(gloss, post(0.08, 5.6), x, 2.8, z, 0x2d6fae, 0x4c93d4)
  }
  put(matte, openCylinderShape(toF32(0.05), toF32(1.7), toF32(1.0), 4), 18.2, 6.1, -41.2, 0x2d6fae, 0x4c93d4)
  put(gloss, post(0.07, 2.4), 23.6, 1.0, -36.6, 0x2d6fae, 0x4c93d4)
  // biome-ignore format: a point to a line reads as the path it is.
  const archPoints: f64[] = [
    -1.5, -0.2, -40.0,
    -0.8, 2.6, -40.4,
    1.6, 3.6, -41.0,
    3.8, 2.4, -41.6,
    4.4, -0.2, -42.0,
  ]
  const arch = curveThrough(archPoints, false)
  put(gloss, tubeShape(arch, toF32(0.5), 36, 14), 0.0, 0.0, 0.0, 0x2a8f86, 0x58c4b4)
}

/** The players, the batter's tee and what lies on the ground round home plate. */
const players = (matte: GfxMerge, gloss: GfxMerge): void => {
  const spots: f64[] = [0.0, -8.5, 7.2, -11.0, -7.2, -11.0, 3.6, -16.4, -12.0, -22.0, 0.5, -25.0, 12.5, -21.5]
  for (let i: i32 = 0; i < spots.length - 1; i = i + 2) {
    stand(spots[i], i === 0 ? 0.12 : 0.0, spots[i + 1], 0.0)
    person(matte, 0.0, 0.0, 0.0, 0x35506e, false)
    lean(matte, capsule(0.07, 0.5), -0.34, 1.05, 0.05, 0.0, -0.5, 0x35506e)
    lean(matte, capsule(0.07, 0.5), 0.34, 1.05, 0.05, 0.0, 0.5, 0x35506e)
    put(matte, ball(0.15, 10, 6), -0.5, 0.76, 0.05, WOOD, WOOD)
  }
  // The batter is beside the plate with the bat back over a shoulder.
  stand(-1.05, 0.0, 0.1, 0.5 * Math.PI)
  person(matte, 0.0, 0.0, 0.0, 0xc8483c, false)
  lean(matte, capsule(0.07, 0.5), -0.2, 1.2, 0.3, 1.1, 0.5, 0xc8483c)
  lean(matte, capsule(0.07, 0.5), 0.2, 1.2, 0.3, 1.1, -0.1, 0xc8483c)
  const bat: f64[] = [
    0.0, 0.0, 0.05, 0.0, 0.05, 0.04, 0.028, 0.08, 0.03, 0.4, 0.062, 0.8, 0.06, 1.1, 0.0, 1.14,
  ]
  lean(matte, latheShape(bat, 10), 0.3, 1.3, 0.5, -0.5, -0.6, 0xd9a860)
  // Home plate lies face up, its point toward the batter's back.
  stand(0.0, 0.0, 0.0, 0.0)
  const home: f64[] = [-0.32, 0.3, 0.32, 0.3, 0.32, -0.05, 0.0, -0.36, -0.32, -0.05]
  lean(matte, flatShape(home), 0.0, 0.02, 0.0, -0.5 * Math.PI, 0.0, 0xffffff)
  const tee: f64[] = [0.0, 0.0, 0.2, 0.0, 0.2, 0.05, 0.05, 0.1, 0.045, 0.85, 0.08, 0.92, 0.0, 0.92]
  put(matte, latheShape(tee, 12), 0.0, 0.02, 0.0, 0x22282b, 0x3a4347)
  put(matte, box(0.5, 0.1, 0.5), 8.5, 0.05, -8.5, 0xf4f0e4, 0xffffff)
  put(matte, box(0.5, 0.1, 0.5), -8.5, 0.05, -8.5, 0xf4f0e4, 0xffffff)
  put(matte, box(0.5, 0.1, 0.5), 0.0, 0.05, -17.0, 0xf4f0e4, 0xffffff)
  // The next batter waits on deck, in a ring of chalk.
  put(matte, ringShape(toF32(0.85), toF32(1.0), 32), 5.0, 0.03, 2.4, 0xf4f0e4, 0xf4f0e4)
  stand(5.0, 0.0, 2.4, 2.4)
  person(matte, 0.0, 0.0, 0.0, 0xc8483c, false)
  lean(matte, latheShape(bat, 10), 0.4, 0.05, 0.1, 0.1, 0.1, 0xd9a860)
  put(gloss, ball(0.19, 12, 6), 0.0, 1.73, -0.01, 0xa83228, 0xc8483c)
}

/** The scoreboard on its two legs. */
const scoreboard = (gloss: GfxMerge, face: GfxMerge): void => {
  stand(-8.5, 0.0, -33.5, 0.25)
  put(gloss, post(0.2, 4.2), -3.6, 2.1, -0.2, 0x39464b, 0x5b6a70)
  put(gloss, post(0.2, 4.2), 3.6, 2.1, -0.2, 0x39464b, 0x5b6a70)
  put(gloss, box(11.5, 6.0, 0.4), 0.0, 6.9, -0.25, 0x26332f, 0x3d5049)
  put(gloss, box(12.0, 0.25, 0.9), 0.0, 10.0, -0.1, 0xc7642c, 0xe9b44c)
  put(face, flatShape(plate(11.0, 5.5)), 0.0, 6.9, 0.0, 0xffffff, 0xffffff)
}

/** The trees beyond the fence: three lumpy balls on a trunk, no two alike. */
const trees = (wood: GfxMerge): void => {
  const spots: f64[] = [
    -42.0, -36.0, -34.0, -46.0, -25.0, -52.0, -15.0, -55.0, -5.0, -58.0, 6.0, -54.0, 15.0, -58.0, 25.0, -52.0,
    35.0, -47.0, 42.0, -35.0, -30.0, -62.0, 31.0, -64.0,
  ]
  const trunk = latheShape([0.0, 0.0, 0.5, 0.0, 0.28, 0.6, 0.22, 3.0, 0.0, 3.2], 8)
  for (let tree: i32 = 0; tree < 12; tree = tree + 1) {
    const i: i32 = tree * 2
    if (i >= spots.length - 1) {
      return
    }
    const size: f64 = 2.3 + toF64((tree * 10) % 7) * 0.16
    stand(spots[i], 0.0, spots[i + 1], toF64(i))
    put(wood, trunk, 0.0, 0.0, 0.0, 0x4d3524, 0x6b4a30)
    put(wood, ballShape(toF32(size), 2, toF32(0.22), i + 1), 0.0, 3.0 + size * 0.7, 0.0, 0x2c5a2e, 0x6f9a3e)
    const low = ballShape(toF32(size * 0.7), 2, toF32(0.25), i + 2)
    put(wood, low, size * 0.7, 2.6 + size * 0.5, 0.5, 0x2c5a2e, 0x618c3a)
    const high = ballShape(toF32(size * 0.6), 2, toF32(0.25), i + 40)
    put(wood, high, -size * 0.6, 3.6 + size * 0.6, 0.3, 0x35642f, 0x7ba544)
  }
}

/** Writes number `slot` of part `at`'s record. */
const record = (at: i32, slot: i32, value: f64): void => {
  if (at >= 0 && at < BALLPARK_PARTS && slot >= 0 && slot < BALLPARK_STRIDE) {
    const i: i32 = at * BALLPARK_STRIDE + slot
    if (i < BALLPARK_RECORDS.length) {
      BALLPARK_RECORDS[i] = toF32(value)
    }
  }
}

/** Makes part `at` of `mesh`, and says how it is drawn. */
const part = (at: i32, mesh: GfxMerge, picture: i32, glow: f64, rough: f64, metal: f64): boolean => {
  const made: i32 = gfxMesh(mesh.vertices(), mesh.indices())
  if (at >= 0 && at < BALLPARK_MESHES.length) {
    BALLPARK_MESHES[at] = made
  }
  record(at, 3, 1.0)
  record(at, 4, toF64(picture))
  record(at, 5, glow)
  record(at, 6, rough)
  record(at, 7, metal)
  return made >= 0
}

/** Measures the ball's curve and keeps its places at equal distances along it. */
const flight = (): void => {
  const path = curveThrough(
    [0.0, 1.05, 0.0, 0.8, 5.5, -8.0, 2.0, 9.0, -17.0, 3.4, 7.5, -27.0, 4.6, 0.25, -36.0],
    false
  )
  LENGTH[0] = path.length
  for (let hop: i32 = 0; hop <= HOPS; hop = hop + 1) {
    curveAt(path, (toF64(hop) / toF64(HOPS)) * path.length, FLIGHT, hop * 3)
  }
}

/**
 * Makes the park's meshes and the ball's curve, once, before the first frame.
 *
 * @returns whether every shape was made and fitted its mesh
 */
export const ballparkPlace = (): boolean => {
  LOST[0] = 0
  flight()
  const lawn = new GfxMerge()
  const ground = new GfxMerge()
  const matte = new GfxMerge()
  const green = new GfxMerge()
  const gloss = new GfxMerge()
  const plaque = new GfxMerge()
  const face = new GfxMerge()
  const thrown = new GfxMerge()
  const bulbs = new GfxMerge()
  const net = new GfxMerge()
  mat4Identity(BASE)
  put(lawn, planeShape(toF32(260.0), toF32(200.0), 1, 1), 0.0, -0.04, -50.0, 0x4a7a38, 0x4a7a38)
  // biome-ignore format: a point to a line reads as the path it is.
  const walkPoints: f64[] = [
    -60.0, 0.0, -44.0,
    -30.0, 0.0, -41.0,
    -8.0, 0.0, -45.0,
    12.0, 0.0, -43.0,
    32.0, 0.0, -44.0,
    60.0, 0.0, -38.0,
  ]
  const walk = curveThrough(walkPoints, false)
  put(lawn, ribbonShape(walk, toF32(2.6), 60), 0.0, 0.0, 0.0, 0xc9b184, 0xc9b184)
  const field = planeShape(toF32(BALLPARK_FIELD_WIDE), toF32(BALLPARK_FIELD_WIDE), 1, 1)
  put(ground, field, 0.0, 0.0, BALLPARK_FIELD_FRONT - BALLPARK_FIELD_WIDE * 0.5, 0x4a7a38, 0x4a7a38)
  fence(matte, gloss, net, plaque)
  stand(17.0, 0.0, -7.0, -0.5 * Math.PI + 0.25)
  seats(matte, gloss, 12.0, 4, 11)
  stand(-17.0, 0.0, -7.0, 0.5 * Math.PI - 0.25)
  seats(matte, gloss, 12.0, 4, 29)
  stand(-22.5, 1.4, -31.5, 0.62)
  seats(matte, gloss, 11.0, 4, 53)
  put(matte, box(11.0, 1.5, 4.0), 0.0, -0.7, -1.5, 0x39464b, 0x4c5a63)
  lamp(gloss, bulbs, 0, -11.5, 1.0)
  lamp(gloss, bulbs, 1, 11.5, 1.0)
  lamp(gloss, bulbs, 2, -18.5, -26.5)
  lamp(gloss, bulbs, 3, 18.5, -26.5)
  stall(matte, gloss)
  playground(matte, gloss)
  players(matte, gloss)
  scoreboard(gloss, face)
  trees(green)
  mat4Identity(BASE)
  put(thrown, ball(0.17, 20, 12), 0.0, 0.0, 0.0, 0xf4ead8, 0xffffff)
  let good: boolean = part(BALLPARK_LAWN, lawn, -1, 0.0, 0.95, 0.0)
  good = part(BALLPARK_GROUND, ground, BALLPARK_FIELD, 0.0, 0.95, 0.0) && good
  good = part(BALLPARK_MATTE, matte, -1, 0.0, 0.8, 0.0) && good
  good = part(BALLPARK_TREES, green, -1, 0.0, 0.9, 0.0) && good
  good = part(BALLPARK_GLOSS, gloss, -1, 0.0, 0.38, 0.1) && good
  good = part(BALLPARK_PLAQUE, plaque, BALLPARK_SIGN, 0.15, 0.7, 0.0) && good
  good = part(BALLPARK_SCORE, face, BALLPARK_BOARD, 1.2, 0.5, 0.0) && good
  good = part(BALLPARK_BALL, thrown, -1, 0.25, 0.6, 0.0) && good
  good = part(BALLPARK_BULBS, bulbs, -1, 6.0, 0.6, 0.0) && good
  good = part(BALLPARK_NET, net, BALLPARK_WIRE, 0.0, 0.5, 0.0) && good
  return good && LOST[0] === 0 && ballparkFlight() > 0.0
}

/**
 * How far the ball flies.
 *
 * @returns the length of its curve, in metres
 */
export const ballparkFlight = (): f64 => LENGTH[0]

/**
 * Where the ball is after some of its flight.
 *
 * @param distance how far it has flown, in metres, so that equal steps are equal distances
 * @param out gets its x, y and z at 0, 1 and 2
 */
export const ballparkFlown = (distance: f64, out: Float32Array): void => {
  const along: f64 = LENGTH[0] > 0.0 ? Math.min(Math.max(distance / LENGTH[0], 0.0), 1.0) * toF64(HOPS) : 0.0
  const hop: i32 = Math.min(toI32(along), HOPS - 1)
  if (hop < 0 || hop >= HOPS || out.length < 3) {
    return
  }
  const from: i32 = hop * 3
  const past: f64 = along - toF64(hop)
  for (let axis: i32 = 0; axis < 3; axis = axis + 1) {
    const start: f64 = toF64(FLIGHT[from + axis])
    out[axis] = toF32(start + (toF64(FLIGHT[from + 3 + axis]) - start) * past)
  }
}
