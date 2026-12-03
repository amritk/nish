/* The `net_ring` section's LD_PRELOAD for `batch.ts signal` (NURING-45):
 * forwards every poll(2) and exits 6 on a timeout below -1. poll(2) takes
 * any negative timeout as no bound, and the runtime only ever means -1, so a
 * lower one is a slice that wrapped: `nr_batch` once summed an int
 * `max_wait_ms + 7`, which overflows for a `maxWaitMs` past INT32_MAX - 7. */
#define _GNU_SOURCE
#include <dlfcn.h>
#include <poll.h>
#include <stdio.h>
#include <unistd.h>

int poll(struct pollfd *fds, nfds_t n, int timeout) {
  static int (*real)(struct pollfd *, nfds_t, int);
  if (timeout < -1) {
    char line[64];
    int k = snprintf(line, sizeof line, "poll(2) was handed a timeout of %d\n", timeout);
    if (k > 0) (void)!write(2, line, (size_t)k);
    _exit(6);
  }
  if (!real) real = (int (*)(struct pollfd *, nfds_t, int))dlsym(RTLD_NEXT, "poll");
  return real(fds, n, timeout);
}
