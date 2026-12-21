/* The C test of runtime/runtime-uring.c, the io_uring ring layer (WP63 S1),
 * driven by tests/run.js's `uring` section: `uring-test <mode>` answers by
 * exit status alone, 0 for a pass, 77 for a kernel or runner that cannot run
 * the mode (with a `skip:` line on stdout), anything else for a failure with
 * its reason on stderr.
 *
 * The layer is included rather than linked so the test reaches it without a
 * header (S2 adds the declarations to runtime-net.c). Each mode but
 * `fallback`, `move`, `nowake`, `stale`, `hupheld` and `nomem` forks an echo server that drives one set on
 * a listener the parent made, and the parent plays every client; `move`
 * drives its set and its clients in one process, so it can check the set
 * between waits, as `nomem` does, and `nowake`, `stale` and `hupheld` fork only their client. The server sets its own
 * RLIMIT_NOFILE, so what the check proves does not depend on the runner's
 * limits, only on the hard limit letting the parent hold its clients.
 *
 *  - `beyond`: 3,000 connections held at once under a soft limit of 1,024,
 *    in three rings, with fewer than 64 descriptors in the server's table.
 *  - `bound`: a set of one ring of 8 slots and 50 clients. Every client is
 *    served and none is dropped by an accept that found the table full.
 *  - `taskrun`: 100 clients on one ring, held until all are accepted, then
 *    sent at once. One wait must take the whole burst: a DEFER_TASKRUN ring
 *    runs at most 20 queued completions per enter (6.13 and later), so the
 *    set enters again while IORING_SQ_TASKRUN is up. On 6.18 and later the
 *    re-entry counter must also move; an older kernel without the cap passes
 *    either way. `taskrun1` is the same burst with `taskrun_worth` 1, which
 *    re-enters while any entry reaps a completion: the burst is still taken
 *    by one wait.
 *  - `overflow`: a CQ of 8 entries under 256 clients; FEAT_NODROP keeps what
 *    did not fit and the set drains it.
 *  - `nobufs`: 2 provided buffers under 64 clients; a recv the kernel ends
 *    with -ENOBUFS is parked and woken again, not closed.
 *  - `parked`: 4 provided buffers under 32 clients that each send 8 KiB at
 *    once, twice. A recv the kernel ends with -ENOBUFS joins the ring's parked
 *    FIFO; each wait wakes at most as many as the ring has buffers free, the
 *    oldest first, and the rest stay on it in order, so the parked count in
 *    the stats is the FIFO's length. Every client's bytes arrive whole and in
 *    order. A slot closed while parked keeps its mark, and the connection
 *    accepted into it is woken by its one entry, never two (NURING-61).
 *  - `short`: one 8 MiB send to a client that is slow to read. The kernel
 *    takes it in pieces, and every byte arrives in order.
 *  - `reset`: one 64 MiB send to a client that resets the connection; the
 *    send fails, the slot closes, and the set lives.
 *  - `move`: rings of two slots. The last accept on ring 1 moves the
 *    accepting job back to ring 0, which that wait had already serviced; the
 *    wait still hands ring 0's new accepts to the kernel before it returns,
 *    no ring holds a submission after any wait, and the next client is
 *    accepted while the caller sleeps on `nish_uring_fd` for as long as
 *    `nish_uring_sleep_ms` answers, as its contract says.
 *  - `nowake`: ring 0's eventfd is unregistered, as a signal the kernel lost
 *    for good would leave it (NURING-8). A client that connects while a wait
 *    of -1 sleeps is still accepted, within a second: the sleep's bound, not
 *    the eventfd, ends it.
 *  - `stale`: IORING_SQ_TASKRUN is held up with no task work behind it, as
 *    the kernel can leave it (NURING-65). An idle set enters about once per
 *    UR_SLEEP_MAX_MS, not once per wait, and with ring 0's eventfd
 *    unregistered a client that connects is still accepted within a second:
 *    the retry after the bound, not the eventfd, takes it.
 *  - `hupheld`: a client sends a few bytes and resets. Once the set has
 *    reported the reset's hangup (-ECONNRESET), holding the slot's recv and
 *    letting it go must arm nothing: a recv armed again on the reset socket
 *    would end at once with 0, a second hangup that reads as an orderly end
 *    (NURING-27).
 *  - `nomem`: two accepts in a row answer -ENOMEM, as they do while the
 *    kernel is short of memory for a socket. Each pauses accepting and is
 *    reported once, the second with twice the first's back-off; a paused set
 *    does not ask its caller to wake at once, and resumes when the back-off
 *    ends; and a client that connects afterwards is still accepted. The set
 *    does not stop accepting for good (NURING-28).
 *  - `direct`: one ring slept on with `nish_uring_wait_direct`, the
 *    IORING_ENTER_EXT_ARG enter that pollWait and pollWaitBatch use on a
 *    ring-only loop. Idle, it sleeps its whole bound and counts one direct
 *    wait. With two recvs' data in, a minimum of 2 is met before the bound,
 *    and a minimum of 4 with one in waits the bound out; a bound of 300
 *    microseconds ends an idle enter well inside it. A pipe watched by its
 *    POLL_ADD is answered with POLLIN and held until taken, a wait meanwhile
 *    entering no sleep; it is armed again after, and a second descriptor is
 *    refused while it is armed. A ring without
 *    IORING_FEAT_EXT_ARG (a kernel before 5.11, forced by the setup hook)
 *    answers -EOPNOTSUPP, and its set still accepts through `nish_uring_wait`
 *    (NURING-45).
 *  - `direct_rings`: a set of several rings (2 slots a ring) takes the
 *    direct wait only while busy. With no events yet it answers
 *    -EOPNOTSUPP, sending the caller to `nish_uring_fd`; after waits that
 *    handed out events it sleeps in its first ring for at most
 *    UR_DIRECT_BUSY_MS, not UR_SLEEP_MAX_MS; a sleep followed by no events
 *    sends the next call back to the descriptor; and a byte that arrives on
 *    a client of the second ring alone, while the first ring is the one slept
 *    in, is still taken by the wait that follows (NURING-55).
 *  - `listeners`: a set given a second listener (`nish_uring_add_listener`)
 *    keeps accepts in flight on both, their counts adding up to the rings',
 *    and accepts clients waiting on either. Its first ring's free slots are
 *    all taken by the first listener's accepts, so the second's go to a
 *    second ring. It holds at most UR_LISTENERS_MAX listeners (NURING-57).
 *  - `fallback`: io_uring refused or incomplete. A seccomp filter answers
 *    io_uring_setup with EPERM, ENOSYS or EINVAL, or io_uring_register with
 *    EPERM or EINVAL; the UR_SYS_SETUP and UR_SYS_REGISTER hooks answer
 *    -EINVAL to both setup attempts, hide FEAT_NODROP, or hide the SEND
 *    opcode. The probe and the open answer what sends a caller to epoll
 *    (the errno, or -EOPNOTSUPP for a missing feature), with no set, the
 *    process alive and no descriptor leaked. A kernel that wants
 *    COOP_TASKRUN takes the second setup and the set opens on it, and one
 *    that refuses a provided-buffer ring with zero reserved words (Ubuntu's
 *    6.8.0-136 and later) takes the retry with resv[0] set.
 *  - `coalesce`: 200 head+body responses, each two sends in one pass, as
 *    `netWrite2` makes them, and then three writes in one pass. Each leaves
 *    as one SEND; the mode prints the SENDs per response (NURING-40).
 *  - `inflight`: 16 MB in 1,000-byte writes to a client that does not read
 *    yet, so a SEND stays in the kernel; the writes behind it join one record
 *    rather than the one in flight, and every byte arrives in order once the
 *    client reads (NURING-40).
 *  - `pool`: a response to each of 64 clients in one pass holds 64 pool
 *    buffers; once sent, no slot holds one and at most UR_SENDPOOL_MAX stay
 *    cached, and steady responses after a warm-up allocate none (NURING-41).
 *  - `bigsend`: steady head+64 KiB responses leave from chained pool buffers;
 *    after a warm-up nothing is allocated (malloc, calloc and realloc are
 *    counted), a response takes at least one SEND per pool buffer it fills,
 *    and a shutdown takes a pool buffer too (NURING-51). The mode prints
 *    the SENDs per response.
 *  - `idlesleep`: a pollWait that has slept in the ring, whose pump then
 *    took bytes with `nish_uring_poll` (which leaves the eventfd counts
 *    unread), and that must now sleep in epoll, a pipe beside its slots,
 *    sleeps out 300 ms idle on little CPU and leaves `nish_uring_fd`
 *    unreadable, rather than waking at once on the counts and spinning
 *    (NURING-54).
 *  - `huge`: `nish_huge_alloc`, which backs a ring's receive buffers and
 *    slot records (each with its runtime-net.c connection). A table under
 *    2 MiB is calloc's, as before. A larger one is its own mapping, aligned
 *    to 2 MiB and rounded up to whole 2 MiB pages, zeroed, every page of it
 *    resident when the call returns and only then advised MADV_HUGEPAGE: no
 *    MADV_POPULATE_WRITE finds a page missing in a range already advised,
 *    the fault that compacts memory under THP defrag `madvise`. A refused
 *    commit leaves the table unadvised. NISH_HUGE_PAGES=0 makes it
 *    calloc's; NISH_HUGE_PAGES=eager advises it and then commits it, on
 *    huge pages at once where THP is on. With every advice refused (EINVAL,
 *    as a kernel without THP answers) and in a process whose THP is off
 *    (PR_SET_THP_DISABLE, as `never` leaves it) the table is the same and
 *    usable, on 4 KiB pages. A free leaves nothing mapped, and a size that
 *    overflows is refused. It needs no io_uring.
 *  - `arena_extend`, `arena_relocate`, `arena_chunks`: a write behind an
 *    arena record not yet sent grows it at its page's tip, moves it to a
 *    fresh page or a new arena record, or moves both into pool buffers past
 *    UR_ARENA_REC_MAX; every byte arrives in order.
 *  - `arena_evacuate`, `arena_evacnomem`: an arena record completed short or
 *    with -EAGAIN (the completion made by the test, as loopback takes small
 *    sends whole) moves its rest into a pool buffer, or with pool buffers
 *    refused stays, its offset moved.
 *  - `arena_cap`: a ring pins at most UR_ARENA_PINNED_MAX pages beside its
 *    current one; writes past them take pool buffers.
 *  - `arena_recycle`: steady small responses allocate nothing after a
 *    warm-up and reuse one page.
 *  - `arena_closed`: a slot closed with its arena record's SEND in the
 *    kernel's hands releases the record at that SEND's completion, and the
 *    page is reused.
 *  - `arena_free`: a ring's arena pages, current, pinned and free, are
 *    freed with the ring and not before.
 *  `coalesce`, `inflight`, `pool`, `bigsend` and the `arena_` modes drive
 *  their set and clients in one process, as `move` does.
 */
#define _GNU_SOURCE
/* The hooks the layer calls in place of io_uring_setup and io_uring_register,
 * so `fallback` can force what a seccomp filter cannot express. */
static long test_setup(unsigned entries, void *p);
static long test_register(int fd, unsigned op, void *arg, unsigned nr);
#define UR_SYS_SETUP(entries, p) test_setup(entries, p)
#define UR_SYS_REGISTER(fd, op, arg, nr) test_register(fd, op, arg, nr)
/* `nomem` turns accept completions into -ENOMEM, which a test cannot make the
 * kernel answer. */
static int test_accept_res(int res);
#define UR_ACCEPT_RES(res) test_accept_res(res)
/* `reserve` answers the prefault's madvise with an errno of its choosing:
 * EINVAL, as a kernel before MADV_POPULATE_WRITE does, or ENOMEM. */
#include <stddef.h>
static int test_madvise(void *p, size_t len, int advice);
#define UR_SYS_MADVISE(p, len, advice) test_madvise(p, len, advice)
/* `stale` holds IORING_SQ_TASKRUN up with no task work behind it, as the
 * kernel's race between queueing task work and running it leaves the flag
 * (NURING-65). */
static volatile int ut_stale;
#define UR_SQ_FLAGS(r) (__atomic_load_n((r)->sq_flags, __ATOMIC_ACQUIRE) | (ut_stale ? UR_SQ_TASKRUN : 0u))
/* `bigsend` counts every heap allocation the process makes while it counts,
 * whoever makes it: malloc, calloc and realloc are replaced here and pass to
 * glibc's own, so a plain malloc anywhere in the send path is counted. */
#include <stdlib.h>
extern void *__libc_malloc(size_t n);
extern void *__libc_calloc(size_t k, size_t n);
extern void *__libc_realloc(void *p, size_t n);
static volatile int ut_counting;
static volatile long ut_allocs;
/* `netreserve` refuses, while `ut_calloc_refuse` is set, every calloc of
 * at least that many elements of a slot record's size (a ring's records,
 * which ur_records may ask for with one record more), counting them in
 * `ut_refused`, so the ring's make fails; and it keeps the callocs made
 * while `ut_calloc_keeps` is set, up to eight. */
static volatile int ut_calloc_keeps, ut_ncallocs, ut_refused;
static volatile size_t ut_calloc_refuse;
static void *ut_calloc_at[8];
static size_t ut_calloc_len[8];
/* The arena modes refuse every malloc of this size while it is set. */
static volatile size_t ut_malloc_refuse;
/* `arena_free` keeps, while `ut_page_track` is set, each malloc of an arena
 * page's size (UR_ARENA_PAGE, checked once runtime-uring.c is in), up to
 * sixteen, and `free` counts in `ut_page_frees` each kept one given back. */
extern void __libc_free(void *p);
#define UT_PAGE_BYTES 65536u
/* A ring slot's record, UR_REC_BYTES, checked once runtime-uring.c is in. */
#define UT_REC_BYTES 128u
static volatile int ut_page_track, ut_npages, ut_page_frees;
static void *ut_page_at[16];
void *malloc(size_t n) {
  if (ut_counting) ut_allocs++;
  if (ut_malloc_refuse && n == ut_malloc_refuse) return NULL;
  void *p = __libc_malloc(n);
  if (ut_page_track && p && n == UT_PAGE_BYTES && ut_npages < 16) ut_page_at[ut_npages++] = p;
  return p;
}
void free(void *p) {
  if (p)
    for (int i = 0; i < ut_npages; i++)
      if (ut_page_at[i] == p) {
        ut_page_at[i] = NULL;
        ut_page_frees++;
      }
  __libc_free(p);
}
void *calloc(size_t k, size_t n) {
  if (ut_counting) ut_allocs++;
  if (ut_calloc_refuse && k >= ut_calloc_refuse && n == UT_REC_BYTES) {
    ut_refused++;
    return NULL;
  }
  void *p = __libc_calloc(k, n);
  if (ut_calloc_keeps && p && ut_ncallocs < 8) {
    ut_calloc_at[ut_ncallocs] = p;
    ut_calloc_len[ut_ncallocs++] = k * n;
  }
  return p;
}
void *realloc(void *p, size_t n) {
  if (ut_counting) ut_allocs++;
  return __libc_realloc(p, n);
}
/* runtime-net.c, linked beside this file for `netwrite` and `netreserve`, opens its sets
 * through the wrapper below, which keeps the last one for its stats. */
#define nish_uring_open ut_uring_open_real
#define nish_uring_give ut_uring_give_real
#include "../../runtime/runtime-uring.c"
_Static_assert(UT_PAGE_BYTES == UR_ARENA_PAGE, "arena_free tracks mallocs of an arena page's size");
_Static_assert(UR_ARENA_PINNED_MAX == 8, "arena_cap's message and NURING-70 say a ring holds at most nine pages");
#undef nish_uring_open
#undef nish_uring_give

#include <dirent.h>
#include <malloc.h>
#include <errno.h>
#include <linux/audit.h>
#include <linux/filter.h>
#include <linux/seccomp.h>
#include <netinet/in.h>
#include <netinet/tcp.h>
#include <poll.h>
#include <signal.h>
#include <stdio.h>
#include <sys/prctl.h>
#include <sys/utsname.h>
#include <sys/wait.h>
#include <time.h>

#define SKIP 77

/* What runtime-net.c's ring listener calls (the program's netListen,
 * netAccept, netRead, netWrite, netWrite2 and netClose). */
#include "nish.h"

static struct nish_uring_set *ut_last_set;
/* A mode's provided-buffer count for the sets runtime-net.c opens, which
 * leaves it 0 (the runtime's default): `viewsnobufs` runs its ring dry. */
static int32_t ut_buf_count;
int32_t nish_uring_open(struct nish_uring_set **out, int32_t listener, const struct nish_uring_opts *opts);
int32_t nish_uring_open(struct nish_uring_set **out, int32_t listener, const struct nish_uring_opts *opts) {
  struct nish_uring_opts o;
  if (opts && ut_buf_count) {
    o = *opts;
    o.buf_count = ut_buf_count;
    opts = &o;
  }
  int32_t r = ut_uring_open_real(out, listener, opts);
  if (r >= 0) ut_last_set = *out;
  return r;
}
/* Every give runtime-net.c makes, counted for `netviews`' listener close,
 * which destroys the set whose kept count would otherwise show it. */
static uint32_t ut_gives;
void nish_uring_give(struct nish_uring_set *s, int32_t token);
void nish_uring_give(struct nish_uring_set *s, int32_t token) {
  ut_gives++;
  ut_uring_give_real(s, token);
}
/* runtime-host.c owns the signal descriptor; no mode here makes one, so
 * runtime-net.c's direct wait watches none and a close notes nothing. */
int32_t nish_signal_fd_made(void) { return -1; }
void nish_signal_fd_closing(int32_t fd) { (void)fd; }
#define UR_UNREGISTER_EVENTFD 5 /* IORING_UNREGISTER_EVENTFD, which only `nowake` and `stale` call */

/* What the hooks force. HOOK_NONE passes every call to the kernel. */
enum hook { HOOK_NONE, HOOK_EINVAL, HOOK_WANT_COOP, HOOK_NO_NODROP, HOOK_NO_SEND, HOOK_NO_EXT_ARG, HOOK_PBUF_RESV };
static enum hook hook;
static int setup_calls;
static uint32_t setup_flags_seen[4];

static long test_setup(unsigned entries, void *p) {
  struct ur_params *pp = p;
  if (setup_calls < 4) setup_flags_seen[setup_calls] = pp->flags;
  setup_calls++;
  if (hook == HOOK_EINVAL || (hook == HOOK_WANT_COOP && !(pp->flags & UR_SETUP_COOP_TASKRUN))) {
    errno = EINVAL;
    return -1;
  }
  long rc = syscall(__NR_io_uring_setup, entries, p);
  if (rc >= 0 && hook == HOOK_NO_NODROP) pp->features &= ~UR_FEAT_NODROP;
  if (rc >= 0 && hook == HOOK_NO_EXT_ARG) pp->features &= ~UR_FEAT_EXT_ARG;
  return rc;
}

/* How many accepts that succeeded `nomem` still turns into -ENOMEM. */
static int force_nomem;

static int test_accept_res(int res) {
  if (res >= 0 && force_nomem > 0) {
    force_nomem--;
    return -ENOMEM;
  }
  return res;
}

/* The errno `reserve` has the prefault's madvise answer, or 0 to pass it on;
 * with `madvise_only` set, only that advice is answered so (`huge`). */
static int madvise_errno, madvise_only;
/* `huge`: the MADV_POPULATE_WRITEs that found a page not yet resident in a
 * range already advised MADV_HUGEPAGE, the fault that compacts memory under
 * THP defrag `madvise` (NURING-69). */
static int ut_advised_faults, ut_track_advised;
static int advised_at(const void *p);
static int resident(const void *p, size_t len);

static int test_madvise(void *p, size_t len, int advice) {
  if (madvise_errno && (!madvise_only || advice == madvise_only)) {
    errno = madvise_errno;
    return -1;
  }
  if (ut_track_advised && advice == 23 && advised_at(p) == 1 && !resident(p, len)) ut_advised_faults++;
  return madvise(p, len, advice);
}

/* PBUF_RING registrations HOOK_PBUF_RESV refused for all-zero reserved
 * words, and those it passed on. */
static int pbuf_zero_refused, pbuf_resv_passed;

static long test_register(int fd, unsigned op, void *arg, unsigned nr) {
  /* Ubuntu's 6.8.0-136 and later (Launchpad #2162843): all-zero reserved
   * words are -EINVAL and a nonzero resv[0] is taken. The kernel underneath
   * checks the other way, so what it is handed has them zeroed. */
  if (hook == HOOK_PBUF_RESV && op == UR_REGISTER_PBUF_RING) {
    struct ur_buf_reg reg = *(const struct ur_buf_reg *)arg;
    if (reg.resv[0] == 0 && reg.resv[1] == 0 && reg.resv[2] == 0) {
      pbuf_zero_refused++;
      errno = EINVAL;
      return -1;
    }
    pbuf_resv_passed++;
    memset(reg.resv, 0, sizeof reg.resv);
    return syscall(__NR_io_uring_register, fd, op, &reg, nr);
  }
  long rc = syscall(__NR_io_uring_register, fd, op, arg, nr);
  if (rc >= 0 && hook == HOOK_NO_SEND && op == UR_REGISTER_PROBE)
    ((struct ur_probe *)arg)->ops[UR_OP_SEND].flags &= (uint16_t)~UR_OP_SUPPORTED;
  return rc;
}

#if defined(__x86_64__)
#define NATIVE_ARCH AUDIT_ARCH_X86_64
#elif defined(__aarch64__)
#define NATIVE_ARCH AUDIT_ARCH_AARCH64
#else
#error "uring-test knows the audit arch of x86_64 and aarch64 only"
#endif

static int fd_count(void) {
  DIR *d = opendir("/proc/self/fd");
  if (!d) return -1;
  int n = 0;
  struct dirent *e;
  while ((e = readdir(d)) != NULL)
    if (e->d_name[0] != '.') n++;
  closedir(d);
  return n - 1; /* the directory's own descriptor */
}

static int kernel_at_least(int want_major, int want_minor) {
  struct utsname u;
  int major = 0, minor = 0;
  if (uname(&u) == 0) sscanf(u.release, "%d.%d", &major, &minor);
  return major > want_major || (major == want_major && minor >= want_minor);
}

/* Whether a probe's answer is one the fallback stands for, so a mode skips:
 * io_uring absent or disabled, or a kernel older than the layer's floor.
 * Anything else negative is the layer failing on a kernel that has what it
 * needs, and the caller fails on it. */
/* Whether io_uring_setup itself refuses here: a probe's -EPERM or -ENOSYS
 * skips only when it came from setup, not from a register the probe passed
 * through. */
static int setup_refuses(int err) {
  struct ur_params pp;
  memset(&pp, 0, sizeof pp);
  long fd = syscall(__NR_io_uring_setup, 1, &pp);
  if (fd >= 0) {
    close((int)fd);
    return 0;
  }
  return errno == err;
}

static int probe_skips(int p) {
  if (((p == -ENOSYS || p == -EPERM) && setup_refuses(-p)) || (p == -EINVAL && !kernel_at_least(6, 1))) {
    printf("skip: io_uring is unavailable here (the probe answered %d)\n", p);
    return 1;
  }
  if (p < 0) fprintf(stderr, "uring-test: the probe answered %d on a kernel that should take the layer\n", p);
  return 0;
}

static int fail(const char *what) {
  fprintf(stderr, "uring-test: %s\n", what);
  return 1;
}

/* What one mode asks of the server and its clients. */
struct mode {
  const char *name;
  struct nish_uring_opts opts;
  int clients;
  int nofile;        /* the server's soft RLIMIT_NOFILE, 0 to leave it */
  int close_after;   /* the server closes each connection once it has echoed */
  int payload;       /* bytes each client sends and reads back */
  int big;           /* bytes the server sends in one call (the short and reset modes) */
  int reset;         /* the client resets the connection while that send is in flight */
  int hold;          /* the burst mode: see `taskrun` above */
};

/* The burst mode's handshake: the server writes a byte on `ready_pipe` once
 * every client is accepted, and the parent reads it before the clients send;
 * the parent writes a byte on `sent_pipe` once every client's write has
 * returned, which on loopback has queued the bytes on the server's sockets. */
static int ready_pipe[2] = {-1, -1};
static int sent_pipe[2] = {-1, -1};

static uint8_t pattern(int client, int i) { return (uint8_t)(client * 31 + i * 7 + 1); }

