#ifndef VISITS_H
#define VISITS_H
#include <stddef.h>

/** The library's version, a C array. */
extern const char visits_version[];
extern int visits_weights[3];

/** Sorts `count` elements in place; `compare` runs only while the call does. */
void visits_sort(void *_Nonnull base, size_t count, size_t size,
                 int (*_Nonnull compare)(const void *_Nonnull, const void *_Nonnull));

/** Calls `f` once per weight and gives the sum of its answers, or -1 for a null `f`. */
int visits_each(int (*_Nullable f)(void *_Nullable ctx, int weight), void *_Nullable ctx);

#endif
