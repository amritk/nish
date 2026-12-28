#include <stdlib.h>

/* A constructor the page's loader has to run, once. The count is volatile, or
 * the compiler works the constructor out and leaves nothing to run. */
static volatile int started;

__attribute__((constructor)) static void start(void) { started = started + 1; }

int starts(void) { return started; }

/* Whether malloc has this many MiB left. The pointer is volatile, or the
 * compiler drops an allocation nothing reads. */
int fits(int mebibytes) {
  void *volatile block = malloc((size_t)mebibytes << 20);
  int got = block != NULL;
  free(block);
  return got;
}
