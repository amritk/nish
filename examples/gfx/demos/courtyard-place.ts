// examples/gfx/demos/courtyard-place.ts: where everything in the courtyard
// (WP113 S7) stands. Placing one object writes a sphere round it, for the
// culling, and the sixteen numbers the graphics card reads for it, for the
// drawing. All of it is done once, before the first frame.
//
// The objects of one shape are placed one after another, so that the ones a
// frame keeps are one run of instances and one draw a shape.
//
// Lengths are metres, y is up, and the courtyard's middle is the origin. The
// back wall is at z = -20 and the front, toward the low sun, is open: the
// paving and an avenue of columns run on from there.
// smoke: skip the module has no main; courtyard.ts links it, and tests/gfx.js runs that
import {
  COURTYARD_BRICK,
  COURTYARD_LAYERS,
  COURTYARD_METAL,
  COURTYARD_STONE,
  COURTYARD_TILE,
} from "./courtyard-images.ts"

/** The most objects there is room for: a multiple of 4, which the culling reads at a time. */
export const COURTYARD_ROOM: i32 = 1024
/** The numbers an object is drawn from. */
export const COURTYARD_STRIDE: i32 = 16
/** The slot of an object's record that says how bright it glows. */
export const COURTYARD_GLOW: i32 = 15

/** The shapes, in the order their objects are placed. */
export const COURTYARD_FLOOR: i32 = 0
/** Boxes: walls, copings, bases, capitals, beams, blocks, and the lamps' feet. */
export const COURTYARD_BOXES: i32 = 1
/** Upright cylinders: the columns' shafts and the lamps' posts. */
export const COURTYARD_SHAFTS: i32 = 2
/** Rings lying flat: the columns' mouldings. */
export const COURTYARD_RINGS: i32 = 3
/** Spheres: the polished ones first, then the lamps' globes. */
export const COURTYARD_BALLS: i32 = 4
/** How many shapes there are. */
export const COURTYARD_SHAPES: i32 = 5

/** The polished spheres a tap lights. */
export const COURTYARD_SPHERES: i32 = 9
/** The lamps. */
export const COURTYARD_LAMPS: i32 = 10
/** How far a lamp's light goes, in metres: the root of the 100.0 the shader in courtyard-scene.ts tests. */
const COURTYARD_LAMP_FAR: f64 = 10.0
/** What the sign's picture adds to its board's layer: the bit after the last lamp's. */
const COURTYARD_SIGNED: f64 = 4096.0

/** The spheres round the objects: their middles, and how far each reaches. */
export const COURTYARD_X = new Float32Array(1024)
/** The y of each object's middle. */
export const COURTYARD_Y = new Float32Array(1024)
/** The z of each object's middle. */
export const COURTYARD_Z = new Float32Array(1024)
/** How far each object reaches from its middle; a slot with no object is far below 0. */
export const COURTYARD_REACH = new Float32Array(1024)
/**
 * Each object's sixteen numbers: its middle and its turn about the upright;
 * its size and its picture's layer, with 4 more for the first lamp that reaches
 * it, 8 for the second and so on, and 4096 once the sign's picture is on it;
 * how the picture lies on it, how metallic it is and what its roughness is
 * multiplied by; its colour and its glow.
 */
export const COURTYARD_RECORDS = new Float32Array(16384)
/** The first object of each shape, and past the last shape how many there are. */
export const COURTYARD_FIRST = new Int32Array(6)
/** The lamps' globes: x, y, z and how strong each is. */
export const COURTYARD_LIGHTS = new Float64Array(40)

/** How many objects were placed. */
const PLACED = new Int32Array(1)
/** The state of the scatter's random numbers. */
const DICE = new Float64Array(1)

/** What the next objects are made of: layer, metal, roughness, red, green, blue, glow. */
const STUFF = new Float64Array(7)

/** Sets what the next objects are made of. */
const stuff = (layer: f64, metal: f64, rough: f64, r: f64, g: f64, b: f64, glow: f64): void => {
  STUFF[0] = layer
  STUFF[1] = metal
  STUFF[2] = rough
  STUFF[3] = r
  STUFF[4] = g
  STUFF[5] = b
  STUFF[6] = glow
}

/** The next number of a fixed sequence, from 0 up to 1. */
const dice = (): f64 => {
  const next: f64 = DICE[0] * 16807.0
  DICE[0] = next - Math.floor(next / 2147483647.0) * 2147483647.0
  return DICE[0] / 2147483647.0
}

