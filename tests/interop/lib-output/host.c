/* The C host of tests/run.js's `interop-lib` section. `argv[1]` picks what it
   does after nish_init; the hook writes what it was given to stdout as
   `hook <length> [<first 40 bytes>]`, so a run's stdout is the host's side and
   its stderr the runtime's. */
#include "lib.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int again;

static void hook(const char *msg, size_t len) {
  printf("hook %zu [%.*s]\n", len, (int)(len < 40 ? len : 40), msg);
  fflush(stdout);
  /* Forbidden by nish.h: here to show that the hook is not entered twice. */
  if (again) boom(nish_str_new("again", 5));
}

int main(int argc, char **argv) {
  const char *mode = argc > 1 ? argv[1] : "";
  nish_set_panic_hook(hook);
  nish_init(NISH_LIB_THREADS, NISH_LIB_ABI + (strcmp(mode, "abi") == 0));
  nish_str *name = trimmed(nish_str_new("  nish", 6));
  printf("%d %.*s\n", (int)quad(3), (int)name->len, name->data);
  fflush(stdout);
  if (strcmp(mode, "unset") == 0) nish_set_panic_hook(NULL);
  again = strcmp(mode, "again") == 0;
  if (strcmp(mode, "index") == 0) {
    int32_t cells[2] = {1, 2};
    nish_array xs = {2, 2, (char *)cells};
    at(&xs, 7);
  }
  if (strcmp(mode, "expect") == 0) {
    char why[2000];
    memset(why, 'a', sizeof why);
    expected(nish_str_new(why, sizeof why));
  }
  if (*mode) boom(nish_str_new("bang", 4));
  return 0;
}