/* The echo server. Its exit status is the verdict on the set's side. */
static int serve(const struct mode *m, int listener, int base_fds) {
  alarm(60);
  if (m->nofile) {
    struct rlimit rl;
    if (getrlimit(RLIMIT_NOFILE, &rl) != 0) return fail("getrlimit");
    rl.rlim_cur = rl.rlim_max = (rlim_t)m->nofile;
    if (setrlimit(RLIMIT_NOFILE, &rl) != 0) return fail("setrlimit");
  }
  struct nish_uring_set *s;
  int rc = nish_uring_open(&s, listener, &m->opts);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  int *echoed = calloc((size_t)m->opts.rings_max * 65536, sizeof *echoed);
  int *pending = malloc((size_t)m->clients * 2 * sizeof *pending);
  int npending = 0;
  int closed = 0, live = 0, peak_live = 0, peak_fds = 0, checked_stale = 0, send_failed = 0;
  struct nish_uring_event ev[EVENTS_MAX];
  /* The burst mode keeps each connection's bytes until every client's are in,
   * so receiving them makes no submission that would enter the ring. */
  uint8_t *held = m->hold ? calloc((size_t)m->opts.slots, (size_t)m->payload) : NULL;
  int held_bytes = 0, released = 0;
  int burst_due = 0;
  uint8_t *big = NULL;
  if (m->big) {
    big = malloc((size_t)m->big);
    for (int i = 0; i < m->big; i++) big[i] = pattern(0, i);
  }
  while (closed < m->clients) {
    for (int i = 0; i < npending; i += 2) {
      if (nish_uring_close(s, pending[i], pending[i + 1]) == -EAGAIN) continue;
      closed++;
      live--;
      if (!checked_stale) {
        checked_stale = 1;
        if (nish_uring_send(s, pending[i], pending[i + 1], (const uint8_t *)"x", 1) != -EBADF)
          return fail("a send on a closed slot did not answer -EBADF");
        if (nish_uring_close(s, pending[i], pending[i + 1]) != -EBADF)
          return fail("a second close of a slot did not answer -EBADF");
      }
      pending[i] = pending[npending - 2];
      pending[i + 1] = pending[npending - 1];
      npending -= 2;
      i -= 2;
    }
    if (m->hold && held_bytes == m->clients * m->payload && !released) {
      released = 1;
      for (int slot = 0; slot < m->opts.slots; slot++)
        if (echoed[slot] && nish_uring_send(s, 0, slot, held + (size_t)slot * m->payload, m->payload) != m->payload)
          return fail("a held echo was refused");
    }
    /* The burst is queued on the ring: one wait that need not sleep must
     * take all of it, entering again past the kernel's 20 per enter. */
    int burst = burst_due == 1;
    int n = nish_uring_wait(s, burst ? 0 : 1000, ev, burst ? EVENTS_MAX : 64);
    if (n < 0) {
      fprintf(stderr, "uring-test: wait answered %d\n", n);
      return 1;
    }
    for (int i = 0; i < n; i++) {
      struct nish_uring_event *e = &ev[i];
      int *done = &echoed[e->ring * 65536 + e->slot];
      switch (e->kind) {
      case NISH_URING_ACCEPTED:
        *done = 0;
        if (++live > peak_live) peak_live = live;
        if (m->opts.slots && live > m->opts.slots * m->opts.rings_max) return fail("more live connections than slots");
        if (live == m->clients) {
          int now = fd_count();
          if (now < 0) return fail("the server could not count its descriptors");
          peak_fds = now - base_fds;
          if (m->hold) {
            /* Let the clients send all at once, and enter the ring again only
             * once every client's bytes are queued. */
            char c;
            if (write(ready_pipe[1], "r", 1) != 1) return fail("the ready byte");
            if (read(sent_pipe[0], &c, 1) != 1) return fail("the clients never said they had sent");
            burst_due = 1;
          }
        }
        break;
      case NISH_URING_DATA:
        if (m->hold) {
          if (e->ring != 0 || *done + e->res > m->payload) return fail("a burst byte landed where none was due");
          memcpy(held + (size_t)e->slot * m->payload + *done, e->data, (size_t)e->res);
          *done += e->res;
          held_bytes += e->res;
          break;
        }
        if (m->big) {
          if (nish_uring_send(s, e->ring, e->slot, big, m->big) != m->big) return fail("the big send was refused");
          break;
        }
        if (nish_uring_send(s, e->ring, e->slot, e->data, e->res) != e->res) return fail("an echo was refused");
        *done += e->res;
        if (m->close_after && *done == m->payload) {
          pending[npending++] = e->ring;
          pending[npending++] = e->slot;
        }
        break;
      case NISH_URING_HUP:
        /* The reset mode closes on the send's failure, which a close here could race. */
        if (m->reset) break;
        pending[npending++] = e->ring;
        pending[npending++] = e->slot;
        break;
      case NISH_URING_SEND_FAILED:
        if (m->reset) {
          send_failed++;
          pending[npending++] = e->ring;
          pending[npending++] = e->slot;
          break;
        }
        fprintf(stderr, "uring-test: a send failed with %d\n", e->res);
        return 1;
      case NISH_URING_ACCEPT_FAILED:
        fprintf(stderr, "uring-test: accepting failed with %d\n", e->res);
        return 1;
      default:
        return fail("an event of no known kind");
      }
    }
    if (burst) {
      burst_due = 2;
      if (held_bytes != m->clients * m->payload) {
        fprintf(stderr, "uring-test: one wait took %d of the burst's %d bytes; the ring kept the rest queued\n",
                held_bytes, m->clients * m->payload);
        return 1;
      }
    }
  }
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  fprintf(stderr,
          "uring-test %s: rings %lld, peak live %d, peak fds %d, taskrun re-entries %lld, overflow drains %lld, "
          "nobufs re-arms %lld, send requeues %lld\n",
          m->name, (long long)st.rings, peak_live, peak_fds, (long long)st.taskrun_reentries,
          (long long)st.overflow_drains, (long long)st.nobufs_rearms, (long long)st.send_requeues);
  if (st.bound_violations != 0) return fail("an accept landed past the table, or the table was full");
  if (st.accept_errors != 0) return fail("an accept failed");
  if (st.max_accepting_rings > 1) return fail("more than one ring accepted at once");
  if (st.live != 0) return fail("the set still counts live connections");
  if (strcmp(m->name, "beyond") == 0) {
    if (peak_live != m->clients) return fail("the 3,000 connections were not all held at once");
    if (st.rings != 3) return fail("3,000 connections under a limit of 1,024 did not take three rings");
    if (base_fds < 0 || peak_fds >= 64) return fail("the server's descriptor table grew by 64 or more");
  }
  if (strcmp(m->name, "bound") == 0 && peak_live > 8) return fail("the bound let more than 8 in");
  if (m->hold) {
    if (s->taskrun_worth != (m->opts.taskrun_worth ? (uint32_t)m->opts.taskrun_worth : UR_TASKRUN_WORTH))
      return fail("the set did not take its taskrun_worth, or its default");
    if (st.rings != 1) return fail("the burst did not stay on one ring");
    /* The cap is measured on v6.18 (docs/wp63-iouring-net.md §2, item 4). */
    if (kernel_at_least(6, 18) && st.taskrun_reentries == 0)
      return fail("a burst of 100 on one ring never needed the TASKRUN re-entry");
  }
  if (strcmp(m->name, "overflow") == 0 && st.overflow_drains == 0) return fail("a CQ of 8 never overflowed");
  /* The enters by cause (#3189): each sums to `enters`, a re-entry while
   * IORING_SQ_TASKRUN is up counts as taskrun whatever else is up, so taskrun
   * is the re-entries exactly and overflow is the drains that found no
   * TASKRUN, and a wait here sleeps in epoll, so it enters as a wake and never
   * as a direct wait. A label swapped between any two causes breaks one,
   * except submit with wake: only net_ring's pin of wake at 0 catches that. */
  fprintf(stderr, "uring-test %s: enters %lld, submit %lld, wait %lld, taskrun %lld, overflow %lld, wake %lld\n", m->name,
          (long long)st.enters, (long long)st.enters_by[UR_EC_SUBMIT], (long long)st.enters_by[UR_EC_WAIT],
          (long long)st.enters_by[UR_EC_TASKRUN], (long long)st.enters_by[UR_EC_OVERFLOW],
          (long long)st.enters_by[UR_EC_WAKE]);
  int64_t by_sum = 0;
  for (int c = 0; c < 5; c++) by_sum += st.enters_by[c];
  if (by_sum != st.enters) return fail("the enters by cause do not sum to the enters");
  if (st.enters_by[UR_EC_TASKRUN] != st.taskrun_reentries) return fail("the taskrun enters are not the TASKRUN re-entries");
  if (st.enters_by[UR_EC_OVERFLOW] > st.overflow_drains ||
      st.enters_by[UR_EC_OVERFLOW] + st.enters_by[UR_EC_TASKRUN] < st.overflow_drains)
    return fail("the overflow enters are not the drains that found TASKRUN down");
  if (st.enters_by[UR_EC_WAIT] != 0) return fail("an epoll wait counted a direct wait's enter");
  if (st.enters_by[UR_EC_SUBMIT] < 1) return fail("no flush counted a submit's enter");
  if (strcmp(m->name, "enters") == 0) {
    if (st.enters_by[UR_EC_OVERFLOW] < 1) return fail("a CQ of 8 under 256 clients made no overflow drain with TASKRUN down");
    if (st.enters_by[UR_EC_WAKE] < 1) return fail("no wake from epoll counted a wake's enter");
  }
  if (strcmp(m->name, "nobufs") == 0 && st.nobufs_rearms == 0) return fail("two buffers never ran out");
  if (m->reset && send_failed != 1) return fail("the reset send did not fail exactly once");
  int before = fd_count();
  nish_uring_destroy(s);
  if (fd_count() != before - 1 - 2 * (int)st.rings) return fail("destroy left a descriptor open");
  return 0;
}

static int read_all(int fd, uint8_t *p, int n) {
  int got = 0;
  while (got < n) {
    ssize_t k = read(fd, p + got, (size_t)(n - got));
    if (k <= 0) return -1;
    got += (int)k;
  }
  return 0;
}

/* The parent's side: connect every client, send, read every echo back. */
static int run_clients(const struct mode *m, int port) {
  int *fds = malloc((size_t)m->clients * sizeof *fds);
  struct sockaddr_in a;
  memset(&a, 0, sizeof a);
  a.sin_family = AF_INET;
  a.sin_port = htons((uint16_t)port);
  a.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  for (int c = 0; c < m->clients; c++) {
    fds[c] = socket(AF_INET, SOCK_STREAM, 0);
    if (fds[c] < 0) return fail("client socket");
    if (connect(fds[c], (struct sockaddr *)&a, sizeof a) != 0) return fail("client connect");
  }
  if (m->hold) {
    char r;
    if (read(ready_pipe[0], &r, 1) != 1) return fail("the server never accepted every client");
  }
  int len = m->big ? 1 : m->payload;
  uint8_t *buf = malloc(m->big ? (size_t)m->big : (size_t)len);
  for (int c = 0; c < m->clients; c++) {
    uint8_t out[4096];
    for (int i = 0; i < len; i++) out[i] = pattern(c, i);
    if (write(fds[c], out, (size_t)len) != len) return fail("client write");
  }
  if (m->hold && write(sent_pipe[1], "s", 1) != 1) return fail("the sent byte");
  if (m->reset) {
    /* One byte back says the big send is in the kernel; the reset fails it. */
    uint8_t z;
    if (read(fds[0], &z, 1) != 1) return fail("the big send never started");
    struct linger lg = {1, 0};
    if (setsockopt(fds[0], SOL_SOCKET, SO_LINGER, &lg, sizeof lg) != 0) return fail("SO_LINGER");
  } else if (m->big) {
    struct timespec t = {0, 200 * 1000 * 1000};
    nanosleep(&t, NULL);
    if (read_all(fds[0], buf, m->big) != 0) return fail("the big send came back short");
    for (int i = 0; i < m->big; i++)
      if (buf[i] != pattern(0, i)) return fail("the big send came back out of order");
  } else {
    for (int c = 0; c < m->clients; c++) {
      if (read_all(fds[c], buf, len) != 0) return fail("an echo never came back: a connection was dropped");
      for (int i = 0; i < len; i++)
        if (buf[i] != pattern(c, i)) return fail("an echo came back wrong");
      if (m->close_after) {
        uint8_t z;
        if (read(fds[c], &z, 1) != 0) return fail("a served connection was not closed");
      }
    }
  }
  for (int c = 0; c < m->clients; c++) close(fds[c]);
  free(fds);
  free(buf);
  return 0;
}

static int run_mode(const struct mode *m) {
  int base_fds = fd_count();
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  struct rlimit rl;
  if (getrlimit(RLIMIT_NOFILE, &rl) != 0) return fail("getrlimit");
  rlim_t want = (rlim_t)m->clients + 64;
  if (rl.rlim_max != RLIM_INFINITY && rl.rlim_max < want) {
    printf("skip: the hard RLIMIT_NOFILE (%llu) is too low for %d clients\n", (unsigned long long)rl.rlim_max,
           m->clients);
    return SKIP;
  }
  if (rl.rlim_cur != RLIM_INFINITY && rl.rlim_cur < want) {
    rl.rlim_cur = want;
    if (setrlimit(RLIMIT_NOFILE, &rl) != 0) return fail("setrlimit");
  }
  int l = socket(AF_INET, SOCK_STREAM, 0);
  int one = 1;
  setsockopt(l, SOL_SOCKET, SO_REUSEADDR, &one, sizeof one);
  struct sockaddr_in a;
  memset(&a, 0, sizeof a);
  a.sin_family = AF_INET;
  a.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  socklen_t al = sizeof a;
  if (bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 4096) != 0 ||
      getsockname(l, (struct sockaddr *)&a, &al) != 0)
    return fail("listener");
  if (m->hold && (pipe(ready_pipe) != 0 || pipe(sent_pipe) != 0)) return fail("pipe");
  fflush(NULL);
  pid_t pid = fork();
  if (pid < 0) return fail("fork");
  if (pid == 0) _exit(serve(m, l, base_fds));
  close(l);
  alarm(90);
  int rc = run_clients(m, ntohs(a.sin_port));
  if (rc != 0) {
    kill(pid, SIGKILL);
    waitpid(pid, NULL, 0);
    return rc;
  }
  int status;
  if (waitpid(pid, &status, 0) != pid) return fail("waitpid");
  if (!WIFEXITED(status)) return fail("the server died of a signal");
  return WEXITSTATUS(status);
}

/* A child installs a filter that answers `err` from syscall `nr` (none for
 * nr < 0), sets the hook, then asks the layer for a set. The probe and the
 * open must both answer `want`, the answer that sends a caller to epoll,
 * with no set and no descriptor left open. */
static int fallback_one(int nr, int err, enum hook h, int want) {
  fflush(NULL);
  pid_t pid = fork();
  if (pid < 0) return fail("fork");
  if (pid == 0) {
    if (nr >= 0) {
      struct sock_filter f[] = {
          BPF_STMT(BPF_LD | BPF_W | BPF_ABS, offsetof(struct seccomp_data, arch)),
          BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, NATIVE_ARCH, 1, 0),
          BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ALLOW),
          BPF_STMT(BPF_LD | BPF_W | BPF_ABS, offsetof(struct seccomp_data, nr)),
          BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, (unsigned)nr, 0, 1),
          BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ERRNO | ((unsigned)err & SECCOMP_RET_DATA)),
          BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ALLOW),
      };
      struct sock_fprog prog = {(unsigned short)(sizeof f / sizeof f[0]), f};
      if (prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0) != 0 || prctl(PR_SET_SECCOMP, SECCOMP_MODE_FILTER, &prog) != 0) {
        printf("skip: seccomp filters are unavailable here\n");
        _exit(SKIP);
      }
    }
    hook = h;
    setup_calls = 0; /* the parent's own probe counted too */
    int before = fd_count();
    int p = nish_uring_probe();
    if (p != want) {
      fprintf(stderr, "uring-test: case (syscall %d errno %d hook %d) wanted %d, but the probe answered %d\n", nr, err,
              (int)h, want, p);
      _exit(1);
    }
    struct nish_uring_set *s = (struct nish_uring_set *)1;
    int o = nish_uring_open(&s, 0, NULL);
    if (o != want || s != NULL) _exit(fail("the open did not answer the probe's refusal with no set"));
    if (fd_count() != before) _exit(fail("a refused probe left a descriptor open"));
    if (h == HOOK_EINVAL &&
        (setup_calls != 2 || (setup_flags_seen[0] & UR_SETUP_COOP_TASKRUN) ||
         !(setup_flags_seen[1] & UR_SETUP_COOP_TASKRUN)))
      _exit(fail("an -EINVAL setup was not tried once more with COOP_TASKRUN, then given up"));
    _exit(0);
  }
  int status;
  if (waitpid(pid, &status, 0) != pid) return fail("waitpid");
  if (!WIFEXITED(status)) return fail("a refused io_uring killed the process");
  return WEXITSTATUS(status);
}

/* A kernel that wants COOP_TASKRUN beside TASKRUN_FLAG: the second setup is
 * taken, and the set opens and works on it. */
static int fallback_coop(void) {
  fflush(NULL);
  pid_t pid = fork();
  if (pid < 0) return fail("fork");
  if (pid == 0) {
    hook = HOOK_WANT_COOP;
    setup_calls = 0;
    int l = socket(AF_INET, SOCK_STREAM, 0);
    struct sockaddr_in a = {.sin_family = AF_INET, .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
    if (l < 0 || bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 8) != 0) _exit(fail("listener"));
    int p = nish_uring_probe();
    if (p != 1) {
      fprintf(stderr, "uring-test: a kernel that wants COOP_TASKRUN made the probe answer %d\n", p);
      _exit(1);
    }
    struct nish_uring_set *s = NULL;
    struct nish_uring_opts o = {8, 1, 0, 0, 0, 0, 0};
    int rc = nish_uring_open(&s, l, &o);
    if (rc != 0 || s == NULL) {
      fprintf(stderr, "uring-test: a kernel that wants COOP_TASKRUN made the open answer %d\n", rc);
      _exit(1);
    }
    if (setup_calls != 4 || !(setup_flags_seen[3] & UR_SETUP_COOP_TASKRUN))
      _exit(fail("the ring was not made with COOP_TASKRUN"));
    nish_uring_destroy(s);
    close(l);
    _exit(0);
  }
  int status;
  if (waitpid(pid, &status, 0) != pid) return fail("waitpid");
  if (!WIFEXITED(status)) return fail("the COOP_TASKRUN case died of a signal");
  return WEXITSTATUS(status);
}

/* A kernel that refuses a provided-buffer ring with all-zero reserved words
 * and takes one with resv[0] set, as Ubuntu's 6.8.0-136 and later do: the
 * probe and the ring each retry once that way, and the set opens on it and
 * serves a client, rather than sending the caller to epoll. */
static int fallback_pbuf_resv(void) {
  fflush(NULL);
  pid_t pid = fork();
  if (pid < 0) return fail("fork");
  if (pid == 0) {
    hook = HOOK_PBUF_RESV;
    int l = socket(AF_INET, SOCK_STREAM, 0);
    struct sockaddr_in a = {.sin_family = AF_INET, .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
    socklen_t al = sizeof a;
    if (l < 0 || bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 8) != 0 ||
        getsockname(l, (struct sockaddr *)&a, &al) != 0)
      _exit(fail("listener"));
    int p = ur_probe_once();
    if (p != 1) {
      fprintf(stderr, "uring-test: a kernel that wants resv[0] set made the probe answer %d\n", p);
      _exit(1);
    }
    struct nish_uring_set *s = NULL;
    struct nish_uring_opts o = {8, 1, 0, 0, 0, 0, 0};
    int rc = nish_uring_open(&s, l, &o);
    if (rc != 0 || s == NULL) {
      fprintf(stderr, "uring-test: a kernel that wants resv[0] set made the open answer %d\n", rc);
      _exit(1);
    }
    /* The open probes again (the cache is nish_uring_probe's), so the probe
     * and the ring make three registrations, each refused once. */
    if (pbuf_zero_refused != 3 || pbuf_resv_passed != 3) {
      fprintf(stderr, "uring-test: %d registrations refused for zero reserved words, %d retried with resv[0] set\n",
              pbuf_zero_refused, pbuf_resv_passed);
      _exit(fail("the probe and the ring did not each retry their refused registration once with resv[0] set"));
    }
    int c = socket(AF_INET, SOCK_STREAM, 0);
    if (c < 0 || connect(c, (struct sockaddr *)&a, sizeof a) != 0 || write(c, "ping", 4) != 4) _exit(fail("client"));
    struct nish_uring_event ev[EVENTS_MAX];
    int got = 0;
    for (int i = 0; i < 200 && !got; i++) {
      int n = nish_uring_wait(s, 10, ev, EVENTS_MAX);
      for (int k = 0; k < n; k++)
        if (ev[k].kind == NISH_URING_DATA && ev[k].res == 4 && memcmp(ev[k].data, "ping", 4) == 0) got = 1;
    }
    if (!got) _exit(fail("the set opened on the retried ring received nothing"));
    close(c);
    nish_uring_destroy(s);
    close(l);
    _exit(0);
  }
  int status;
  if (waitpid(pid, &status, 0) != pid) return fail("waitpid");
  if (!WIFEXITED(status)) return fail("the resv[0] case died of a signal");
  return WEXITSTATUS(status);
}

static int fallback(void) {
  /* The cases a refused setup answers need no io_uring underneath. */
  static const int refused[][4] = {
      {__NR_io_uring_setup, EPERM, HOOK_NONE, -EPERM},
      {__NR_io_uring_setup, ENOSYS, HOOK_NONE, -ENOSYS},
      {__NR_io_uring_setup, EINVAL, HOOK_NONE, -EINVAL},
      {-1, 0, HOOK_EINVAL, -EINVAL},
  };
  /* A runner without seccomp filters skips the filtered cases, and the
   * hook cases, which need none, still run. */
  int no_seccomp = 0;
  for (size_t i = 0; i < sizeof refused / sizeof refused[0]; i++) {
    int rc = fallback_one(refused[i][0], refused[i][1], (enum hook)refused[i][2], refused[i][3]);
    if (rc == SKIP) no_seccomp = 1;
    else if (rc != 0) return rc;
  }
  /* The rest need a setup the kernel takes. The probe's cache is not read:
   * every case forks, and a child would inherit it. */
  int have = ur_probe_once();
  if (probe_skips(have)) return SKIP;
  if (have <= 0) return 1;
  static const int missing[][4] = {
      {__NR_io_uring_register, EPERM, HOOK_NONE, -EPERM},
      {__NR_io_uring_register, EINVAL, HOOK_NONE, -EOPNOTSUPP},
      {-1, 0, HOOK_NO_NODROP, -EOPNOTSUPP},
      {-1, 0, HOOK_NO_SEND, -EOPNOTSUPP},
  };
  for (size_t i = 0; i < sizeof missing / sizeof missing[0]; i++) {
    int rc = fallback_one(missing[i][0], missing[i][1], (enum hook)missing[i][2], missing[i][3]);
    if (rc == SKIP) no_seccomp = 1;
    else if (rc != 0) return rc;
  }
  int rc = fallback_coop();
  if (rc != 0) return rc;
  rc = fallback_pbuf_resv();
  if (rc != 0) return rc;
  if (no_seccomp) {
    printf("skip: seccomp filters are unavailable here; the hook cases passed\n");
    return SKIP;
  }
  return 0;
}

/* The `move` mode's wait: one that need not sleep, after which no ring may
 * hold a submission the kernel has not been handed. Records the ring and
 * slot of each accept; any other event but a hang-up is a failure. */
static int move_wait(struct nish_uring_set *s, int *ring, int *slot) {
  struct nish_uring_event ev[EVENTS_MAX];
  int n = nish_uring_wait(s, 0, ev, EVENTS_MAX);
  if (n < 0) {
    fprintf(stderr, "uring-test: wait answered %d\n", n);
    return -1;
  }
  for (int ri = 0; ri < s->nrings; ri++)
    if (s->rings[ri]->to_submit) {
      fprintf(stderr, "uring-test: a wait returned %d events with %u submissions still queued on ring %d\n", n,
              s->rings[ri]->to_submit, ri);
      return -1;
    }
  for (int i = 0; i < n; i++) {
    if (ev[i].kind == NISH_URING_ACCEPTED) {
      *ring = ev[i].ring;
      *slot = ev[i].slot;
    } else if (ev[i].kind != NISH_URING_HUP) {
      fprintf(stderr, "uring-test: an event of kind %d where only accepts were due\n", (int)ev[i].kind);
      return -1;
    }
  }
  return n;
}

/* What `move` prints when a client sat in the backlog: the kernel, the set
 * and every ring as user space sees it, and each ring's fdinfo, whose poll
 * list shows whether the kernel holds an accept. Then a wait of 0 and an
 * entry with GETEVENTS on every ring tell which side lost it: an accept that
 * appears now was armed and its eventfd never woke the sleep; none at all
 * means no accept was armed. */
static void move_dump(struct nish_uring_set *s, int client) {
  struct utsname u;
  if (uname(&u) != 0) strcpy(u.release, "?");
  fprintf(stderr, "uring-test: kernel %s, client %d of 5, acceptor %d, accept_stopped %d, rings %d of %d, sleep %d\n",
          u.release, client + 1, s->acceptor, s->accept_stopped, s->nrings, s->rings_max, nish_uring_sleep_ms(s, -1));
  for (int ri = 0; ri < s->nrings; ri++) {
    struct ur_ring *r = s->rings[ri];
    struct pollfd q = {r->efd, POLLIN, 0};
    fprintf(stderr,
            "uring-test: ring %d: live %ld accepting %ld to_submit %u sq_flags %#x sq head %u tail %u cq head %u tail %u "
            "efd readable %d\n",
            ri, (long)r->live, (long)r->accepting, r->to_submit, __atomic_load_n(r->sq_flags, __ATOMIC_ACQUIRE),
            __atomic_load_n(r->sq_head, __ATOMIC_ACQUIRE), r->sq_local_tail, *r->cq_head,
            __atomic_load_n(r->cq_tail, __ATOMIC_ACQUIRE), poll(&q, 1, 0));
    for (uint32_t sl = 0; sl < s->slots; sl++) fprintf(stderr, "uring-test:   slot %u state %#x\n", sl, r->sl[sl].st);
    char path[64], buf[4096];
    snprintf(path, sizeof path, "/proc/self/fdinfo/%d", r->fd);
    FILE *f = fopen(path, "r");
    if (!f) continue;
    while (fgets(buf, sizeof buf, f)) fprintf(stderr, "uring-test:   fdinfo %s", buf);
    fclose(f);
  }
  struct nish_uring_event ev[EVENTS_MAX];
  int n = nish_uring_wait(s, 0, ev, EVENTS_MAX);
  for (int i = 0; i < n; i++)
    fprintf(stderr, "uring-test: a wait of 0 after the timeout found kind %d ring %d slot %d res %d\n", (int)ev[i].kind,
            ev[i].ring, ev[i].slot, ev[i].res);
  if (n <= 0) fprintf(stderr, "uring-test: a wait of 0 after the timeout answered %d\n", n);
  for (int ri = 0; ri < s->nrings; ri++) {
    int rc = ur_enter(s->rings[ri], 0, 0, UR_ENTER_GETEVENTS, UR_EC_SUBMIT);
    int k = ur_service(s, ri, ev, EVENTS_MAX);
    fprintf(stderr, "uring-test: ring %d entered with GETEVENTS (%d) and gave %d events%s\n", ri, rc, k,
            k > 0 && ev[0].kind == NISH_URING_ACCEPTED ? ", an accept first" : "");
  }
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  fprintf(stderr, "uring-test: stats accepting %ld accept_errors %ld bound_violations %ld\n", (long)st.accepting,
          (long)st.accept_errors, (long)st.bound_violations);
}

static long long now_ms(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return (long long)t.tv_sec * 1000 + t.tv_nsec / 1000000;
}

/* Connect one client and sleep on the set's descriptor, as a caller's own
 * loop would, until the set accepts it. Each sleep is as long as
 * `nish_uring_sleep_ms` answers, and a wait of 0 follows it whether or not the
 * descriptor became readable, because 7.0 can hold the accept as task work
 * without signalling the eventfd (NURING-8). The set is idle first: a wait
 * found nothing, the descriptor is not readable and the set asks for no wait
 * now, and a set that never gets there in 100 waits fails. A client the set
 * has not accepted within 5 seconds fails as a lost wake. */
static int move_accept(struct nish_uring_set *s, int client, const struct sockaddr_in *a, int *fd, int *ring,
                       int *slot) {
  int r = -1, sl = -1, idle = 0;
  for (int i = 0; i < 100 && !idle; i++) {
    struct pollfd q = {nish_uring_fd(s), POLLIN, 0};
    int n = move_wait(s, &r, &sl);
    if (n < 0) return 1;
    idle = n == 0 && poll(&q, 1, 0) == 0 && nish_uring_sleep_ms(s, -1) > 0;
  }
  if (r >= 0) return fail("an accept arrived with no client connecting");
  if (!idle) return fail("the set asked for a wait after each of 100 waits with no client connecting");
  *fd = socket(AF_INET, SOCK_STREAM, 0);
  if (*fd < 0 || connect(*fd, (const struct sockaddr *)a, sizeof *a) != 0) return fail("client connect");
  long long deadline = now_ms() + 5000;
  while (r < 0) {
    if (now_ms() > deadline) {
      move_dump(s, client);
      return fail("a client waited in the backlog with no accept in the kernel");
    }
    struct pollfd q = {nish_uring_fd(s), POLLIN, 0};
    if (poll(&q, 1, nish_uring_sleep_ms(s, -1)) < 0) return fail("poll on the set's descriptor");
    if (move_wait(s, &r, &sl) < 0) return 1;
  }
  *ring = r;
  *slot = sl;
  return 0;
}

/* Rings of two slots: fill ring 0, which makes ring 1; free a slot on ring 0;
 * fill ring 1. Its last accept moves the accepting job back to ring 0, which
 * that wait serviced before ring 1, and the next client must be accepted
 * there while the caller sleeps on the set's descriptor. */
static int move(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  int l = socket(AF_INET, SOCK_STREAM, 0);
  struct sockaddr_in a = {.sin_family = AF_INET, .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  socklen_t al = sizeof a;
  if (l < 0 || bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 64) != 0 ||
      getsockname(l, (struct sockaddr *)&a, &al) != 0)
    return fail("listener");
  struct nish_uring_set *s;
  struct nish_uring_opts o = {2, 2, 0, 0, 0, 0, 0};
  int rc = nish_uring_open(&s, l, &o);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  static const int want[5] = {0, 0, 1, 1, 0};
  int fds[5], ring[5], slot[5];
  for (int c = 0; c < 5; c++) {
    if (move_accept(s, c, &a, &fds[c], &ring[c], &slot[c]) != 0) return 1;
    if (ring[c] != want[c]) {
      fprintf(stderr, "uring-test: client %d was accepted on ring %d, not %d\n", c + 1, ring[c], want[c]);
      return 1;
    }
    if (c == 1) {
      if (s->nrings != 2) return fail("a full ring 0 did not make ring 1");
      if (nish_uring_close(s, ring[0], slot[0]) != 0) return fail("the close was refused");
      int r = -1, sl = -1;
      if (move_wait(s, &r, &sl) < 0) return 1;
      uint8_t z;
      if (read(fds[0], &z, 1) != 0) return fail("the closed client did not read end of file");
    }
  }
  if (s->acceptor != 0) return fail("the accepting job left ring 0 with a slot free there");
  nish_uring_destroy(s);
  for (int c = 0; c < 5; c++) close(fds[c]);
  close(l);
  return 0;
}