/**
 * Places one object of the material `stuff` set last.
 *
 * @param reach how far it goes from its middle
 * @param across what the picture's u is multiplied by, or less than 0 for a
 * picture laid on by the object's own metres, `-across` of them a picture
 * @param along what the picture's v is multiplied by
 */
const place = (
  x: f64,
  y: f64,
  z: f64,
  turn: f64,
  w: f64,
  h: f64,
  d: f64,
  reach: f64,
  across: f64,
  along: f64
): void => {
  const i: i32 = PLACED[0]
  if (
    i < 0 ||
    i >= COURTYARD_ROOM ||
    i >= COURTYARD_X.length ||
    i >= COURTYARD_Y.length ||
    i >= COURTYARD_Z.length ||
    i >= COURTYARD_REACH.length
  ) {
    return
  }
  const at: i32 = i * COURTYARD_STRIDE
  if (at + 15 >= COURTYARD_RECORDS.length) {
    return
  }
  COURTYARD_X[i] = toF32(x)
  COURTYARD_Y[i] = toF32(y)
  COURTYARD_Z[i] = toF32(z)
  COURTYARD_REACH[i] = toF32(reach)
  COURTYARD_RECORDS[at] = toF32(x)
  COURTYARD_RECORDS[at + 1] = toF32(y)
  COURTYARD_RECORDS[at + 2] = toF32(z)
  COURTYARD_RECORDS[at + 3] = toF32(turn)
  COURTYARD_RECORDS[at + 4] = toF32(w)
  COURTYARD_RECORDS[at + 5] = toF32(h)
  COURTYARD_RECORDS[at + 6] = toF32(d)
  COURTYARD_RECORDS[at + 7] = toF32(STUFF[0])
  COURTYARD_RECORDS[at + 8] = toF32(across)
  COURTYARD_RECORDS[at + 9] = toF32(along)
  COURTYARD_RECORDS[at + 10] = toF32(STUFF[1])
  COURTYARD_RECORDS[at + 11] = toF32(STUFF[2])
  COURTYARD_RECORDS[at + 12] = toF32(STUFF[3])
  COURTYARD_RECORDS[at + 13] = toF32(STUFF[4])
  COURTYARD_RECORDS[at + 14] = toF32(STUFF[5])
  COURTYARD_RECORDS[at + 15] = toF32(STUFF[6])
  PLACED[0] = i + 1
}

/** A box `w` by `h` by `d` standing on `y`, its picture two metres a side. */
const box = (x: f64, y: f64, z: f64, w: f64, h: f64, d: f64, turn: f64): void => {
  place(x, y + h * 0.5, z, turn, w, h, d, Math.sqrt(w * w + h * h + d * d) * 0.5, -2.0, 1.0)
}

/** A slab of paving 4 metres a side. */
const slab = (x: f64, z: f64): void => {
  place(x, 0.0, z, 0.0, 1.0, 1.0, 1.0, 2.83, -2.0, 1.0)
}

/** The middle of the shape `part` of a column at (x, z), whose shaft is 4.1 metres. */
const columnPart = (part: i32, x: f64, z: f64): void => {
  if (part === COURTYARD_BOXES) {
    box(x, 0.0, z, 1.3, 0.35, 1.3, 0.0)
    box(x, 4.75, z, 1.25, 0.3, 1.25, 0.0)
  } else if (part === COURTYARD_SHAFTS) {
    place(x, 2.55, z, 0.0, 0.84, 4.4, 0.84, 2.25, 1.0, 2.0)
  } else {
    place(x, 0.43, z, 0.0, 0.47, 0.6, 0.47, 0.6, 3.0, 0.3)
    place(x, 4.67, z, 0.0, 0.46, 0.55, 0.46, 0.6, 3.0, 0.3)
  }
}

/** That part of every column: the three rows round the court, then the avenue's two. */
const columns = (part: i32): void => {
  for (let i: i32 = 0; i < 8; i = i + 1) {
    columnPart(part, -14.0, toF64(i) * 4.0 - 14.0)
    columnPart(part, 14.0, toF64(i) * 4.0 - 14.0)
  }
  for (let i: i32 = 0; i < 6; i = i + 1) {
    columnPart(part, toF64(i) * 4.0 - 10.0, -14.0)
  }
  for (let i: i32 = 0; i < 12; i = i + 1) {
    columnPart(part, -7.0, 23.0 + toF64(i) * 5.0)
    columnPart(part, 7.0, 23.0 + toF64(i) * 5.0)
  }
}

