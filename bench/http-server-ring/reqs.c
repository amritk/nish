/* A fixed-count client for bench/http-server-ring/callgrind.sh: opens C
 * keep-alive connections to 127.0.0.1:<port>, then sends the route of
 * common.h on every connection and reads every answer, in rounds, until N
 * requests have been answered, and exits 0. An answer is counted at <bytes>,
 * the length run.sh measures (the façade's head is of fixed width). The
 * requests are blocking and in lockstep, so the count is exact and the
 * server's work per request does not depend on timing; callgrind.sh runs it
 * at two counts and divides the difference.
 *
 * With `shuffle` as a fifth argument, each round sends and reads the
 * connections in a new random order (a Fisher-Yates shuffle from a fixed
 * xorshift seed, so two runs at different counts share their first rounds'
 * orders): the server then reaches its connections' state out of slot order,
 * as it does under traffic that does not arrive in accept order. Left out,
 * every round goes in connect order.
 *
 *   reqs <port> <conns> <requests> <bytes> [shuffle]
 */
#include "common.h"

#include <arpa/inet.h>
#include <netinet/in.h>
#include <netinet/tcp.h>
#include <sys/socket.h>
#include <unistd.h>

static int send_all(int fd, const char *p, size_t n) {
  while (n > 0) {
    ssize_t k = send(fd, p, n, MSG_NOSIGNAL);
    if (k <= 0) return -1;
    p += k;
    n -= (size_t)k;
  }
  return 0;
}

static int read_answer(int fd, long bytes) {
  static char buf[65536];
  long got = 0;
  while (got < bytes) {
    size_t want = (size_t)(bytes - got) < sizeof buf ? (size_t)(bytes - got) : sizeof buf;
    ssize_t k = recv(fd, buf, want, 0);
    if (k <= 0) return -1;
    got += k;
  }
  return 0;
}

int main(int argc, char **argv) {
  if (argc != 5 && !(argc == 6 && strcmp(argv[5], "shuffle") == 0)) {
    fprintf(stderr, "usage: reqs <port> <conns> <requests> <bytes> [shuffle]\n");
    return 2;
  }
  int shuffle = argc == 6;
  unsigned long long seed = 88172645463325252ULL;
  int port = atoi(argv[1]);
  long conns = atol(argv[2]), total = atol(argv[3]), bytes = atol(argv[4]);
  if (port <= 0 || conns <= 0 || total < 0 || bytes <= 0) return 2;
  (void)raise_nofile();
  int *fds = malloc((size_t)conns * sizeof *fds);
  if (!fds) return 1;
  struct sockaddr_in a;
  memset(&a, 0, sizeof a);
  a.sin_family = AF_INET;
  a.sin_port = htons((uint16_t)port);
  a.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  for (long i = 0; i < conns; i++) {
    fds[i] = socket(AF_INET, SOCK_STREAM, 0);
    int one = 1;
    if (fds[i] < 0 || setsockopt(fds[i], IPPROTO_TCP, TCP_NODELAY, &one, sizeof one) != 0 ||
        connect(fds[i], (struct sockaddr *)&a, sizeof a) != 0) {
      perror("reqs: connect");
      return 1;
    }
  }
  long done = 0;
  while (done < total) {
    long n = total - done < conns ? total - done : conns;
    for (long i = conns - 1; shuffle && i > 0; i--) {
      seed ^= seed << 13;
      seed ^= seed >> 7;
      seed ^= seed << 17;
      long j = (long)(seed % (unsigned long long)(i + 1));
      int t = fds[i];
      fds[i] = fds[j];
      fds[j] = t;
    }
    for (long i = 0; i < n; i++)
      if (send_all(fds[i], REQUEST, REQUEST_LEN) != 0) {
        perror("reqs: send");
        return 1;
      }
    for (long i = 0; i < n; i++)
      if (read_answer(fds[i], bytes) != 0) {
        fprintf(stderr, "reqs: connection %ld ended after %ld answers\n", i, done);
        return 1;
      }
    done += n;
  }
  for (long i = 0; i < conns; i++) close(fds[i]);
  free(fds);
  return 0;
}
