/* A copy of bench/fd-limit/loadgen.c for bench/http-server-ring (WP71 S3),
 * changed in four places: the request is `GET /baseline11?a=1&b=2`
 * (common.h here), a response is counted at the -b <bytes> run.sh measures
 * instead of a fixed 129, the line gains `mean_ms`, the mean of the
 * window's latencies, summed exactly rather than read from the histogram,
 * and -B <body bytes> sends `POST /baseline11?a=1&b=2` with a body of that
 * many '0' digits instead, an upload that fills more than one of the
 * server's receive buffers (the ring's ENOBUFS load). With -B each socket's
 * send buffer is set to hold a whole request, so a send to a connection with
 * nothing outstanding goes whole, and a connection whose buffer the kernel
 * caps below that (net.core.wmem_max) is refused at connect with EMSGSIZE;
 * a send that still went short counts in send_failed. -U sends the first server pid SIGUSR1 as the window opens
 * and again as it closes, so a ring server run with NISH_URING_STATS=1 prints
 * its counters at both edges (SIGUSR1 ends a server that does not catch it).
 *
 * -k <connects/s> adds a connection burst before the steady window (burst.sh):
 * the C connections are opened at that fixed total rate rather than all at
 * once, each sending one request the moment it is up and then idling on
 * keep-alive, as a client of a ramp does. Each child then holds at most
 * BURST_PER_CHILD of them, so its source address keeps a short ephemeral port
 * search. The burst is its own window and prints its own `phase=burst` line,
 * per accepted connection: the server's CPU (srv_us, split into
 * srv_user_us and srv_sys_us) and minor faults (minflt_conn), the server
 * CPU's busy and softirq time (cpu_us, cpu_softirq_us, with -C <cpu> naming
 * that CPU), the box's busy time (box_us), the listener's accept queue
 * sampled every 10 ms through sock_diag (q_max, q_mean and its limit
 * q_limit), the netns's ListenOverflows and ListenDrops over the burst, the
 * connect-to-first-answer latency, and gen_lag_ms, the furthest a child fell
 * behind its schedule (a burst whose generator lags is paced by the
 * generator, not the server). The steady line then gains minflt_req,
 * cpu_us and cpu_softirq_us, per request. With LOADGEN_PERF naming a perf
 * binary and LOADGEN_PERF_OUT a path prefix, each window also runs
 * `perf stat` on the server pids into <prefix>.burst and <prefix>.steady
 * (csv): task-clock, faults, context switches, io_uring_enter calls,
 * io_uring completions, task-work runs and accept SQEs submitted, or the
 * events LOADGEN_PERF_EVENTS lists instead; with LOADGEN_PERF_RECORD set
 * too, `perf record` samples those events into the same path (run.sh
 * --perf: user-space events, which need no tracepoint permission).
 * What follows is the original's description.
 *
 * The load generator for the descriptor-limit prototypes. It opens C keep-alive
 * connections to 127.0.0.1:<port> from P child processes, each bound to its
 * own loopback source address (127.0.0.10, .11, ...) so that no
 * source/destination pair runs out of ephemeral ports, and each holding fewer
 * descriptors than its own RLIMIT_NOFILE. Once every connection is up it sends
 * requests at a fixed total rate, round-robin over the connections that have
 * no request outstanding: a fixed rate keeps the offered load the same for
 * both designs at every C, so their CPU per request compares like for like.
 *
 * With -t <think s> it runs closed-loop instead: each connection sends its
 * next request <think s> after its last response, the first requests spread
 * evenly over the first <think s>, so the offered rate is about C / think and
 * a slow server sees fewer requests, as a keep-alive client with think time
 * would send. -r is ignored then.
 *
 * Then it measures the server: the user and system time of the pids it is
 * given (/proc/<pid>/stat), their RSS and PSS, their descriptor tables, and
 * the box's non-idle CPU (/proc/stat), over a window after a warm-up, and
 * prints one `key=value` line. The same window gives the latency
 * percentiles: every request sent inside it is timed from its send to the
 * last byte of its response as this process sees them, so the time includes
 * the client's own scheduling (P children on the load CPUs) and one clock
 * read per epoll_wait batch of up to 1,024 events; it goes into a
 * log-linear histogram (32 buckets an
 * octave, so a percentile reads within about 3%), and the run waits up to
 * 2 s past the window for the window's last answers. `lat_lost` counts the
 * window's requests still unanswered then (the window closes before the
 * last /proc reads, so a request sent during them is outside it); they are not in the histogram or the mean's sum, so
 * a nonzero count makes every percentile and the mean a lower bound, and with no answer
 * at all they print n/a. win_lo and win_hi bound the window, CLOCK_MONOTONIC
 * seconds. `send_failed` counts sends that
 * failed or went short and `closed` the connections that closed or failed
 * after the load began. A closed connection sends nothing more. With -t a
 * connection whose send failed sends nothing more either, so a nonzero count
 * means the run offered less than C / think; without -t it stays idle and is
 * picked again, and a short send leaves a partial request on it. With -t, -w must be at
 * least the think time, so the window opens after the spread first requests.
 * The connect burst is outside the window: it starts after every connection
 * is up and the warm-up has run.
 *
 * With -i <idle s> the run then holds every connection open and sends nothing
 * more for <idle s>, and reads the servers' RSS and PSS and the box's Slab and
 * TCP buffer pages again, as idle_rss_kb, idle_pss_kb, idle_slab_kb and
 * idle_tcp_pages, beside the same reads taken before the first connect
 * (base_rss_kb, base_pss_kb, base_slab_kb, base_tcp_pages): their difference
 * over C is what an idle keep-alive connection holds once its last answer is
 * out. Slab and TCP pages are the box's, so they count both ends of every
 * loopback connection.
 *
 * With -s it sends each server pid SIGUSR1 just after each window edge is
 * set, so a server run with NISH_URING_STATS=1 prints its ring counters
 * (`uring-stats signal ... enters=`) at both edges, and their difference is
 * the window's io_uring_enter calls (run.sh divides it by the answers).
 *
 * Usage: loadgen -c <conns> -r <req/s> -p <port> -w <warmup s> -d <seconds>
 *                -n <server pid,pid,...> [-t <think s>] [-P <client processes>]
 *                [-l <label>] [-i <idle s>] [-s] [-B <body bytes>] [-U]
 *                [-k <connects/s>] [-C <server cpu>] -b <response bytes> */
#define _GNU_SOURCE
#include "common.h"

