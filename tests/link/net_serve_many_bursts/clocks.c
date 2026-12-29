/* Counts the clock readings a program makes and says them on stderr as it
 * exits, for tests/run.js: preloaded into the many-bursts server, it says
 * whether a turn reads each clock once or once an answer. */
#define _GNU_SOURCE
#include <dlfcn.h>
#include <stdatomic.h>
#include <stdio.h>
#include <time.h>

static atomic_long wall;
static atomic_long steady;

int clock_gettime(clockid_t clock, struct timespec *ts) {
  static int (*real)(clockid_t, struct timespec *);
  if (!real) real = (int (*)(clockid_t, struct timespec *))dlsym(RTLD_NEXT, "clock_gettime");
  if (clock == CLOCK_REALTIME) atomic_fetch_add(&wall, 1);
  if (clock == CLOCK_MONOTONIC) atomic_fetch_add(&steady, 1);
  return real(clock, ts);
}

__attribute__((destructor)) static void said(void) {
  fprintf(stderr, "clocks: %ld wall, %ld monotonic\n", atomic_load(&wall), atomic_load(&steady));
}
