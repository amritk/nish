#ifndef UMBRELLA_BASE_H
#define UMBRELLA_BASE_H

/** How many bytes a check takes at most. */
#define BASE_CHECK_MAX 64

/** What a call answers. */
typedef enum {
  /** It worked. */
  BASE_OK = 0,
  BASE_END = 1
} base_code;

/** Runs one step. */
base_code base_step(int n);

extern int base_global;

/* The first declaration of a function more.h documents. */
int base_twice(int n);

#endif