/* `parked`'s clients and what each slot has taken. The bytes a client sends
 * depend on their offset's 256-byte block too, so a buffer delivered out of
 * order reads wrong even where `pattern` would repeat. */
#define PK_CLIENTS 32
#define PK_BYTES 8192
#define PK_BUFS 4
static uint8_t pk_byte(int client, int i) { return (uint8_t)(client * 31 + i * 7 + (i >> 8) * 13 + 1); }
static int pk_client[PK_CLIENTS + 1], pk_got[PK_CLIENTS + 1], pk_slot_client[PK_CLIENTS], pk_next = -1;
static long pk_woke_max;

/* One wait of `parked`, with its checks: no wait wakes more parked recvs
 * than the ring has buffers, the parked FIFO is worked from its oldest end
 * with the rest kept in order, and every byte lands at its client's next
 * offset. `closed` is the one slot the caller closed while it was parked, or
 * -1: its entry may be dropped without a wake. */
static int pk_pump(struct nish_uring_set *s, int closed) {
  struct ur_ring *r = s->rings[0];
  uint32_t before[PK_CLIENTS], nb = r->nparked;
  for (uint32_t i = 0; i < nb; i++) before[i] = r->parked[(r->phead + i) % r->pcap];
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  int64_t rearms = st.parked_rearms;
  struct nish_uring_event ev[EVENTS_MAX];
  int n = nish_uring_wait(s, 100, ev, EVENTS_MAX);
  if (n < 0) {
    fprintf(stderr, "uring-test: wait answered %d\n", n);
    return 1;
  }
  nish_uring_stats(s, &st);
  long woke = (long)(st.parked_rearms - rearms);
  if (woke > pk_woke_max) pk_woke_max = woke;
  if (woke > PK_BUFS) {
    fprintf(stderr, "uring-test: one wait woke %ld parked recvs on a ring of %d buffers\n", woke, PK_BUFS);
    return 1;
  }
  if (st.parked != (int64_t)r->nparked) return fail("the stats' parked count is not the FIFO's length");
  /* What the wait left of the FIFO it started with is the newest part of it,
   * in order, ahead of anything parked since. */
  uint32_t k = nb;
  if (r->nparked)
    for (uint32_t i = 0; i < nb; i++)
      if (before[i] == r->parked[r->phead]) k = i;
  for (uint32_t j = 0; k + j < nb; j++)
    if (j >= r->nparked || r->parked[(r->phead + j) % r->pcap] != before[k + j])
      return fail("a wait left the parked FIFO out of order");
  int dropped = 0;
  for (uint32_t i = 0; i < k; i++) dropped += (int)before[i] == closed;
  /* The closed slot's entry is dropped, or wakes its new connection when
   * that one ran out of buffers too. */
  if ((long)k != woke + dropped && (long)k != woke) {
    fprintf(stderr, "uring-test: a wait took %u off the parked FIFO but woke %ld, the closed slot %s among them\n", k,
            woke, dropped ? "dropped" : "not");
    return 1;
  }
  for (int i = 0; i < n; i++) {
    struct nish_uring_event *e = &ev[i];
    if (e->ring != 0 || e->slot >= PK_CLIENTS) return fail("an event past the ring's 32 slots");
    if (e->kind == NISH_URING_ACCEPTED) {
      if (pk_next < 0) return fail("an accept arrived with no client connecting");
      pk_slot_client[e->slot] = pk_next;
      pk_client[pk_next] = (int)e->slot;
      pk_next = -1;
    } else if (e->kind == NISH_URING_DATA) {
      int c = pk_slot_client[e->slot];
      if (c < 0) return fail("bytes arrived on a slot with no client");
      for (int b = 0; b < e->res; b++)
        if (e->data[b] != pk_byte(c, pk_got[c] + b)) {
          fprintf(stderr, "uring-test: client %d's byte %d arrived out of order\n", c, pk_got[c] + b);
          return 1;
        }
      pk_got[c] += e->res;
    } else {
      fprintf(stderr, "uring-test: an event of kind %d where only accepts and bytes were due\n", (int)e->kind);
      return 1;
    }
  }
  return 0;
}

static int pk_send(int fd, int client) {
  uint8_t out[PK_BYTES];
  for (int i = 0; i < PK_BYTES; i++) out[i] = pk_byte(client, pk_got[client] + i);
  return write(fd, out, PK_BYTES) == PK_BYTES ? 0 : fail("client write");
}

/* `parked`: one ring of 32 slots and four 256-byte buffers, under 32
 * clients that each send 8 KiB at once, twice. Recvs run out of buffers
 * and park; each wait wakes at most four of them, the oldest first, and
 * every client's bytes arrive whole and in order (NURING-61). The FIFO must
 * outgrow the buffers, so a wait that woke every parked recv at once fails.
 * In the second round the newest parked slot is closed and its slot taken
 * by a new client while its entry is still on the FIFO: the entry keeps its
 * place, the FIFO holds the slot once, the entry costs no wake unless the
 * new connection is parked too, and its bytes arrive whole. */
static int parked(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  int l = socket(AF_INET, SOCK_STREAM, 0);
  struct sockaddr_in a = {.sin_family = AF_INET, .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  socklen_t al = sizeof a;
  if (l < 0 || bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 64) != 0 ||
      getsockname(l, (struct sockaddr *)&a, &al) != 0)
    return fail("listener");
  struct nish_uring_set *s;
  struct nish_uring_opts o = {PK_CLIENTS, 1, 0, 0, PK_BUFS, 256, 0};
  int rc = nish_uring_open(&s, l, &o);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  int fds[PK_CLIENTS + 1];
  for (int i = 0; i < PK_CLIENTS; i++) pk_slot_client[i] = -1;
  /* Connect one at a time, so each accept names its client. */
  for (int c = 0; c < PK_CLIENTS; c++) {
    fds[c] = socket(AF_INET, SOCK_STREAM, 0);
    if (fds[c] < 0 || connect(fds[c], (struct sockaddr *)&a, sizeof a) != 0) return fail("client connect");
    pk_next = c;
    for (long long deadline = now_ms() + 5000; pk_next >= 0;) {
      if (now_ms() > deadline) return fail("a client was never accepted");
      if (pk_pump(s, -1) != 0) return 1;
    }
  }
  for (int round = 0; round < 2; round++) {
    for (int c = 0; c < PK_CLIENTS; c++)
      if (fds[c] >= 0 && pk_send(fds[c], c) != 0) return 1;
    int closed = -1, want = 0;
    long long deadline = now_ms() + 20000;
    for (;;) {
      if (now_ms() > deadline) return fail("the clients' bytes never all arrived");
      if (pk_pump(s, closed) != 0) return 1;
      struct ur_ring *r = s->rings[0];
      if (round == 1 && closed < 0 && r->nparked >= 2) {
        /* The newest parked slot: the FIFO reaches it after the waits below
         * have reused it. */
        uint32_t at = (r->phead + r->nparked - 1) % r->pcap;
        closed = (int)r->parked[at];
        int c = pk_slot_client[closed];
        while ((rc = nish_uring_close(s, 0, (uint32_t)closed)) == -EAGAIN)
          if (pk_pump(s, closed) != 0) return 1;
        if (rc != 0) return fail("the close of a parked slot was refused");
        if (!(r->sl[closed].st & ST_PARKED)) return fail("a close took a parked slot off the FIFO's marks");
        close(fds[c]);
        fds[c] = -1;
        pk_slot_client[closed] = -1;
        pk_got[c] = PK_BYTES * 2;
        fds[PK_CLIENTS] = socket(AF_INET, SOCK_STREAM, 0);
        if (fds[PK_CLIENTS] < 0 || connect(fds[PK_CLIENTS], (struct sockaddr *)&a, sizeof a) != 0)
          return fail("client connect");
        pk_next = PK_CLIENTS;
        while (pk_next >= 0) {
          if (now_ms() > deadline) return fail("the new client was never accepted");
          if (pk_pump(s, closed) != 0) return 1;
        }
        if (pk_client[PK_CLIENTS] != closed) return fail("the new client did not take the closed slot");
        if (!(r->sl[closed].st & ST_PARKED)) return fail("the new client's accept took its slot off the FIFO's marks");
        if (pk_send(fds[PK_CLIENTS], PK_CLIENTS) != 0) return 1;
        want = PK_BYTES;
      }
      int done = r->nparked == 0 && (round == 0 || closed >= 0) && pk_got[PK_CLIENTS] == want;
      for (int c = 0; c < PK_CLIENTS; c++) done = done && pk_got[c] == PK_BYTES * (round + 1);
      if (done) break;
    }
  }
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  printf("parked: peak %lld on the FIFO, %lld woken, %lld -ENOBUFS, at most %ld woken by one wait\n",
         (long long)st.parked_peak, (long long)st.parked_rearms, (long long)st.nobufs_rearms, pk_woke_max);
  if (st.nobufs_rearms == 0) return fail("four buffers never ran out");
  if (st.parked_peak <= PK_BUFS) return fail("the FIFO never held more slots than the ring has buffers");
  if (pk_woke_max == 0) return fail("no wait woke a parked recv");
  nish_uring_destroy(s);
  for (int c = 0; c <= PK_CLIENTS; c++)
    if (fds[c] >= 0) close(fds[c]);
  close(l);
  return 0;
}

/* A listener on a loopback port of its own, for `listeners`. */
static int loopback_listener(struct sockaddr_in *a) {
  int l = socket(AF_INET, SOCK_STREAM, 0);
  memset(a, 0, sizeof *a);
  a->sin_family = AF_INET;
  a->sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  socklen_t al = sizeof *a;
  if (l < 0 || bind(l, (struct sockaddr *)a, sizeof *a) != 0 || listen(l, 64) != 0 ||
      getsockname(l, (struct sockaddr *)a, &al) != 0)
    return -1;
  return l;
}

/* The accepts in flight on every ring of `s`. */
static long accepts_in_flight(const struct nish_uring_set *s) {
  long n = 0;
  for (int i = 0; i < s->nrings; i++) n += s->rings[i]->accepting;
  return n;
}

/* `listeners`: a set given a second listener keeps accepts in flight on
 * both and takes clients from each. The two are on ports of their own, so
 * the test chooses the queue a client waits in, where SO_REUSEPORT listeners
 * of one port would leave that to the kernel's hash. The open puts its
 * accepts on the first, and rings of 16 slots leave no room for the
 * second's: the set must hand the job to a second ring, where the second
 * listener gets accepts, rather than leave its clients waiting behind
 * accepts on a listener no client reaches. A client of the second waits in
 * the backlog for ever if it does not. Then the set holds at most
 * UR_LISTENERS_MAX. */
static int listeners(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  struct sockaddr_in a0, a1;
  int l0 = loopback_listener(&a0), l1 = loopback_listener(&a1);
  if (l0 < 0 || l1 < 0) return fail("listener");
  struct nish_uring_set *s;
  struct nish_uring_opts o = {16, 2, 0, 0, 0, 0, 0};
  int rc = nish_uring_open(&s, l0, &o);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  if (nish_uring_add_listener(s, l1) != 0) return fail("a second listener was refused");
  if (s->lin[0] == 0 || s->lin[1] == 0) return fail("a listener had no accept in flight");
  if (s->nrings != 2 || s->acceptor != 1) return fail("the second listener's accepts did not move to a second ring");
  int fds[6], ring, slot, on[2] = {0, 0};
  for (int c = 0; c < 6; c++) {
    if (move_accept(s, c, c % 2 ? &a1 : &a0, &fds[c], &ring, &slot) != 0) return 1;
    if (s->lin[0] + s->lin[1] != (uint32_t)accepts_in_flight(s)) return fail("the listeners' accepts do not add up");
    on[ring]++;
  }
  if (s->stats.live != 6) return fail("the set does not hold the six clients");
  printf("clients accepted: %d on ring 0, %d on ring 1\n", on[0], on[1]);
  int extra[UR_LISTENERS_MAX];
  int n = 0;
  for (; n < UR_LISTENERS_MAX; n++) {
    struct sockaddr_in ax;
    extra[n] = loopback_listener(&ax);
    if (extra[n] < 0) return fail("listener");
    if (nish_uring_add_listener(s, extra[n]) != 0) break;
  }
  if (n != UR_LISTENERS_MAX - 2 || s->nlisteners != UR_LISTENERS_MAX) return fail("the set did not hold exactly UR_LISTENERS_MAX listeners");
  nish_uring_destroy(s);
  for (int i = 0; i <= n && i < UR_LISTENERS_MAX; i++) close(extra[i]);
  for (int c = 0; c < 6; c++) close(fds[c]);
  close(l0);
  close(l1);
  return 0;
}

/* A close cancels what the slot still has in the kernel by each request's own
 * tag, the armed recv's and the head send's, never by the slot's descriptor,
 * whose match walks every request the ring holds. The send must still be
 * cancelled, or it would keep the socket open after the close: client A does
 * not read while the server queues 64 MiB, far more than the two sockets'
 * buffers hold, so the send stays in the kernel; the server closes the slot,
 * and A then reads to the end of the stream having received far less than
 * the 64 MiB. */
static int closesend(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  int l = socket(AF_INET, SOCK_STREAM, 0);
  struct sockaddr_in a = {.sin_family = AF_INET, .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  socklen_t al = sizeof a;
  if (l < 0 || bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 64) != 0 ||
      getsockname(l, (struct sockaddr *)&a, &al) != 0)
    return fail("listener");
  struct nish_uring_set *s;
  struct nish_uring_opts o = {1, 1, 0, 0, 0, 0, 0};
  int rc = nish_uring_open(&s, l, &o);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  int fa, ra, sa;
  if (move_accept(s, 0, &a, &fa, &ra, &sa) != 0) return 1;
  enum { TOTAL = 64 << 20, CHUNK = 1 << 16 };
  static uint8_t chunk[CHUNK];
  memset(chunk, 'z', sizeof chunk);
  long long deadline = now_ms() + 10000;
  for (int sent = 0; sent < TOTAL;) {
    int32_t n = nish_uring_send(s, ra, sa, chunk, CHUNK);
    if (n < 0 && n != -EAGAIN) return fail("the send was refused");
    if (n > 0) sent += n;
    if (now_ms() > deadline) return fail("the sends were not queued");
  }
  /* Until the head send is in the kernel and the rest waits behind it. */
  struct ur_send *q;
  while ((q = s->rings[ra]->sl[sa].first) == NULL || !q->in_flight) {
    if (now_ms() > deadline) return fail("the head send did not go in flight");
    struct nish_uring_event ev[EVENTS_MAX];
    if (nish_uring_wait(s, 0, ev, EVENTS_MAX) < 0) return fail("wait");
  }
  while ((rc = nish_uring_close(s, ra, sa)) == -EAGAIN) {
    if (now_ms() > deadline) return fail("the close was refused");
    struct nish_uring_event ev[EVENTS_MAX];
    if (nish_uring_wait(s, 0, ev, EVENTS_MAX) < 0) return fail("wait");
  }
  if (rc != 0) return fail("the close answered an error");
  for (int i = 0; i < 20; i++) {
    struct nish_uring_event ev[EVENTS_MAX];
    if (nish_uring_wait(s, 0, ev, EVENTS_MAX) < 0) return fail("wait");
  }
  long total = 0;
  static uint8_t got[CHUNK];
  for (;;) {
    struct pollfd pq = {fa, POLLIN, 0};
    if (poll(&pq, 1, 5000) <= 0) return fail("the client saw neither data nor the end of the stream: the close left the socket open");
    ssize_t n = read(fa, got, sizeof got);
    if (n == 0) break;
    if (n < 0) {
      if (errno == ECONNRESET) break;
      return fail("client read");
    }
    total += n;
    if (total >= TOTAL) return fail("the client read all 64 MiB: the close did not cancel the send in flight");
  }
  nish_uring_destroy(s);
  close(fa);
  close(l);
  return 0;
}

/* A SHUTDOWN runs on io-wq, which looks the slot's file up only when it runs,
 * so a close must not free the slot while one is in flight (NURING-39). A
 * one-slot set accepts client A while client B waits in the backlog, queues
 * A's shutdown and at once closes A, which frees the slot to B. The close
 * answers -EAGAIN until the shutdown has completed; then A reads its byte and
 * the end of the stream, and B, accepted into the same slot, reads nothing:
 * no shutdown reached it. */
static int shutclose(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  int l = socket(AF_INET, SOCK_STREAM, 0);
  struct sockaddr_in a = {.sin_family = AF_INET, .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  socklen_t al = sizeof a;
  if (l < 0 || bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 64) != 0 ||
      getsockname(l, (struct sockaddr *)&a, &al) != 0)
    return fail("listener");
  struct nish_uring_set *s;
  struct nish_uring_opts o = {1, 1, 0, 0, 0, 0, 0};
  int rc = nish_uring_open(&s, l, &o);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  int fa, ra, sa;
  if (move_accept(s, 0, &a, &fa, &ra, &sa) != 0) return 1;
  int fb = socket(AF_INET, SOCK_STREAM, 0);
  if (fb < 0 || connect(fb, (const struct sockaddr *)&a, sizeof a) != 0) return fail("client B connect");
  if (nish_uring_send(s, ra, sa, (const uint8_t *)"x", 1) != 1) return fail("the send was refused");
  if (nish_uring_shutdown(s, ra, sa, 1) != 0) return fail("the shutdown was refused");
  /* Wait for the send, so the shutdown is the slot's head and in flight. */
  long long deadline = now_ms() + 5000;
  struct ur_send *q;
  while ((q = s->rings[ra]->sl[sa].first) != NULL && q->how < 0) {
    if (now_ms() > deadline) return fail("the send did not complete");
    struct nish_uring_event ev[EVENTS_MAX];
    if (nish_uring_wait(s, 0, ev, EVENTS_MAX) < 0) return fail("wait");
  }
  int refused = 0;
  while ((rc = nish_uring_close(s, ra, sa)) == -EAGAIN) {
    refused = 1;
    if (now_ms() > deadline) return fail("the close was refused past the shutdown");
    struct nish_uring_event ev[EVENTS_MAX];
    if (nish_uring_wait(s, 0, ev, EVENTS_MAX) < 0) return fail("wait");
  }
  if (rc != 0) return fail("the close answered an error");
  if (q != NULL && !refused) return fail("a close with the shutdown in flight was not refused");
  int rb = -1, sb = -1;
  while (rb < 0) {
    if (now_ms() > deadline) return fail("client B was not accepted");
    struct pollfd pq = {nish_uring_fd(s), POLLIN, 0};
    if (poll(&pq, 1, nish_uring_sleep_ms(s, -1)) < 0) return fail("poll on the set's descriptor");
    if (move_wait(s, &rb, &sb) < 0) return 1;
  }
  if (rb != ra || sb != sa) return fail("client B was not accepted into A's slot");
  uint8_t got[2];
  if (read_all(fa, got, 1) != 0 || got[0] != 'x' || read(fa, got, 1) != 0)
    return fail("client A did not read its byte and the end of the stream");
  struct pollfd bq = {fb, POLLIN, 0};
  int ready = poll(&bq, 1, 300);
  if (ready != 0) return fail("client B read the end of the stream: A's shutdown reached the slot's next connection");
  nish_uring_destroy(s);
  close(fa);
  close(fb);
  close(l);
  return 0;
}

/* A ring whose eventfd says nothing: a client that connects while a wait of
 * -1 sleeps must still be accepted, by the wait's own bound. Without it the
 * wait would sleep until the alarm. */
static int nowake(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(10);
  int l = socket(AF_INET, SOCK_STREAM, 0);
  struct sockaddr_in a = {.sin_family = AF_INET, .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  socklen_t al = sizeof a;
  if (l < 0 || bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 64) != 0 ||
      getsockname(l, (struct sockaddr *)&a, &al) != 0)
    return fail("listener");
  struct nish_uring_set *s;
  struct nish_uring_opts o = {8, 1, 0, 0, 0, 0, 0};
  int rc = nish_uring_open(&s, l, &o);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  struct nish_uring_event ev[EVENTS_MAX];
  if (nish_uring_wait(s, 0, ev, EVENTS_MAX) != 0) return fail("a wait found events with no client connecting");
  rc = ur_register(s->rings[0]->fd, UR_UNREGISTER_EVENTFD, NULL, 0);
  if (rc < 0) {
    fprintf(stderr, "uring-test: unregistering the eventfd answered %d\n", rc);
    return 1;
  }
  pid_t kid = fork();
  if (kid < 0) return fail("fork");
  if (kid == 0) {
    /* Connect once the parent sleeps, and hold the connection until killed. */
    struct timespec d = {0, 200 * 1000 * 1000};
    nanosleep(&d, NULL);
    int c = socket(AF_INET, SOCK_STREAM, 0);
    if (c < 0 || connect(c, (const struct sockaddr *)&a, sizeof a) != 0) _exit(1);
    pause();
    _exit(0);
  }
  /* A wait of -1 answers 0 when something interrupts its sleep, which here
   * can be task work the kernel queues on this thread with no signal sent:
   * wait again. */
  long long t0 = now_ms(), took = 0;
  int n = 0;
  while (n == 0 && took <= 1200) {
    n = nish_uring_wait(s, -1, ev, EVENTS_MAX);
    took = now_ms() - t0;
  }
  kill(kid, SIGKILL);
  waitpid(kid, NULL, 0);
  if (n != 1 || ev[0].kind != NISH_URING_ACCEPTED) {
    fprintf(stderr, "uring-test: a wait of -1 answered %d (first kind %d), not one accept\n", n, n > 0 ? (int)ev[0].kind : -1);
    return 1;
  }
  if (took > 1200) {
    fprintf(stderr, "uring-test: the accept took %lld ms for a client that connected after 200\n", took);
    return 1;
  }
  nish_uring_destroy(s);
  close(l);
  return 0;
}

/* A TASKRUN flag that stays up with no task work behind it (NURING-65): taken
 * as work at once, every wait entered and every sleep answered 0, so an idle
 * set spun on io_uring_enter; never taken again, a completion the flag stood
 * for would wait for an eventfd signal the kernel may lose (NURING-8). */
static int stale(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(10);
  int l = socket(AF_INET, SOCK_STREAM, 0);
  struct sockaddr_in a = {.sin_family = AF_INET, .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  socklen_t al = sizeof a;
  if (l < 0 || bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 64) != 0 ||
      getsockname(l, (struct sockaddr *)&a, &al) != 0)
    return fail("listener");
  struct nish_uring_set *s;
  struct nish_uring_opts o = {8, 1, 0, 0, 0, 0, 0};
  int rc = nish_uring_open(&s, l, &o);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  struct nish_uring_event ev[EVENTS_MAX];
  if (nish_uring_wait(s, 0, ev, EVENTS_MAX) != 0) return fail("a wait found events with no client connecting");
  ut_stale = 1;
  struct ur_ring *r = s->rings[0];
  int64_t e0 = r->enters;
  long long t0 = now_ms();
  long passes = 0;
  while (now_ms() - t0 < 300) {
    struct pollfd pq = {nish_uring_fd(s), POLLIN, 0};
    if (poll(&pq, 1, nish_uring_sleep_ms(s, 50)) < 0) return fail("poll on the set's descriptor");
    if (nish_uring_wait(s, 0, ev, EVENTS_MAX) != 0) return fail("an idle wait found events");
    passes++;
  }
  int64_t idle = r->enters - e0;
  printf("stale: %lld enters in %ld idle passes of 300 ms, %lld found the flag stale\n", (long long)idle, passes,
         (long long)s->stats.taskrun_stale);
  if (idle > 60) {
    fprintf(stderr, "uring-test: an idle set with a stale TASKRUN entered %lld times in 300 ms\n", (long long)idle);
    return 1;
  }
  if (idle < 5 || s->stats.taskrun_stale < 5) {
    fprintf(stderr, "uring-test: a stale TASKRUN was entered %lld times in 300 ms, %lld counted stale\n", (long long)idle,
            (long long)s->stats.taskrun_stale);
    return 1;
  }
  rc = ur_register(r->fd, UR_UNREGISTER_EVENTFD, NULL, 0);
  if (rc < 0) {
    fprintf(stderr, "uring-test: unregistering the eventfd answered %d\n", rc);
    return 1;
  }
  pid_t kid = fork();
  if (kid < 0) return fail("fork");
  if (kid == 0) {
    struct timespec d = {0, 100 * 1000 * 1000};
    nanosleep(&d, NULL);
    int c = socket(AF_INET, SOCK_STREAM, 0);
    if (c < 0 || connect(c, (const struct sockaddr *)&a, sizeof a) != 0) _exit(1);
    pause();
    _exit(0);
  }
  t0 = now_ms();
  long long took = 0;
  int n = 0;
  while (n == 0 && took <= 1100) {
    struct pollfd pq = {nish_uring_fd(s), POLLIN, 0};
    if (poll(&pq, 1, nish_uring_sleep_ms(s, -1)) < 0) return fail("poll on the set's descriptor");
    n = nish_uring_wait(s, 0, ev, EVENTS_MAX);
    took = now_ms() - t0;
  }
  kill(kid, SIGKILL);
  waitpid(kid, NULL, 0);
  ut_stale = 0;
  if (n != 1 || ev[0].kind != NISH_URING_ACCEPTED) {
    fprintf(stderr, "uring-test: with a stale TASKRUN and no eventfd, a wait answered %d (first kind %d) in %lld ms, not one accept\n",
            n, n > 0 ? (int)ev[0].kind : -1, took);
    return 1;
  }
  nish_uring_destroy(s);
  close(l);
  return 0;
}

/* Open a one-ring set of 8 slots on a new loopback listener. */
static int direct_open(int *l, struct sockaddr_in *a, struct nish_uring_set **s) {
  socklen_t al = sizeof *a;
  *l = socket(AF_INET, SOCK_STREAM, 0);
  memset(a, 0, sizeof *a);
  a->sin_family = AF_INET;
  a->sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  if (*l < 0 || bind(*l, (struct sockaddr *)a, sizeof *a) != 0 || listen(*l, 64) != 0 ||
      getsockname(*l, (struct sockaddr *)a, &al) != 0)
    return fail("listener");
  struct nish_uring_opts o = {8, 1, 0, 0, 0, 0, 0};
  int rc = nish_uring_open(s, *l, &o);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  return 0;
}

/* Sleep directly and take events until one of `kind` arrives, within 2
 * seconds: answers its slot, or -1. */
static int direct_until(struct nish_uring_set *s, int watch, int kind) {
  long long deadline = now_ms() + 2000;
  while (now_ms() < deadline) {
    int rc = nish_uring_wait_direct(s, watch, 1, 1000000, 0);
    if (rc < 0) {
      fprintf(stderr, "uring-test: a direct wait answered %d\n", rc);
      return -1;
    }
    struct nish_uring_event ev[EVENTS_MAX];
    int n = nish_uring_wait(s, 0, ev, EVENTS_MAX);
    for (int i = 0; i < n; i++)
      if (ev[i].kind == kind) return ev[i].slot;
  }
  return -1;
}

/* Take events through the set's descriptor, as a caller does when a direct
 * wait answers -EOPNOTSUPP, until `want` of `kind` arrive within 2 seconds.
 * Their rings and slots go to `ring` and `slot` when given. Answers how
 * many arrived. */
static int via_fd(struct nish_uring_set *s, int kind, int want, int *ring, int *slot) {
  struct nish_uring_event ev[EVENTS_MAX];
  int got = 0;
  long long deadline = now_ms() + 2000;
  while (got < want && now_ms() < deadline) {
    struct pollfd q = {nish_uring_fd(s), POLLIN, 0};
    if (poll(&q, 1, nish_uring_sleep_ms(s, 100)) < 0) return got;
    int n = nish_uring_wait(s, 0, ev, EVENTS_MAX);
    for (int i = 0; i < n && got < want; i++) {
      if (ev[i].kind != kind) continue;
      if (ring) ring[got] = ev[i].ring;
      if (slot) slot[got] = ev[i].slot;
      got++;
    }
  }
  return got;
}

