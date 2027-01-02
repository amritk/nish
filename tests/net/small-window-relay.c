/* A TCP relay with a receive window of a few kilobytes, for the TLS checks in
   tests/suite/net.js: `small-window-relay <port>` prints the port it listens on,
   joins one connection to 127.0.0.1:<port>, copies both directions slowly and
   exits when both have ended. Loopback gives a sender room for a whole write or
   for none of it; this window makes its socket take part of one, which is the
   case those checks are for. Node cannot ask for the window: it has to be set
   before listen and before connect. */
#include <arpa/inet.h>
#include <netinet/in.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/socket.h>
#include <sys/wait.h>
#include <unistd.h>

static int narrow(void) {
  int fd = socket(AF_INET, SOCK_STREAM, 0);
  int size = 4096;
  if (fd < 0 || setsockopt(fd, SOL_SOCKET, SO_RCVBUF, &size, sizeof size) != 0) {
    perror("relay socket");
    exit(1);
  }
  return fd;
}

static int copy(int from, int to) {
  char buf[4096];
  for (;;) {
    ssize_t n = read(from, buf, sizeof buf);
    if (n <= 0) {
      shutdown(to, SHUT_WR);
      return n == 0 ? 0 : 1;
    }
    for (ssize_t at = 0; at < n;) {
      ssize_t k = send(to, buf + at, (size_t)(n - at), MSG_NOSIGNAL);
      if (k <= 0)
        return 1;
      at += k;
    }
    usleep(500);
  }
}

int main(int argc, char **argv) {
  struct sockaddr_in at;
  socklen_t len = sizeof at;
  memset(&at, 0, sizeof at);
  at.sin_family = AF_INET;
  at.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  int listener = narrow();
  if (argc != 2 || bind(listener, (struct sockaddr *)&at, sizeof at) != 0 || listen(listener, 1) != 0 ||
      getsockname(listener, (struct sockaddr *)&at, &len) != 0)
    return 2;
  printf("port %d\n", ntohs(at.sin_port));
  fflush(stdout);
  int near = accept(listener, NULL, NULL);
  int far = narrow();
  at.sin_port = htons((unsigned short)atoi(argv[1]));
  if (near < 0 || connect(far, (struct sockaddr *)&at, sizeof at) != 0)
    return 1;
  pid_t back = fork();
  if (back < 0)
    return 1;
  if (back == 0)
    _exit(copy(far, near));
  int status = copy(near, far);
  int other = 0;
  waitpid(back, &other, 0);
  return status != 0 || other != 0;
}
