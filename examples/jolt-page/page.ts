// A ball and sixteen boxes dropped on a floor, simulated by Jolt. The page calls
// `start` once and `step` once a frame, then reads where everything is from
// `places`.
import {
  JPH_BodyInterface_IsActive,
  JPH_BroadPhaseLayerInterfaceTable_Create,
  JPH_BroadPhaseLayerInterfaceTable_MapObjectToBroadPhaseLayer,
  JPH_CreateFactory,
  JPH_ObjectLayerPairFilterTable_Create,
  JPH_ObjectLayerPairFilterTable_EnableCollision,
  JPH_ObjectVsBroadPhaseLayerFilterTable_Create,
  JPH_PhysicsSystem_OptimizeBroadPhase,
  JPH_RegisterDefaultAllocator,
  JPH_RegisterTypes,
  JPH_Shape_Destroy,
  jolt_add_inline,
  jolt_bodies_inline,
  jolt_box_inline,
  jolt_position_inline,
  jolt_sphere_inline,
  jolt_step_inline,
  jolt_world_inline,
} from "./build/jolt"

/** The ball and its sixteen boxes. */
const BODIES: i32 = 17

/** What never moves, and what does. Two still bodies are never tested against each other. */
const STILL: u32 = 0
const MOVING: u32 = 1

/** Where each body's centre is: x, y and z, the ball's first. */
export const places = new Float32Array(51)

/** Jolt's name for each body, in the order of `places`. */
const ids: u32[] = new Array<u32>(17)

/** Whether Jolt itself is set up, which it is once, however many worlds follow. */
const ready: u8[] = new Array<u8>(1)

const setUp = (): void => {
  if (ready[0] === 0) {
    // The order is Jolt's own: each needs the one before.
    JPH_RegisterDefaultAllocator()
    JPH_CreateFactory()
    JPH_RegisterTypes()
    ready[0] = 1
  }
}

/** Copies every body's centre out of Jolt, where the page can read it. */
const read = (): void => {
  const bodies = jolt_bodies_inline()
  if (bodies === null) {
    return
  }
  // Module storage is not lent to C, so each centre comes through an array of
  // this call's own.
  const centre: f32[] = [0, 0, 0]
  for (let i = 0; i < BODIES; i++) {
    jolt_position_inline(bodies, ids[i], centre, toU32(centre.length))
    for (let axis = 0; axis < 3 && axis < centre.length; axis++) {
      places[i * 3 + axis] = centre[axis]
    }
  }
}

/** Makes the world, or makes it again. False when there is no memory for it. */
export const start = (): boolean => {
  setUp()
  const layers = JPH_BroadPhaseLayerInterfaceTable_Create(2, 2)
  const collides = JPH_ObjectLayerPairFilterTable_Create(2)
  if (layers === null || collides === null) {
    return false
  }
  JPH_BroadPhaseLayerInterfaceTable_MapObjectToBroadPhaseLayer(layers, STILL, 0)
  JPH_BroadPhaseLayerInterfaceTable_MapObjectToBroadPhaseLayer(layers, MOVING, 1)
  JPH_ObjectLayerPairFilterTable_EnableCollision(collides, STILL, MOVING)
  JPH_ObjectLayerPairFilterTable_EnableCollision(collides, MOVING, MOVING)
  const meets = JPH_ObjectVsBroadPhaseLayerFilterTable_Create(layers, 2, collides, 2)
  if (meets === null) {
    return false
  }
  const world = jolt_world_inline(64, 1024, 1024, layers, collides, meets)
  const bodies = jolt_bodies_inline()
  const floor = jolt_box_inline(20, 1, 20)
  const ball = jolt_sphere_inline(0.5)
  const box = jolt_box_inline(0.5, 0.5, 0.5)
  if (world === null || bodies === null || floor === null || ball === null || box === null) {
    return false
  }

  // The floor's top is at y = 0. Four rows of four boxes fall on it, and the
  // ball on them, near where four corners meet, which is where it settles.
  jolt_add_inline(bodies, floor, false, STILL, 0, -1, 0)
  ids[0] = jolt_add_inline(bodies, ball, true, MOVING, 0.2, 10, 0.1)
  for (let i = 0; i < 16; i++) {
    const across = toF32(i % 4) * 1.2 - 1.8
    const along = toF32(i / 4) * 1.2 - 1.8
    ids[i + 1] = jolt_add_inline(bodies, box, true, MOVING, across, 2, along)
  }
  // The bodies hold their shapes now, so these let go of them.
  JPH_Shape_Destroy(floor)
  JPH_Shape_Destroy(ball)
  JPH_Shape_Destroy(box)
  JPH_PhysicsSystem_OptimizeBroadPhase(world)
  read()
  return true
}

/** Moves the world on by a sixtieth of a second. False when Jolt could not. */
export const step = (): boolean => {
  if (!jolt_step_inline(1 / 60)) {
    return false
  }
  read()
  return true
}

/** Whether the ball still moves. Jolt puts a body to sleep once it has come to rest. */
export const rolling = (): boolean => {
  const bodies = jolt_bodies_inline()
  return bodies !== null && JPH_BodyInterface_IsActive(bodies, ids[0])
}
