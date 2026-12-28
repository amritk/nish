#ifndef JOLT_PAGE_JOLT_H
#define JOLT_PAGE_JOLT_H

#include <stdbool.h>
#include <stdint.h>

// The part of Jolt the page uses, in terms a Nish program can hold: numbers, and
// an id for each body. jolt.c is the other side of it, and `nish c-import` writes
// jolt.ts from this file.

/** The most bodies, pairs or contacts a world may be made for. */
#define JOLT_MOST 4096u

/** The id a body has when the world was full and it was not put in. */
#define JOLT_NO_BODY 0xffffffffu

/**
 * Makes an empty world, in place of any made before: at most `bodies` bodies,
 * `pairs` pairs that may touch and `contacts` that do. False when one of them is
 * 0 or more than JOLT_MOST, and any world made before is then left as it was.
 * No body can be put in, and no joltOptimize called, before the first world.
 */
bool joltWorld(uint32_t bodies, uint32_t pairs, uint32_t contacts);

/** Puts a ball that falls into the world with its centre at x, y, z. Answers its id, or JOLT_NO_BODY. */
uint32_t joltBall(float radius, float x, float y, float z);

/** Puts a box that falls into the world, `size` along each edge, as joltBall does. */
uint32_t joltBox(float size, float x, float y, float z);

/** Puts in a floor that never moves, `size` along each side, with its top at y = 0. */
uint32_t joltFloor(float size);

/** Sorts what is in the world for faster searches. Worth calling once, after many bodies go in. */
void joltOptimize(void);

/**
 * Moves the world on by `seconds`. False when there is no world, or when more
 * bodies touch than it was made for, which leaves some of them unheld. Jolt sets
 * room aside in blocks, so make a world for a few more than will ever touch.
 */
bool joltStep(float seconds);

/** Whether a body still moves. Jolt puts a body to sleep once it has come to rest. */
bool joltAwake(uint32_t id);

/** Where a body's centre is: x, y and z, into the first three of `at`. */
void joltCentre(uint32_t id, float *_Nonnull at, uint32_t count);

#endif