static int direct_rings(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(30);
  socklen_t al = sizeof(struct sockaddr_in);
  struct sockaddr_in a;
  int l = socket(AF_INET, SOCK_STREAM, 0);
  memset(&a, 0, sizeof a);
  a.sin_family = AF_INET;
  a.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  if (l < 0 || bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 64) != 0 ||
      getsockname(l, (struct sockaddr *)&a, &al) != 0)
    return fail("listener");
  struct nish_uring_set *s;
  struct nish_uring_opts o = {2, 4, 0, 0, 0, 0, 0};
  int rc = nish_uring_open(&s, l, &o);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  if (!s->rings[0]->ext_arg) {
    printf("skip: this kernel has no IORING_FEAT_EXT_ARG (before 5.11)\n");
    return SKIP;
  }

  /* Three clients fill the first ring's 2 slots and spill into a second. */
  int c[3], ring[3], slot[3];
  for (int i = 0; i < 3; i++) {
    c[i] = socket(AF_INET, SOCK_STREAM, 0);
    if (c[i] < 0 || connect(c[i], (const struct sockaddr *)&a, sizeof a) != 0) return fail("client connect");
    if (via_fd(s, NISH_URING_ACCEPTED, 1, &ring[i], &slot[i]) != 1) return fail("a client was not accepted");
  }
  int second = -1;
  for (int i = 0; i < 3; i++)
    if (ring[i] > 0) second = i;
  if (s->nrings < 2 || second < 0) return fail("three clients at 2 slots a ring did not make a second ring");
  struct nish_uring_event ev[EVENTS_MAX];
  while (nish_uring_wait(s, 0, ev, EVENTS_MAX) > 0) {
  }

  /* Busy: the accepts were events, so the set sleeps in its first ring, for
     the busy bound rather than UR_SLEEP_MAX_MS. An attempt the scheduler
     stretches is tried again, up to 5 times, each after events. */
  struct nish_uring_stats st;
  int quick = 0;
  for (int attempt = 0; attempt < 5 && !quick; attempt++) {
    if (attempt > 0) {
      if (write(c[0], "w", 1) != 1) return fail("client write");
      if (via_fd(s, NISH_URING_DATA, 1, NULL, NULL) != 1) return fail("a byte on the first ring did not arrive");
    }
    nish_uring_stats(s, &st);
    int64_t before = st.direct_waits;
    long long t0 = now_ms();
    if (nish_uring_wait_direct(s, -1, 1, 1000000, 0) != 1) return fail("a busy set of rings was refused the direct wait");
    long long took = now_ms() - t0;
    nish_uring_stats(s, &st);
    if (st.direct_waits != before + 1) return fail("a busy set of rings did not sleep in its first ring");
    quick = took < UR_SLEEP_MAX_MS - 1;
  }
  if (!quick) return fail("a busy set of rings slept the whole idle bound in its first ring 5 times");

  /* That sleep handed out nothing, so the next call sends the caller back to
     the set's descriptor, whose eventfds wake it for any ring. */
  if (nish_uring_wait(s, 0, ev, EVENTS_MAX) != 0) return fail("events with no client writing");
  if (nish_uring_wait_direct(s, -1, 1, 1000000, 0) != -EOPNOTSUPP)
    return fail("an idle set of rings took the direct wait, which the other rings' completions cannot end");

  /* Busy again, through the descriptor, on a byte to the first ring; then a
     byte to a client of the second ring alone is taken by the wait after a
     sleep in the first ring, which it did not wake. */
  if (write(c[0], "v", 1) != 1) return fail("client write");
  if (via_fd(s, NISH_URING_DATA, 1, NULL, NULL) != 1) return fail("a byte on the first ring did not arrive");
  if (write(c[second], "s", 1) != 1) return fail("client write");
  struct timespec d = {0, 20 * 1000 * 1000};
  nanosleep(&d, NULL);
  if (nish_uring_wait_direct(s, -1, 1, 1000000, 0) < 0) return fail("a busy set of rings was refused the direct wait");
  int seen = 0;
  long long deadline = now_ms() + 2000;
  while (!seen && now_ms() < deadline) {
    int n = nish_uring_wait(s, 0, ev, EVENTS_MAX);
    for (int i = 0; i < n; i++) seen |= ev[i].kind == NISH_URING_DATA && ev[i].ring == ring[second];
    if (!seen && n == 0) {
      struct pollfd q = {nish_uring_fd(s), POLLIN, 0};
      (void)poll(&q, 1, nish_uring_sleep_ms(s, 100));
    }
  }
  if (!seen) return fail("a byte to the second ring was not taken after a sleep in the first");
  nish_uring_destroy(s);
  for (int i = 0; i < 3; i++) close(c[i]);
  close(l);
  return 0;
}

/* Whether every page of [p, p + len) is resident: what a reserve faulted
 * in up front. */
static int resident(const void *p, size_t len) {
  long pg = sysconf(_SC_PAGESIZE);
  uintptr_t a = (uintptr_t)p & ~((uintptr_t)pg - 1);
  size_t n = ((uintptr_t)p + len - a + (size_t)pg - 1) / (size_t)pg;
  unsigned char *v = malloc(n);
  if (!v || mincore((void *)a, n * (size_t)pg, v) != 0) {
    free(v);
    return 0;
  }
  int all = 1;
  for (size_t i = 0; i < n; i++) all &= v[i] & 1;
  free(v);
  return all;
}

/* `nish_uring_reserve`: the rings for a count of connections made up front
 * and their memory resident, a count past `rings_max` refused with nothing
 * made, and the reserved rings used only as the acceptor reaches them: until
 * then the set waits as the rings it uses, so an idle set of one ring in use
 * keeps the direct wait, and a burst that fills them makes no ring. */
static int reserve(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(30);
  socklen_t al = sizeof(struct sockaddr_in);
  struct sockaddr_in a;
  int l = socket(AF_INET, SOCK_STREAM, 0);
  memset(&a, 0, sizeof a);
  a.sin_family = AF_INET;
  a.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  if (l < 0 || bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 64) != 0 ||
      getsockname(l, (struct sockaddr *)&a, &al) != 0)
    return fail("listener");
  struct nish_uring_set *s;
  struct nish_uring_opts o = {2, 4, 0, 0, 0, 0, 0};
  int rc = nish_uring_open(&s, l, &o);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  if (nish_uring_reserve(s, -1) != -EINVAL) return fail("a negative reserve was not -EINVAL");
  if (nish_uring_reserve(s, 9) != -ENOSPC || s->nrings != 1)
    return fail("a reserve past rings_max * slots was not -ENOSPC with nothing made");
  if (nish_uring_reserve(s, 0) != 1 || s->nrings != 1) return fail("a reserve of 0 made a ring");

  /* A prefault's errno other than EINVAL is the answer, and the ring the
   * reserve made before it stays: 4 connections make a second ring, then
   * the first ring's prefault fails. */
  madvise_errno = ENOMEM;
  rc = nish_uring_reserve(s, 4);
  madvise_errno = 0;
  if (rc != -ENOMEM || s->nrings != 2) {
    fprintf(stderr, "uring-test: reserve(4) with madvise ENOMEM answered %d with %d rings\n", rc, s->nrings);
    return fail("a prefault answered ENOMEM was not -ENOMEM with the ring it made kept");
  }

  /* Under --sandbox a ring comes from the premade pool: a pool of one ring
   * and a reserve wanting two more takes that ring, then answers -ENOSPC,
   * within rings_max, and the ring it took stays. */
  struct ur_ring *pr;
  struct ur_sizes z = {s->slots, s->buf_count, s->buf_size, s->sq_entries, s->cq_entries};
  if (ur_make_ring(&z, 0, 0, &pr) < 0) return fail("a ring for the pool");
  int made = ur_pool.made, pn = ur_pool.n, pnext = ur_pool.next;
  ur_pool.made = 1;
  ur_pool.n = 1;
  ur_pool.next = 0;
  ur_pool.rings[0] = pr;
  rc = nish_uring_reserve(s, 8);
  ur_pool.made = made;
  ur_pool.n = pn;
  ur_pool.next = pnext;
  if (ur_pool.rings[0]) return fail("a reserve under a pool of one ring did not take it");
  if (rc != -ENOSPC || s->nrings != 3 || s->rings[2] != pr) {
    fprintf(stderr, "uring-test: reserve(8) under a pool of one ring answered %d with %d rings\n", rc, s->nrings);
    return fail("a reserve past a pool of one ring was not -ENOSPC with the pool's ring kept");
  }

  rc = nish_uring_reserve(s, 6);
  if (rc != 3 || s->nrings != 3 || s->nused != 1) {
    fprintf(stderr, "uring-test: reserve(6) answered %d with %d rings, %d used\n", rc, s->nrings, s->nused);
    return fail("a reserve of 6 connections at 2 slots a ring did not make 3 rings, 1 in use");
  }
  for (int i = 0; i < 3; i++) {
    struct ur_ring *r = s->rings[i];
    if (!resident(r->bufs, r->bufs_len) || !resident(r->sl, s->slots * sizeof *r->sl))
      return fail("a reserved ring's buffers or slot records were not resident");
  }
  if (nish_uring_reserve(s, 4) != 3 || s->nrings != 3) return fail("a smaller reserve after a larger one changed the set");

  /* A kernel without MADV_POPULATE_WRITE answers EINVAL: the rings stand and
   * fault in at first use. */
  madvise_errno = EINVAL;
  rc = nish_uring_reserve(s, 6);
  madvise_errno = 0;
  if (rc != 3 || s->nrings != 3) return fail("a prefault answered EINVAL failed the reserve");

  /* One ring in use: the direct wait is a single ring's, idle or not. */
  if (s->rings[0]->ext_arg) {
    if (nish_uring_wait_direct(s, -1, 1, 5000, 0) != 1 || nish_uring_wait_direct(s, -1, 1, 5000, 0) != 1)
      return fail("an idle set with reserved rings and one in use was refused the direct wait");
  }

  /* Five clients fill the three rings in order; the burst makes no ring. */
  int c[5], ring[5];
  for (int i = 0; i < 5; i++) {
    c[i] = socket(AF_INET, SOCK_STREAM, 0);
    if (c[i] < 0 || connect(c[i], (const struct sockaddr *)&a, sizeof a) != 0) return fail("client connect");
    if (via_fd(s, NISH_URING_ACCEPTED, 1, &ring[i], NULL) != 1) return fail("a client was not accepted");
  }
  if (s->nrings != 3 || s->nused != 3 || ring[4] != 2)
    return fail("five clients at 2 slots a ring did not land in the three reserved rings");
  if (write(c[4], "r", 1) != 1) return fail("client write");
  int at = -1;
  if (via_fd(s, NISH_URING_DATA, 1, &at, NULL) != 1 || at != 2) return fail("a byte to the third, reserved ring did not arrive");
  nish_uring_destroy(s);
  for (int i = 0; i < 5; i++) close(c[i]);
  close(l);
  return 0;
}

/* runtime-net.c's NET_RING_RESERVE (`nr_reserve`): it makes the set's
 * rings and writes their pages, each slot's record among them, which holds
 * the slot's connection, so there is no table to make; a ring it cannot have
 * answers -24 or -12 with the rings made before it kept. The descriptor
 * limit is set to 4,096, so a ring has 4,096 slots, and every allocation of
 * a page or more is a mapping of its own: fresh zero pages that are resident
 * only once written, so the records' residency is the reserve's work and not
 * the heap's. Such a calloc answers 16 bytes into a page, so a ring's records
 * are 128-aligned only by ur_records' own alignment, which is checked, and
 * `nish_uring_users` answers slot 0's user area with the records' stride. */
static int netreserve(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  struct rlimit rl;
  if (getrlimit(RLIMIT_NOFILE, &rl) != 0) return fail("getrlimit");
  if (rl.rlim_max != RLIM_INFINITY && rl.rlim_max < 4096) {
    printf("RLIMIT_NOFILE's hard limit, %lu, is below 4,096\n", (unsigned long)rl.rlim_max);
    return SKIP;
  }
  /* Both limits: runtime-net.c raises the soft one to the hard one. */
  rl.rlim_cur = rl.rlim_max = 4096;
  if (setrlimit(RLIMIT_NOFILE, &rl) != 0) return fail("setrlimit");
  if (mallopt(M_MMAP_THRESHOLD, 4096) != 1) return fail("mallopt");
  nish_str *host = malloc(sizeof *host + 9);
  if (!host) return fail("malloc");
  host->len = 9;
  memcpy(host->data, "127.0.0.1", 9);
  int32_t l = nish_tcp_listen_flags(host, 0, 64, 8);
  if (l < 0) return fail("a ring listener was refused");
  if (nish_net_ring_state() != 1 || !ut_last_set) {
    printf("runtime-net.c made no ring (state %d)\n", nish_net_ring_state());
    return SKIP;
  }
  struct nish_uring_set *s = ut_last_set;
  if (s->slots != 4096) return fail("a ring under a limit of 4,096 descriptors did not have 4,096 slots");
  if (s->nrings != 1) return fail("a ring listener did not open with one ring");
  /* Three rings: a ring's slots twice over and one. */
  int32_t conns = 2 * (int32_t)s->slots + 1;

  /* Two descriptors left, one ring's (its io_uring and its eventfd): the
   * reserve makes the second ring, and the third's io_uring_setup answers
   * EMFILE. */
  static int held[4096];
  int nheld = 0;
  while (nheld < 4096) {
    int d = dup(2);
    if (d < 0) break;
    held[nheld++] = d;
  }
  if (nheld < 2 || errno != EMFILE) return fail("the descriptor table did not fill");
  close(held[--nheld]);
  close(held[--nheld]);
  int32_t rc = nish_net_set_option(l, 6, conns);
  while (nheld > 0) close(held[--nheld]);
  if (rc != -24 || s->nrings != 2) {
    fprintf(stderr, "uring-test: with two descriptors left the reserve answered %d with %d rings\n", rc, s->nrings);
    return fail("a reserve out of descriptors was not -24 with the ring it made kept");
  }

  /* The third ring's records are refused: its make fails, and the reserve
   * answers -12 with the two rings made before it kept. */
  _Static_assert(sizeof(struct ur_slot) == UT_REC_BYTES, "UT_REC_BYTES is a slot record's size");
  ut_calloc_refuse = (size_t)s->slots;
  rc = nish_net_set_option(l, 6, conns);
  ut_calloc_refuse = 0;
  if (rc != -12 || s->nrings != 2 || ut_refused < 1) {
    fprintf(stderr, "uring-test: with a ring's records refused the reserve answered %d with %d rings, %d refused\n", rc,
            s->nrings, ut_refused);
    return fail("a ring whose records could not be had was not -12 with the rings made before it kept");
  }

  rc = nish_net_set_option(l, 6, conns);
  if (rc != 0 || s->nrings != 3) {
    fprintf(stderr, "uring-test: the reserve answered %d with %d rings\n", rc, s->nrings);
    return fail("a reserve of three rings did not make three");
  }
  for (int i = 0; i < 3; i++) {
    struct ur_ring *r = s->rings[i];
    if (!resident(r->bufs, r->bufs_len) || !resident(r->sl, s->slots * sizeof *r->sl) ||
        !resident(r->parked, s->slots * sizeof *r->parked) || !resident(r->mlist, s->slots * sizeof *r->mlist))
      return fail("a reserved ring's buffers, slot records, parked FIFO or send list were not resident");
    if (((uintptr_t)r->sl & (UT_REC_BYTES - 1)) != 0) return fail("a ring's slot records were not 128-aligned");
    int32_t stride = 0;
    if (nish_uring_users(s, i, &stride) != r->sl[0].user || stride != (int32_t)UT_REC_BYTES ||
        (uint8_t *)r->sl[1].user - r->sl[0].user != stride)
      return fail("nish_uring_users did not answer slot 0's user area and the records' stride");
  }
  int32_t stride = 0;
  if (nish_uring_users(s, 3, &stride) || nish_uring_users(s, -1, &stride))
    return fail("nish_uring_users answered a ring the set does not have");

  /* Again: every ring is made, so the reserve allocates nothing. */
  ut_calloc_keeps = 1;
  rc = nish_net_set_option(l, 6, conns);
  ut_calloc_keeps = 0;
  if (rc != 0 || s->nrings != 3 || ut_ncallocs != 0) {
    fprintf(stderr, "uring-test: a second reserve answered %d with %d rings and %d callocs\n", rc, s->nrings, ut_ncallocs);
    return fail("a reserve of rings it has made allocated again");
  }
  nish_net_close(l);
  free(host);
  return 0;
}

static int direct(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(30);
  int l;
  struct sockaddr_in a;
  struct nish_uring_set *s;
  if (direct_open(&l, &a, &s) != 0) return 1;
  if (!s->rings[0]->ext_arg) {
    printf("skip: this kernel has no IORING_FEAT_EXT_ARG (before 5.11)\n");
    return SKIP;
  }
  struct nish_uring_event ev[EVENTS_MAX];
  if (nish_uring_wait(s, 0, ev, EVENTS_MAX) != 0) return fail("a wait found events with no client connecting");

  /* Idle: the enter sleeps its bound, UR_SLEEP_MAX_MS, not the 1,000 asked. */
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  int64_t before = st.direct_waits;
  long long t0 = now_ms();
  if (nish_uring_wait_direct(s, -1, 1, 1000000, 0) != 1) return fail("an idle direct wait answered an error");
  long long took = now_ms() - t0;
  nish_uring_stats(s, &st);
  if (st.direct_waits != before + 1) return fail("an idle direct wait did not count one direct wait");
  if (took < UR_SLEEP_MAX_MS - 1 || took > 500) {
    fprintf(stderr, "uring-test: an idle direct wait slept %lld ms, not its bound of %d\n", took, UR_SLEEP_MAX_MS);
    return 1;
  }

  /* Two clients, accepted by direct waits alone. */
  int c[2], sl[2];
  for (int i = 0; i < 2; i++) {
    c[i] = socket(AF_INET, SOCK_STREAM, 0);
    if (c[i] < 0 || connect(c[i], (const struct sockaddr *)&a, sizeof a) != 0) return fail("client connect");
    if ((sl[i] = direct_until(s, -1, NISH_URING_ACCEPTED)) < 0)
      return fail("a client was not accepted by direct waits");
  }

  /* A send queued before a direct wait goes out in that wait's enter: the
     marked slot's SEND is written first, so the wait sleeps on its
     completion rather than answering at once with the send left in user
     space for the caller's pump. */
  if (nish_uring_send(s, 0, sl[0], (const uint8_t *)"z", 1) != 1) return fail("a send on an accepted slot");
  nish_uring_stats(s, &st);
  before = st.direct_waits;
  if (nish_uring_wait_direct(s, -1, 1, 1000000, 0) != 1) return fail("a direct wait with a send queued answered an error");
  nish_uring_stats(s, &st);
  if (st.direct_waits != before + 1) return fail("a direct wait with a send queued did not enter the kernel");
  struct pollfd cq = {c[0], POLLIN, 0};
  char zb;
  if (poll(&cq, 1, 2000) != 1 || read(c[0], &zb, 1) != 1 || zb != 'z')
    return fail("the send a direct wait submitted did not arrive");
  if (nish_uring_wait(s, 0, ev, EVENTS_MAX) < 0) return fail("reaping the send");

  /* A minimum the ring meets ends the sleep before its bound: both clients'
     bytes are in before the enter, and the enter runs their recvs. An attempt
     the scheduler stretches past the bound is tried again, up to 5 times. */
  long long deadline;
  int met = 0;
  for (int attempt = 0; attempt < 5 && !met; attempt++) {
    for (int i = 0; i < 2; i++)
      if (write(c[i], "m", 1) != 1) return fail("client write");
    struct timespec d = {0, 20 * 1000 * 1000};
    nanosleep(&d, NULL);
    t0 = now_ms();
    if (nish_uring_wait_direct(s, -1, 2, 1000000, 0) < 0) return fail("a direct wait for 2 answered an error");
    took = now_ms() - t0;
    int data = 0;
    deadline = now_ms() + 2000;
    while (data < 2 && now_ms() < deadline) {
      int n = nish_uring_wait(s, 0, ev, EVENTS_MAX);
      for (int i = 0; i < n; i++) data += ev[i].kind == NISH_URING_DATA;
      if (data < 2 && nish_uring_wait_direct(s, -1, 1, 100000, 0) < 0) return fail("direct wait");
    }
    if (data != 2) return fail("the two clients' bytes did not both arrive");
    /* Under the bound's floor in whole milliseconds: a sleep of the whole
       bound reads as UR_SLEEP_MAX_MS - 1 at the least, which the wait for 4
       below pins from the other side. */
    met = took < UR_SLEEP_MAX_MS - 1;
  }
  if (!met) return fail("a direct wait for 2 with 2 completions due slept its whole bound 5 times");

  /* A minimum the ring cannot meet waits the bound out: a child writes one
     byte 3 ms into the sleep, and a wait for 4 sleeps on past it. A CQ that
     already holds a completion is not slept on at all, so the byte comes
     after the enter, and the buffers the last wait lent are given back first. */
  if (nish_uring_wait(s, 0, ev, EVENTS_MAX) != 0 || nish_uring_sleep_ms(s, 1000) == 0)
    return fail("the set was not idle before the wait for 4");
  pid_t kid = fork();
  if (kid < 0) return fail("fork");
  if (kid == 0) {
    struct timespec d = {0, 3 * 1000 * 1000};
    nanosleep(&d, NULL);
    _exit(write(c[0], "t", 1) == 1 ? 0 : 1);
  }
  t0 = now_ms();
  if (nish_uring_wait_direct(s, -1, 4, 1000000, 0) != 1) return fail("a direct wait for 4 answered an error");
  took = now_ms() - t0;
  int ks;
  if (waitpid(kid, &ks, 0) != kid || !WIFEXITED(ks) || WEXITSTATUS(ks) != 0) return fail("the writing child");
  if (took < UR_SLEEP_MAX_MS - 1) {
    fprintf(stderr, "uring-test: a direct wait for 4 with 1 due returned after %lld ms, before its bound\n", took);
    return 1;
  }
  if (direct_until(s, -1, NISH_URING_DATA) < 0) return fail("the one client's byte did not arrive");

  /* A bound in microseconds ends the enter at that bound, not at the next
     whole millisecond or UR_SLEEP_MAX_MS: an idle wait for 4 given 300 us
     enters once and is back well inside the idle bound. An attempt the
     scheduler stretches is tried again, up to 5 times. */
  int short_ok = 0;
  for (int attempt = 0; attempt < 5 && !short_ok; attempt++) {
    if (nish_uring_wait(s, 0, ev, EVENTS_MAX) < 0) return fail("reaping before the short wait");
    nish_uring_stats(s, &st);
    before = st.direct_waits;
    t0 = now_ms();
    if (nish_uring_wait_direct(s, -1, 4, 300, 0) != 1) return fail("an idle direct wait of 300 us did not enter");
    took = now_ms() - t0;
    nish_uring_stats(s, &st);
    if (st.direct_waits != before + 1) return fail("an idle direct wait of 300 us did not count one direct wait");
    short_ok = took < UR_SLEEP_MAX_MS / 2;
  }
  if (!short_ok) return fail("a direct wait of 300 us slept half the idle bound or more 5 times");

  /* A longer `bound_us`, a batch window's slice, is one enter past
     UR_SLEEP_MAX_MS: an idle wait given 4 times the bound sleeps it in one
     enter, not four. Without the bound it would be back at UR_SLEEP_MAX_MS. */
  if (nish_uring_wait(s, 0, ev, EVENTS_MAX) < 0) return fail("reaping before the long wait");
  nish_uring_stats(s, &st);
  before = st.direct_waits;
  t0 = now_ms();
  if (nish_uring_wait_direct(s, -1, 4, 4 * UR_SLEEP_MAX_MS * 1000, 4 * UR_SLEEP_MAX_MS * 1000) != 1)
    return fail("an idle direct wait with a long bound did not enter");
  took = now_ms() - t0;
  nish_uring_stats(s, &st);
  if (st.direct_waits != before + 1) return fail("an idle direct wait with a long bound did not count one direct wait");
  if (took < 3 * UR_SLEEP_MAX_MS) {
    fprintf(stderr, "uring-test: an idle direct wait bound at %d ms returned after %lld ms\n", 4 * UR_SLEEP_MAX_MS,
            took);
    return 1;
  }

  /* The watched descriptor: a pipe, as `signalFd()` is. */
  int pp[2];
  if (pipe(pp) != 0) return fail("pipe");
  if (nish_uring_wait_direct(s, pp[0], 1, 0, 0) != 0) return fail("arming the poll answered an error");
  if (!s->poll_armed || s->poll_fd != pp[0]) return fail("a direct wait watching a pipe armed no poll");
  if (nish_uring_wait_direct(s, pp[1], 1, 0, 0) != -EOPNOTSUPP)
    return fail("a second descriptor was taken while the poll was armed on the first");
  if (write(pp[1], "s", 1) != 1) return fail("pipe write");
  deadline = now_ms() + 2000;
  while (!(nish_uring_poll_events(s, 0) & POLLIN) && now_ms() < deadline)
    if (nish_uring_wait_direct(s, pp[0], 1, 1000000, 0) < 0 || nish_uring_wait(s, 0, ev, EVENTS_MAX) < 0)
      return fail("direct wait");
  if (!(nish_uring_poll_events(s, 0) & POLLIN)) return fail("the poll did not answer a readable pipe");
  /* An answered poll not yet taken is work to do now: a wait for 1,000 ms on
     an otherwise idle set returns without an enter, so a pending signal is
     not held for UR_SLEEP_MAX_MS. Counted, not timed. */
  if (nish_uring_sleep_ms(s, 1000) == 0) return fail("the set was not idle before the answered-poll wait");
  nish_uring_stats(s, &st);
  before = st.direct_waits;
  if (nish_uring_wait_direct(s, pp[0], 1, 1000000, 0) != 0) return fail("a wait with its poll answered answered an error");
  nish_uring_stats(s, &st);
  if (st.direct_waits != before) return fail("a direct wait entered the kernel to sleep with its poll already answered");
  if (nish_uring_wait_direct(s, pp[0], 1, 0, 0) != 0 || s->poll_armed)
    return fail("a poll answered and not taken was armed again");
  if (!(nish_uring_poll_events(s, 1) & POLLIN) || nish_uring_poll_events(s, 0) != 0)
    return fail("taking the poll's events did not clear them");
  if (nish_uring_wait_direct(s, pp[0], 1, 0, 0) != 0 || !s->poll_armed)
    return fail("a taken poll was not armed again");
  /* A watched wait keeps UR_SLEEP_MAX_MS whatever longer bound it is given:
     the poll's one completion ends no enter that waits for 4, so the bound is
     what hears it. With the pipe drained and the poll re-armed, an idle wait
     for 4 given 4 times the bound is back near the bound, not at 4 times it.
     An attempt the scheduler stretches is tried again, up to 5 times. */
  char drained;
  if (read(pp[0], &drained, 1) != 1) return fail("draining the pipe");
  (void)nish_uring_poll_events(s, 1);
  int watched_ok = 0;
  for (int attempt = 0; attempt < 5 && !watched_ok; attempt++) {
    if (nish_uring_wait(s, 0, ev, EVENTS_MAX) < 0) return fail("reaping before the watched wait");
    t0 = now_ms();
    if (nish_uring_wait_direct(s, pp[0], 4, 4 * UR_SLEEP_MAX_MS * 1000, 4 * UR_SLEEP_MAX_MS * 1000) < 0)
      return fail("a watched direct wait with a long bound answered an error");
    took = now_ms() - t0;
    watched_ok = took < 3 * UR_SLEEP_MAX_MS;
  }
  if (!watched_ok) return fail("a watched direct wait slept a longer bound than UR_SLEEP_MAX_MS 5 times");
  nish_uring_destroy(s);
  for (int i = 0; i < 2; i++) close(c[i]);
  close(pp[0]);
  close(pp[1]);
  close(l);

  /* No EXT_ARG: the caller is sent back to `nish_uring_fd`, and the set works. */
  hook = HOOK_NO_EXT_ARG;
  if (direct_open(&l, &a, &s) != 0) return 1;
  hook = HOOK_NONE;
  if (nish_uring_wait_direct(s, -1, 1, 0, 0) != -EOPNOTSUPP) return fail("a ring without EXT_ARG took a direct wait");
  int fd = socket(AF_INET, SOCK_STREAM, 0);
  if (fd < 0 || connect(fd, (const struct sockaddr *)&a, sizeof a) != 0) return fail("client connect");
  int got = 0;
  deadline = now_ms() + 2000;
  while (!got && now_ms() < deadline) {
    struct pollfd q = {nish_uring_fd(s), POLLIN, 0};
    if (poll(&q, 1, nish_uring_sleep_ms(s, -1)) < 0) return fail("poll on the set's descriptor");
    int n = nish_uring_wait(s, 0, ev, EVENTS_MAX);
    for (int i = 0; i < n; i++) got |= ev[i].kind == NISH_URING_ACCEPTED;
  }
  if (!got) return fail("a set without EXT_ARG did not accept through its descriptor");
  nish_uring_destroy(s);
  close(fd);
  close(l);
  return 0;
}

