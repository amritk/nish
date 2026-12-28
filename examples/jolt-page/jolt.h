#ifndef JOLT_PAGE_JOLT_H
#define JOLT_PAGE_JOLT_H

#include <joltc.h>

// The calls of joltc's that a Nish module cannot import as they stand. joltc
// passes a vector as a pointer to a struct, and only the module that declares a
// struct can name it, so these take the numbers. joltc also has a class of its
// own for each kind of shape, and C, unlike Nish, can hand one over as a
// JPH_Shape. `nish c-import` writes build/jolt.ts and build/jolt.c from this
// file.

// A Nish program holds a C pointer in a local and nowhere else, so what a page
// needs from one frame to the next is kept here, on C's side.
static struct {
  JPH_PhysicsSystem *_Nullable system;
  JPH_TempAllocator *_Nullable room;
  JPH_JobSystem *_Nullable jobs;
} jolt_kept;

/**
 * Makes the world every later call is about, in place of any made before: at
 * most `bodies` bodies, `pairs` pairs that may touch and `contacts` that do.
 */
static inline JPH_PhysicsSystem *_Nullable jolt_world(uint32_t bodies, uint32_t pairs, uint32_t contacts,
                                                      JPH_BroadPhaseLayerInterface *_Nonnull layers,
                                                      JPH_ObjectLayerPairFilter *_Nonnull collides,
                                                      JPH_ObjectVsBroadPhaseLayerFilter *_Nonnull meets) {
  if (jolt_kept.system) {
    JPH_PhysicsSystem_Destroy(jolt_kept.system);
  } else {
    // A page has one thread. Jolt runs its jobs where it would wait for them.
    const JobSystemThreadPoolConfig one = {.numThreads = 0};
    jolt_kept.jobs = JPH_JobSystemThreadPool_Create(&one);
    jolt_kept.room = JPH_TempAllocatorImpl_Create(4 * 1024 * 1024);
  }
  const JPH_PhysicsSystemSettings settings = {
      .maxBodies = bodies,
      .maxBodyPairs = pairs,
      .maxContactConstraints = contacts,
      .broadPhaseLayerInterface = layers,
      .objectLayerPairFilter = collides,
      .objectVsBroadPhaseLayerFilter = meets,
  };
  jolt_kept.system = JPH_PhysicsSystem_Create(&settings);
  return jolt_kept.system;
}

/** The bodies of the world, or NULL before there is one. */
static inline JPH_BodyInterface *_Nullable jolt_bodies(void) {
  return jolt_kept.system ? JPH_PhysicsSystem_GetBodyInterface(jolt_kept.system) : NULL;
}

/** Moves the world on by `seconds`. False when there is no world, or Jolt ran out of room for it. */
static inline _Bool jolt_step(float seconds) {
  return jolt_kept.system && JPH_PhysicsSystem_Update(jolt_kept.system, seconds, 1, jolt_kept.room, jolt_kept.jobs) ==
                                 JPH_PhysicsUpdateError_None;
}

static inline JPH_Shape *_Nullable jolt_sphere(float radius) {
  return (JPH_Shape *)JPH_SphereShape_Create(radius);
}

/** A box, by half its size along each axis. */
static inline JPH_Shape *_Nullable jolt_box(float x, float y, float z) {
  const JPH_Vec3 half = {x, y, z};
  return (JPH_Shape *)JPH_BoxShape_Create(&half, JPH_DEFAULT_CONVEX_RADIUS);
}

/** Puts a body with its centre at x, y, z: one that falls, or one that never moves. Answers its id. */
static inline uint32_t jolt_add(JPH_BodyInterface *_Nonnull bodies, const JPH_Shape *_Nonnull shape, _Bool falls,
                                uint32_t layer, float x, float y, float z) {
  const JPH_Vec3 at = {x, y, z};
  const JPH_Quat upright = {0, 0, 0, 1};
  JPH_BodyCreationSettings *settings = JPH_BodyCreationSettings_Create3(
      shape, &at, &upright, falls ? JPH_MotionType_Dynamic : JPH_MotionType_Static, layer);
  const uint32_t id =
      JPH_BodyInterface_CreateAndAddBody(bodies, settings, falls ? JPH_Activation_Activate : JPH_Activation_DontActivate);
  JPH_BodyCreationSettings_Destroy(settings);
  return id;
}

/** Where a body's centre is: x, y and z, into the first three of `at`. */
static inline void jolt_position(JPH_BodyInterface *_Nonnull bodies, uint32_t id, float *_Nonnull at, uint32_t count) {
  JPH_Vec3 centre;
  JPH_BodyInterface_GetCenterOfMassPosition(bodies, id, &centre);
  if (count >= 3) {
    at[0] = centre.x;
    at[1] = centre.y;
    at[2] = centre.z;
  }
}

#endif