#include <arpa/inet.h>
#include <errno.h>
#include <fcntl.h>
#include <netinet/in.h>
#include <signal.h>
#include <stdint.h>
#include <linux/inet_diag.h>
#include <linux/netlink.h>
#include <linux/sock_diag.h>
#include <sys/epoll.h>
#include <sys/mman.h>
#include <sys/socket.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>

#define MAX_CHILD 256
#define MAX_PIDS 64
#define PER_CHILD_MAX 19000
/* A burst's connects from one source address slow down as its ephemeral
 * ports fill (each connect searches them for a free one), so a burst child
 * opens at most this many: the generator, not the server, would set the
 * pace and the latency otherwise. */
#define BURST_PER_CHILD 4000
#define INFLIGHT_CONNECTS 512
/* The latency histogram: microseconds below 64 one bucket each, then 32
 * buckets an octave up to 2^40 µs. */
#define LAT_SUB 32
#define LAT_BUCKETS (64 + (40 - 6) * LAT_SUB)

struct shared {
  volatile int go, stop, pause, burst_go;
  /* -k: each child is set up and waiting for burst_go. */
  volatile int armed[MAX_CHILD];
  /* The measured window, CLOCK_MONOTONIC seconds: a request sent in
   * [win_lo, win_hi) is timed. win_hi is 0 while the window is open. */
  volatile double win_lo, win_hi;
  volatile long established[MAX_CHILD], failed[MAX_CHILD], ready[MAX_CHILD];
  volatile long responses[MAX_CHILD], sent[MAX_CHILD], starved[MAX_CHILD];
  volatile long win_sent[MAX_CHILD], win_answered[MAX_CHILD];
  /* Sends that failed or went short, and connections the server closed or
   * that failed, after go: either leaves a connection that sends no more. */
  volatile long send_failed[MAX_CHILD], closed[MAX_CHILD];
  volatile long lat[MAX_CHILD][LAT_BUCKETS];
  /* Each child's window latencies summed, in microseconds: the mean's numerator. */
  volatile double lat_sum[MAX_CHILD];
  volatile double lag[MAX_CHILD]; /* a burst child's worst lag behind its connect schedule, s */
};

static struct shared *sh;
/* The bytes of one response, from -b. */
static long response_len;
/* The request every send writes: common.h's GET, or with -B a POST with a body. */
static const char *request = REQUEST;
static size_t request_len = REQUEST_LEN;

static double now(void) {
  struct timespec ts;
  clock_gettime(CLOCK_MONOTONIC, &ts);
  return (double)ts.tv_sec + (double)ts.tv_nsec / 1e9;
}

enum { C_NONE, C_CONNECTING, C_IDLE, C_BUSY };

struct conn {
  int fd;
  uint8_t state;
  uint32_t got;
  uint8_t tries;
  double sent_at;
};

static int lat_bucket(double us) {
  if (us < 64) return us < 0 ? 0 : (int)us;
  uint64_t v = (uint64_t)us;
  int e = 63 - __builtin_clzll(v);
  if (e >= 40) return LAT_BUCKETS - 1;
  return 64 + (e - 6) * LAT_SUB + (int)((v >> (e - 5)) & (LAT_SUB - 1));
}

/* The middle of bucket b, in microseconds. */
static double lat_value(int b) {
  if (b < 64) return b + 0.5;
  int e = 6 + (b - 64) / LAT_SUB, sub = (b - 64) % LAT_SUB;
  double lo = (double)(1ull << e) * (1.0 + (double)sub / LAT_SUB);
  return lo + (double)(1ull << e) / LAT_SUB / 2;
}

static int in_window(double t) { return sh->win_lo > 0 && t >= sh->win_lo && (sh->win_hi == 0 || t < sh->win_hi); }

static int send_request(struct conn *c, int k, double t) {
  if (send(c->fd, request, request_len, MSG_NOSIGNAL) != (ssize_t)request_len) {
    sh->send_failed[k]++;
    return 0;
  }
  c->state = C_BUSY;
  c->sent_at = t;
  if (in_window(t)) sh->win_sent[k]++;
  return 1;
}

static int start_connect(struct conn *c, int ep, uint32_t idx, struct sockaddr_in *src, struct sockaddr_in *dst) {
  int fd = socket(AF_INET, SOCK_STREAM | SOCK_NONBLOCK | SOCK_CLOEXEC, 0);
  if (fd < 0) return -errno;
  int one = 1;
  setsockopt(fd, IPPROTO_IP, IP_BIND_ADDRESS_NO_PORT, &one, sizeof one);
  struct linger lg = {1, 0};
  setsockopt(fd, SOL_SOCKET, SO_LINGER, &lg, sizeof lg);
  if (request_len > REQUEST_LEN) {
    int sndbuf = (int)request_len + 4096, got = 0;
    socklen_t gl = sizeof got;
    setsockopt(fd, SOL_SOCKET, SO_SNDBUF, &sndbuf, sizeof sndbuf);
    /* Linux caps the size at net.core.wmem_max and reports it doubled: a
     * buffer that cannot hold the whole request would send it short and
     * leave half a request on the wire, so refuse the connection. */
    if (getsockopt(fd, SOL_SOCKET, SO_SNDBUF, &got, &gl) != 0 || got / 2 < sndbuf) {
      close(fd);
      return -EMSGSIZE;
    }
  }
  if (bind(fd, (struct sockaddr *)src, sizeof *src) != 0) {
    int e = errno;
    close(fd);
    return -e;
  }
  if (connect(fd, (struct sockaddr *)dst, sizeof *dst) != 0 && errno != EINPROGRESS) {
    int e = errno;
    close(fd);
    return -e;
  }
  c->fd = fd;
  c->state = C_CONNECTING;
  c->tries++;
  struct epoll_event ev = {.events = EPOLLOUT, .data.u32 = idx};
  epoll_ctl(ep, EPOLL_CTL_ADD, fd, &ev);
  return 0;
}

static void steady(int k, struct conn *cs, long n, int ep, double rate, double think);