/* A slot whose recv the reset ended is held and let go: no event may follow
 * the first hangup, which must carry the reset's errno. */
static int hupheld(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(20);
  int l = socket(AF_INET, SOCK_STREAM, 0);
  struct sockaddr_in a = {.sin_family = AF_INET, .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  socklen_t al = sizeof a;
  if (l < 0 || bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 64) != 0 ||
      getsockname(l, (struct sockaddr *)&a, &al) != 0)
    return fail("listener");
  struct nish_uring_set *s;
  struct nish_uring_opts o = {8, 1, 0, 0, 0, 0, 0};
  int rc = nish_uring_open(&s, l, &o);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  pid_t kid = fork();
  if (kid < 0) return fail("fork");
  if (kid == 0) {
    /* Send, give the server time to take the bytes, then reset. */
    int c = socket(AF_INET, SOCK_STREAM, 0);
    if (c < 0 || connect(c, (const struct sockaddr *)&a, sizeof a) != 0) _exit(1);
    if (write(c, "hello", 5) != 5) _exit(1);
    struct timespec d = {0, 200 * 1000 * 1000};
    nanosleep(&d, NULL);
    struct linger lg = {1, 0};
    setsockopt(c, SOL_SOCKET, SO_LINGER, &lg, sizeof lg);
    close(c);
    _exit(0);
  }
  struct nish_uring_event ev[EVENTS_MAX];
  int ring = -1, slot = -1, hup = 0, hup_res = 0, bytes = 0;
  long long deadline = now_ms() + 10000;
  while (!hup && now_ms() < deadline) {
    struct pollfd q = {nish_uring_fd(s), POLLIN, 0};
    (void)poll(&q, 1, 50);
    int n = nish_uring_wait(s, 0, ev, EVENTS_MAX);
    if (n < 0) {
      fprintf(stderr, "uring-test: wait answered %d\n", n);
      return 1;
    }
    for (int i = 0; i < n; i++) {
      if (ev[i].kind == NISH_URING_ACCEPTED) {
        ring = ev[i].ring;
        slot = ev[i].slot;
      } else if (ev[i].kind == NISH_URING_DATA) {
        bytes += ev[i].res;
      } else if (ev[i].kind == NISH_URING_HUP) {
        hup = 1;
        hup_res = ev[i].res;
      }
    }
  }
  waitpid(kid, NULL, 0);
  if (!hup) return fail("the reset's hangup never arrived");
  if (bytes != 5 || hup_res != -ECONNRESET) {
    fprintf(stderr, "uring-test: the reset came as %d bytes and a hangup of %d, not 5 and %d\n", bytes, hup_res,
            -ECONNRESET);
    return 1;
  }
  if (nish_uring_hold(s, ring, slot, 1) != 0 || nish_uring_hold(s, ring, slot, 0) != 0)
    return fail("the hold or its let-go was refused");
  long long until = now_ms() + 500;
  while (now_ms() < until) {
    struct pollfd q = {nish_uring_fd(s), POLLIN, 0};
    (void)poll(&q, 1, 50);
    int n = nish_uring_wait(s, 0, ev, EVENTS_MAX);
    if (n < 0) {
      fprintf(stderr, "uring-test: wait answered %d\n", n);
      return 1;
    }
    if (n > 0) {
      fprintf(stderr, "uring-test: after the hangup and a hold let go, an event of kind %d res %d\n", (int)ev[0].kind,
              ev[0].res);
      return 1;
    }
  }
  nish_uring_destroy(s);
  close(l);
  return 0;
}

/* Waits until an accepted connection or a pause arrives, up to 5 s. Answers
 * the event's kind (0 on timeout) and sets *res to its result. */
static int nomem_next(struct nish_uring_set *s, int *res) {
  struct nish_uring_event ev[EVENTS_MAX];
  long long deadline = now_ms() + 5000;
  while (now_ms() < deadline) {
    struct pollfd q = {nish_uring_fd(s), POLLIN, 0};
    (void)poll(&q, 1, nish_uring_sleep_ms(s, 50));
    int n = nish_uring_wait(s, 0, ev, EVENTS_MAX);
    if (n < 0) {
      *res = n;
      return -1;
    }
    for (int i = 0; i < n; i++) {
      if (ev[i].kind == NISH_URING_DATA) continue;
      *res = ev[i].res;
      return ev[i].kind;
    }
  }
  return 0;
}

static int nomem(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(30);
  int l = socket(AF_INET, SOCK_STREAM, 0);
  struct sockaddr_in a = {.sin_family = AF_INET, .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  socklen_t al = sizeof a;
  if (l < 0 || bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 64) != 0 ||
      getsockname(l, (struct sockaddr *)&a, &al) != 0)
    return fail("listener");
  struct nish_uring_set *s;
  struct nish_uring_opts o = {8, 1, 0, 0, 0, 0, 0};
  int rc = nish_uring_open(&s, l, &o);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  /* Accepts already in flight stay with the kernel through a pause, so each
     client below connects only once the set has resumed: a drain of 100 ms
     outlasts the longest back-off this test reaches. */
  int fds[3], want_backoff[2] = {ACCEPT_BACKOFF_MIN_MS, 2 * ACCEPT_BACKOFF_MIN_MS};
  force_nomem = 2;
  for (int c = 0; c < 3; c++) {
    fds[c] = socket(AF_INET, SOCK_STREAM, 0);
    if (fds[c] < 0 || connect(fds[c], (const struct sockaddr *)&a, sizeof a) != 0) return fail("connect");
    int res = 0, kind = nomem_next(s, &res);
    if (kind < 0) {
      fprintf(stderr, "uring-test: wait answered %d\n", res);
      return 1;
    }
    if (c == 2) {
      if (kind != NISH_URING_ACCEPTED) {
        fprintf(stderr, "uring-test: after two pauses client 3 came as kind %d res %d, not an accepted connection\n",
                kind, res);
        return 1;
      }
      break;
    }
    if (kind != NISH_URING_ACCEPT_PAUSED || res != -ENOMEM) {
      fprintf(stderr, "uring-test: client %d's -ENOMEM came as kind %d res %d, not a pause with %d\n", c + 1, kind,
              res, -ENOMEM);
      return 1;
    }
    if (s->backoff_ms != want_backoff[c]) {
      fprintf(stderr, "uring-test: pause %d backs off %d ms, not %d\n", c + 1, (int)s->backoff_ms, want_backoff[c]);
      return 1;
    }
    /* Paused, a set with nothing else to do does not ask its caller to wake at once. */
    if (nish_uring_sleep_ms(s, -1) <= 0) return fail("a paused set asked for a wait at once");
    struct nish_uring_event ev[EVENTS_MAX];
    long long until = now_ms() + 100;
    while (now_ms() < until) {
      struct pollfd q = {nish_uring_fd(s), POLLIN, 0};
      (void)poll(&q, 1, nish_uring_sleep_ms(s, 10));
      int n = nish_uring_wait(s, 0, ev, EVENTS_MAX);
      if (n != 0) {
        fprintf(stderr, "uring-test: a paused set answered %d (kind %d)\n", n, n > 0 ? (int)ev[0].kind : 0);
        return 1;
      }
    }
    if (s->accept_paused) return fail("the pause did not end once its back-off had");
  }
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  if (st.accept_pauses != 2 || st.accept_errors != 0) {
    fprintf(stderr, "uring-test: %ld pauses and %ld accept errors, not 2 and 0\n", (long)st.accept_pauses,
            (long)st.accept_errors);
    return 1;
  }
  nish_uring_destroy(s);
  for (int c = 0; c < 3; c++) close(fds[c]);
  close(l);
  return 0;
}

/* An in-process set on a loopback listener, for the modes that drive the set
 * and their clients from one process. */
static int inproc_open(int32_t slots, struct nish_uring_set **s, int *l, struct sockaddr_in *a) {
  *l = socket(AF_INET, SOCK_STREAM, 0);
  *a = (struct sockaddr_in){.sin_family = AF_INET, .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  socklen_t al = sizeof *a;
  if (*l < 0 || bind(*l, (struct sockaddr *)a, sizeof *a) != 0 || listen(*l, 64) != 0 ||
      getsockname(*l, (struct sockaddr *)a, &al) != 0)
    return fail("listener");
  struct nish_uring_opts o = {slots, 1, 0, 0, 0, 0, 0};
  int rc = nish_uring_open(s, *l, &o);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  return 0;
}

/* Waits of 0 until the slot has nothing queued. Any event but an accept is a
 * failure: these modes' clients send nothing and do not close. */
static int drain_slot(struct nish_uring_set *s, int ring, int slot) {
  long long deadline = now_ms() + 10000;
  while (nish_uring_queued(s, ring, slot) > 0) {
    if (now_ms() > deadline) return fail("the slot's queue did not drain");
    struct nish_uring_event ev[EVENTS_MAX];
    int n = nish_uring_wait(s, 10, ev, EVENTS_MAX);
    if (n < 0) return fail("wait");
    for (int i = 0; i < n; i++)
      if (ev[i].kind != NISH_URING_ACCEPTED) {
        fprintf(stderr, "uring-test: event kind %d res %d while a slot drained\n", (int)ev[i].kind, ev[i].res);
        return 1;
      }
  }
  return 0;
}

#define CO_RESPONSES 200
#define CO_HEAD 96
/* Past UR_ARENA_REC_MAX, so the head's arena record moves into one pool chunk
 * when the body arrives: these modes, and tests/run.js's free-list check that
 * reuses them, measure the pool path. The arena's own head+body shapes are the
 * `arena_extend` and `arena_relocate` modes'. */
#define CO_BODY ((int)UR_ARENA_REC_MAX + 104)

/* A head+body response is two sends in one pass, as `netWrite2` and two
 * back-to-back `netWrite`s make them. The ring must hand the kernel one SEND
 * for both; the mode prints the SENDs per response and fails above 1. Then
 * three writes in one pass must also leave as one SEND. */
static int coalesce(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  struct nish_uring_set *s;
  int l, fd, ring, slot;
  struct sockaddr_in a;
  if (inproc_open(4, &s, &l, &a) != 0) return 1;
  if (move_accept(s, 0, &a, &fd, &ring, &slot) != 0) return 1;
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  int64_t before = st.sends;
  uint8_t out[CO_HEAD + CO_BODY], in[CO_HEAD + CO_BODY];
  for (int r = 0; r < CO_RESPONSES; r++) {
    for (int i = 0; i < CO_HEAD + CO_BODY; i++) out[i] = pattern(r, i);
    if (nish_uring_send(s, ring, slot, out, CO_HEAD) != CO_HEAD) return fail("the head's send was refused");
    if (nish_uring_send(s, ring, slot, out + CO_HEAD, CO_BODY) != CO_BODY) return fail("the body's send was refused");
    if (drain_slot(s, ring, slot) != 0) return 1;
    if (read_all(fd, in, CO_HEAD + CO_BODY) != 0 || memcmp(in, out, sizeof in) != 0)
      return fail("the client did not read the head and the body in order");
  }
  nish_uring_stats(s, &st);
  double per = (double)(st.sends - before) / CO_RESPONSES;
  printf("sends per response %.2f\n", per);
  if (per > 1.0) return fail("a head+body response took more than one SEND");
  before = st.sends;
  for (int k = 0; k < 3; k++)
    if (nish_uring_send(s, ring, slot, out + k * 100, 100) != 100) return fail("a back-to-back send was refused");
  if (drain_slot(s, ring, slot) != 0) return 1;
  if (read_all(fd, in, 300) != 0 || memcmp(in, out, 300) != 0) return fail("the three writes did not arrive in order");
  nish_uring_stats(s, &st);
  if (st.sends - before != 1) {
    fprintf(stderr, "uring-test: three writes in one pass took %ld SENDs, not 1\n", (long)(st.sends - before));
    return 1;
  }
  nish_uring_destroy(s);
  close(fd);
  close(l);
  return 0;
}

#define IF_WRITE 1000
#define IF_WRITES 16000

/* 16 MB in writes of 1,000 bytes, one a pass, to a client that reads only
 * once the server has queued them all, more than loopback's socket buffers
 * hold: a SEND sits in the kernel, and every write after it must join the
 * record behind it, not the one the kernel holds. The client then reads 4 KiB
 * at a time, the set taking a pass between reads, so the kernel takes records
 * short and the ring sends their rest; every byte must arrive in order, and
 * the writes queued behind the stalled SEND must leave in fewer SENDs than a
 * quarter of them (one a write without the append). */
static int inflight(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(120);
  struct nish_uring_set *s;
  int l, fd, ring, slot;
  struct sockaddr_in a;
  if (inproc_open(4, &s, &l, &a) != 0) return 1;
  if (move_accept(s, 0, &a, &fd, &ring, &slot) != 0) return 1;
  /* A fixed receive buffer turns off autotuning, so the kernel stalls a SEND
   * on hosts whose loopback buffers would take a megabyte. */
  int rcvbuf = 64 << 10;
  if (setsockopt(fd, SOL_SOCKET, SO_RCVBUF, &rcvbuf, sizeof rcvbuf) != 0) return fail("SO_RCVBUF");
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  int64_t sends0 = st.sends, requeues0 = st.send_requeues;
  uint8_t out[IF_WRITE];
  struct nish_uring_event ev[EVENTS_MAX];
  int behind = 0;
  for (int w = 0; w < IF_WRITES; w++) {
    for (int i = 0; i < IF_WRITE; i++) out[i] = pattern(w, i);
    if (nish_uring_queued(s, ring, slot) > 1 << 20) behind++;
    if (nish_uring_send(s, ring, slot, out, IF_WRITE) != IF_WRITE) return fail("a write was refused");
    if (nish_uring_wait(s, 0, ev, EVENTS_MAX) < 0) return fail("wait");
  }
  if (behind < IF_WRITES / 4) {
    printf("this host's socket buffers took %d of %d writes as they came, so no SEND stayed in flight\n",
           IF_WRITES - behind, IF_WRITES);
    return SKIP;
  }
  nish_uring_stats(s, &st);
  int64_t stalled = st.sends;
  if (fcntl(fd, F_SETFL, O_NONBLOCK) != 0) return fail("O_NONBLOCK");
  long long deadline = now_ms() + 60000;
  uint8_t in[4096];
  long got = 0, total = (long)IF_WRITE * IF_WRITES;
  while (got < total) {
    if (now_ms() > deadline) {
      nish_uring_stats(s, &st);
      fprintf(stderr, "uring-test: read %ld of %ld, %ld queued, %ld SENDs\n", got, total, (long)nish_uring_queued(s, ring, slot), (long)(st.sends - sends0));
      return fail("the client did not read every byte");
    }
    ssize_t k = read(fd, in, sizeof in);
    if (k == 0) return fail("the server closed the stream early");
    if (k < 0 && errno != EAGAIN) return fail("client read");
    for (ssize_t i = 0; i < k; i++, got++)
      if (in[i] != pattern((int)(got / IF_WRITE), (int)(got % IF_WRITE))) {
        fprintf(stderr, "uring-test: byte %ld arrived out of order\n", got);
        return 1;
      }
    int n = nish_uring_wait(s, k > 0 ? 0 : 1, ev, EVENTS_MAX);
    if (n < 0) return fail("wait");
    for (int i = 0; i < n; i++)
      if (ev[i].kind != NISH_URING_ACCEPTED) {
        fprintf(stderr, "uring-test: event kind %d res %d while the client read\n", (int)ev[i].kind, ev[i].res);
        return 1;
      }
  }
  nish_uring_stats(s, &st);
  printf("%d writes, %d behind a stalled SEND, %ld SENDs, %ld after the stall, %ld requeues\n", IF_WRITES, behind,
         (long)(st.sends - sends0), (long)(st.sends - stalled), (long)(st.send_requeues - requeues0));
  if (st.sends - stalled >= behind / 4) return fail("writes behind a SEND in flight did not join one record");
  if (st.send_requeues == requeues0) return fail("the kernel took no SEND short, so no record's rest was sent");
  if (nish_uring_queued(s, ring, slot) != 0) return fail("bytes stayed queued after the client read them all");
  nish_uring_destroy(s);
  close(fd);
  close(l);
  return 0;
}

#define PL_CLIENTS 64
#define PL_WARM 20
#define PL_ROUNDS 200

/* The send pool. A response to each of 64 clients in one pass takes 64 pool
 * buffers at once; once they are sent, the ring keeps at most
 * UR_SENDPOOL_MAX of them and frees the rest, and no slot holds one. Then
 * rounds of one response to one client, after a warm-up, must take every
 * buffer from the pool: the count of buffers ever allocated does not move. */
static int pool(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(120);
  struct nish_uring_set *s;
  int l, fd[PL_CLIENTS], ring[PL_CLIENTS], slot[PL_CLIENTS];
  struct sockaddr_in a;
  if (inproc_open(PL_CLIENTS, &s, &l, &a) != 0) return 1;
  for (int c = 0; c < PL_CLIENTS; c++)
    if (move_accept(s, c, &a, &fd[c], &ring[c], &slot[c]) != 0) return 1;
  uint8_t out[CO_HEAD + CO_BODY], in[CO_HEAD + CO_BODY];
  for (int c = 0; c < PL_CLIENTS; c++) {
    for (int i = 0; i < CO_HEAD + CO_BODY; i++) out[i] = pattern(c, i);
    if (nish_uring_send(s, ring[c], slot[c], out, CO_HEAD) != CO_HEAD ||
        nish_uring_send(s, ring[c], slot[c], out + CO_HEAD, CO_BODY) != CO_BODY)
      return fail("a burst send was refused");
  }
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  printf("burst: %ld buffers held, %ld cached\n", (long)st.pool_held, (long)st.pool_cached);
  if (st.pool_held != PL_CLIENTS) return fail("a burst response did not take one pool buffer");
  for (int c = 0; c < PL_CLIENTS; c++) {
    if (drain_slot(s, ring[c], slot[c]) != 0) return 1;
    for (int i = 0; i < CO_HEAD + CO_BODY; i++) out[i] = pattern(c, i);
    if (read_all(fd[c], in, sizeof in) != 0 || memcmp(in, out, sizeof in) != 0)
      return fail("a burst response did not arrive in order");
  }
  nish_uring_stats(s, &st);
  printf("after the burst: %ld held, %ld cached, %ld allocated\n", (long)st.pool_held, (long)st.pool_cached,
         (long)st.pool_new);
  if (st.pool_held != 0) return fail("an idle slot held a pool buffer after its response");
  if (st.pool_cached != (PL_CLIENTS < UR_SENDPOOL_MAX ? PL_CLIENTS : UR_SENDPOOL_MAX))
    return fail("the ring did not keep exactly UR_SENDPOOL_MAX of the burst's freed buffers");
  int64_t warm = 0;
  for (int r = 0; r < PL_WARM + PL_ROUNDS; r++) {
    if (r == PL_WARM) {
      nish_uring_stats(s, &st);
      warm = st.pool_new;
    }
    int c = r % PL_CLIENTS;
    for (int i = 0; i < CO_HEAD + CO_BODY; i++) out[i] = pattern(r, i);
    if (nish_uring_send(s, ring[c], slot[c], out, CO_HEAD) != CO_HEAD ||
        nish_uring_send(s, ring[c], slot[c], out + CO_HEAD, CO_BODY) != CO_BODY)
      return fail("a steady send was refused");
    if (drain_slot(s, ring[c], slot[c]) != 0) return 1;
    if (read_all(fd[c], in, sizeof in) != 0 || memcmp(in, out, sizeof in) != 0)
      return fail("a steady response did not arrive in order");
  }
  nish_uring_stats(s, &st);
  printf("steady: %ld buffers allocated after the warm-up, %ld held\n", (long)(st.pool_new - warm),
         (long)st.pool_held);
  if (st.pool_new != warm) return fail("a steady response allocated a pool buffer after the warm-up");
  if (st.pool_held != 0) return fail("an idle slot held a pool buffer after a steady response");
  nish_uring_destroy(s);
  for (int c = 0; c < PL_CLIENTS; c++) close(fd[c]);
  close(l);
  return 0;
}

#define BS_HEAD 160
#define BS_BODY 65536
#define BS_WARM 8
#define BS_ROUNDS 100

/* Head+body responses whose body is 64 KiB, four times a pool buffer, as a
 * server sends a large file in one `netWrite2`. After a warm-up every record
 * must come from the pool: the count of record allocations, exact or pooled,
 * does not move. A write and a shutdown then take two pool buffers and
 * allocate nothing either. */
static int bigsend(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  struct nish_uring_set *s;
  int l, fd, ring, slot;
  struct sockaddr_in a;
  if (inproc_open(4, &s, &l, &a) != 0) return 1;
  if (move_accept(s, 0, &a, &fd, &ring, &slot) != 0) return 1;
  static uint8_t out[BS_HEAD + BS_BODY], in[BS_HEAD + BS_BODY];
  struct nish_uring_stats st;
  int64_t sends = 0;
  for (int r = 0; r < BS_WARM + BS_ROUNDS; r++) {
    if (r == BS_WARM) {
      nish_uring_stats(s, &st);
      sends = st.sends;
      ut_allocs = 0;
      ut_counting = 1;
    }
    for (int i = 0; i < BS_HEAD + BS_BODY; i++) out[i] = pattern(r, i);
    if (nish_uring_send(s, ring, slot, out, BS_HEAD) != BS_HEAD ||
        nish_uring_send(s, ring, slot, out + BS_HEAD, BS_BODY) != BS_BODY)
      return fail("a 64 KiB response's send was refused");
    /* The client reads as the ring sends: loopback holds less than a
       response on some runners. */
    long long deadline = now_ms() + 10000;
    int got = 0;
    while (got < BS_HEAD + BS_BODY) {
      if (now_ms() > deadline) return fail("a 64 KiB response did not arrive");
      struct nish_uring_event ev[EVENTS_MAX];
      if (nish_uring_wait(s, 0, ev, EVENTS_MAX) < 0) return fail("wait");
      ssize_t k = recv(fd, in + got, sizeof in - (size_t)got, MSG_DONTWAIT);
      if (k > 0) got += (int)k;
      else if (k == 0 || (errno != EAGAIN && errno != EWOULDBLOCK)) return fail("the client's read");
      else poll(NULL, 0, 1);
    }
    if (memcmp(in, out, sizeof in) != 0) return fail("a 64 KiB response did not arrive in order");
    if (drain_slot(s, ring, slot) != 0) return 1;
  }
  ut_counting = 0;
  long steady = ut_allocs;
  nish_uring_stats(s, &st);
  /* Each pool buffer is its own SEND, so a response that fills `bufs` buffers
     takes at least that many; a short send only adds to it. */
  const int64_t bufs = (BS_HEAD + BS_BODY + UR_CHUNK_DATA - 1) / UR_CHUNK_DATA;
  printf("64 KiB responses: sends per response %.2f (at least %lld), %ld allocations after the warm-up, %ld held\n",
         (double)(st.sends - sends) / BS_ROUNDS, (long long)bufs, steady, (long)st.pool_held);
  if (steady != 0) return fail("a steady 64 KiB response allocated after the warm-up");
  if (st.sends - sends < bufs * BS_ROUNDS) return fail("a 64 KiB response took fewer SENDs than the pool buffers it fills");
  if (st.pool_held != 0) return fail("an idle slot held a pool buffer after a 64 KiB response");
  /* One byte goes to the ring's arena page; send one first so the page exists
   * and the counted write below reuses it. */
  if (nish_uring_send(s, ring, slot, out, 1) != 1) return fail("a warm-up byte was refused");
  if (drain_slot(s, ring, slot) != 0) return 1;
  if (read_all(fd, in, 1) != 0 || in[0] != out[0]) return fail("the warm-up byte did not arrive");
  ut_allocs = 0;
  ut_counting = 1;
  if (nish_uring_send(s, ring, slot, out, 1) != 1 || nish_uring_shutdown(s, ring, slot, 1) != 0) {
    ut_counting = 0;
    return fail("a write and a shutdown were refused");
  }
  ut_counting = 0;
  nish_uring_stats(s, &st);
  printf("a write and a shutdown: %ld held, %ld allocations\n", (long)st.pool_held, (long)ut_allocs);
  if (st.pool_held != 1 || ut_allocs != 0) return fail("a shutdown did not take its record from the pool");
  if (drain_slot(s, ring, slot) != 0) return 1;
  if (read_all(fd, in, 1) != 0 || in[0] != out[0]) return fail("the byte before the shutdown did not arrive");
  if (read(fd, in, 1) != 0) return fail("the client read past the shutdown");
  nish_uring_destroy(s);
  close(fd);
  close(l);
  return 0;
}

/* The arena modes' set: `n` clients, each accepted into a slot of the one
 * ring, nothing yet sent to any. */
static int ar_open(int n, struct nish_uring_set **s, int *l, int *fd, int *ring, int *slot) {
  struct sockaddr_in a;
  if (inproc_open(n, s, l, &a) != 0) return 1;
  for (int c = 0; c < n; c++) {
    if (move_accept(*s, c, &a, &fd[c], &ring[c], &slot[c]) != 0) return 1;
    if (ring[c] != ring[0]) return fail("a one-ring set accepted a client into a second ring");
  }
  return 0;
}

/* Sends (ring, slot) its queue and has client `fd` read `n` bytes of it,
 * which must be `want`'s. */
static int ar_take(struct nish_uring_set *s, int ring, int slot, int fd, const uint8_t *want, int n, const char *what) {
  static uint8_t in[1 << 16];
  if (drain_slot(s, ring, slot) != 0) return 1;
  if (read_all(fd, in, n) != 0 || memcmp(in, want, (size_t)n) != 0) return fail(what);
  return 0;
}

static void ar_fill(uint8_t *out, int n, int seed) {
  for (int i = 0; i < n; i++) out[i] = pattern(seed, i);
}

/* How many records of UR_ARENA_REC_MAX bytes one arena page holds. */
#define AR_PER_PAGE ((int)((UR_ARENA_PAGE - sizeof(struct ur_page)) / UR_ARENA_SPAN(UR_ARENA_REC_MAX)))

/* A write to a slot whose arena record has not gone yet extends that record
 * where it ends at its page's tip: a 96-byte head and a 200-byte body make
 * one arena record and one SEND, and take no pool buffer. One that would
 * carry the record past its page's end moves it to a fresh page instead, the
 * full page retired onto the pinned list (NURING-70). */
static int arena_extend(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  enum { N = AR_PER_PAGE + 2 };
  struct nish_uring_set *s;
  int l, fd[N], ring[N], slot[N];
  if (ar_open(N, &s, &l, fd, ring, slot) != 0) return 1;
  struct ur_ring *r = s->rings[ring[0]];
  struct ur_slot *sl = &r->sl[slot[0]];
  static uint8_t out[UR_ARENA_REC_MAX];
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  int64_t sends = st.sends, arena = st.arena_sends;
  ar_fill(out, 296, 1);
  if (nish_uring_send(s, ring[0], slot[0], out, 96) != 96 || nish_uring_send(s, ring[0], slot[0], out + 96, 200) != 200)
    return fail("a head or a body was refused");
  nish_uring_stats(s, &st);
  printf("head+body: %ld arena records, record of %u bytes, tip %u, %ld pool buffers held\n",
         (long)(st.arena_sends - arena), sl->first ? sl->first->len : 0, r->cur ? r->cur->tip : 0, (long)st.pool_held);
  if (st.arena_sends - arena != 1 || !sl->first || sl->first != sl->last || !sl->first->arena || sl->first->len != 296 ||
      r->cur->tip != sizeof(struct ur_page) + UR_ARENA_SPAN(296u) || st.pool_held != 0)
    return fail("a body behind its head's arena record was not added to that record in place");
  if (ar_take(s, ring[0], slot[0], fd[0], out, 296, "the head and the body did not arrive in order") != 0) return 1;
  nish_uring_stats(s, &st);
  if (st.sends - sends != 1) return fail("an extended record took more than one SEND");
  /* Fill the page with other slots' records, then put slot 0's last, so a
     write that extends it past the page's end cannot stay in place. */
  ar_fill(out, UR_ARENA_REC_MAX, 2);
  for (int c = 1; c < N - 1; c++)
    if (nish_uring_send(s, ring[c], slot[c], out, UR_ARENA_REC_MAX) != (int)UR_ARENA_REC_MAX)
      return fail("a page-filling write was refused");
  struct ur_page *first = r->cur;
  if (nish_uring_send(s, ring[0], slot[0], out, 100) != 100) return fail("a write was refused");
  if (sl->first->page != first || r->cur->tip + UR_ARENA_SPAN(3600u) - UR_ARENA_SPAN(100u) <= UR_ARENA_PAGE)
    return fail("the page-end case did not set up: slot 0's record is not last on a near-full page");
  nish_uring_stats(s, &st);
  int64_t pages = st.arena_pages;
  if (nish_uring_send(s, ring[0], slot[0], out + 100, 3500) != 3500) return fail("a write past the page's end was refused");
  nish_uring_stats(s, &st);
  printf("past the page's end: record of %u bytes on %s page, %ld pages made, %u pinned, first page's tip %u\n",
         sl->first->len, sl->first->page == first ? "the full" : "a fresh", (long)(st.arena_pages - pages), r->npinned,
         first->tip);
  if (first->tip > UR_ARENA_PAGE) return fail("a record was extended past its page's end");
  if (sl->first->page == first || sl->first->len != 3600 || st.arena_pages - pages != 1 || r->npinned != 1 ||
      r->pinned != first)
    return fail("a write that would cross its record's page's end did not move the record to a fresh page");
  for (int c = 0; c < N - 1; c++)
    if (ar_take(s, ring[c], slot[c], fd[c], out, c ? (int)UR_ARENA_REC_MAX : 3600, "a record's bytes did not arrive in order") != 0)
      return 1;
  if (r->npinned != 0 || r->nfree != 1 || r->cur->refs != 0) return fail("the retired page was not freed once its records were sent");
  nish_uring_destroy(s);
  for (int c = 0; c < N; c++) close(fd[c]);
  close(l);
  return 0;
}

/* A write behind an arena record that does not end at its page's tip, as
 * when another slot's record followed it, moves the record's bytes and its
 * own into one new arena record and releases the old: one record, no pool
 * buffer (NURING-70). */
static int arena_relocate(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  struct nish_uring_set *s;
  int l, fd[2], ring[2], slot[2];
  if (ar_open(2, &s, &l, fd, ring, slot) != 0) return 1;
  struct ur_ring *r = s->rings[ring[0]];
  struct ur_slot *sl = &r->sl[slot[0]];
  uint8_t a[200], b[100];
  ar_fill(a, 200, 3);
  ar_fill(b, 100, 4);
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  int64_t arena = st.arena_sends;
  if (nish_uring_send(s, ring[0], slot[0], a, 100) != 100 || nish_uring_send(s, ring[1], slot[1], b, 100) != 100 ||
      nish_uring_send(s, ring[0], slot[0], a + 100, 100) != 100)
    return fail("a write was refused");
  nish_uring_stats(s, &st);
  printf("%ld arena records, slot 0's of %u bytes, %u live on the page, %ld pool buffers held\n",
         (long)(st.arena_sends - arena), sl->first ? sl->first->len : 0, r->cur->refs, (long)st.pool_held);
  if (st.arena_sends - arena != 3 || !sl->first || sl->first != sl->last || !sl->first->arena || sl->first->len != 200 ||
      r->cur->refs != 2 || st.pool_held != 0)
    return fail("a write behind an arena record that did not end at its page's tip did not move both into one new arena record");
  if (ar_take(s, ring[0], slot[0], fd[0], a, 200, "the moved record's bytes did not arrive in order") != 0 ||
      ar_take(s, ring[1], slot[1], fd[1], b, 100, "the other slot's bytes did not arrive") != 0)
    return 1;
  if (r->cur->refs != 0 || r->cur->tip != sizeof(struct ur_page)) return fail("the page did not reset once its records were sent");
  nish_uring_destroy(s);
  close(fd[0]);
  close(fd[1]);
  close(l);
  return 0;
}

/* A write that would carry an arena record past UR_ARENA_REC_MAX moves the
 * record's bytes and its own into pool buffers, as many as they fill, and
 * releases the record (NURING-51, NURING-70). */
static int arena_chunks(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  struct nish_uring_set *s;
  int l, fd[1], ring[1], slot[1];
  if (ar_open(1, &s, &l, fd, ring, slot) != 0) return 1;
  struct ur_ring *r = s->rings[ring[0]];
  struct ur_slot *sl = &r->sl[slot[0]];
  static uint8_t out[13000];
  static const int second[] = {200, 9000};
  for (int k = 0; k < 2; k++) {
    int n = 4000 + second[k];
    ar_fill(out, n, 5 + k);
    if (nish_uring_send(s, ring[0], slot[0], out, 4000) != 4000 ||
        nish_uring_send(s, ring[0], slot[0], out + 4000, second[k]) != second[k])
      return fail("a write was refused");
    struct nish_uring_stats st;
    nish_uring_stats(s, &st);
    int64_t bufs = (n + (int)UR_CHUNK_DATA - 1) / (int)UR_CHUNK_DATA;
    printf("4,000 then %d bytes: %ld pool buffers held, first record %s, %u live on the page\n", second[k],
           (long)st.pool_held, sl->first && sl->first->arena ? "an arena one" : "a pool buffer", r->cur->refs);
    if (st.pool_held != bufs || !sl->first || sl->first->arena || sl->first->len != (uint32_t)(n < (int)UR_CHUNK_DATA ? n : (int)UR_CHUNK_DATA) ||
        r->cur->refs != 0 || r->cur->tip != sizeof(struct ur_page))
      return fail("a write past UR_ARENA_REC_MAX behind an arena record did not move both into pool buffers and release the record");
    if (ar_take(s, ring[0], slot[0], fd[0], out, n, "the bytes moved into pool buffers did not arrive in order") != 0) return 1;
  }
  nish_uring_destroy(s);
  close(fd[0]);
  close(l);
  return 0;
}

/* Completes (ring, slot)'s queued head as the kernel would with `res`,
 * without the kernel: loopback takes a send of UR_ARENA_REC_MAX bytes or
 * fewer whole, so a short one is made here. The record was queued, never
 * submitted, so no other completion names it. */
static void ae_complete(struct nish_uring_set *s, int ring, int slot, int res) {
  struct ur_send *q = s->rings[ring]->sl[slot].first;
  struct ur_cqe c;
  memset(&c, 0, sizeof c);
  c.user_data = (uint64_t)(uintptr_t)q | UR_SEND;
  c.res = res;
  q->in_flight = 1;
  struct nish_uring_event ev;
  (void)ur_complete(s, ring, &c, &ev);
}

/* An arena record the kernel takes short, or answers -EAGAIN for, moves its
 * unsent bytes into a pool buffer at the head of its queue and is released,
 * so a peer that reads slowly holds a pool buffer, never a page. With
 * `nomem`, every pool buffer's malloc is refused: the record stays, its
 * offset moved, and its rest still arrives (NURING-70). */
static int arena_evac(int nomem) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  struct nish_uring_set *s;
  int l, fd[1], ring[1], slot[1];
  if (ar_open(1, &s, &l, fd, ring, slot) != 0) return 1;
  struct ur_ring *r = s->rings[ring[0]];
  struct ur_slot *sl = &r->sl[slot[0]];
  if (r->pool) return fail("a fresh ring already caches pool buffers");
  static uint8_t out[UR_ARENA_REC_MAX];
  static const int answer[] = {1000, -EAGAIN};
  for (int k = 0; k < 2; k++) {
    ar_fill(out, 4000, 8 + k);
    if (nish_uring_send(s, ring[0], slot[0], out, 4000) != 4000) return fail("a write was refused");
    struct ur_page *g = sl->first->page;
    ut_malloc_refuse = nomem ? UR_CHUNK : 0;
    ae_complete(s, ring[0], slot[0], answer[k]);
    ut_malloc_refuse = 0;
    int sent = answer[k] > 0 ? answer[k] : 0;
    struct nish_uring_stats st;
    nish_uring_stats(s, &st);
    printf("%s: head is %s of %u bytes at offset %u, %u live on the page, %ld pool buffers held\n",
           answer[k] > 0 ? "1,000 of 4,000 sent" : "-EAGAIN", sl->first->arena ? "the arena record" : "a pool buffer",
           sl->first->len, sl->first->off, g->refs, (long)st.pool_held);
    if (!nomem && (sl->first->arena || sl->first != sl->last || sl->first->len != (uint32_t)(4000 - sent) ||
                   sl->first->off != 0 || g->refs != 0 || st.pool_held != 1))
      return fail("an arena record the kernel did not take whole stayed at its queue's head");
    if (nomem && (!sl->first->arena || sl->first->off != (uint32_t)sent || g->refs != 1 || st.pool_held != 0))
      return fail("with pool buffers refused, an arena record not taken whole did not stay");
    if (ar_take(s, ring[0], slot[0], fd[0], out + sent, 4000 - sent, "the rest of a record not taken whole did not arrive in order") != 0)
      return 1;
    if (r->npinned != 0 || r->cur->refs != 0) return fail("a page stayed held once its record was sent");
  }
  nish_uring_destroy(s);
  close(fd[0]);
  close(l);
  return 0;
}

