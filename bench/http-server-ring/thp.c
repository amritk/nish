/* thp MODE PROGRAM [ARG...]: runs PROGRAM with this process's transparent
 * huge pages as a machine whose /sys/kernel/mm/transparent_hugepage/enabled
 * says MODE, whatever this machine's says, so run.sh's --thp can time a
 * server as an Ubuntu 24.04 box (`madvise`) or a box with THP off (`never`)
 * runs it, on a desktop set to `always`. PR_SET_THP_DISABLE is the process's
 * own setting, kept across fork and exec; nothing system-wide changes.
 *
 *   never    PR_SET_THP_DISABLE: no huge page anywhere, advised or not.
 *   madvise  PR_SET_THP_DISABLE with PR_THP_DISABLE_EXCEPT_ADVISED (Linux
 *            6.18): huge pages only in ranges advised MADV_HUGEPAGE, as
 *            `madvise` gives. An older kernel refuses it, and thp says so.
 *   system   the machine's own mode, unchanged. */
#include <errno.h>
#include <stdio.h>
#include <string.h>
#include <sys/prctl.h>
#include <unistd.h>

#ifndef PR_SET_THP_DISABLE
#define PR_SET_THP_DISABLE 41
#endif
#ifndef PR_THP_DISABLE_EXCEPT_ADVISED
#define PR_THP_DISABLE_EXCEPT_ADVISED (1 << 1)
#endif

int main(int argc, char **argv) {
  if (argc < 3) {
    fprintf(stderr, "usage: thp never|madvise|system PROGRAM [ARG...]\n");
    return 2;
  }
  int rc = 0;
  if (strcmp(argv[1], "never") == 0) {
    rc = prctl(PR_SET_THP_DISABLE, 1, 0, 0, 0);
  } else if (strcmp(argv[1], "madvise") == 0) {
    rc = prctl(PR_SET_THP_DISABLE, 1, PR_THP_DISABLE_EXCEPT_ADVISED, 0, 0);
  } else if (strcmp(argv[1], "system") != 0) {
    fprintf(stderr, "thp: unknown mode %s\n", argv[1]);
    return 2;
  }
  if (rc != 0) {
    fprintf(stderr, "thp: PR_SET_THP_DISABLE for %s: %s\n", argv[1], strerror(errno));
    return 1;
  }
  execvp(argv[2], argv + 2);
  fprintf(stderr, "thp: %s: %s\n", argv[2], strerror(errno));
  return 127;
}