static void child(int k, long n, double rate, double think, int port) {
  (void)raise_nofile();
  struct sockaddr_in src, dst;
  memset(&src, 0, sizeof src);
  src.sin_family = AF_INET;
  src.sin_addr.s_addr = htonl((127u << 24) | (uint32_t)(10 + k));
  memset(&dst, 0, sizeof dst);
  dst.sin_family = AF_INET;
  dst.sin_port = htons((uint16_t)port);
  dst.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  struct conn *cs = calloc((size_t)n, sizeof *cs);
  int ep = epoll_create1(EPOLL_CLOEXEC);
  struct epoll_event evs[1024];
  long next = 0, inflight = 0, up = 0, failed = 0;

  /* Connect, at most INFLIGHT_CONNECTS at a time. */
  while (up + failed < n) {
    while (inflight < INFLIGHT_CONNECTS && next < n) {
      int rc = start_connect(&cs[next], ep, (uint32_t)next, &src, &dst);
      if (rc < 0) {
        failed++;
        if (failed < 5) fprintf(stderr, "loadgen[%d]: connect: %s\n", k, strerror(-rc));
      } else {
        inflight++;
      }
      next++;
    }
    int m = epoll_wait(ep, evs, 1024, 100);
    for (int i = 0; i < m; i++) {
      struct conn *c = &cs[evs[i].data.u32];
      if (c->state != C_CONNECTING) continue;
      int err = 0;
      socklen_t len = sizeof err;
      getsockopt(c->fd, SOL_SOCKET, SO_ERROR, &err, &len);
      inflight--;
      if (err == 0) {
        c->state = C_IDLE;
        struct epoll_event ev = {.events = EPOLLIN, .data.u32 = evs[i].data.u32};
        epoll_ctl(ep, EPOLL_CTL_MOD, c->fd, &ev);
        up++;
      } else {
        close(c->fd);
        c->state = C_NONE;
        if (c->tries < 8) {
          if (start_connect(c, ep, evs[i].data.u32, &src, &dst) == 0) {
            inflight++;
            continue;
          }
        }
        failed++;
        if (failed < 5) fprintf(stderr, "loadgen[%d]: connect: %s\n", k, strerror(err));
      }
    }
    sh->established[k] = up;
    sh->failed[k] = failed;
  }
  sh->ready[k] = 1;
  while (!sh->go) usleep(10000);

  steady(k, cs, n, ep, rate, think);
}

/* -k: connect the child's n connections paced at `crate` a second from
 * burst_go, each sending one request the moment it is up and then holding
 * it open, idle, as a keep-alive client does after its first answer. A
 * connection's latency is from its connect() to the last byte of its first
 * answer, so it holds the handshake and any wait in the listener's queue. */
static void child_burst(int k, long n, double crate, double rate, double think, int port) {
  (void)raise_nofile();
  struct sockaddr_in src, dst;
  memset(&src, 0, sizeof src);
  src.sin_family = AF_INET;
  src.sin_addr.s_addr = htonl((127u << 24) | (uint32_t)(10 + k));
  memset(&dst, 0, sizeof dst);
  dst.sin_family = AF_INET;
  dst.sin_port = htons((uint16_t)port);
  dst.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  struct conn *cs = calloc((size_t)n, sizeof *cs);
  int ep = epoll_create1(EPOLL_CLOEXEC);
  struct epoll_event evs[1024];
  long started = 0, failed = 0, answered = 0, responses = 0;
  char buf[8192];
  sh->armed[k] = 1;
  while (!sh->burst_go) usleep(1000);
  double t0 = sh->win_lo;
  while (answered + failed < n && !sh->stop) {
    double t = now();
    long due = (long)(crate * (t - t0)) + 1;
    if (due > n) due = n;
    if (started < due && t - (t0 + (double)started / crate) > sh->lag[k]) sh->lag[k] = t - (t0 + (double)started / crate);
    while (started < due) {
      struct conn *c = &cs[started];
      int rc = start_connect(c, ep, (uint32_t)started, &src, &dst);
      c->sent_at = t;
      if (rc < 0) {
        failed++;
        if (failed < 5) fprintf(stderr, "loadgen[%d]: connect: %s\n", k, strerror(-rc));
      }
      started++;
    }
    int m = epoll_wait(ep, evs, 1024, 1);
    t = now();
    for (int i = 0; i < m; i++) {
      uint32_t idx = evs[i].data.u32;
      struct conn *c = &cs[idx];
      if (c->state == C_CONNECTING) {
        int err = 0;
        socklen_t len = sizeof err;
        getsockopt(c->fd, SOL_SOCKET, SO_ERROR, &err, &len);
        if (err == 0) {
          struct epoll_event ev = {.events = EPOLLIN, .data.u32 = idx};
          epoll_ctl(ep, EPOLL_CTL_MOD, c->fd, &ev);
          sh->established[k]++;
          double at = c->sent_at;
          if (send_request(c, k, t)) {
            c->sent_at = at;
          } else {
            close(c->fd);
            c->state = C_NONE;
            failed++;
          }
          continue;
        }
        close(c->fd);
        c->state = C_NONE;
        double at = c->sent_at;
        if (c->tries < 8 && start_connect(c, ep, idx, &src, &dst) == 0) {
          c->sent_at = at;
          continue;
        }
        failed++;
        if (failed < 5) fprintf(stderr, "loadgen[%d]: connect: %s\n", k, strerror(err));
        continue;
      }
      ssize_t r = read(c->fd, buf, sizeof buf);
      if (r <= 0) {
        if (r == 0 || (errno != EAGAIN && errno != EINTR)) {
          close(c->fd);
          if (c->state == C_BUSY) failed++;
          c->state = C_NONE;
          sh->closed[k]++;
        }
        continue;
      }
      long got = c->got + r;
      while (got >= response_len) {
        got -= response_len;
        responses++;
        if (c->state == C_BUSY) {
          sh->lat[k][lat_bucket((t - c->sent_at) * 1e6)]++;
          sh->lat_sum[k] += (t - c->sent_at) * 1e6;
          sh->win_answered[k]++;
          answered++;
        }
        c->state = C_IDLE;
      }
      c->got = (uint32_t)got;
    }
    sh->failed[k] = failed;
    sh->responses[k] = responses;
  }
  sh->ready[k] = 1;
  while (!sh->go) usleep(10000);
  steady(k, cs, n, ep, rate, think);
}

/* The fixed-rate or closed-loop load over the child's open connections,
 * until stop. */