static int arena_evacuate(void) { return arena_evac(0); }
static int arena_evacnomem(void) { return arena_evac(1); }

/* A slot closed with its arena record submitted, the kernel still holding
 * its SEND: the close drops the slot's queue but leaves that record, and the
 * SEND's own completion, which no longer matches the slot's generation,
 * releases it, so the page is recycled, its tip back at its start, and the
 * next connection's record reuses it. Twice, so no page is made after the
 * first (NURING-70). */
static int arena_closed(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  enum { N = 2 };
  struct nish_uring_set *s;
  int l, fd[N], ring[N], slot[N];
  if (ar_open(N, &s, &l, fd, ring, slot) != 0) return 1;
  struct ur_ring *r = s->rings[ring[0]];
  uint8_t out[102];
  for (int c = 0; c < N; c++) {
    ar_fill(out, 102, c);
    if (nish_uring_send(s, ring[c], slot[c], out, 102) != 102) return fail("a write was refused");
    struct ur_send *q = r->sl[slot[c]].first;
    if (!q || !q->arena) return fail("a small write to an empty queue did not take an arena record");
    struct ur_page *g = q->page;
    if (nish_uring_close(s, ring[c], slot[c]) != 0) return fail("close");
    if (g->refs != 1) return fail("a close released an arena record the kernel still held");
    long long deadline = now_ms() + 10000;
    while (g->refs != 0) {
      if (now_ms() > deadline) return fail("a closed slot's in-flight arena record kept its page");
      struct nish_uring_event ev[EVENTS_MAX];
      if (nish_uring_wait(s, 10, ev, EVENTS_MAX) < 0) return fail("wait");
    }
    struct nish_uring_stats st;
    nish_uring_stats(s, &st);
    printf("close %d: the page's records %u, tip at %s, %ld pages made, %u pinned\n", c + 1, g->refs,
           g->tip == sizeof(struct ur_page) ? "its start" : "not its start", (long)st.arena_pages, r->npinned);
    if (r->cur != g || g->tip != sizeof(struct ur_page) || st.arena_pages != 1 || r->npinned != 0)
      return fail("a closed slot's arena page was not recycled once its SEND completed");
    close(fd[c]);
  }
  nish_uring_destroy(s);
  close(l);
  return 0;
}

#define AC_CLIENTS (AR_PER_PAGE * ((int)UR_ARENA_PINNED_MAX + 1) + 25)

/* A ring pins at most UR_ARENA_PINNED_MAX full pages beside its current one.
 * One write of UR_ARENA_REC_MAX bytes to each of more clients than nine
 * pages hold, in one pass, fills nine pages; each write after them takes a
 * pool buffer and counts as capped. Once all are sent the eight retired
 * pages wait on the free list, and a second burst takes them from it and
 * allocates none (NURING-70). */
static int arena_cap(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(120);
  static int fd[AC_CLIENTS], ring[AC_CLIENTS], slot[AC_CLIENTS];
  struct nish_uring_set *s;
  int l;
  if (ar_open(AC_CLIENTS, &s, &l, fd, ring, slot) != 0) return 1;
  struct ur_ring *r = s->rings[ring[0]];
  const int fit = AR_PER_PAGE * ((int)UR_ARENA_PINNED_MAX + 1);
  static uint8_t out[UR_ARENA_REC_MAX];
  for (int burst = 0; burst < 2; burst++) {
    struct nish_uring_stats st;
    nish_uring_stats(s, &st);
    int64_t pages = st.arena_pages, capped = st.arena_capped;
    for (int c = 0; c < AC_CLIENTS; c++) {
      ar_fill(out, UR_ARENA_REC_MAX, c + burst);
      if (nish_uring_send(s, ring[c], slot[c], out, UR_ARENA_REC_MAX) != (int)UR_ARENA_REC_MAX)
        return fail("a burst write was refused");
    }
    nish_uring_stats(s, &st);
    printf("burst %d: %d writes, %ld pages made, %u pinned, %u free, %ld capped, %ld pool buffers held\n", burst + 1,
           AC_CLIENTS, (long)(st.arena_pages - pages), r->npinned, r->nfree, (long)(st.arena_capped - capped),
           (long)st.pool_held);
    if (r->npinned + r->nfree > UR_ARENA_PINNED_MAX) return fail("a ring held more than UR_ARENA_PINNED_MAX pages beside its current one");
    if (r->npinned != UR_ARENA_PINNED_MAX || st.arena_capped - capped != AC_CLIENTS - fit || st.pool_held != AC_CLIENTS - fit)
      return fail("the writes past nine pages did not take pool buffers");
    if (st.arena_pages - pages != (burst ? 0 : (int)UR_ARENA_PINNED_MAX + 1))
      return fail(burst ? "a burst after the pages were freed allocated a page" : "the first burst did not make exactly nine pages");
    for (int c = 0; c < AC_CLIENTS; c++) {
      ar_fill(out, UR_ARENA_REC_MAX, c + burst);
      if (ar_take(s, ring[c], slot[c], fd[c], out, UR_ARENA_REC_MAX, "a burst write did not arrive") != 0) return 1;
    }
    if (r->npinned != 0 || r->nfree != UR_ARENA_PINNED_MAX || r->cur->refs != 0)
      return fail("the retired pages did not go to the free list once their records were sent");
  }
  nish_uring_destroy(s);
  for (int c = 0; c < AC_CLIENTS; c++) close(fd[c]);
  close(l);
  return 0;
}

#define AF_CLIENTS (AR_PER_PAGE * 3 + 1)

/* A ring's pages are freed with the ring and only then (NURING-70). One
 * write of UR_ARENA_REC_MAX bytes to each of AF_CLIENTS clients fills three
 * pages and starts a fourth; once all are sent three wait on the free list.
 * A second write to one page's worth of clients and one more fills the
 * current page and takes a free one, so at the destroy the ring holds a page
 * in each place it keeps one: the current page, one pinned and two free. No
 * page is freed before the destroy and every one is freed by it: with any of
 * `ur_free_ring`'s three page frees removed, a page is left. */
static int arena_free(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  static int fd[AF_CLIENTS], ring[AF_CLIENTS], slot[AF_CLIENTS];
  struct nish_uring_set *s;
  int l;
  if (ar_open(AF_CLIENTS, &s, &l, fd, ring, slot) != 0) return 1;
  struct ur_ring *r = s->rings[ring[0]];
  static uint8_t out[UR_ARENA_REC_MAX];
  ut_page_track = 1;
  for (int round = 0; round < 2; round++) {
    int n = round ? AR_PER_PAGE + 1 : AF_CLIENTS;
    for (int c = 0; c < n; c++) {
      ar_fill(out, UR_ARENA_REC_MAX, c + round);
      if (nish_uring_send(s, ring[c], slot[c], out, UR_ARENA_REC_MAX) != (int)UR_ARENA_REC_MAX) {
        ut_page_track = 0;
        return fail("a write was refused");
      }
    }
    for (int c = 0; !round && c < n; c++) {
      ar_fill(out, UR_ARENA_REC_MAX, c);
      if (ar_take(s, ring[c], slot[c], fd[c], out, UR_ARENA_REC_MAX, "a write did not arrive") != 0) {
        ut_page_track = 0;
        return 1;
      }
    }
  }
  ut_page_track = 0;
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  int before = ut_page_frees;
  printf("two rounds of writes: %d pages made (%ld counted), current %s, %u pinned, %u free, %d freed before the destroy\n",
         ut_npages, (long)st.arena_pages, r->cur ? "held" : "none", r->npinned, r->nfree, before);
  if (ut_npages != 4 || st.arena_pages != 4 || !r->cur || r->npinned != 1 || r->nfree != 2)
    return fail("the writes did not leave a current page, one pinned and two free");
  if (before != 0) return fail("a page was freed before its ring");
  nish_uring_destroy(s);
  printf("the destroy freed %d of %d pages\n", ut_page_frees, ut_npages);
  if (ut_page_frees != ut_npages) return fail("a ring's destroy left one of its arena pages unfreed");
  for (int c = 0; c < AF_CLIENTS; c++) close(fd[c]);
  close(l);
  return 0;
}

#define AR_WARM 20
#define AR_ROUNDS 2000

/* Steady head+body responses of 96 and 200 bytes on one slot: after a
 * warm-up they allocate nothing (malloc, calloc and realloc counted), the
 * ring's one page is never replaced, and its tip is back at its start after
 * each response is sent, so 2,000 responses, past 180 a page holds, reuse
 * it (NURING-70). */
static int arena_recycle(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  struct nish_uring_set *s;
  int l, fd[1], ring[1], slot[1];
  if (ar_open(1, &s, &l, fd, ring, slot) != 0) return 1;
  struct ur_ring *r = s->rings[ring[0]];
  uint8_t out[296];
  struct nish_uring_stats st;
  int64_t pool = 0;
  for (int k = 0; k < AR_WARM + AR_ROUNDS; k++) {
    if (k == AR_WARM) {
      nish_uring_stats(s, &st);
      pool = st.pool_new;
      ut_allocs = 0;
      ut_counting = 1;
    }
    ar_fill(out, 296, k);
    if (nish_uring_send(s, ring[0], slot[0], out, 96) != 96 || nish_uring_send(s, ring[0], slot[0], out + 96, 200) != 200) {
      ut_counting = 0;
      return fail("a steady response was refused");
    }
    if (ar_take(s, ring[0], slot[0], fd[0], out, 296, "a steady response did not arrive in order") != 0) {
      ut_counting = 0;
      return 1;
    }
    if (r->cur->tip != sizeof(struct ur_page)) {
      ut_counting = 0;
      return fail("the page's tip did not go back to its start once its last record was sent");
    }
  }
  ut_counting = 0;
  nish_uring_stats(s, &st);
  printf("%d responses: %ld allocations after the warm-up, %ld pages made, %ld pool buffers made after the warm-up\n",
         AR_ROUNDS, ut_allocs, (long)st.arena_pages, (long)(st.pool_new - pool));
  if (ut_allocs != 0 || st.arena_pages != 1 || st.pool_new != pool || r->npinned != 0)
    return fail("a steady small response allocated after the warm-up");
  nish_uring_destroy(s);
  close(fd[0]);
  close(l);
  return 0;
}

#define SP_PAIRS 500

/* A write of one byte and a shutdown, again and again with no wait between
 * them (NURING-43): each write lands behind a shutdown record, so without the
 * shutdown's dedup each took a pool buffer of its own, 1,000 of them for 500
 * pairs of each side. A side already queued is not queued again, so the slot
 * holds at most three records with bytes in them and two shutdowns, each a
 * pool buffer (NURING-51); the client still reads every
 * byte queued before the write side's shutdown, then the end of the stream. */
static int shutpool(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  struct nish_uring_set *s;
  int l, fd, ring, slot;
  struct sockaddr_in a;
  if (inproc_open(4, &s, &l, &a) != 0) return 1;
  if (move_accept(s, 0, &a, &fd, &ring, &slot) != 0) return 1;
  uint8_t out[2 * SP_PAIRS], in[2 * SP_PAIRS + 1];
  for (int i = 0; i < 2 * SP_PAIRS; i++) out[i] = pattern(1, i);
  for (int i = 0; i < 2 * SP_PAIRS; i++) {
    if (nish_uring_send(s, ring, slot, out + i, 1) != 1) return fail("a one-byte send was refused");
    if (nish_uring_shutdown(s, ring, slot, i < SP_PAIRS ? 0 : 1) != 0) return fail("a shutdown was refused");
  }
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  printf("%d writes, each behind a shutdown: %ld pool buffers held\n", 2 * SP_PAIRS, (long)st.pool_held);
  if (st.pool_held > 5) return fail("writes between repeated shutdowns each held a pool buffer");
  long long deadline = now_ms() + 10000;
  while (nish_uring_queued(s, ring, slot) > 0) {
    if (now_ms() > deadline) return fail("the slot's queue did not drain");
    struct nish_uring_event ev[EVENTS_MAX];
    if (nish_uring_wait(s, 10, ev, EVENTS_MAX) < 0) return fail("wait");
  }
  if (read_all(fd, in, SP_PAIRS + 1) != 0 || memcmp(in, out, SP_PAIRS + 1) != 0)
    return fail("the bytes queued before the write side's shutdown did not arrive in order");
  if (read(fd, in, sizeof in) != 0) return fail("the client read past the write side's shutdown");
  nish_uring_destroy(s);
  close(fd);
  close(l);
  return 0;
}

#define NW_RESPONSES 200

/* NURING-40 through runtime-net.c's ring slots, as a compiled server reaches
 * it: `netWrite2` of a head and a body is two `nr_send`s, and the slot's next
 * read, which finds nothing buffered and pumps the ring, writes them as one
 * SEND; so do three back-to-back `netWrite`s. */