/** The x of lamp `i`: eight between the columns, and two at the way in. */
const lampX = (i: i32): f64 => {
  if (i < 6) {
    return i < 3 ? -12.6 : 12.6
  }
  if (i < 8) {
    return i === 6 ? -4.0 : 4.0
  }
  return i === 8 ? -7.0 : 7.0
}

/** The z of lamp `i`. */
const lampZ = (i: i32): f64 => {
  if (i < 6) {
    return toF64(i % 3) * 8.0 - 8.0
  }
  return i < 8 ? -12.6 : 18.0
}

/** How far sphere `i` is across. */
const sphereR = (i: i32): f64 => {
  if (i === 0) {
    return 1.15
  }
  return i % 2 === 0 ? 0.62 : 0.5
}

/** The x of sphere `i`: the first in the middle, the others in a ring round it. */
const sphereX = (i: i32): f64 => (i === 0 ? 0.0 : 3.7 * Math.sin((toF64(i) * Math.PI) / 4.0 + 0.3))

/** The z of sphere `i`. */
const sphereZ = (i: i32): f64 => (i === 0 ? 0.0 : 3.7 * Math.cos((toF64(i) * Math.PI) / 4.0 + 0.3))

/** How high the block under sphere `i` is. */
const sphereFoot = (i: i32): f64 => (i === 0 ? 0.5 : 0.45 + toF64(i % 3) * 0.3)

const floor = (): void => {
  stuff(COURTYARD_TILE, 0.0, 1.0, 1.0, 1.0, 1.0, 0.0)
  for (let row: i32 = 0; row < 10; row = row + 1) {
    for (let column: i32 = 0; column < 10; column = column + 1) {
      slab(toF64(column) * 4.0 - 18.0, toF64(row) * 4.0 - 18.0)
    }
  }
  for (let row: i32 = 0; row < 16; row = row + 1) {
    for (let column: i32 = 0; column < 20; column = column + 1) {
      slab(toF64(column) * 4.0 - 38.0, toF64(row) * 4.0 + 22.0)
    }
  }
}

const walls = (): void => {
  for (let i: i32 = 0; i < 10; i = i + 1) {
    const along: f64 = toF64(i) * 4.0 - 18.0
    stuff(COURTYARD_BRICK, 0.0, 1.0, 1.0, 1.0, 1.0, 0.0)
    box(along, 0.0, -20.4, 4.0, 6.0, 0.8, 0.0)
    box(-20.4, 0.0, along, 0.8, 6.0, 4.0, 0.0)
    box(20.4, 0.0, along, 0.8, 6.0, 4.0, 0.0)
    stuff(COURTYARD_STONE, 0.0, 1.0, 1.0, 0.97, 0.9, 0.0)
    box(along, 6.0, -20.4, 4.0, 0.3, 1.2, 0.0)
    box(-20.4, 6.0, along, 1.2, 0.3, 4.0, 0.0)
    box(20.4, 6.0, along, 1.2, 0.3, 4.0, 0.0)
  }
  // Brick piers against the walls. The middle of the back wall has none, so it
  // is plain behind the sign.
  stuff(COURTYARD_BRICK, 0.0, 1.0, 0.92, 0.92, 0.95, 0.0)
  for (let i: i32 = 0; i < 9; i = i + 1) {
    const along: f64 = toF64(i) * 4.0 - 16.0
    if (Math.abs(along) > 5.0) {
      box(along, 0.0, -19.8, 0.9, 6.0, 0.4, 0.0)
    }
    box(-19.8, 0.0, along, 0.4, 6.0, 0.9, 0.0)
    box(19.8, 0.0, along, 0.4, 6.0, 0.9, 0.0)
  }
  // The walls' ends, at the open front.
  box(-20.2, 0.0, 20.5, 1.7, 7.0, 1.7, 0.0)
  box(20.2, 0.0, 20.5, 1.7, 7.0, 1.7, 0.0)
}

const beams = (): void => {
  stuff(COURTYARD_STONE, 0.0, 1.0, 1.05, 1.0, 0.92, 0.0)
  for (let i: i32 = 0; i < 7; i = i + 1) {
    const along: f64 = toF64(i) * 4.0 - 12.0
    box(-14.0, 5.05, along, 0.95, 0.55, 4.0, 0.0)
    box(14.0, 5.05, along, 0.95, 0.55, 4.0, 0.0)
    box(along, 5.05, -14.0, 4.0, 0.55, 0.95, 0.0)
  }
}