static void steady(int k, struct conn *cs, long n, int ep, double rate, double think) {
  struct epoll_event evs[1024];
  char buf[8192];
  double t0 = now();
  long sent = 0, responses = sh->responses[k], starved = 0, cursor = 0;
  /* Closed-loop: the connections waiting out their think time, in the order
   * they become due. Each connection is in it at most once, so n entries do. */
  struct due {
    uint32_t idx;
    double at;
  } *q = NULL;
  long qh = 0, qn = 0;
  if (think > 0) {
    q = calloc((size_t)n, sizeof *q);
    for (long i = 0; i < n; i++) {
      q[i].idx = (uint32_t)i;
      q[i].at = t0 + think * (double)i / (double)n;
    }
    qn = n;
  }
  while (!sh->stop) {
    double t = now();
    if (sh->pause) {
      /* -i: the connections stay open and send nothing more. */
    } else if (think > 0) {
      while (qn > 0 && q[qh].at <= t) {
        struct conn *c = &cs[q[qh].idx];
        qh = (qh + 1) % n;
        qn--;
        if (c->state == C_IDLE && send_request(c, k, t)) sent++;
      }
    } else {
      long due = (long)(rate * (t - t0)) - sent;
      for (long j = 0; j < due; j++) {
        long scanned = 0;
        while (scanned < n && cs[cursor].state != C_IDLE) {
          cursor = (cursor + 1) % n;
          scanned++;
        }
        if (scanned == n) {
          /* Every connection has a request outstanding: the due requests are
           counted in both `starved` and `sent` but never written to a
           connection, so they are never timed. */
          starved += due - j;
          sent += due - j;
          break;
        }
        (void)send_request(&cs[cursor], k, t);
        cursor = (cursor + 1) % n;
        sent++;
      }
    }
    int m = epoll_wait(ep, evs, 1024, 1);
    t = now();
    for (int i = 0; i < m; i++) {
      uint32_t idx = evs[i].data.u32;
      struct conn *c = &cs[idx];
      ssize_t r = read(c->fd, buf, sizeof buf);
      if (r <= 0) {
        if (r == 0 || (errno != EAGAIN && errno != EINTR)) {
          close(c->fd);
          c->state = C_NONE;
          sh->closed[k]++;
        }
        continue;
      }
      long got = c->got + r;
      while (got >= response_len) {
        got -= response_len;
        responses++;
        if (c->state == C_BUSY && in_window(c->sent_at)) {
          sh->lat[k][lat_bucket((t - c->sent_at) * 1e6)]++;
          sh->lat_sum[k] += (t - c->sent_at) * 1e6;
          sh->win_answered[k]++;
        }
        if (c->state == C_BUSY && think > 0) {
          long tail = (qh + qn) % n;
          q[tail].idx = idx;
          q[tail].at = t + think;
          qn++;
        }
        c->state = C_IDLE;
      }
      c->got = (uint32_t)got;
    }
    sh->responses[k] = responses;
    sh->sent[k] = sent;
    sh->starved[k] = starved;
  }
  _exit(0);
}

struct sample {
  double t;
  long ticks_user, ticks_sys, responses, sleeps, minflt;
  long long box_busy, box_softirq, cpu_busy, cpu_softirq;
};

static void server_ticks(const int *pids, int npids, long *user, long *sys, long *minflt) {
  *user = *sys = *minflt = 0;
  char path[64], line[1024];
  for (int i = 0; i < npids; i++) {
    snprintf(path, sizeof path, "/proc/%d/stat", pids[i]);
    FILE *f = fopen(path, "r");
    if (!f) continue;
    if (fgets(line, sizeof line, f)) {
      char *p = strrchr(line, ')');
      unsigned long ut = 0, st = 0, mf = 0;
      /* Fields 3.. after the name: state ppid pgrp session tty tpgid flags
       * minflt cminflt majflt cmajflt utime stime. */
      if (p && sscanf(p + 2, "%*c %*d %*d %*d %*d %*d %*u %lu %*u %*u %*u %lu %lu", &mf, &ut, &st) == 3) {
        *user += (long)ut;
        *sys += (long)st;
        *minflt += (long)mf;
      }
    }
    fclose(f);
  }
}

/* The box's non-idle and softirq ticks (/proc/stat `cpu`), or with cpu >= 0
 * that one CPU's (`cpuN`). */
static void box_ticks(int cpu, long long *busy, long long *softirq) {
  FILE *f = fopen("/proc/stat", "r");
  long long u = 0, ni = 0, sy = 0, id = 0, io = 0, irq = 0, si = 0, stl = 0;
  char want[32], line[512];
  if (cpu >= 0) snprintf(want, sizeof want, "cpu%d ", cpu);
  else snprintf(want, sizeof want, "cpu ");
  if (f) {
    while (fgets(line, sizeof line, f)) {
      if (strncmp(line, want, strlen(want)) != 0) continue;
      if (sscanf(line + strlen(want), "%lld %lld %lld %lld %lld %lld %lld %lld", &u, &ni, &sy, &id, &io, &irq, &si, &stl) != 8) u = 0;
      break;
    }
    fclose(f);
  }
  *busy = u + ni + sy + irq + si + stl;
  *softirq = si;
}

/* The netns's TcpExt counter `key` (/proc/net/netstat): its names line and
 * its values line follow each other. */
static long tcpext(const char *key) {
  FILE *f = fopen("/proc/net/netstat", "r");
  static char names[8192], vals[8192];
  long v = -1;
  if (!f) return -1;
  while (fgets(names, sizeof names, f) && fgets(vals, sizeof vals, f)) {
    if (strncmp(names, "TcpExt:", 7) != 0) continue;
    char *sn, *sv;
    char *n = strtok_r(names, " \n", &sn), *x = strtok_r(vals, " \n", &sv);
    while (n && x) {
      if (strcmp(n, key) == 0) {
        v = atol(x);
        break;
      }
      n = strtok_r(NULL, " \n", &sn);
      x = strtok_r(NULL, " \n", &sv);
    }
    break;
  }
  fclose(f);
  return v;
}

/* The TCP listener on `port`'s accept queue (connections the kernel has
 * finished and nobody has accepted yet) and its backlog limit, by
 * sock_diag; -1 when it cannot be read. */
