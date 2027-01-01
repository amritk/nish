/* What a page's C is told by the calls that would reach a WASI host. */
#include <errno.h>
#include <sched.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#include <unistd.h>

#define EXPECT(what) \
    if (!(what)) return __LINE__

int host_check(void) {
    EXPECT(printf("%s\n", "dropped") == 8);
    EXPECT(fflush(stdout) == 0);
    EXPECT(fputs("dropped\n", stderr) >= 0);
    EXPECT(write(1, "four", 4) == 4);
    EXPECT(write(7, "four", 4) == -1 && errno == EBADF);
    EXPECT(lseek(1, 0, SEEK_SET) == -1 && errno == ESPIPE);
    EXPECT(close(1) == 0);
    EXPECT(close(7) == -1 && errno == EBADF);
    EXPECT(getenv("HOME") == NULL);
    struct timespec now;
    EXPECT(clock_gettime(CLOCK_MONOTONIC, &now) == -1);
    EXPECT(time(NULL) == 0);
    EXPECT(getentropy(&now, sizeof now) == -1);
    EXPECT(sched_yield() == 0);
    return 0;
}
