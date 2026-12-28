#ifndef JOLT_PAGE_JOLT_H
#define JOLT_PAGE_JOLT_H

#include <stdbool.h>
#include <stdint.h>

// The part of Jolt the page uses, in terms a Nish program can hold: numbers, and
// an id for each body. jolt.c is the other side of it, and `nish c-import` writes
// jolt.ts from this file.

/** The most of anything joltWorld takes. */
#define JOLT_MOST 4096u

/** The id a body has when the world was full and it was not put in. */
#define JOLT_NO_BODY 0xffffffffu

/**
 * Makes an empty world, in place of any made before: at most `bodies` bodies, and
 * room for about `pairs` pairs near enough to touch and `contacts` that do. False
 * when one of them is 0 or more than JOLT_MOST, and any world made before is then
 * left as it was. Until there is a world, only joltStep and joltAwake may be
 * called: every other function here ends the page.
 */
bool joltWorld(uint32_t bodies, uint32_t pairs, uint32_t contacts);

/** Puts a ball that falls into the world with its centre at x, y, z. Answers its id, or JOLT_NO_BODY. */
uint32_t joltBall(float radius, float x, float y, float z);

/** Puts a box that falls into the world, `size` along each edge, as joltBall does. */
uint32_t joltBox(float size, float x, float y, float z);

/** Puts in a floor that never moves, `size` along each side, with its top at y = 0. Answers as joltBall does. */
uint32_t joltFloor(float size);

/** Sorts what is in the world for faster searches. Worth calling once, after many bodies go in. */
void joltOptimize(void);

/**
 * Moves the world on by `seconds`. False when there is no world, or when Jolt ran
 * out of room for what touches, which leaves some bodies unheld. That is no exact
 * count: Jolt shares the room and sets it aside in blocks, so it can end a little
 * before the numbers the world was made for, or well after them.
 */
bool joltStep(float seconds);

/** Whether a body still moves. Jolt puts a body to sleep once it has come to rest. */
bool joltAwake(uint32_t id);

/** Where a body's centre is: x, y and z, into the first three of `at`. */
void joltCentre(uint32_t id, float *_Nonnull at, uint32_t count);

#endif