static int diag_fd = -1;
static long listen_queue(int port, long *limit) {
  if (diag_fd < 0) diag_fd = socket(AF_NETLINK, SOCK_DGRAM | SOCK_CLOEXEC, NETLINK_SOCK_DIAG);
  if (diag_fd < 0) return -1;
  struct {
    struct nlmsghdr nlh;
    struct inet_diag_req_v2 r;
  } req;
  memset(&req, 0, sizeof req);
  req.nlh.nlmsg_len = sizeof req;
  req.nlh.nlmsg_type = SOCK_DIAG_BY_FAMILY;
  req.nlh.nlmsg_flags = NLM_F_REQUEST | NLM_F_DUMP;
  req.r.sdiag_family = AF_INET;
  req.r.sdiag_protocol = IPPROTO_TCP;
  req.r.idiag_states = 1u << 10; /* TCP_LISTEN */
  req.r.id.idiag_sport = htons((uint16_t)port);
  if (send(diag_fd, &req, sizeof req, 0) < 0) return -1;
  static char buf[16384];
  long q = -1;
  for (;;) {
    ssize_t len = recv(diag_fd, buf, sizeof buf, 0);
    if (len <= 0) return q;
    for (struct nlmsghdr *h = (struct nlmsghdr *)buf; NLMSG_OK(h, (size_t)len); h = NLMSG_NEXT(h, len)) {
      if (h->nlmsg_type == NLMSG_DONE || h->nlmsg_type == NLMSG_ERROR) return q;
      struct inet_diag_msg *m = NLMSG_DATA(h);
      if (ntohs(m->id.idiag_sport) == port) {
        q = m->idiag_rqueue;
        *limit = m->idiag_wqueue;
      }
    }
  }
}

/* With LOADGEN_PERF set to a perf binary, `perf stat` on the server pids
 * over one window, written to LOADGEN_PERF_OUT.<phase> (csv): the window's
 * io_uring_enter calls, completions, accepts submitted, faults and switches,
 * or the events LOADGEN_PERF_EVENTS lists; with LOADGEN_PERF_RECORD set
 * too, a `perf record` of those events into the same path.
 * perf starts with its counters off (-D -1) and counts only between
 * perf_on and perf_off, which the window's edges bracket, so its counts
 * and the window's answers cover the same span, to within one round trip
 * on perf's control pipe. */
struct perf {
  pid_t pid;
  int ctl, ack;
};

static struct perf perf_start(const int *pids, int npids, const char *phase) {
  struct perf none = {0, -1, -1};
  const char *perf = getenv("LOADGEN_PERF"), *out = getenv("LOADGEN_PERF_OUT");
  if (!perf || !*perf || !out || npids == 0) return none;
  char path[512], plist[512] = "", control[64];
  snprintf(path, sizeof path, "%s.%s", out, phase);
  for (int i = 0; i < npids; i++) {
    size_t l = strlen(plist);
    snprintf(plist + l, sizeof plist - l, "%s%d", i ? "," : "", pids[i]);
  }
  int ctl[2], ack[2];
  if (pipe(ctl) != 0) return none;
  if (pipe(ack) != 0) {
    close(ctl[0]);
    close(ctl[1]);
    return none;
  }
  snprintf(control, sizeof control, "fd:%d,%d", ctl[0], ack[1]);
  pid_t p = fork();
  if (p == 0) {
    close(ctl[1]);
    close(ack[0]);
    const char *events = getenv("LOADGEN_PERF_EVENTS"), *record = getenv("LOADGEN_PERF_RECORD");
    if (events && *events && record && *record)
      execl(perf, perf, "record", "-q", "-o", path, "-p", plist, "-D", "-1", "--control", control, "-e", events,
            (char *)NULL);
    else if (events && *events)
      execl(perf, perf, "stat", "-x", ",", "-o", path, "-p", plist, "-D", "-1", "--control", control, "-e", events,
            (char *)NULL);
    else
      execl(perf, perf, "stat", "-x", ",", "-o", path, "-p", plist, "-D", "-1", "--control", control, "-e",
            "task-clock,minor-faults,context-switches,syscalls:sys_enter_io_uring_enter,io_uring:io_uring_complete,"
            "io_uring:io_uring_task_work_run,io_uring:io_uring_local_work_run",
            "-e", "io_uring:io_uring_submit_req", "--filter", "opcode == 13", (char *)NULL);
    _exit(127);
  }
  close(ctl[0]);
  close(ack[1]);
  if (p < 0) {
    close(ctl[1]);
    close(ack[0]);
    return none;
  }
  /* perf reads its control pipe once it has attached: give it that long,
   * longer for a record, which reads the target's maps first. */
  const char *rec = getenv("LOADGEN_PERF_RECORD");
  usleep(rec && *rec ? 1000000 : 200000);
  struct perf r = {p, ctl[1], ack[0]};
  return r;
}

/* Sends `cmd` to perf and waits for its ack, so the counters have switched
 * when this returns. */
static void perf_command(struct perf *pf, const char *cmd) {
  if (pf->pid <= 0) return;
  char buf[16];
  if (write(pf->ctl, cmd, strlen(cmd)) < 0 || read(pf->ack, buf, sizeof buf) <= 0)
    fprintf(stderr, "loadgen: perf did not take \"%.*s\"\n", (int)strcspn(cmd, "\n"), cmd);
}

static void perf_on(struct perf *pf) { perf_command(pf, "enable\n"); }
static void perf_off(struct perf *pf) { perf_command(pf, "disable\n"); }

static void perf_stop(struct perf *pf) {
  if (pf->pid <= 0) return;
  kill(pf->pid, SIGINT);
  waitpid(pf->pid, NULL, 0);
  close(pf->ctl);
  close(pf->ack);
  pf->pid = 0;
}

static long status_kb(int pid, const char *file, const char *key) {
  char path[64], line[256];
  snprintf(path, sizeof path, "/proc/%d/%s", pid, file);
  FILE *f = fopen(path, "r");
  if (!f) return 0;
  long v = 0;
  size_t kl = strlen(key);
  while (fgets(line, sizeof line, f)) {
    if (strncmp(line, key, kl) == 0) {
      v = atol(line + kl);
      break;
    }
  }
  fclose(f);
  return v;
}

static long fd_count(int pid) {
  char path[64];
  snprintf(path, sizeof path, "/proc/%d/fd", pid);
  DIR *d = opendir(path);
  if (!d) return -1;
  long n = 0;
  struct dirent *e;
  while ((e = readdir(d)) != NULL) {
    if (e->d_name[0] != '.') n++;
  }
  closedir(d);
  return n;
}

static long meminfo_kb(const char *key) {
  FILE *f = fopen("/proc/meminfo", "r");
  char line[256];
  long v = 0;
  size_t kl = strlen(key);
  if (!f) return 0;
  while (fgets(line, sizeof line, f)) {
    if (strncmp(line, key, kl) == 0) {
      v = atol(line + kl);
      break;
    }
  }
  fclose(f);
  return v;
}

static long tcp_mem_pages(void) {
  FILE *f = fopen("/proc/net/sockstat", "r");
  char line[256];
  long mem = 0;
  if (!f) return 0;
  while (fgets(line, sizeof line, f)) {
    char *p = strstr(line, "TCP:");
    if (p && (p = strstr(line, " mem "))) mem = atol(p + 5);
  }
  fclose(f);
  return mem;
}