static int netwrite(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  nish_str *host = malloc(sizeof *host + 9);
  if (!host) return fail("malloc");
  host->len = 9;
  memcpy(host->data, "127.0.0.1", 9);
  int32_t l = nish_tcp_listen_flags(host, 0, 64, 8);
  if (l < 0) return fail("a ring listener was refused");
  if (nish_net_ring_state() != 1 || !ut_last_set) {
    printf("runtime-net.c made no ring (state %d)\n", nish_net_ring_state());
    return SKIP;
  }
  struct sockaddr_in a = {.sin_family = AF_INET, .sin_port = htons((uint16_t)nish_net_local_port(l)),
                          .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  int fd = socket(AF_INET, SOCK_STREAM, 0);
  if (fd < 0 || connect(fd, (const struct sockaddr *)&a, sizeof a) != 0) return fail("client connect");
  char peer_data[64], scratch[16];
  nish_array peer = {sizeof peer_data, sizeof peer_data, peer_data};
  nish_array rd = {sizeof scratch, sizeof scratch, scratch};
  int32_t h;
  long long deadline = now_ms() + 5000;
  while ((h = nish_tcp_accept(l, &peer)) == -11) {
    if (now_ms() > deadline) return fail("the ring listener accepted no client");
    poll(NULL, 0, 1);
  }
  if (h < 0) return fail("netAccept was refused");
  char out[CO_HEAD + CO_BODY];
  uint8_t in[CO_HEAD + CO_BODY];
  nish_array head = {CO_HEAD, CO_HEAD, out}, body = {CO_BODY, CO_BODY, out + CO_HEAD};
  struct nish_uring_stats st;
  nish_uring_stats(ut_last_set, &st);
  int64_t before = st.sends;
  for (int r = 0; r < NW_RESPONSES; r++) {
    for (int i = 0; i < CO_HEAD + CO_BODY; i++) out[i] = (char)pattern(r, i);
    if (nish_net_write2(h, &head, 0, CO_HEAD, &body, 0, CO_BODY) != CO_HEAD + CO_BODY)
      return fail("netWrite2 was refused");
    if (nish_net_read(h, &rd, 0, sizeof scratch) != -11) return fail("netRead found bytes the client never sent");
    if (read_all(fd, in, sizeof in) != 0 || memcmp(in, out, sizeof in) != 0)
      return fail("the client did not read the head and the body in order");
  }
  nish_uring_stats(ut_last_set, &st);
  double per = (double)(st.sends - before) / NW_RESPONSES;
  printf("netWrite2: sends per response %.2f\n", per);
  if (per > 1.0) return fail("a netWrite2 response took more than one SEND");
  before = st.sends;
  for (int k = 0; k < 3; k++)
    if (nish_net_write(h, &head, k * 30, 30) != 30) return fail("a back-to-back netWrite was refused");
  if (nish_net_read(h, &rd, 0, sizeof scratch) != -11) return fail("netRead found bytes the client never sent");
  if (read_all(fd, in, 90) != 0 || memcmp(in, out, 90) != 0) return fail("the three netWrites did not arrive in order");
  nish_uring_stats(ut_last_set, &st);
  printf("three netWrites: %ld SENDs\n", (long)(st.sends - before));
  if (st.sends - before != 1) return fail("three netWrites in one pass took more than one SEND");
  nish_net_close(h);
  nish_net_close(l);
  close(fd);
  free(host);
  return 0;
}

#define KP_BUFS 8
#define KP_MSG 1500

/* One client write of KP_MSG bytes, which loopback hands the ring as one
 * receive, and the waits until its DATA event comes. Answers the event's
 * `lent`, or -2 on a failure it has reported. */
static int keep_next(struct nish_uring_set *s, int fd, int msg, const uint8_t **data) {
  uint8_t out[KP_MSG];
  for (int i = 0; i < KP_MSG; i++) out[i] = pattern(msg, i);
  if (write(fd, out, sizeof out) != (ssize_t)sizeof out) return fail("client write"), -2;
  long long deadline = now_ms() + 5000;
  while (now_ms() < deadline) {
    struct nish_uring_event ev[EVENTS_MAX];
    int n = nish_uring_wait(s, 10, ev, EVENTS_MAX);
    if (n < 0) return fail("wait"), -2;
    for (int i = 0; i < n; i++)
      if (ev[i].kind == NISH_URING_DATA) {
        if (ev[i].res != KP_MSG || memcmp(ev[i].data, out, KP_MSG) != 0)
          return fail("a receive did not bring the write whole"), -2;
        if (ev[i].lent < 0) return fail("a DATA event named no lent buffer"), -2;
        *data = ev[i].data;
        return ev[i].lent;
      }
  }
  return fail("a write brought no DATA event"), -2;
}

/* `nish_uring_keep` keeps a received buffer out of the ring past the waits
 * after it, at most half the ring's buffers at once, and `nish_uring_give`
 * puts it back. On a ring of 8 buffers: four keeps succeed and a fifth is
 * refused; a keep of a buffer kept already, of a place no wait lent, or of
 * -1 is refused; the kept bytes stay as they came across 20 more receives,
 * which the other four buffers take; and once given back, all eight buffers
 * receive again. */
static int keep(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  struct nish_uring_set *s;
  int l, fd, ring, slot;
  struct sockaddr_in a;
  l = socket(AF_INET, SOCK_STREAM, 0);
  a = (struct sockaddr_in){.sin_family = AF_INET, .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  socklen_t al = sizeof a;
  if (l < 0 || bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 64) != 0 ||
      getsockname(l, (struct sockaddr *)&a, &al) != 0)
    return fail("listener");
  struct nish_uring_opts o = {4, 1, 0, 0, KP_BUFS, 0, 0};
  int rc = nish_uring_open(&s, l, &o);
  if (rc < 0) {
    fprintf(stderr, "uring-test: open answered %d\n", rc);
    return 1;
  }
  if (move_accept(s, 0, &a, &fd, &ring, &slot) != 0) return 1;
  int one = 1;
  setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &one, sizeof one);
  int32_t tokens[KP_BUFS / 2];
  const uint8_t *kept[KP_BUFS / 2];
  int msg = 0;
  for (int k = 0; k < KP_BUFS / 2; k++) {
    int lent = keep_next(s, fd, msg, &kept[k]);
    if (lent < -1) return 1;
    /* Before the half-ring cap, so only the place check refuses it. */
    if (k == 0 && (nish_uring_keep(s, s->nlent) != -1 || nish_uring_keep(s, -1) != -1))
      return fail("a keep of a place the wait did not lend was not refused");
    tokens[k] = nish_uring_keep(s, lent);
    if (tokens[k] < 0) return fail("a keep within half the ring was refused");
    if (nish_uring_keep(s, lent) != -1) return fail("a buffer was kept twice");
    msg++;
  }
  if (s->rings[ring]->kept != KP_BUFS / 2) return fail("the ring does not count its kept buffers");
  const uint8_t *d;
  int lent = keep_next(s, fd, msg++, &d);
  if (lent < -1) return 1;
  if (nish_uring_keep(s, lent) != -1) return fail("a keep past half the ring was not refused");
  if (nish_uring_keep(s, -1) != -1 || nish_uring_keep(s, lent + 1) != -1 || nish_uring_keep(s, 1 << 20) != -1)
    return fail("a keep of a place the wait did not lend was not refused");
  for (int r = 0; r < 20; r++)
    if (keep_next(s, fd, msg++, &d) < -1) return 1;
  for (int k = 0; k < KP_BUFS / 2; k++)
    for (int i = 0; i < KP_MSG; i++)
      if (kept[k][i] != pattern(k, i)) return fail("a kept buffer's bytes changed while it was kept");
  for (int k = 0; k < KP_BUFS / 2; k++) nish_uring_give(s, tokens[k]);
  if (s->rings[ring]->kept != 0) return fail("giving every kept buffer back left the ring counting some");
  /* Eight receives held at once, which only all eight buffers can take: the
     client writes them before the set waits, and they must all arrive. */
  uint8_t out[KP_BUFS * KP_MSG];
  for (int i = 0; i < (int)sizeof out; i++) out[i] = pattern(99, i);
  if (write(fd, out, sizeof out) != (ssize_t)sizeof out) return fail("client write");
  int got = 0;
  long long deadline = now_ms() + 5000;
  while (got < (int)sizeof out) {
    if (now_ms() > deadline) return fail("the ring did not receive again once its buffers were given back");
    struct nish_uring_event ev[EVENTS_MAX];
    int n = nish_uring_wait(s, 10, ev, EVENTS_MAX);
    if (n < 0) return fail("wait");
    for (int i = 0; i < n; i++)
      if (ev[i].kind == NISH_URING_DATA) {
        if (got + ev[i].res > (int)sizeof out || memcmp(ev[i].data, out + got, (size_t)ev[i].res) != 0)
          return fail("the receives after the give were not the bytes written, in order");
        got += ev[i].res;
      }
  }
  printf("keep: %d of %d buffers kept at once, the next refused\n", KP_BUFS / 2, KP_BUFS);
  nish_uring_destroy(s);
  close(fd);
  close(l);
  return 0;
}

static uint32_t nv_kept(void) {
  uint32_t k = 0;
  for (int i = 0; i < ut_last_set->nrings; i++) k += ut_last_set->rings[i]->kept;
  return k;
}