/** Rough blocks: one under each sphere, then a scatter in the ring round them, some with a second on top. */
const blocks = (): void => {
  stuff(COURTYARD_STONE, 0.0, 1.0, 0.98, 0.95, 0.9, 0.0)
  for (let i: i32 = 0; i < COURTYARD_SPHERES; i = i + 1) {
    const wide: f64 = sphereR(i) * 1.9
    box(sphereX(i), 0.0, sphereZ(i), wide, sphereFoot(i), wide, toF64(i) * 0.4)
  }
  DICE[0] = 20113.0
  for (let i: i32 = 0; i < 26; i = i + 1) {
    const turn: f64 = ((toF64(i) + dice() * 0.7) * 2.0 * Math.PI) / 26.0
    const out: f64 = 6.6 + dice() * 5.0
    const wide: f64 = 0.6 + dice() * 0.8
    const high: f64 = 0.4 + dice() * 0.55
    const tone: f64 = 0.82 + dice() * 0.3
    stuff(COURTYARD_STONE, 0.0, 1.0, tone, tone * 0.96, tone * (0.86 + dice() * 0.08), 0.0)
    const x: f64 = out * Math.sin(turn)
    const z: f64 = out * Math.cos(turn)
    box(x, 0.0, z, wide, high, wide * (0.7 + dice() * 0.5), dice() * 3.0)
    if (i % 2 === 0) {
      box(x + 0.06, high, z - 0.05, wide * 0.62, high * 0.7, wide * 0.55, dice() * 3.0)
    }
  }
}

/** The lamps' stone feet, or their dark posts. */
const lampParts = (part: i32): void => {
  for (let i: i32 = 0; i < COURTYARD_LAMPS; i = i + 1) {
    if (part === COURTYARD_BOXES) {
      stuff(COURTYARD_STONE, 0.0, 1.0, 0.8, 0.78, 0.74, 0.0)
      box(lampX(i), 0.0, lampZ(i), 0.5, 0.3, 0.5, 0.0)
    } else {
      stuff(COURTYARD_METAL, 1.0, 2.2, 0.16, 0.15, 0.14, 0.0)
      place(lampX(i), 1.45, lampZ(i), 0.0, 0.11, 2.5, 0.11, 1.3, 1.0, 4.0)
    }
  }
}

const balls = (): void => {
  for (let i: i32 = 0; i < COURTYARD_SPHERES; i = i + 1) {
    const kind: i32 = i % 3
    if (kind === 0) {
      stuff(COURTYARD_METAL, 1.0, 1.0, 1.0, 0.72, 0.32, 0.0)
    } else if (kind === 1) {
      stuff(COURTYARD_METAL, 1.0, 0.8, 0.86, 0.88, 0.92, 0.0)
    } else {
      stuff(COURTYARD_METAL, 1.0, 1.2, 0.95, 0.52, 0.36, 0.0)
    }
    const r: f64 = sphereR(i)
    place(sphereX(i), sphereFoot(i) + r - 0.02, sphereZ(i), 0.0, r, r, r, r, 2.0, 1.0)
  }
  for (let i: i32 = 0; i < COURTYARD_LAMPS; i = i + 1) {
    stuff(COURTYARD_STONE, 0.0, 1.0, 1.0, 0.66, 0.36, 14.0)
    place(lampX(i), 2.85, lampZ(i), 0.0, 0.2, 0.2, 0.2, 0.2, 1.0, 1.0)
    const at: i32 = i * 4
    if (at >= 0 && at + 3 < COURTYARD_LIGHTS.length) {
      COURTYARD_LIGHTS[at] = lampX(i)
      COURTYARD_LIGHTS[at + 1] = 2.85
      COURTYARD_LIGHTS[at + 2] = lampZ(i)
      COURTYARD_LIGHTS[at + 3] = 16.0
    }
  }
}

/**
 * The board the sign's picture goes on, last among the boxes. It hangs from the
 * beam between the two middle columns, narrower than the gap between their
 * tops, and faces the open front. Its top is a little inside the beam, so no
 * two faces lie in one plane.
 */
const sign = (): void => {
  stuff(COURTYARD_STONE, 0.0, 1.0, 1.0, 0.97, 0.9, 0.0)
  box(0.0, 3.71, -14.0, 2.7, 1.35, 0.12, 0.0)
}

/** Notes that the objects of `shape` start here. */
const starts = (shape: i32): void => {
  if (shape >= 0 && shape < COURTYARD_FIRST.length) {
    COURTYARD_FIRST[shape] = PLACED[0]
  }
}