static int server_cpu = -1;

static void take(struct sample *s, double t, const int *pids, int npids, int nchild) {
  s->t = t;
  server_ticks(pids, npids, &s->ticks_user, &s->ticks_sys, &s->minflt);
  box_ticks(-1, &s->box_busy, &s->box_softirq);
  box_ticks(server_cpu, &s->cpu_busy, &s->cpu_softirq);
  s->responses = 0;
  for (int k = 0; k < nchild; k++) s->responses += sh->responses[k];
  /* Each time a server blocked, in any wait (io_uring_enter, poll(2),
     epoll_wait), whatever the runtime counts as an enter. */
  s->sleeps = 0;
  for (int i = 0; i < npids; i++) s->sleeps += status_kb(pids[i], "status", "voluntary_ctxt_switches:");
}

/* The window's latencies, from the children's histograms: p50, p99, p99.9
 * and the largest in ms, the mean, the count, and the sent ones unanswered. */
static void lat_report(int nchild, double pv[4], double *mean, long *count, long *lost) {
  static long hist[LAT_BUCKETS];
  long lat_n = 0, lat_lost = 0;
  double lat_sum = 0;
  memset(hist, 0, sizeof hist);
  for (int k = 0; k < nchild; k++) {
    lat_lost += sh->win_sent[k] - sh->win_answered[k];
    lat_sum += sh->lat_sum[k];
    for (int i = 0; i < LAT_BUCKETS; i++) {
      hist[i] += sh->lat[k][i];
      lat_n += sh->lat[k][i];
    }
  }
  const double qs[3] = {0.50, 0.99, 0.999};
  pv[0] = pv[1] = pv[2] = pv[3] = 0;
  for (int j = 0; j < 3; j++) {
    long want = (long)((double)lat_n * qs[j] + 0.999999), acc = 0;
    for (int i = 0; i < LAT_BUCKETS && lat_n > 0; i++) {
      acc += hist[i];
      if (acc >= want) {
        pv[j] = lat_value(i) / 1000;
        break;
      }
    }
  }
  for (int i = LAT_BUCKETS - 1; i >= 0; i--) {
    if (hist[i] > 0) {
      pv[3] = lat_value(i) / 1000;
      break;
    }
  }
  *mean = lat_n > 0 ? lat_sum / (double)lat_n / 1000 : 0;
  *count = lat_n;
  *lost = lat_lost;
}

/* -k: the burst window, from the first paced connect until every
 * connection has its first answer or has failed. Prints one `phase=burst`
 * line, per connection: the server's user and system time and minor faults,
 * its CPU's busy and softirq time (-C), the box's, and the voluntary
 * switches; the listener's accept queue sampled every 10 ms (its largest and
 * mean, and the backlog it is held to) and the netns's ListenOverflows and
 * ListenDrops over the window; connect-to-first-answer latency; and the
 * furthest any child fell behind its connect schedule (gen_lag_ms: a burst
 * whose generator lags is paced by the generator, not the server). Then
 * the children's histograms are cleared for the steady window. */
static void burst(const char *label, long conns, double crate, int port, const int *pids, int npids, int nchild,
                  int stats) {
  for (;;) {
    int armed = 0;
    for (int k = 0; k < nchild; k++) armed += sh->armed[k] ? 1 : 0;
    if (armed == nchild) break;
    usleep(10000);
  }
  struct perf perf = perf_start(pids, npids, "burst");
  long ov0 = tcpext("ListenOverflows"), dr0 = tcpext("ListenDrops");
  struct sample a, b;
  perf_on(&perf);
  sh->win_lo = now();
  take(&a, sh->win_lo, pids, npids, nchild);
  if (stats)
    for (int i = 0; i < npids; i++) kill(pids[i], SIGUSR1);
  sh->burst_go = 1;
  long qmax = 0, qlimit = 0, qn = 0;
  double qsum = 0;
  for (;;) {
    int ready = 0;
    for (int k = 0; k < nchild; k++) ready += sh->ready[k] ? 1 : 0;
    if (ready == nchild) break;
    if (now() - sh->win_lo > 600) {
      fprintf(stderr, "loadgen: the burst did not finish in 600 s\n");
      break;
    }
    long q = listen_queue(port, &qlimit);
    if (q >= 0) {
      if (q > qmax) qmax = q;
      qsum += (double)q;
      qn++;
    }
    usleep(10000);
  }
  sh->win_hi = now();
  perf_off(&perf);
  take(&b, sh->win_hi, pids, npids, nchild);
  if (stats)
    for (int i = 0; i < npids; i++) kill(pids[i], SIGUSR1);
  perf_stop(&perf);
  long ov1 = tcpext("ListenOverflows"), dr1 = tcpext("ListenDrops");
  long up = 0, failed = 0;
  double lag = 0;
  for (int k = 0; k < nchild; k++) {
    up += sh->established[k];
    failed += sh->failed[k];
    if (sh->lag[k] > lag) lag = sh->lag[k];
  }
  double pv[4], mean;
  long lat_n, lost;
  lat_report(nchild, pv, &mean, &lat_n, &lost);
  double hz = (double)sysconf(_SC_CLK_TCK), dt = b.t - a.t, c = (double)(lat_n > 0 ? lat_n : 1);
  printf("label=%s phase=burst conns=%ld up=%ld failed=%ld answered=%ld lost=%ld offered_cps=%.0f burst_s=%.2f cps=%.0f "
         "srv_us=%.2f srv_user_us=%.2f srv_sys_us=%.2f minflt_conn=%.3f cpu_us=%.2f cpu_softirq_us=%.2f box_us=%.2f "
         "sleeps_conn=%.3f q_max=%ld q_mean=%.1f q_limit=%ld overflows=%ld drops=%ld p50_ms=%.3f mean_ms=%.3f p99_ms=%.3f "
         "p999_ms=%.3f max_ms=%.3f gen_lag_ms=%.1f\n",
         label, conns, up, failed, lat_n, lost, crate, dt, (double)lat_n / dt,
         (double)(b.ticks_user + b.ticks_sys - a.ticks_user - a.ticks_sys) / hz * 1e6 / c,
         (double)(b.ticks_user - a.ticks_user) / hz * 1e6 / c, (double)(b.ticks_sys - a.ticks_sys) / hz * 1e6 / c,
         (double)(b.minflt - a.minflt) / c, (double)(b.cpu_busy - a.cpu_busy) / hz * 1e6 / c,
         (double)(b.cpu_softirq - a.cpu_softirq) / hz * 1e6 / c, (double)(b.box_busy - a.box_busy) / hz * 1e6 / c,
         (double)(b.sleeps - a.sleeps) / c, qmax, qn ? qsum / (double)qn : 0, qlimit, ov1 - ov0, dr1 - dr0, pv[0], mean,
         pv[1], pv[2], pv[3], lag * 1e3);
  fflush(stdout);
  /* The steady window times its own requests only. */
  for (int k = 0; k < nchild; k++) {
    memset((void *)sh->lat[k], 0, sizeof sh->lat[k]);
    sh->lat_sum[k] = 0;
    sh->win_sent[k] = sh->win_answered[k] = 0;
  }
  sh->win_lo = sh->win_hi = 0;
}

