/* What pcre2.h does: refuses to be read until its includer says which width
 * it wants, then names every function after the answer. `guard.flags.json`
 * gives `-D GUARD_WIDTH=8`. */
#ifndef GUARD_WIDTH
#error GUARD_WIDTH must be defined before including guard.h.
#endif

#define GUARD_JOIN(a, b) a##b
#define GUARD_GLUE(a, b) GUARD_JOIN(a, b)
#define GUARD_NAME(a) GUARD_GLUE(a, GUARD_WIDTH)

/* The width the caller asked for, in bits. */
#define GUARD_BITS (GUARD_WIDTH * 1)

/** Checks one unit. */
int GUARD_NAME(guard_check_)(int unit);