/** Places everything. Calling it again puts everything back where it was. */
export const courtyardPlace = (): void => {
  PLACED[0] = 0
  // A slot with no object reaches so far below 0 that no plane keeps it.
  for (let i: i32 = 0; i < COURTYARD_REACH.length; i = i + 1) {
    COURTYARD_REACH[i] = toF32(-1.0e30)
  }
  starts(COURTYARD_FLOOR)
  floor()
  starts(COURTYARD_BOXES)
  walls()
  beams()
  stuff(COURTYARD_STONE, 0.0, 1.0, 1.04, 1.0, 0.92, 0.0)
  columns(COURTYARD_BOXES)
  blocks()
  lampParts(COURTYARD_BOXES)
  sign()
  starts(COURTYARD_SHAFTS)
  stuff(COURTYARD_STONE, 0.0, 0.95, 1.1, 1.06, 0.98, 0.0)
  columns(COURTYARD_SHAFTS)
  lampParts(COURTYARD_SHAFTS)
  starts(COURTYARD_RINGS)
  stuff(COURTYARD_STONE, 0.0, 0.95, 1.04, 1.0, 0.92, 0.0)
  columns(COURTYARD_RINGS)
  starts(COURTYARD_BALLS)
  balls()
  starts(COURTYARD_SHAPES)
  lamplit()
}

/**
 * Notes on each object the lamps that reach it, so the shader looks at those
 * alone. A lamp left out is too far from every point of the object to light it.
 */
const lamplit = (): void => {
  for (let i: i32 = 0; i < PLACED[0] && i < COURTYARD_ROOM && i < COURTYARD_X.length; i = i + 1) {
    const layer: i32 = i * COURTYARD_STRIDE + 7
    if (
      layer < COURTYARD_RECORDS.length &&
      i < COURTYARD_Y.length &&
      i < COURTYARD_Z.length &&
      i < COURTYARD_REACH.length
    ) {
      let bit: f64 = COURTYARD_LAYERS
      for (let lamp: i32 = 0; lamp < COURTYARD_LAMPS; lamp = lamp + 1) {
        const at: i32 = lamp * 4
        if (at + 2 < COURTYARD_LIGHTS.length) {
          const x: f64 = COURTYARD_LIGHTS[at] - toF64(COURTYARD_X[i])
          const y: f64 = COURTYARD_LIGHTS[at + 1] - toF64(COURTYARD_Y[i])
          const z: f64 = COURTYARD_LIGHTS[at + 2] - toF64(COURTYARD_Z[i])
          const far: f64 = COURTYARD_LAMP_FAR + toF64(COURTYARD_REACH[i])
          if (x * x + y * y + z * z < far * far) {
            COURTYARD_RECORDS[layer] = toF32(toF64(COURTYARD_RECORDS[layer]) + bit)
          }
        }
        bit = bit * 2.0
      }
    }
  }
}

/**
 * Which object the sign is.
 *
 * @returns its number among the objects
 */
export const courtyardSignObject = (): i32 => {
  const past: i32 = COURTYARD_FIRST[COURTYARD_SHAFTS]
  return past > 0 && past <= COURTYARD_ROOM ? past - 1 : 0
}

/**
 * Puts the sign's picture on its board, until `courtyardPlace` is called
 * again. The shader reads it as a bit above the lamps'.
 */
export const courtyardSignShow = (): void => {
  const board: i32 = courtyardSignObject()
  if (board >= 0 && board < COURTYARD_ROOM) {
    const layer: i32 = board * COURTYARD_STRIDE + 7
    if (layer >= 0 && layer < COURTYARD_RECORDS.length) {
      const held: f64 = toF64(COURTYARD_RECORDS[layer])
      COURTYARD_RECORDS[layer] = toF32(held < COURTYARD_SIGNED ? held + COURTYARD_SIGNED : held)
    }
  }
}

/**
 * How many objects there are.
 *
 * @returns the count `courtyardPlace` placed
 */
export const courtyardTotal = (): i32 => PLACED[0]

/**
 * Which object a polished sphere is.
 *
 * @param i the sphere, from 0
 * @returns its number among the objects, or -1 when there is no such sphere
 */
export const courtyardSphere = (i: i32): i32 => {
  const first: i32 = COURTYARD_FIRST[COURTYARD_BALLS]
  return i >= 0 && i < COURTYARD_SPHERES && first >= 0 && first < COURTYARD_ROOM ? first + i : -1
}