int main(int argc, char **argv) {
  long conns = 1000;
  double rate = 20000, warmup = 3, seconds = 10, think = 0, idle = 0;
  int port = 8080, nchild = 0, npids = 0, opt, stats = 0;
  long body = 0;
  int usr1 = 0;
  double crate = 0;
  int pids[MAX_PIDS];
  const char *label = "run";
  while ((opt = getopt(argc, argv, "c:r:p:w:d:n:P:l:t:i:b:sB:Uk:C:")) != -1) {
    switch (opt) {
    case 'c': conns = atol(optarg); break;
    case 'r': rate = atof(optarg); break;
    case 'p': port = atoi(optarg); break;
    case 'w': warmup = atof(optarg); break;
    case 'd': seconds = atof(optarg); break;
    case 'P': nchild = atoi(optarg); break;
    case 'l': label = optarg; break;
    case 't': think = atof(optarg); break;
    case 'i': idle = atof(optarg); break;
    case 'b': response_len = atol(optarg); break;
    case 's': stats = 1; break;
    case 'B': body = atol(optarg); break;
    case 'U': usr1 = 1; break;
    case 'k': crate = atof(optarg); break;
    case 'C': server_cpu = atoi(optarg); break;
    case 'n':
      for (char *t = strtok(optarg, ","); t && npids < MAX_PIDS; t = strtok(NULL, ",")) pids[npids++] = atoi(t);
      break;
    default:
      fprintf(stderr, "usage: loadgen -c conns -r rate -p port -w warmup -d seconds -n pids [-t think] [-P procs] [-l label] [-i idle] [-s] [-B body] [-U] [-k connects/s] [-C cpu] -b bytes\n");
      return 2;
    }
  }
  if (response_len <= 0) {
    fprintf(stderr, "loadgen: -b <response bytes> is required\n");
    return 2;
  }
  if (body < 0 || body > (1 << 20)) {
    fprintf(stderr, "loadgen: -B %ld is outside 0 .. 1048576\n", body);
    return 2;
  }
  if (body > 0) {
    char head[160];
    int h = snprintf(head, sizeof head, "POST /baseline11?a=1&b=2 HTTP/1.1\r\nHost: 127.0.0.1:8080\r\nContent-Length: %ld\r\n\r\n", body);
    char *r = malloc((size_t)h + (size_t)body);
    if (!r) return 1;
    memcpy(r, head, (size_t)h);
    memset(r + h, '0', (size_t)body);
    request = r;
    request_len = (size_t)h + (size_t)body;
  }
  if (think > 0 && warmup < think) {
    /* The first requests spread over the first think seconds: a window that
     * opens sooner would time a ramp, not the steady load. */
    fprintf(stderr, "loadgen: -w %.2f is shorter than -t %.2f\n", warmup, think);
    return 2;
  }
  long need = (conns + (crate > 0 ? BURST_PER_CHILD : PER_CHILD_MAX) - 1) / (crate > 0 ? BURST_PER_CHILD : PER_CHILD_MAX);
  if (nchild < need) nchild = (int)need;
  if (nchild < 1) nchild = 1;
  if (nchild > MAX_CHILD) {
    fprintf(stderr, "too many client processes\n");
    return 2;
  }
  signal(SIGPIPE, SIG_IGN);
  sh = mmap(NULL, sizeof *sh, PROT_READ | PROT_WRITE, MAP_SHARED | MAP_ANONYMOUS, -1, 0);
  memset((void *)sh, 0, sizeof *sh);
  /* Before the first connect: what -i's idle reads are taken against. */
  long base_rss = 0, base_pss = 0;
  for (int i = 0; i < npids; i++) {
    base_rss += status_kb(pids[i], "status", "VmRSS:");
    base_pss += status_kb(pids[i], "smaps_rollup", "Pss:");
  }
  long base_slab = meminfo_kb("Slab:"), base_tcp = tcp_mem_pages();
  pid_t kids[MAX_CHILD];
  for (int k = 0; k < nchild; k++) {
    long n = conns / nchild + (k < conns % nchild ? 1 : 0);
    double r = rate * (double)n / (double)conns;
    kids[k] = fork();
    if (kids[k] == 0) {
      if (crate > 0) child_burst(k, n, crate * (double)n / (double)conns, r, think, port);
      child(k, n, r, think, port);
    }
  }
  if (crate > 0) burst(label, conns, crate, port, pids, npids, nchild, stats);
  double t_conn = now();
  for (;;) {
    int ready = 0;
    long up = 0;
    for (int k = 0; k < nchild; k++) {
      ready += sh->ready[k] ? 1 : 0;
      up += sh->established[k];
    }
    if (ready == nchild) break;
    if (now() - t_conn > 600) {
      fprintf(stderr, "loadgen: only %ld of %ld connected after 600 s\n", up, conns);
      break;
    }
    usleep(100000);
  }
  long up = 0, failed = 0;
  for (int k = 0; k < nchild; k++) {
    up += sh->established[k];
    failed += sh->failed[k];
  }
  double connect_s = now() - t_conn;
  sh->go = 1;
  usleep((useconds_t)(warmup * 1e6));
  struct sample a, b;
  struct perf perf = perf_start(pids, npids, "steady");
  /* Each edge is set before its /proc reads, so the window is exactly
   * [win_lo, win_hi): a request sent while take() reads /proc is either in
   * the window and its count of answers, or in neither. */
  perf_on(&perf);
  sh->win_lo = now();
  if (usr1 && npids > 0) kill(pids[0], SIGUSR1);
  take(&a, sh->win_lo, pids, npids, nchild);
  if (stats)
    for (int i = 0; i < npids; i++) kill(pids[i], SIGUSR1);
  usleep((useconds_t)(seconds * 1e6));
  sh->win_hi = now();
  perf_off(&perf);
  if (usr1 && npids > 0) kill(pids[0], SIGUSR1);
  take(&b, sh->win_hi, pids, npids, nchild);
  if (stats)
    for (int i = 0; i < npids; i++) kill(pids[i], SIGUSR1);
  perf_stop(&perf);

  long rss = 0, pss = 0, fds = 0;
  for (int i = 0; i < npids; i++) {
    rss += status_kb(pids[i], "status", "VmRSS:");
    pss += status_kb(pids[i], "smaps_rollup", "Pss:");
    fds += fd_count(pids[i]);
  }
  long used_mb = (meminfo_kb("MemTotal:") - meminfo_kb("MemAvailable:")) / 1024;
  long tcp_mb = tcp_mem_pages() * 4 / 1024;
  /* Wait for the window's last answers, up to 2 s. */
  for (double t_end = now() + 2; now() < t_end;) {
    long ws = 0, wa = 0;
    for (int k = 0; k < nchild; k++) {
      ws += sh->win_sent[k];
      wa += sh->win_answered[k];
    }
    if (wa >= ws) break;
    usleep(10000);
  }
  long idle_rss = 0, idle_pss = 0, idle_slab = 0, idle_tcp = 0;
  if (idle > 0) {
    sh->pause = 1;
    usleep((useconds_t)(idle * 1e6));
    for (int i = 0; i < npids; i++) {
      idle_rss += status_kb(pids[i], "status", "VmRSS:");
      idle_pss += status_kb(pids[i], "smaps_rollup", "Pss:");
    }
    idle_slab = meminfo_kb("Slab:");
    idle_tcp = tcp_mem_pages();
  }
  sh->stop = 1;
  long sent = 0, starved = 0, send_failed = 0, closed = 0;
  for (int k = 0; k < nchild; k++) {
    sent += sh->sent[k];
    starved += sh->starved[k];
    send_failed += sh->send_failed[k];
    closed += sh->closed[k];
  }
  for (int k = 0; k < nchild; k++) waitpid(kids[k], NULL, 0);
  long lat_n = 0, lat_lost = 0;
  double lat_sum = 0;
  static long hist[LAT_BUCKETS];
  for (int k = 0; k < nchild; k++) {
    lat_lost += sh->win_sent[k] - sh->win_answered[k];
    lat_sum += sh->lat_sum[k];
    for (int i = 0; i < LAT_BUCKETS; i++) {
      hist[i] += sh->lat[k][i];
      lat_n += sh->lat[k][i];
    }
  }
  /* p50, p99, p99.9 and the largest, in ms. */
  const double qs[3] = {0.50, 0.99, 0.999};
  double pv[4] = {0, 0, 0, 0};
  for (int j = 0; j < 3; j++) {
    long want = (long)((double)lat_n * qs[j] + 0.999999), acc = 0;
    for (int i = 0; i < LAT_BUCKETS && lat_n > 0; i++) {
      acc += hist[i];
      if (acc >= want) {
        pv[j] = lat_value(i) / 1000;
        break;
      }
    }
  }
  for (int i = LAT_BUCKETS - 1; i >= 0; i--) {
    if (hist[i] > 0) {
      pv[3] = lat_value(i) / 1000;
      break;
    }
  }

  /* With no answer in the window there is no quantile: n/a, not 0. */
  char ps[4][24], mean[24];
  for (int j = 0; j < 4; j++) {
    if (lat_n > 0) snprintf(ps[j], sizeof ps[j], "%.3f", pv[j]);
    else snprintf(ps[j], sizeof ps[j], "n/a");
  }
  if (lat_n > 0) snprintf(mean, sizeof mean, "%.3f", lat_sum / (double)lat_n / 1000);
  else snprintf(mean, sizeof mean, "n/a");
  double hz = (double)sysconf(_SC_CLK_TCK);
  double dt = b.t - a.t;
  double req = (double)(b.responses - a.responses);
  double us_user = (double)(b.ticks_user - a.ticks_user) / hz * 1e6 / req;
  double us_sys = (double)(b.ticks_sys - a.ticks_sys) / hz * 1e6 / req;
  double box_us = (double)(b.box_busy - a.box_busy) / hz * 1e6 / req;
  double si_us = (double)(b.box_softirq - a.box_softirq) / hz * 1e6 / req;
  printf("label=%s conns=%ld up=%ld failed=%ld clients=%d connect_s=%.1f rps=%.0f srv_us=%.2f srv_user_us=%.2f "
         "srv_sys_us=%.2f box_us=%.2f softirq_us=%.2f srv_rss_mb=%.1f srv_pss_mb=%.1f srv_fds=%ld mem_used_mb=%ld "
         "tcp_mem_mb=%ld starved=%ld sent=%ld think_s=%.2f p50_ms=%s mean_ms=%s p99_ms=%s p999_ms=%s max_ms=%s "
         "lat_n=%ld lat_lost=%ld send_failed=%ld closed=%ld answered=%.0f sleeps_req=%.3f win_lo=%.3f win_hi=%.3f "
         "minflt_req=%.3f cpu_us=%.2f cpu_softirq_us=%.2f\n",
         label, conns, up, failed, nchild, connect_s, req / dt, us_user + us_sys, us_user, us_sys, box_us, si_us,
         (double)rss / 1024, (double)pss / 1024, fds, used_mb, tcp_mb, starved, sent, think, ps[0], mean, ps[1], ps[2], ps[3],
         lat_n, lat_lost, send_failed, closed, req, (double)(b.sleeps - a.sleeps) / req, sh->win_lo, sh->win_hi,
         (double)(b.minflt - a.minflt) / req, (double)(b.cpu_busy - a.cpu_busy) / hz * 1e6 / req,
         (double)(b.cpu_softirq - a.cpu_softirq) / hz * 1e6 / req);
  if (idle > 0) {
    printf("label=%s conns=%ld up=%ld idle_s=%.1f base_rss_kb=%ld base_pss_kb=%ld base_slab_kb=%ld base_tcp_pages=%ld "
           "idle_rss_kb=%ld idle_pss_kb=%ld idle_slab_kb=%ld idle_tcp_pages=%ld\n",
           label, conns, up, idle, base_rss, base_pss, base_slab, base_tcp, idle_rss, idle_pss, idle_slab, idle_tcp);
  }
  return 0;
}
