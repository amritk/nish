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
  engine.room = JPH_TempAllocatorImpl_Create(4 * 1024 * 1024);
  // A page has one thread. Jolt runs its jobs where it would wait for them.
  const JobSystemThreadPoolConfig one = {.numThreads = 0};
  engine.jobs = JPH_JobSystemThreadPool_Create(&one);
}

bool joltWorld(uint32_t bodies, uint32_t pairs, uint32_t contacts) {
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
  return world != NULL;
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
  return add((JPH_Shape *)JPH_SphereShape_Create(radius), JPH_MotionType_Dynamic, x, y, z);
}

uint32_t joltBox(float size, float x, float y, float z) {
  const JPH_Vec3 half = {size / 2, size / 2, size / 2};
  return add((JPH_Shape *)JPH_BoxShape_Create(&half, JPH_DEFAULT_CONVEX_RADIUS), JPH_MotionType_Dynamic, x, y, z);
}

void joltFloor(float size) {
  const JPH_Vec3 half = {size / 2, 1, size / 2};
  add((JPH_Shape *)JPH_BoxShape_Create(&half, JPH_DEFAULT_CONVEX_RADIUS), JPH_MotionType_Static, 0, -1, 0);
}

void joltOptimize(void) {
  JPH_PhysicsSystem_OptimizeBroadPhase(world);
}

bool joltStep(float seconds) {
  return world &&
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
