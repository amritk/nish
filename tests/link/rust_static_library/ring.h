/* Written by cbindgen 0.29.4 from rust/ring.rs. Do not edit; regenerate it. */

#ifndef RING_H
#define RING_H

#include <stddef.h>
#include <stdint.h>

/**
 * The last `capacity` numbers pushed.
 */
typedef struct Ring Ring;

/**
 * An empty ring, or null when `capacity` is 0.
 */
struct Ring *ring_new(uint32_t capacity) __attribute__((ownership_returns(ring_free)));

/**
 * Closes a ring.
 *
 * # Safety
 * `ring` came from `ring_new` and is not used again.
 */
void ring_free(struct Ring *ring) __attribute__((ownership_takes(ring_free, 1)));

/**
 * Adds every one of `items`, and says how many the ring now holds.
 *
 * # Safety
 * `ring` is live, and `items` points at `count` numbers.
 */
uint32_t ring_push(struct Ring *ring, const int32_t *items, size_t count);

/**
 * The sum of what the ring holds.
 */
int64_t ring_sum(const struct Ring *ring);

/**
 * How many letters `text` has, or -1 when it is not UTF-8.
 *
 * # Safety
 * `text` is a NUL-terminated string.
 */
int32_t letters(const char *text);

#endif  /* RING_H */

uint32_t ring_push(struct Ring *ring,
                   const int32_t *items __attribute__((annotate("nish:count(count)"))),
                   size_t count);
