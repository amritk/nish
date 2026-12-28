/* Preloaded by desktop.mjs to make the disk refuse a save part way, which no
   folder can be set up to do for root. NISH_SAVE_RENAMES, NISH_SAVE_UNLINKS
   and NISH_SAVE_WRITES say how many of the first calls of each kind fail; a
   write counts only when it goes to a regular file, so the program can still
   print. */
#define _GNU_SOURCE
#include <dlfcn.h>
#include <errno.h>
#include <stdlib.h>
#include <sys/stat.h>
#include <unistd.h>

static int refused(const char *name, int *made) {
  const char *most = getenv(name);
  if (most == NULL || *made >= atoi(most)) return 0;
  *made += 1;
  return 1;
}

int rename(const char *from, const char *to) {
  static int made;
  if (refused("NISH_SAVE_RENAMES", &made)) {
    errno = EACCES;
    return -1;
  }
  int (*real)(const char *, const char *) = dlsym(RTLD_NEXT, "rename");
  return real(from, to);
}

int unlink(const char *path) {
  static int made;
  if (refused("NISH_SAVE_UNLINKS", &made)) {
    errno = EACCES;
    return -1;
  }
  int (*real)(const char *) = dlsym(RTLD_NEXT, "unlink");
  return real(path);
}

ssize_t write(int fd, const void *data, size_t length) {
  static int made;
  struct stat st;
  if (fstat(fd, &st) == 0 && S_ISREG(st.st_mode) && refused("NISH_SAVE_WRITES", &made)) {
    errno = ENOSPC;
    return -1;
  }
  ssize_t (*real)(int, const void *, size_t) = dlsym(RTLD_NEXT, "write");
  return real(fd, data, length);
}
