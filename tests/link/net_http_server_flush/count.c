/*
 * Counts what the server's own sockets cost, for count.ts: loaded with
 * LD_PRELOAD, it notes each descriptor `accept4` or `accept` gives and prints,
 * as the process exits, how many sends and how many epoll_ctl(EPOLL_CTL_MOD)
 * calls named one. The clients are in the same process and are not counted.
 */
#define _GNU_SOURCE
#include <dlfcn.h>
#include <stdio.h>
#include <sys/epoll.h>
#include <sys/socket.h>
#include <sys/types.h>

#define MAX_FD 65536

static unsigned char served[MAX_FD];
static long sends, changes;

static int note(int fd) {
  if (fd >= 0 && fd < MAX_FD) served[fd] = 1;
  return fd;
}

static int is_served(int fd) { return fd >= 0 && fd < MAX_FD && served[fd]; }

int accept4(int fd, struct sockaddr *addr, socklen_t *len, int flags) {
  static int (*real)(int, struct sockaddr *, socklen_t *, int);
  if (!real) real = (int (*)(int, struct sockaddr *, socklen_t *, int))dlsym(RTLD_NEXT, "accept4");
  return note(real(fd, addr, len, flags));
}

int accept(int fd, struct sockaddr *addr, socklen_t *len) {
  static int (*real)(int, struct sockaddr *, socklen_t *);
  if (!real) real = (int (*)(int, struct sockaddr *, socklen_t *))dlsym(RTLD_NEXT, "accept");
  return note(real(fd, addr, len));
}

ssize_t send(int fd, const void *buf, size_t len, int flags) {
  static ssize_t (*real)(int, const void *, size_t, int);
  if (!real) real = (ssize_t (*)(int, const void *, size_t, int))dlsym(RTLD_NEXT, "send");
  if (is_served(fd)) sends++;
  return real(fd, buf, len, flags);
}

ssize_t sendmsg(int fd, const struct msghdr *msg, int flags) {
  static ssize_t (*real)(int, const struct msghdr *, int);
  if (!real) real = (ssize_t (*)(int, const struct msghdr *, int))dlsym(RTLD_NEXT, "sendmsg");
  if (is_served(fd)) sends++;
  return real(fd, msg, flags);
}

int epoll_ctl(int loop, int op, int fd, struct epoll_event *event) {
  static int (*real)(int, int, int, struct epoll_event *);
  if (!real) real = (int (*)(int, int, int, struct epoll_event *))dlsym(RTLD_NEXT, "epoll_ctl");
  if (op == EPOLL_CTL_MOD && is_served(fd)) changes++;
  return real(loop, op, fd, event);
}

__attribute__((destructor)) static void report(void) {
  fprintf(stderr, "sends=%ld changes=%ld\n", sends, changes);
}
