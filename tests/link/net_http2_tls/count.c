/*
 * Counts a program's monotonic clock reads, for count.ts: loaded with
 * LD_PRELOAD, it prints as the process exits how many clock_gettime calls
 * asked for CLOCK_MONOTONIC. The C library's own reads do not come through
 * here, and the client in the same process reads none.
 */
#define _GNU_SOURCE
#include <dlfcn.h>
#include <stdio.h>
#include <time.h>

static long reads;

int clock_gettime(clockid_t clock, struct timespec *at) {
  static int (*real)(clockid_t, struct timespec *);
  if (!real) real = (int (*)(clockid_t, struct timespec *))dlsym(RTLD_NEXT, "clock_gettime");
  if (clock == CLOCK_MONOTONIC) reads++;
  return real(clock, at);
}

__attribute__((destructor)) static void report(void) { fprintf(stderr, "reads=%ld\n", reads); }
