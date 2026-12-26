/* Loaded into the program by the `credential-secret-service` section of
   tests/run.js. The first `lstat` of a path that ends in $MOVE_AT first runs
   $MOVE to its end, so a `set` in another process comes between a reader's look
   at the index and its look at the account's file. */
#define _GNU_SOURCE
#include <dlfcn.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>

int lstat(const char *restrict path, struct stat *restrict out) {
  static int moved = 0;
  const char *at = getenv("MOVE_AT");
  const char *command = getenv("MOVE");
  size_t length = strlen(path);
  if (!moved && at != NULL && command != NULL && length >= strlen(at) &&
      strcmp(path + length - strlen(at), at) == 0) {
    moved = 1;
    unsetenv("LD_PRELOAD");
    if (system(command) != 0) abort();
  }
  int (*real)(const char *, struct stat *) = (int (*)(const char *, struct stat *))dlsym(RTLD_NEXT, "lstat");
  return real(path, out);
}
