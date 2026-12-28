// The page's own half of jolt.h, over joltc, which is the C interface to Jolt.
// A Nish program holds a C pointer in a local and nowhere else, so what a page
// needs from one frame to the next is kept here.
#include "jolt.h"
#include <joltc.h>

// What never moves, and what does. Two still bodies are never tested against each other.
enum { STILL, MOVING, LAYERS };

static struct {
  JPH_BroadPhaseLayerInterface *layers;
  JPH_ObjectLayerPairFilter *collides;
  JPH_ObjectVsBroadPhaseLayerFilter *meets;
  JPH_TempAllocator *room;
  JPH_JobSystem *jobs;
} engine;

static JPH_PhysicsSystem *world;

/** Sets up what every world shares, once. The order is Jolt's own: each needs the one before. */
static void set_up(void) {
  JPH_RegisterDefaultAllocator();
  JPH_CreateFactory();
  JPH_RegisterTypes();
  engine.layers = JPH_BroadPhaseLayerInterfaceTable_Create(LAYERS, LAYERS);
  JPH_BroadPhaseLayerInterfaceTable_MapObjectToBroadPhaseLayer(engine.layers, STILL, STILL);
  JPH_BroadPhaseLayerInterfaceTable_MapObjectToBroadPhaseLayer(engine.layers, MOVING, MOVING);
  engine.collides = JPH_ObjectLayerPairFilterTable_Create(LAYERS);
  JPH_ObjectLayerPairFilterTable_EnableCollision(engine.collides, STILL, MOVING);
  JPH_ObjectLayerPairFilterTable_EnableCollision(engine.collides, MOVING, MOVING);
  engine.meets = JPH_ObjectVsBroadPhaseLayerFilterTable_Create(engine.layers, LAYERS, engine.collides, LAYERS);
  // Jolt takes 500 bytes of this for each contact a world is made for, whether or
  // not it is used, and ends the page when they do not fit. JOLT_MOST of them do.
  engine.room = JPH_TempAllocatorImpl_Create(4 * 1024 * 1024);
  // Built for wasm, Jolt starts no threads: it runs its jobs where it would wait for them.
  engine.jobs = JPH_JobSystemThreadPool_Create(NULL);
}

/** Whether a world can be made for so many. joltc takes 0 to mean a large number of its own. */
static bool fits(uint32_t count) {
  return count > 0 && count <= JOLT_MOST;
}

bool joltWorld(uint32_t bodies, uint32_t pairs, uint32_t contacts) {
  if (!fits(bodies) || !fits(pairs) || !fits(contacts)) {
    return false;
  }
  if (!engine.jobs) {
    set_up();
  }
  JPH_PhysicsSystem_Destroy(world);
  const JPH_PhysicsSystemSettings settings = {
      .maxBodies = bodies,
      .maxBodyPairs = pairs,
      .maxContactConstraints = contacts,
      .broadPhaseLayerInterface = engine.layers,
      .objectLayerPairFilter = engine.collides,
      .objectVsBroadPhaseLayerFilter = engine.meets,
  };
  world = JPH_PhysicsSystem_Create(&settings);
  return true;
}

// The ranges jolt.h states. Jolt is made for bodies of about these sizes, and a box
// with an edge under 0.1 has no room for the rounding of its corners.
static const float smallest = 0.1f;
static const float largest = 2000;
static const float farthest = 5000;

/** Whether a body can be this far across. NaN is in no range, so it is refused here and below. */
static bool sized(float across) {
  return across >= smallest && across <= largest;
}

static bool near(float along) {
  return along >= -farthest && along <= farthest;
}

/** Whether a body can start here. Jolt takes any number, and answers NaN for where the body is later. */
static bool placed(float x, float y, float z) {
  return near(x) && near(y) && near(z);
}

/** Puts a body in the world and lets go of its shape, which the body holds from then on. */
static uint32_t add(JPH_Shape *shape, JPH_MotionType motion, float x, float y, float z) {
  const bool falls = motion == JPH_MotionType_Dynamic;
  const JPH_Vec3 at = {x, y, z};
  const JPH_Quat upright = {0, 0, 0, 1};
  JPH_BodyCreationSettings *settings =
      JPH_BodyCreationSettings_Create3(shape, &at, &upright, motion, falls ? MOVING : STILL);
  const uint32_t id = JPH_BodyInterface_CreateAndAddBody(JPH_PhysicsSystem_GetBodyInterface(world), settings,
                                                        falls ? JPH_Activation_Activate : JPH_Activation_DontActivate);
  JPH_BodyCreationSettings_Destroy(settings);
  JPH_Shape_Destroy(shape);
  return id;
}

uint32_t joltBall(float radius, float x, float y, float z) {
  if (!sized(radius * 2) || !placed(x, y, z)) {
    return JOLT_NO_BODY;
  }
  return add((JPH_Shape *)JPH_SphereShape_Create(radius), JPH_MotionType_Dynamic, x, y, z);
}

uint32_t joltBox(float size, float x, float y, float z) {
  if (!sized(size) || !placed(x, y, z)) {
    return JOLT_NO_BODY;
  }
  const JPH_Vec3 half = {size / 2, size / 2, size / 2};
  return add((JPH_Shape *)JPH_BoxShape_Create(&half, JPH_DEFAULT_CONVEX_RADIUS), JPH_MotionType_Dynamic, x, y, z);
}

uint32_t joltFloor(float size) {
  if (!sized(size)) {
    return JOLT_NO_BODY;
  }
  const JPH_Vec3 half = {size / 2, 1, size / 2};
  return add((JPH_Shape *)JPH_BoxShape_Create(&half, JPH_DEFAULT_CONVEX_RADIUS), JPH_MotionType_Static, 0, -1, 0);
}

void joltOptimize(void) {
  JPH_PhysicsSystem_OptimizeBroadPhase(world);
}

bool joltStep(float seconds) {
  return world && seconds > 0 && seconds <= 1 &&
         JPH_PhysicsSystem_Update(world, seconds, 1, engine.room, engine.jobs) == JPH_PhysicsUpdateError_None;
}

bool joltAwake(uint32_t id) {
  return world && JPH_BodyInterface_IsActive(JPH_PhysicsSystem_GetBodyInterface(world), id);
}

void joltCentre(uint32_t id, float *at, uint32_t count) {
  JPH_Vec3 centre;
  JPH_BodyInterface_GetCenterOfMassPosition(JPH_PhysicsSystem_GetBodyInterface(world), id, &centre);
  if (count >= 3) {
    at[0] = centre.x;
    at[1] = centre.y;
    at[2] = centre.z;
  }
}
