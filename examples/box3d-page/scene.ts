// Sixteen boxes dropped as a stack on a floor, simulated by Box3D.
//
// This file does not compile alone. build.mjs puts it below the bindings that
// `nish c-import` writes from box3d.h, and the two are one module: only the
// module that declares a C struct can name it, and Box3D passes structs in
// nearly every call.

import { readCBytes } from "nish:unsafe"

// The bindings give a pointer that a C function answers as a `CPtr`, and one it
// takes as the struct's class, and nothing makes the one from the other. So the
// calls that hand a hull on are declared here, with a `CPtr` on both ends. C
// also says `const b3Vec3*` for one point and for many, so what the first of them
// reads is a class of eight corners in a row.

declare class Corners {
  at: Record<integer<0, 23>, f32>
}
declare function b3CreateHull(points: Corners, pointCount: i32, maxVertexCount: i32): CPtr | null
declare function b3CreateHullShape(bodyId: ByValue<b3BodyId>, def: b3ShapeDef, hull: CPtr): ByValue<b3ShapeId>
declare function b3DestroyHull(hull: CPtr): void

/** How many boxes fall. The arrays below repeat it as plain numbers, which is what proves their indexes. */
const BOXES: i32 = 16

/** Where each box's centre is: x, y and z, the lowest box's first. */
export const places = new Float32Array(48)

/** The first two shapes Box3D said had touched, as boxes counted from 0, with -1 for the floor and -2 for neither. */
export const touched = new Int32Array(2)

/** The step in which those two touched, counted from 1, or 0 while nothing has. */
export const touchedAt = new Int32Array(1)

/** The last step in which any box moved at all. */
export const movedAt = new Int32Array(1)

/**
 * What Box3D names the world and the bodies by, kept as numbers because module
 * storage holds no C struct.
 */
interface Names {
  worldIndex: u16
  worldGeneration: u16
  bodyWorld: u16
  steps: i32
}
const names: Names[] = new Array<Names>(1)
const bodyIndexes = new Int32Array(16)
const bodyGenerations: u16[] = new Array<u16>(16)
const shapeIndexes = new Int32Array(16)
const floorIndex = new Int32Array(1)

const world = (): b3WorldId => {
  const id = new b3WorldId()
  id.index1 = names[0].worldIndex
  id.generation = names[0].worldGeneration
  return id
}

/** The corners of a box around its own centre, from its half sizes. */
const corners = (x: f32, y: f32, z: f32): Corners => {
  const box = new Corners()
  for (let i = 0; i < 8; i++) {
    box.at[i * 3] = i % 2 === 0 ? -x : x
    box.at[i * 3 + 1] = i % 4 < 2 ? -y : y
    box.at[i * 3 + 2] = i < 4 ? -z : z
  }
  return box
}

/** Copies every box's centre out of Box3D, to where the page can read it. True when one has moved. */
const read = (): boolean => {
  let moved = false
  for (let i = 0; i < BOXES; i++) {
    const id = new b3BodyId()
    id.index1 = bodyIndexes[i]
    id.world0 = names[0].bodyWorld
    id.generation = bodyGenerations[i]
    const centre = b3Body_GetPosition(id)
    if (places[i * 3] !== centre.x || places[i * 3 + 1] !== centre.y || places[i * 3 + 2] !== centre.z) {
      moved = true
    }
    places[i * 3] = centre.x
    places[i * 3 + 1] = centre.y
    places[i * 3 + 2] = centre.z
  }
  return moved
}

/** Makes the world, or makes it again. False when not everything went in. */
export const drop = (): boolean => {
  if (names[0].worldIndex !== 0) {
    b3DestroyWorld(world())
  }
  const worldDef = b3DefaultWorldDef()
  const made = b3CreateWorld(worldDef)
  names[0].worldIndex = made.index1
  names[0].worldGeneration = made.generation
  names[0].steps = 0
  touchedAt[0] = 0
  movedAt[0] = 0
  if (names[0].worldIndex === 0) {
    return false
  }

  const shape = b3DefaultShapeDef()
  shape.enableContactEvents = 1

  const floorDef = b3DefaultBodyDef()
  floorDef.position.y = -0.5
  const floor = b3CreateBody(world(), floorDef)
  if (floor.index1 === 0) {
    return false
  }
  const slab = b3CreateHull(corners(20, 0.5, 20), 8, 8)
  if (slab === null) {
    return false
  }
  floorIndex[0] = b3CreateHullShape(floor, shape, slab).index1
  b3DestroyHull(slab)
  if (floorIndex[0] === 0) {
    return false
  }

  const cube = b3CreateHull(corners(0.5, 0.5, 0.5), 8, 8)
  if (cube === null) {
    return false
  }
  // The loop stops with `break`, not `return`, so the hull is given back on every path.
  let whole = true
  for (let i = 0; i < BOXES; i++) {
    const def = b3DefaultBodyDef()
    def.type = b3_dynamicBody
    // A gap below each box, and every other one a little to the side, so the
    // stack has something to settle.
    def.position.x = i % 2 === 0 ? 0.02 : -0.02
    def.position.y = 0.6 + toF32(i) * 1.1
    const body = b3CreateBody(world(), def)
    if (body.index1 === 0) {
      whole = false
      break
    }
    names[0].bodyWorld = body.world0
    bodyIndexes[i] = body.index1
    bodyGenerations[i] = body.generation
    shapeIndexes[i] = b3CreateHullShape(body, shape, cube).index1
    if (shapeIndexes[i] === 0) {
      whole = false
      break
    }
  }
  b3DestroyHull(cube)
  if (!whole) {
    return false
  }
  read()
  return true
}

/** Which box the shape id at `from` in `ids` names, -1 for the floor, or -2 for neither. An id opens with its index. */
const boxAt = (ids: u8[], from: integer<0, 8>): i32 => {
  if (ids.length < 12) {
    return -2
  }
  const index =
    toI32(ids[from]) |
    (toI32(ids[from + 1]) << 8) |
    (toI32(ids[from + 2]) << 16) |
    (toI32(ids[from + 3]) << 24)
  for (let i = 0; i < BOXES; i++) {
    if (shapeIndexes[i] === index) {
      return i
    }
  }
  return index === floorIndex[0] ? -1 : -2
}

/** Keeps the first pair of shapes that Box3D reports as having begun to touch. */
const readTouch = (at: i32): void => {
  if (touchedAt[0] !== 0) {
    return
  }
  const events = b3World_GetContactEvents(world())
  const first = events.beginEvents
  if (events.beginCount < 1 || first === null) {
    return
  }
  // A `b3ContactBeginTouchEvent` opens with its two shape ids, of eight bytes each.
  const ids = readCBytes(first, 16)
  touched[0] = boxAt(ids, 0)
  touched[1] = boxAt(ids, 8)
  touchedAt[0] = at
}

/** Moves the world on by a sixtieth of a second. */
export const step = (): void => {
  b3World_Step(world(), 1 / 60, 4)
  const taken = names[0].steps
  if (taken < 1000000) {
    names[0].steps = taken + 1
  }
  readTouch(names[0].steps)
  if (read()) {
    movedAt[0] = names[0].steps
  }
}
