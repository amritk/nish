/*
 * What a program does with the monotonic clock, for count.ts: loaded with
 * LD_PRELOAD, it prints as the process exits how many clock_gettime calls
 * asked for CLOCK_MONOTONIC, and the timeout of the last epoll_wait that
 * directly followed a send, or -2 for none. With SEND_MS set, that clock moves
 * on by so many milliseconds in each send, as if the send had taken them, so
 * the timeout shows whether it was measured before the send or after. The C
 * library's own reads do not come through here, and the client in the same
 * process reads none.
 */
#define _GNU_SOURCE
#include <dlfcn.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/epoll.h>
#include <sys/socket.h>
#include <time.h>

static long reads;
static long ahead;
static int wait = -2;
static int sent;

static void took(ssize_t n) {
  const char *ms = getenv("SEND_MS");
  if (n < 0) return;
  sent = 1;
  if (ms) ahead += atol(ms);
}

int clock_gettime(clockid_t clock, struct timespec *at) {
  static int (*real)(clockid_t, struct timespec *);
  if (!real) real = (int (*)(clockid_t, struct timespec *))dlsym(RTLD_NEXT, "clock_gettime");
  int result = real(clock, at);
  if (clock == CLOCK_MONOTONIC && result == 0) {
    reads++;
    long nanos = at->tv_nsec + ahead % 1000 * 1000000;
    at->tv_sec += ahead / 1000 + nanos / 1000000000;
    at->tv_nsec = nanos % 1000000000;
  }
  return result;
}

ssize_t send(int fd, const void *bytes, size_t n, int flags) {
  static ssize_t (*real)(int, const void *, size_t, int);
  if (!real) real = (ssize_t (*)(int, const void *, size_t, int))dlsym(RTLD_NEXT, "send");
  ssize_t result = real(fd, bytes, n, flags);
  took(result);
  return result;
}

ssize_t sendmsg(int fd, const struct msghdr *message, int flags) {
  static ssize_t (*real)(int, const struct msghdr *, int);
  if (!real) real = (ssize_t (*)(int, const struct msghdr *, int))dlsym(RTLD_NEXT, "sendmsg");
  ssize_t result = real(fd, message, flags);
  took(result);
  return result;
}

int epoll_wait(int loop, struct epoll_event *events, int room, int timeout) {
  static int (*real)(int, struct epoll_event *, int, int);
  if (!real) real = (int (*)(int, struct epoll_event *, int, int))dlsym(RTLD_NEXT, "epoll_wait");
  if (sent) wait = timeout;
  sent = 0;
  return real(loop, events, room, timeout);
}

__attribute__((destructor)) static void report(void) { fprintf(stderr, "reads=%ld wait=%d\n", reads, wait); }