static int32_t nv_accept(int32_t l, int *fd) {
  struct sockaddr_in a = {.sin_family = AF_INET, .sin_port = htons((uint16_t)nish_net_local_port(l)),
                          .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  *fd = socket(AF_INET, SOCK_STREAM, 0);
  if (*fd < 0 || connect(*fd, (const struct sockaddr *)&a, sizeof a) != 0) return fail("client connect"), -1;
  int one = 1;
  setsockopt(*fd, IPPROTO_TCP, TCP_NODELAY, &one, sizeof one);
  char peer_data[64];
  nish_array peer = {sizeof peer_data, sizeof peer_data, peer_data};
  int32_t h;
  long long deadline = now_ms() + 5000;
  while ((h = nish_tcp_accept(l, &peer)) == -11) {
    if (now_ms() > deadline) return fail("the ring listener accepted no client"), -1;
    poll(NULL, 0, 1);
  }
  if (h < 0) return fail("netAccept was refused"), -1;
  return h;
}

/* Reads `n` bytes from `h` in reads of at most `step`, the set pumping as
 * the reads find nothing, and checks they are `want`. With `kept_seen`, it
 * also notes whether any buffer was held as a view after a read. */
static int nv_read(int32_t h, const uint8_t *want, int n, int step, int *kept_seen) {
  static char in[1 << 16];
  nish_array rd = {(int64_t)sizeof in, (int64_t)sizeof in, in};
  long long deadline = now_ms() + 10000;
  int got = 0;
  while (got < n) {
    if (now_ms() > deadline) return fail("netRead did not bring the bytes written");
    int want_n = n - got < step ? n - got : step;
    int32_t r = nish_net_read(h, &rd, 0, want_n);
    if (r == -11) {
      poll(NULL, 0, 1);
      continue;
    }
    if (r <= 0) return fail("netRead failed or ended early");
    if (memcmp(in, want + got, (size_t)r) != 0) return fail("netRead's bytes were not those written, in order");
    got += r;
    if (kept_seen && nv_kept() > 0) *kept_seen = 1;
  }
  return 0;
}

#define NV_BIG 6000
#define NV_STREAM (4 << 20)

/* NURING-63 through runtime-net.c's ring slots: a receive of at least
 * NR_VIEW_MIN bytes that finds the connection's queue empty is read in place
 * (a view, its buffer kept), not copied into the queue. Reads of 7 bytes
 * across the views' boundaries bring every byte in order; a pollWait spills
 * every view into its queue, so no buffer stays kept across a wait the
 * program did not see, and bytes after it follow in order; a close gives a
 * connection's views back; a 100-byte receive takes no view; and a 4 MiB
 * stream from another process arrives in order with at most half the ring's
 * buffers kept after any read. */
static int netviews(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(120);
  nish_str *host = malloc(sizeof *host + 9);
  if (!host) return fail("malloc");
  host->len = 9;
  memcpy(host->data, "127.0.0.1", 9);
  int32_t l = nish_tcp_listen_flags(host, 0, 64, 8);
  if (l < 0) return fail("a ring listener was refused");
  if (nish_net_ring_state() != 1 || !ut_last_set) {
    printf("runtime-net.c made no ring (state %d)\n", nish_net_ring_state());
    return SKIP;
  }
  int fd;
  int32_t h = nv_accept(l, &fd);
  if (h < 0) return 1;
  static uint8_t out[NV_BIG * 2];
  for (int i = 0; i < (int)sizeof out; i++) out[i] = pattern(1, i);

  /* Views engage, and 7-byte reads cross their boundaries. */
  if (write(fd, out, NV_BIG) != NV_BIG) return fail("client write");
  poll(NULL, 0, 50);
  int seen = 0;
  if (nv_read(h, out, NV_BIG, 7, &seen) != 0) return 1;
  if (!seen) return fail("no receive of at least 1,024 bytes was read in place");
  if (nv_kept() != 0) return fail("a buffer stayed kept once its bytes were all read");
  printf("netviews: 7-byte reads through views, every buffer given back\n");

  /* A pollWait spills the views; what comes after it follows in order. */
  int32_t loop = nish_poll_create();
  if (loop < 0 || nish_poll_add(loop, h, 1, 0) != 0) return fail("pollAdd");
  if (write(fd, out, NV_BIG) != NV_BIG) return fail("client write");
  poll(NULL, 0, 50);
  if (nv_read(h, out, 7, 7, NULL) != 0) return 1;
  if (nv_kept() == 0) return fail("the second write's receives took no view");
  int32_t ready_data[16];
  nish_array ready = {16, 16, (char *)ready_data};
  if (nish_poll_wait(loop, &ready, 0) < 0) return fail("pollWait");
  if (nv_kept() != 0) return fail("a pollWait left a buffer kept");
  if (write(fd, out + NV_BIG, NV_BIG) != NV_BIG) return fail("client write");
  poll(NULL, 0, 50);
  if (nv_read(h, out + 7, NV_BIG * 2 - 7, 4096, NULL) != 0) return 1;
  if (nv_kept() != 0) return fail("a buffer stayed kept once its bytes were all read");
  printf("netviews: a pollWait spills every view, and later bytes follow in order\n");

  /* A short receive behind a view spills it into the queue first, so its
     bytes follow the view's: one write of 2,148 bytes is received as a full
     buffer, read in place, and 100 bytes after it, in the same pump (a read
     pumps only once its views are drained), and every byte comes back in
     order. The short receive is copied, not kept as a second view, so after
     the pump at most the full buffer's view is kept. */
  if (write(fd, out, 2048 + 100) != 2048 + 100) return fail("client write");
  poll(NULL, 0, 50);
  if (nv_read(h, out, 7, 7, NULL) != 0) return 1;
  if (nv_kept() > 1) return fail("a short receive behind a view was read in place");
  if (nv_read(h, out + 7, 2048 + 100 - 7, 7, NULL) != 0) return 1;
  if (nv_kept() != 0) return fail("a buffer stayed kept once its bytes were all read");
  printf("netviews: a short receive behind a view follows it, in order\n");

  /* A 100-byte receive is copied, not kept. */
  if (write(fd, out, 100) != 100) return fail("client write");
  poll(NULL, 0, 50);
  if (nv_read(h, out, 7, 7, NULL) != 0) return 1;
  if (nv_kept() != 0) return fail("a 100-byte receive was read in place");
  if (nv_read(h, out + 7, 93, 93, NULL) != 0) return 1;

  /* A close with views unread gives their buffers back. */
  if (write(fd, out, NV_BIG) != NV_BIG) return fail("client write");
  poll(NULL, 0, 50);
  if (nv_read(h, out, 7, 7, NULL) != 0) return 1;
  if (nv_kept() == 0) return fail("the receives before the close took no view");
  nish_net_close(h);
  if (nv_kept() != 0) return fail("a close left its views' buffers kept");
  close(fd);
  printf("netviews: a close gives its views back\n");

  /* A 4 MiB stream from another process. */
  struct sockaddr_in a = {.sin_family = AF_INET, .sin_port = htons((uint16_t)nish_net_local_port(l)),
                          .sin_addr.s_addr = htonl(INADDR_LOOPBACK)};
  pid_t child = fork();
  if (child < 0) return fail("fork");
  if (child == 0) {
    int c = socket(AF_INET, SOCK_STREAM, 0);
    if (c < 0 || connect(c, (const struct sockaddr *)&a, sizeof a) != 0) _exit(1);
    static uint8_t buf[1 << 16];
    for (int off = 0; off < NV_STREAM; off += (int)sizeof buf) {
      for (int i = 0; i < (int)sizeof buf; i++) buf[i] = pattern(3, off + i);
      for (int w = 0; w < (int)sizeof buf;) {
        ssize_t r = write(c, buf + w, sizeof buf - (size_t)w);
        if (r <= 0) _exit(1);
        w += (int)r;
      }
    }
    close(c);
    _exit(0);
  }
  char peer_data[64];
  nish_array peer = {sizeof peer_data, sizeof peer_data, peer_data};
  long long deadline = now_ms() + 5000;
  while ((h = nish_tcp_accept(l, &peer)) == -11) {
    if (now_ms() > deadline) return fail("the ring listener accepted no client");
    poll(NULL, 0, 1);
  }
  if (h < 0) return fail("netAccept was refused");
  static char in[4096];
  nish_array rd = {sizeof in, sizeof in, in};
  uint32_t most = 0;
  int got = 0;
  deadline = now_ms() + 60000;
  for (;;) {
    if (now_ms() > deadline) return fail("the stream did not arrive");
    /* Fewer bytes than a buffer holds, so a read leaves a view part-read and kept. */
    int32_t r = nish_net_read(h, &rd, 0, 1000);
    if (r == -11) continue;
    if (r < 0) return fail("netRead failed during the stream");
    if (r == 0) break;
    for (int i = 0; i < r; i++)
      if ((uint8_t)in[i] != pattern(3, got + i)) return fail("the stream's bytes were not those written, in order");
    got += r;
    uint32_t k = nv_kept();
    if (k > most) most = k;
    if (k > ut_last_set->buf_count / 2) return fail("more than half a ring's buffers were kept");
  }
  int status;
  if (waitpid(child, &status, 0) != child || !WIFEXITED(status) || WEXITSTATUS(status) != 0)
    return fail("the streaming client failed");
  if (got != NV_STREAM) return fail("the stream ended short");
  if (most == 0) return fail("the stream took no view");
  printf("netviews: 4 MiB in order, at most %u buffers kept after a read\n", most);
  nish_net_close(h);
  if (nv_kept() != 0) return fail("a close left its views' buffers kept");

  /* A listener's close gives back every view its slots hold. */
  h = nv_accept(l, &fd);
  if (h < 0) return 1;
  if (write(fd, out, NV_BIG) != NV_BIG) return fail("client write");
  poll(NULL, 0, 50);
  if (nv_read(h, out, 7, 7, NULL) != 0) return 1;
  uint32_t held = nv_kept();
  if (held == 0) return fail("the receives before the listener's close took no view");
  uint32_t gives = ut_gives;
  nish_net_close(l);
  if (ut_gives - gives != held) return fail("a listener's close left its views' buffers kept");
  close(fd);
  printf("netviews: a listener's close gives its %u views back\n", held);
  free(host);
  return 0;
}

/* NURING-63's view cap, under a build of runtime-net.c with -DNR_VIEWS=4
 * (tests/run.js makes it): four buffers' receives fill the set's four views;
 * then 12,000 bytes in one write, more than four receives in one pump, are
 * copied past the fourth, never leaving more than four buffers kept, and every
 * byte comes back in order. */
static int viewcap(void) {
#ifndef NR_VIEWS
  printf("viewcap needs runtime-net.c and this file built with -DNR_VIEWS=4\n");
  return SKIP;
#else
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  nish_str *host = malloc(sizeof *host + 9);
  if (!host) return fail("malloc");
  host->len = 9;
  memcpy(host->data, "127.0.0.1", 9);
  int32_t l = nish_tcp_listen_flags(host, 0, 64, 8);
  if (l < 0) return fail("a ring listener was refused");
  if (nish_net_ring_state() != 1 || !ut_last_set) {
    printf("runtime-net.c made no ring (state %d)\n", nish_net_ring_state());
    return SKIP;
  }
  int fd;
  int32_t h = nv_accept(l, &fd);
  if (h < 0) return 1;
  static uint8_t out[NV_BIG * 2];
  for (int i = 0; i < (int)sizeof out; i++) out[i] = pattern(5, i);
  /* Four buffers' worth fills the set's four views. */
  if (write(fd, out, 4 * 2048) != 4 * 2048) return fail("client write");
  poll(NULL, 0, 50);
  if (nv_read(h, out, 7, 7, NULL) != 0) return 1;
  uint32_t most = nv_kept();
  if (most != NR_VIEWS) return fail("four buffers' receives did not fill the set's views");
  if (nv_read(h, out + 7, 4 * 2048 - 7, 4096, NULL) != 0) return 1;
  if (nv_kept() != 0) return fail("a buffer stayed kept once its bytes were all read");
  /* 12,000 bytes in one write come in more than four receives of at least
     1,024 bytes in one pump: the fifth finds no view free and is copied,
     behind the four views it spills, and no read leaves more than NR_VIEWS
     buffers kept. */
  if (write(fd, out, sizeof out) != (ssize_t)sizeof out) return fail("client write");
  poll(NULL, 0, 50);
  static uint8_t in[7];
  nish_array rd = {sizeof in, sizeof in, (char *)in};
  int got = 0;
  long long deadline = now_ms() + 5000;
  while (got < (int)sizeof out) {
    if (now_ms() > deadline) return fail("the bytes did not arrive");
    int32_t r = nish_net_read(h, &rd, 0, sizeof in);
    if (r == -11) continue;
    if (r <= 0) return fail("netRead failed or ended early");
    if (memcmp(in, out + got, (size_t)r) != 0) return fail("netRead's bytes were not those written, in order");
    got += r;
    if (nv_kept() > NR_VIEWS) return fail("a set read more receives in place than NR_VIEWS");
  }
  if (nv_kept() != 0) return fail("a buffer stayed kept once its bytes were all read");
  printf("viewcap: %u views filled, the rest copied, every byte in order\n", most);
  nish_net_close(h);
  close(fd);
  nish_net_close(l);
  free(host);
  return 0;
#endif
}

/* runtime-net.c's floor, which tests/run.js passes to both files when it
 * builds them with another: a receive of at least this many bytes that finds
 * its queue empty is read in place. */
#ifdef NR_VIEW_MIN
#define NV_FLOOR NR_VIEW_MIN
#else
#define NV_FLOOR 256
#endif

/* A ring listener on 127.0.0.1, or -1 (SKIP in `*skip`) when the kernel or
 * runtime-net.c makes no ring. */
static int32_t nv_listen(int *skip) {
  *skip = 0;
  int p = nish_uring_probe();
  if (probe_skips(p)) return *skip = 1, -1;
  if (p < 0) return -1;
  static nish_str *host;
  if (!host && !(host = malloc(sizeof *host + 9))) return fail("malloc"), -1;
  host->len = 9;
  memcpy(host->data, "127.0.0.1", 9);
  int32_t l = nish_tcp_listen_flags(host, 0, 64, 8);
  if (l < 0) return fail("a ring listener was refused"), -1;
  if (nish_net_ring_state() != 1 || !ut_last_set) {
    printf("runtime-net.c made no ring (state %d)\n", nish_net_ring_state());
    return *skip = 1, -1;
  }
  return l;
}

/* One read of no bytes from `h`: with nothing queued it pumps the set, so
 * what the kernel has received is a view or copied, and nothing is read. */
static int nv_pump(int32_t h) {
  char none[1];
  nish_array rd = {1, 1, none};
  return nish_net_read(h, &rd, 0, 0) == 0 ? 0 : fail("a read of no bytes failed");
}

/* NURING-63 at the floor: receives of 1, 7, 100, 255, 256, 300 and 1,000
 * bytes, each alone, are read in place exactly when they reach NV_FLOOR and
 * copied below it; then the sizes that reach it, received one after another
 * before any read, are all held as views at once and read back in 3-byte
 * reads across their boundaries, every byte in order. A read on a connection
 * with views does not pump, so a second connection's read pumps between the
 * writes, which also keeps the kernel from joining two writes into one
 * receive. tests/run.js also runs it built with -DNR_VIEW_MIN=1, where every
 * size is a view. */
static int smallviews(void) {
  static const int sizes[] = {1, 7, 100, 255, 256, 300, 1000};
  enum { NS = sizeof sizes / sizeof sizes[0] };
  int skip;
  alarm(60);
  int32_t l = nv_listen(&skip);
  if (l < 0) return skip ? SKIP : 1;
  int fd;
  int32_t h = nv_accept(l, &fd);
  if (h < 0) return 1;
  int fd2;
  int32_t h2 = nv_accept(l, &fd2);
  if (h2 < 0) return 1;
  static uint8_t out[4096];
  for (int i = 0; i < (int)sizeof out; i++) out[i] = pattern(11, i);
  for (int i = 0; i < NS; i++) {
    if (write(fd, out, (size_t)sizes[i]) != sizes[i]) return fail("client write");
    poll(NULL, 0, 50);
    if (nv_pump(h) != 0) return 1;
    uint32_t want = sizes[i] >= NV_FLOOR;
    if (nv_kept() != want) {
      fprintf(stderr, "uring-test: a %d-byte receive left %u buffers kept, not %u (floor %d)\n", sizes[i], nv_kept(),
              want, NV_FLOOR);
      return fail(want ? "a receive at the floor was copied" : "a receive below the floor was read in place");
    }
    if (nv_read(h, out, sizes[i], 3, NULL) != 0) return 1;
    if (nv_kept() != 0) return fail("a buffer stayed kept once its bytes were all read");
  }
  int total = 0;
  uint32_t views = 0;
  for (int i = 0; i < NS; i++) {
    if (sizes[i] < NV_FLOOR) continue;
    if (write(fd, out + total, (size_t)sizes[i]) != sizes[i]) return fail("client write");
    total += sizes[i];
    views++;
    poll(NULL, 0, 20);
    if (nv_pump(h2) != 0) return 1;
  }
  if (nv_kept() != views) {
    fprintf(stderr, "uring-test: %u receives in a row left %u buffers kept\n", views, nv_kept());
    return fail("receives at the floor in a row were not all read in place");
  }
  if (nv_read(h, out, total, 3, NULL) != 0) return 1;
  if (nv_kept() != 0) return fail("a buffer stayed kept once its bytes were all read");
  printf("smallviews: floor %d, %u views in a row, %d bytes in order\n", NV_FLOOR, views, total);
  nish_net_close(h);
  close(fd);
  nish_net_close(h2);
  close(fd2);
  nish_net_close(l);
  return 0;
}

#define VN_HELD 4
#define VN_MORE 8

/* NURING-63 with NURING-61: a set of 8 provided buffers holds 4 as views (a
 * ring keeps at most half its buffers), and 8 more connections send at once
 * before the next pump, so the kernel runs out of buffers and parks the recvs
 * it ends with -ENOBUFS. The views stay held through that pump, each parked
 * recv is woken and its bytes arrive whole and in order, the views' bytes
 * read back after, and once every byte is read no buffer is kept. */
static int viewsnobufs(void) {
  int skip;
  alarm(60);
  ut_buf_count = 8;
  int32_t l = nv_listen(&skip);
  if (l < 0) return skip ? SKIP : 1;
  int fd[VN_HELD + VN_MORE];
  int32_t h[VN_HELD + VN_MORE];
  for (int i = 0; i < VN_HELD + VN_MORE; i++)
    if ((h[i] = nv_accept(l, &fd[i])) < 0) return 1;
  static uint8_t out[VN_HELD + VN_MORE][1500];
  for (int i = 0; i < VN_HELD + VN_MORE; i++)
    for (int j = 0; j < (int)sizeof out[i]; j++) out[i][j] = pattern(i + 1, j);
  for (int i = 0; i < VN_HELD; i++)
    if (write(fd[i], out[i], sizeof out[i]) != (ssize_t)sizeof out[i]) return fail("client write");
  poll(NULL, 0, 50);
  if (nv_pump(h[0]) != 0) return 1;
  if (nv_kept() != VN_HELD) return fail("four receives did not take the ring's four keepable buffers");
  struct nish_uring_stats st;
  nish_uring_stats(ut_last_set, &st);
  int64_t nobufs = st.nobufs_rearms + st.parked_rearms;
  for (int i = VN_HELD; i < VN_HELD + VN_MORE; i++)
    if (write(fd[i], out[i], sizeof out[i]) != (ssize_t)sizeof out[i]) return fail("client write");
  poll(NULL, 0, 50);
  for (int i = VN_HELD; i < VN_HELD + VN_MORE; i++) {
    if (nv_read(h[i], out[i], (int)sizeof out[i], 7, NULL) != 0) return 1;
    if (nv_kept() < VN_HELD) return fail("a view was given back before its bytes were read");
  }
  nish_uring_stats(ut_last_set, &st);
  if (st.nobufs_rearms + st.parked_rearms == nobufs) return fail("eight receives on four free buffers never ran dry");
  if (nv_kept() != VN_HELD) return fail("the copied receives left a buffer kept");
  for (int i = 0; i < VN_HELD; i++)
    if (nv_read(h[i], out[i], (int)sizeof out[i], 7, NULL) != 0) return 1;
  if (nv_kept() != 0) return fail("a buffer stayed kept once its bytes were all read");
  printf("viewsnobufs: %d views held while the ring ran dry, %lld recvs woken, every byte in order\n", VN_HELD,
         (long long)(st.nobufs_rearms + st.parked_rearms - nobufs));
  for (int i = 0; i < VN_HELD + VN_MORE; i++) {
    nish_net_close(h[i]);
    close(fd[i]);
  }
  nish_net_close(l);
  return 0;
}

/* NURING-63 at a hangup: the peer sends 1,000 bytes and 300 more and closes,
 * all before a read of this connection, so both receives are views (a second
 * connection's read pumps after each) and the hangup is noted behind them.
 * Reads bring every byte of the views, in order, and only then 0, which every
 * later read repeats; no buffer stays kept. */
static int viewshup(void) {
  int skip;
  alarm(60);
  int32_t l = nv_listen(&skip);
  if (l < 0) return skip ? SKIP : 1;
  int fd;
  int32_t h = nv_accept(l, &fd);
  if (h < 0) return 1;
  int fd2;
  int32_t h2 = nv_accept(l, &fd2);
  if (h2 < 0) return 1;
  static uint8_t out[1300];
  for (int i = 0; i < (int)sizeof out; i++) out[i] = pattern(13, i);
  if (write(fd, out, 1000) != 1000) return fail("client write");
  poll(NULL, 0, 20);
  if (nv_pump(h2) != 0) return 1;
  if (write(fd, out + 1000, 300) != 300) return fail("client write");
  poll(NULL, 0, 20);
  if (nv_pump(h2) != 0) return 1;
  close(fd);
  poll(NULL, 0, 50);
  if (nv_pump(h2) != 0) return 1;
  if (nv_kept() != 2) return fail("the receives before the hangup were not read in place");
  if (nv_read(h, out, (int)sizeof out, 7, NULL) != 0) return 1;
  static char in[16];
  nish_array rd = {sizeof in, sizeof in, in};
  for (int i = 0; i < 2; i++)
    if (nish_net_read(h, &rd, 0, sizeof in) != 0) return fail("a read after the views' bytes did not answer 0");
  if (nv_kept() != 0) return fail("a buffer stayed kept past the hangup");
  printf("viewshup: 2 views read after the hangup, then 0\n");
  nish_net_close(h);
  nish_net_close(h2);
  close(fd2);
  nish_net_close(l);
  return 0;
}

#define VO_CONNS 6

/* NURING-63's view cap across connections, under -DNR_VIEWS=4: six
 * connections each receive 1,000 bytes before one pump. The first four take
 * the set's four views; the two past the cap are copied, and every
 * connection's bytes come back whole and in order, with never more than four
 * buffers kept. */
static int viewsover(void) {
#ifndef NR_VIEWS
  printf("viewsover needs runtime-net.c and this file built with -DNR_VIEWS=4\n");
  return SKIP;
#else
  int skip;
  alarm(60);
  int32_t l = nv_listen(&skip);
  if (l < 0) return skip ? SKIP : 1;
  int fd[VO_CONNS];
  int32_t h[VO_CONNS];
  for (int i = 0; i < VO_CONNS; i++)
    if ((h[i] = nv_accept(l, &fd[i])) < 0) return 1;
  static uint8_t out[VO_CONNS][1000];
  for (int i = 0; i < VO_CONNS; i++) {
    for (int j = 0; j < (int)sizeof out[i]; j++) out[i][j] = pattern(i + 21, j);
    if (write(fd[i], out[i], sizeof out[i]) != (ssize_t)sizeof out[i]) return fail("client write");
  }
  poll(NULL, 0, 50);
  if (nv_pump(h[0]) != 0) return 1;
  if (nv_kept() != NR_VIEWS) return fail("six receives did not fill the set's four views");
  for (int i = VO_CONNS - 1; i >= 0; i--) {
    if (nv_read(h[i], out[i], (int)sizeof out[i], 7, NULL) != 0) return 1;
    if (nv_kept() > NR_VIEWS) return fail("a set read more receives in place than NR_VIEWS");
  }
  if (nv_kept() != 0) return fail("a buffer stayed kept once its bytes were all read");
  printf("viewsover: %d views, %d receives past them copied, every byte in order\n", NR_VIEWS, VO_CONNS - NR_VIEWS);
  for (int i = 0; i < VO_CONNS; i++) {
    nish_net_close(h[i]);
    close(fd[i]);
  }
  nish_net_close(l);
  return 0;
#endif
}

/* NURING-45 under `pollWaitBatch`: a ring listener whose ring has no
 * EXT_ARG cannot take the direct wait (`nish_uring_wait_direct` answers
 * -EOPNOTSUPP), so nr_batch waits out its window in poll(2) slices of an
 * eighth of it, pumping the set after each. A wait for 4 whose first event
 * is a byte on one connection, with bytes on three more 100 ms later,
 * answers all 4 well inside its 1,000 ms window; one that only ever has 1
 * answers it once its 300 ms window is out. */
static int batchnoext(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  nish_str *host = malloc(sizeof *host + 9);
  if (!host) return fail("malloc");
  host->len = 9;
  memcpy(host->data, "127.0.0.1", 9);
  hook = HOOK_NO_EXT_ARG;
  int32_t l = nish_tcp_listen_flags(host, 0, 64, 8);
  hook = HOOK_NONE;
  if (l < 0) return fail("a ring listener was refused");
  if (nish_net_ring_state() != 1 || !ut_last_set) {
    printf("runtime-net.c made no ring (state %d)\n", nish_net_ring_state());
    return SKIP;
  }
  if (nish_uring_wait_direct(ut_last_set, -1, 1, 0, 0) != -EOPNOTSUPP)
    return fail("the hooked ring took a direct wait, so it has EXT_ARG");
  int fd[4];
  int32_t h[4];
  int32_t loop = nish_poll_create();
  if (loop < 0) return fail("pollCreate");
  for (int i = 0; i < 4; i++) {
    if ((h[i] = nv_accept(l, &fd[i])) < 0) return 1;
    if (nish_poll_add(loop, h[i], 1, i) != 0) return fail("pollAdd");
  }
  int32_t ready_data[16];
  nish_array ready = {16, 16, (char *)ready_data};
  char in_data[16];
  nish_array in = {sizeof in_data, sizeof in_data, in_data};

  /* A filled window: one byte now, three more 100 ms later. */
  if (write(fd[0], "x", 1) != 1) return fail("client write");
  pid_t kid = fork();
  if (kid < 0) return fail("fork");
  if (kid == 0) {
    poll(NULL, 0, 100);
    for (int i = 1; i < 4; i++)
      if (write(fd[i], "x", 1) != 1) _exit(1);
    _exit(0);
  }
  long long t0 = now_ms();
  int32_t n = nish_poll_wait_batch(loop, &ready, 2000, 4, 1000);
  long long took = now_ms() - t0;
  int st = 0;
  waitpid(kid, &st, 0);
  if (!WIFEXITED(st) || WEXITSTATUS(st) != 0) return fail("the writer child failed");
  if (n != 4) {
    fprintf(stderr, "uring-test: a wait for 4 answered %d after %lld ms\n", (int)n, took);
    return 1;
  }
  if (took >= 700) {
    fprintf(stderr, "uring-test: a wait for 4 took %lld ms of its 1,000 ms window\n", took);
    return 1;
  }
  printf("batchnoext: a wait for 4 on a ring without EXT_ARG answered 4 in %lld ms of its 1,000 ms window\n", took);
  for (int i = 0; i < 4; i++) {
    long long deadline = now_ms() + 2000;
    int32_t r;
    while ((r = nish_net_read(h[i], &in, 0, 1)) == -11 && now_ms() < deadline) poll(NULL, 0, 1);
    if (r != 1) return fail("netRead did not bring the byte written");
  }

  /* An unfilled window: one byte, and the window runs out. */
  if (write(fd[0], "x", 1) != 1) return fail("client write");
  t0 = now_ms();
  n = nish_poll_wait_batch(loop, &ready, 2000, 4, 300);
  took = now_ms() - t0;
  if (n != 1 || ready_data[0] != 0) {
    fprintf(stderr, "uring-test: an unfilled wait answered %d (token %d)\n", (int)n, (int)ready_data[0]);
    return 1;
  }
  if (took < 250 || took >= 900) {
    fprintf(stderr, "uring-test: an unfilled 300 ms window answered after %lld ms\n", took);
    return 1;
  }
  printf("batchnoext: an unfilled wait for 4 answered 1 after %lld ms of its 300 ms window\n", took);
  for (int i = 0; i < 4; i++) {
    nish_net_close(h[i]);
    close(fd[i]);
  }
  nish_net_close(l);
  free(host);
  return 0;
}

/* The 256-event cap: `nish_poll_wait_batch` fills one batch from at most
 * `NISH_POLL_CHUNK` (256) events, whatever `minEvents` asks and however much
 * room `ready` has. 300 connections with a byte each, asked for 320 with
 * room for 350, answer 256 at once rather than all 300 at the window's end.
 * (The bytes are left unread, so readiness, being level-triggered, would
 * report the same 256 again to a second wait.) */
static int batchcap(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  nish_str *host = malloc(sizeof *host + 9);
  if (!host) return fail("malloc");
  host->len = 9;
  memcpy(host->data, "127.0.0.1", 9);
  int32_t l = nish_tcp_listen_flags(host, 0, 512, 8);
  if (l < 0) return fail("a ring listener was refused");
  if (nish_net_ring_state() != 1) {
    printf("runtime-net.c made no ring (state %d)\n", nish_net_ring_state());
    return SKIP;
  }
  enum { CONNS = 300 };
  int fd[CONNS];
  int32_t h[CONNS];
  int32_t loop = nish_poll_create();
  if (loop < 0) return fail("pollCreate");
  for (int i = 0; i < CONNS; i++) {
    if ((h[i] = nv_accept(l, &fd[i])) < 0) return 1;
    if (nish_poll_add(loop, h[i], 1, i) != 0) return fail("pollAdd");
  }
  for (int i = 0; i < CONNS; i++)
    if (write(fd[i], "x", 1) != 1) return fail("client write");
  poll(NULL, 0, 200);
  int32_t ready_data[700];
  nish_array ready = {700, 700, (char *)ready_data};
  long long t0 = now_ms();
  int32_t n = nish_poll_wait_batch(loop, &ready, 5000, 320, 2000);
  long long took = now_ms() - t0;
  if (n != 256 || took >= 1000) {
    fprintf(stderr, "uring-test: a wait for 320 with 300 ready and room for 350 answered %d after %lld ms, not 256 at once\n",
            (int)n, took);
    return 1;
  }
  printf("batchcap: a wait for 320 with 300 events ready and room for 350 answered 256 in %lld ms\n", took);
  for (int i = 0; i < CONNS; i++) {
    nish_net_close(h[i]);
    close(fd[i]);
  }
  nish_net_close(l);
  free(host);
  return 0;
}

/* The pump's `nish_uring_poll` never reads the rings' eventfds, so before a
 * pollWait sleeps in epoll on `nish_uring_fd` it must read them, or the sleep
 * wakes at once on counts for completions already taken, every round. */
static int idlesleep(void) {
  int p = nish_uring_probe();
  if (probe_skips(p)) return SKIP;
  if (p < 0) return 1;
  alarm(60);
  nish_str *host = malloc(sizeof *host + 9);
  if (!host) return fail("malloc");
  host->len = 9;
  memcpy(host->data, "127.0.0.1", 9);
  int32_t l = nish_tcp_listen_flags(host, 0, 128, 8);
  if (l < 0) return fail("a ring listener was refused");
  if (nish_net_ring_state() != 1 || !ut_last_set) {
    printf("runtime-net.c made no ring (state %d)\n", nish_net_ring_state());
    return SKIP;
  }
  int fd;
  int32_t h = nv_accept(l, &fd);
  if (h < 0) return 1;
  int32_t loop = nish_poll_create();
  if (loop < 0) return fail("pollCreate");
  if (nish_poll_add(loop, h, 1, 7) != 0) return fail("pollAdd");
  int32_t ready_data[8];
  nish_array ready = {8, 8, (char *)ready_data};
  /* Each round sleeps in the ring idle, then takes a byte that arrived
   * meanwhile, which signals an eventfd the pump does not read. */
  for (int round = 0; round < 3; round++) {
    if (nish_poll_wait(loop, &ready, 30) != 0) return fail("an idle pollWait answered events");
    if (write(fd, "x", 1) != 1) return fail("client write");
    poll(NULL, 0, 20);
    if (nish_poll_wait(loop, &ready, 2000) != 1 || ready_data[0] != 7) return fail("pollWait missed the byte");
    uint8_t in[4];
    nish_array rd = {sizeof in, sizeof in, (char *)in};
    if (nish_net_read(h, &rd, 0, sizeof in) != 1) return fail("netRead did not take the byte");
  }
  int pp[2];
  if (pipe(pp) != 0) return fail("pipe");
  if (nish_poll_add(loop, pp[0], 1, 8) != 0) return fail("pollAdd of the pipe");
  struct timespec c0, c1;
  clock_gettime(CLOCK_PROCESS_CPUTIME_ID, &c0);
  long long t0 = now_ms();
  int32_t n = nish_poll_wait(loop, &ready, 300);
  long long took = now_ms() - t0;
  clock_gettime(CLOCK_PROCESS_CPUTIME_ID, &c1);
  long long cpu = (c1.tv_sec - c0.tv_sec) * 1000LL + (c1.tv_nsec - c0.tv_nsec) / 1000000;
  if (n != 0 || took < 250) {
    fprintf(stderr, "uring-test: an idle pollWait of 300 ms answered %d after %lld ms\n", (int)n, took);
    return 1;
  }
  /* The deterministic half: a sleep that did not read the eventfds first
     leaves the set's descriptor readable, and its epoll_wait answered at once. */
  struct pollfd pf = {.fd = nish_uring_fd(ut_last_set), .events = POLLIN};
  if (poll(&pf, 1, 0) != 0) {
    fprintf(stderr, "uring-test: after an idle pollWait in epoll the set's descriptor is still readable: it spun\n");
    return 1;
  }
  if (cpu > took / 3) {
    fprintf(stderr, "uring-test: an idle pollWait of %lld ms in epoll spent %lld ms of CPU: it spun\n", took, cpu);
    return 1;
  }
  printf("idlesleep: an idle 300 ms pollWait in epoll took %lld ms of CPU and left the descriptor unreadable\n", cpu);
  close(pp[0]);
  close(pp[1]);
  nish_net_close(h);
  close(fd);
  nish_net_close(l);
  free(host);
  return 0;
}

/* The kB of AnonHugePages and of Rss in the mapping of /proc/self/smaps that
 * starts at `p`; -1 when there is none. */
static long smaps_kb(const void *p, const char *field) {
  FILE *f = fopen("/proc/self/smaps", "r");
  if (!f) return -1;
  char line[512];
  long kb = -1;
  int in = 0;
  size_t flen = strlen(field);
  while (fgets(line, sizeof line, f)) {
    unsigned long lo, hi;
    if (sscanf(line, "%lx-%lx ", &lo, &hi) == 2) {
      in = lo == (unsigned long)(uintptr_t)p;
      continue;
    }
    if (in && strncmp(line, field, flen) == 0 && line[flen] == ':') {
      kb = strtol(line + flen + 1, NULL, 10);
      break;
    }
  }
  fclose(f);
  return kb;
}

/* Whether the region of `map` bytes at `p`, from `nish_huge_alloc`, is
 * aligned to a huge page, of whole huge pages and all zero at a byte a page. */
static int huge_shape(const uint8_t *p, size_t len, size_t map) {
  if (!p || ((uintptr_t)p & (NISH_HUGE - 1)) != 0) return 0;
  if (map < len || map % NISH_HUGE != 0 || map - len >= NISH_HUGE) return 0;
  for (size_t i = 0; i < map; i += 4096)
    if (p[i] != 0) return 0;
  return p[map - 1] == 0;
}

/* Whether nothing is mapped at [p, p + len), as after a free. */
static int unmapped(void *p, size_t len) {
  unsigned char v[1];
  for (size_t i = 0; i < len; i += 4096)
    if (mincore((uint8_t *)p + i, 4096, v) == 0 || errno != ENOMEM) return 0;
  return 1;
}

/* Whether an advised range may get huge pages here: 0 when this machine's
 * sysfs says `never` or this process turned THP off without excepting
 * advised ranges (PR_SET_THP_DISABLE, which run.sh's --thp sets), 1
 * otherwise, -1 unknown. Read only. */
static int thp_on(void) {
  int off = prctl(PR_GET_THP_DISABLE, 0, 0, 0, 0);
  if (off > 0 && !(off & 2)) return 0;
  FILE *f = fopen("/sys/kernel/mm/transparent_hugepage/enabled", "r");
  if (!f) return -1;
  char b[128] = {0};
  size_t n = fread(b, 1, sizeof b - 1, f);
  fclose(f);
  if (n == 0) return -1;
  return strstr(b, "[never]") ? 0 : 1;
}

/* 1 when the mapping holding `p` is advised MADV_HUGEPAGE (`hg` in its
 * VmFlags), 0 when it is not, -1 when /proc/self/smaps has none. */
static int advised_at(const void *p) {
  FILE *f = fopen("/proc/self/smaps", "r");
  if (!f) return -1;
  char line[512];
  int in = 0, found = -1;
  while (fgets(line, sizeof line, f)) {
    unsigned long lo, hi;
    if (sscanf(line, "%lx-%lx ", &lo, &hi) == 2) {
      in = lo <= (unsigned long)(uintptr_t)p && (unsigned long)(uintptr_t)p < hi;
      continue;
    }
    if (in && strncmp(line, "VmFlags:", 8) == 0) {
      found = strstr(line, " hg") != NULL;
      break;
    }
  }
  fclose(f);
  return found;
}

/* A child that makes a 5.5 MiB table, a `now` one or not, with
 * NISH_HUGE_PAGES set to `mode` and exits with what it found: 0 as `want`
 * says (0 calloc's, 1 advised and then committed), or the failed step. */
static int huge_child(const char *mode, int now, int want) {
  pid_t child = fork();
  if (child < 0) return -1;
  if (child == 0) {
    setenv("NISH_HUGE_PAGES", mode, 1);
    size_t map = 1, len = (size_t)65536 * 88;
    ut_advised_faults = 0;
    uint8_t *q = nish_huge_alloc(65536, 88, &map, now);
    if (!q) _exit(2);
    if (want == 0) _exit(map == 0 ? 0 : 3); /* off: calloc's, as before 0.70 */
    if (map != (size_t)6 << 20 || !huge_shape(q, len, map)) _exit(4);
    if (!resident(q, map)) _exit(5);
    if (advised_at(q) != 1) _exit(6);
    /* eager advises first and then commits, so its commit is the one fault
       in an advised range; and where THP is on its pages are huge at once. */
    if (ut_advised_faults != 1) _exit(7);
    if (thp_on() == 1 && smaps_kb(q, "AnonHugePages") < 2048) _exit(8);
    nish_huge_free(q, map);
    _exit(0);
  }
  int st = 0;
  if (waitpid(child, &st, 0) != child || !WIFEXITED(st)) return -1;
  return WEXITSTATUS(st);
}

static int huge(void) {
  size_t map = 1;
  ut_track_advised = 1;
  /* Under 2 MiB: calloc's, zeroed, freed by free. */
  uint8_t *p = nish_huge_alloc(16384, 88, &map, 0);
  if (!p || map != 0) return fail("a table of 1.4 MiB was not calloc's");
  for (size_t i = 0; i < 16384 * 88; i++)
    if (p[i]) return fail("a calloc'd table was not zero");
  nish_huge_free(p, map);

  /* 65,536 connection records, 5.5 MiB: three aligned huge pages, every
     page of them resident before the call returns, and only then advised,
     so no later write faults in an advised range. */
  size_t len = (size_t)65536 * 88;
  ut_advised_faults = 0;
  p = nish_huge_alloc(65536, 88, &map, 0);
  if (map != (size_t)6 << 20 || !huge_shape(p, len, map))
    return fail("a 5.5 MiB table was not 6 MiB at a 2 MiB boundary, all zero");
  if (!resident(p, map)) return fail("a 5.5 MiB table was not committed whole when it was made");
  int adv = advised_at(p);
  if (adv == 0) return fail("a committed 5.5 MiB table was not advised MADV_HUGEPAGE");
  if (ut_advised_faults != 0) return fail("a table was faulted in after it was advised MADV_HUGEPAGE");
  int on = thp_on();
  printf("huge: THP %s, a 6 MiB table %s, %ld kB of it huge at once\n", on == 1 ? "on" : on == 0 ? "never" : "unknown",
         adv == 1 ? "advised" : "unread", smaps_kb(p, "AnonHugePages"));
  nish_huge_free(p, map);
  if (!unmapped(p, map)) return fail("a freed table was still mapped");

  /* A commit refused (ENOMEM; EINVAL before Linux 5.14): the same table, never
     advised, so it faults in 4 KiB at a time as calloc's did. */
  madvise_errno = ENOMEM;
  madvise_only = 23;
  p = nish_huge_alloc(65536, 88, &map, 0);
  madvise_errno = 0;
  madvise_only = 0;
  if (map != (size_t)6 << 20 || !huge_shape(p, len, map)) return fail("with the commit refused, a 5.5 MiB table was not the same");
  if (advised_at(p) == 1) return fail("a table whose commit was refused was advised MADV_HUGEPAGE");
  memset(p, 0xab, len);
  nish_huge_free(p, map);

  /* Every advice refused, as a kernel without THP answers: the same table,
     on whatever pages the kernel gives. */
  madvise_errno = EINVAL;
  p = nish_huge_alloc(65536, 88, &map, 0);
  madvise_errno = 0;
  if (map != (size_t)6 << 20 || !huge_shape(p, len, map)) return fail("with the advice refused, a 5.5 MiB table was not the same");
  memset(p, 0xab, len);
  if (p[len - 1] != 0xab) return fail("with the advice refused, a table did not keep what was written");
  nish_huge_free(p, map);

  /* A `now` table, by default: advised, then committed, huge at once where
     THP is on. NISH_HUGE_PAGES=eager does that to a table made on demand,
     and NISH_HUGE_PAGES=0 makes even a `now` table calloc's. In children,
     since the variable is read at each table. */
  int rc = huge_child("", 1, 1);
  if (rc != 0) {
    fprintf(stderr, "uring-test: the default child's `now` table exited %d\n", rc);
    return fail("a `now` table was not advised, then committed, on huge pages where THP is on");
  }
  rc = huge_child("eager", 0, 1);
  if (rc != 0) {
    fprintf(stderr, "uring-test: the NISH_HUGE_PAGES=eager child exited %d\n", rc);
    return fail("with NISH_HUGE_PAGES=eager a table was not advised, then committed, on huge pages where THP is on");
  }
  rc = huge_child("0", 1, 0);
  if (rc != 0) {
    fprintf(stderr, "uring-test: the NISH_HUGE_PAGES=0 child exited %d\n", rc);
    return fail("with NISH_HUGE_PAGES=0 a 5.5 MiB table was not calloc's");
  }

  /* A process whose THP is off, as `never` leaves it: no huge page, the same
     table. In a child, since the setting outlives this mode. */
  pid_t child = fork();
  if (child < 0) return fail("fork");
  if (child == 0) {
    if (prctl(PR_SET_THP_DISABLE, 1, 0, 0, 0) != 0) _exit(SKIP);
    uint8_t *q = nish_huge_alloc(65536, 88, &map, 0);
    if (map != (size_t)6 << 20 || !huge_shape(q, len, map)) _exit(2);
    memset(q, 0xcd, len);
    if (smaps_kb(q, "AnonHugePages") > 0) _exit(3);
    nish_huge_free(q, map);
    _exit(unmapped(q, map) ? 0 : 4);
  }
  int st = 0;
  if (waitpid(child, &st, 0) != child || !WIFEXITED(st)) return fail("the THP-off child did not exit");
  if (WEXITSTATUS(st) != 0 && WEXITSTATUS(st) != SKIP) {
    fprintf(stderr, "uring-test: the THP-off child exited %d\n", WEXITSTATUS(st));
    return fail("with THP off a table was not usable on 4 KiB pages");
  }

  /* A count times a size past SIZE_MAX is refused, as calloc refuses it. */
  if (nish_huge_alloc(SIZE_MAX / 8, 16, &map, 0) != NULL || map != 0) return fail("an overflowing size was not refused");

  /* A wide ring: its receive buffers (1,024 of 2 KiB) are one aligned 2 MiB
     page, and its slot records (65,536 of 128 bytes) four. */
  struct rlimit rl;
  if (getrlimit(RLIMIT_NOFILE, &rl) == 0 && rl.rlim_cur < 65536 && (rl.rlim_max == RLIM_INFINITY || rl.rlim_max >= 65536)) {
    rl.rlim_cur = 65536;
    (void)setrlimit(RLIMIT_NOFILE, &rl);
  }
  if (nish_uring_probe() > 0) {
    struct ur_sizes z = {65536, UR_BUF_COUNT_DEFAULT, UR_BUF_SIZE_DEFAULT, UR_SQ_DEFAULT, UR_CQ_DEFAULT};
    struct ur_ring *r;
    int rc = ur_make_ring(&z, 0, 0, &r);
    if (rc == -EMFILE || rc == -ENFILE || rc == -ENOMEM) {
      printf("huge: no wide ring (%d), its tables unchecked\n", rc);
    } else if (rc < 0) {
      return fail("a wide ring could not be made");
    } else {
      if (r->bufs_map != NISH_HUGE || ((uintptr_t)r->bufs & (NISH_HUGE - 1)) || r->sl_map != 4 * NISH_HUGE ||
          (void *)r->sl != r->sl_base || ((uintptr_t)r->sl & (NISH_HUGE - 1)) || r->mlist != r->parked + 65536)
        return fail("a wide ring's buffers and slot records were not aligned 2 MiB pages, one and four");
      if (!resident(r->bufs, NISH_HUGE) || !resident(r->sl, 4 * NISH_HUGE) || ut_advised_faults != 0)
        return fail("a wide ring's buffers and slot records were not committed before they were advised");
      ur_free_ring(r);
    }
  }
  return 0;
}

int main(int argc, char **argv) {
  setvbuf(stdout, NULL, _IONBF, 0);
  signal(SIGPIPE, SIG_IGN);
  if (argc != 2) return fail("usage: uring-test <mode>");
  if (strcmp(argv[1], "huge") == 0) return huge();
  if (strcmp(argv[1], "fallback") == 0) return fallback();
  if (strcmp(argv[1], "move") == 0) return move();
  if (strcmp(argv[1], "nowake") == 0) return nowake();
  if (strcmp(argv[1], "stale") == 0) return stale();
  if (strcmp(argv[1], "hupheld") == 0) return hupheld();
  if (strcmp(argv[1], "nomem") == 0) return nomem();
  if (strcmp(argv[1], "shutclose") == 0) return shutclose();
  if (strcmp(argv[1], "closesend") == 0) return closesend();
  if (strcmp(argv[1], "listeners") == 0) return listeners();
  if (strcmp(argv[1], "direct") == 0) return direct();
  if (strcmp(argv[1], "direct_rings") == 0) return direct_rings();
  if (strcmp(argv[1], "reserve") == 0) return reserve();
  if (strcmp(argv[1], "netreserve") == 0) return netreserve();
  if (strcmp(argv[1], "coalesce") == 0) return coalesce();
  if (strcmp(argv[1], "inflight") == 0) return inflight();
  if (strcmp(argv[1], "pool") == 0) return pool();
  if (strcmp(argv[1], "shutpool") == 0) return shutpool();
  if (strcmp(argv[1], "bigsend") == 0) return bigsend();
  if (strcmp(argv[1], "netwrite") == 0) return netwrite();
  if (strcmp(argv[1], "arena_extend") == 0) return arena_extend();
  if (strcmp(argv[1], "arena_relocate") == 0) return arena_relocate();
  if (strcmp(argv[1], "arena_chunks") == 0) return arena_chunks();
  if (strcmp(argv[1], "arena_evacuate") == 0) return arena_evacuate();
  if (strcmp(argv[1], "arena_evacnomem") == 0) return arena_evacnomem();
  if (strcmp(argv[1], "arena_cap") == 0) return arena_cap();
  if (strcmp(argv[1], "arena_recycle") == 0) return arena_recycle();
  if (strcmp(argv[1], "arena_closed") == 0) return arena_closed();
  if (strcmp(argv[1], "arena_free") == 0) return arena_free();
  if (strcmp(argv[1], "parked") == 0) return parked();
  if (strcmp(argv[1], "keep") == 0) return keep();
  if (strcmp(argv[1], "netviews") == 0) return netviews();
  if (strcmp(argv[1], "batchnoext") == 0) return batchnoext();
  if (strcmp(argv[1], "batchcap") == 0) return batchcap();
  if (strcmp(argv[1], "idlesleep") == 0) return idlesleep();
  if (strcmp(argv[1], "viewcap") == 0) return viewcap();
  if (strcmp(argv[1], "smallviews") == 0) return smallviews();
  if (strcmp(argv[1], "viewsnobufs") == 0) return viewsnobufs();
  if (strcmp(argv[1], "viewshup") == 0) return viewshup();
  if (strcmp(argv[1], "viewsover") == 0) return viewsover();
  static const struct mode modes[] = {
      {"beyond", {0, 8, 0, 0, 0, 0, 0}, 3000, 1024, 0, 64, 0, 0, 0},
      {"bound", {8, 1, 0, 0, 0, 0, 0}, 50, 0, 1, 64, 0, 0, 0},
      {"taskrun", {128, 1, 0, 0, 0, 0, 0}, 100, 0, 0, 64, 0, 0, 1},
      {"taskrun1", {128, 1, 0, 0, 0, 0, 1}, 100, 0, 0, 64, 0, 0, 1},
      {"overflow", {512, 1, 8, 8, 0, 0, 0}, 256, 0, 0, 64, 0, 0, 0},
      {"enters", {512, 1, 8, 8, 0, 0, 0}, 256, 0, 0, 64, 0, 0, 0},
      {"nobufs", {128, 1, 0, 0, 2, 64, 0}, 64, 0, 0, 1024, 0, 0, 0},
      {"short", {8, 1, 0, 0, 0, 0, 0}, 1, 0, 0, 1, 8 << 20, 0, 0},
      {"reset", {8, 1, 0, 0, 0, 0, 0}, 1, 0, 0, 1, 64 << 20, 1, 0},
  };
  for (size_t i = 0; i < sizeof modes / sizeof modes[0]; i++)
    if (strcmp(argv[1], modes[i].name) == 0) return run_mode(&modes[i]);
  return fail("no such mode");
}
