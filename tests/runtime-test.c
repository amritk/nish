/* Unit test for runtime/runtime.c: arena semantics, string handling, number
 * formatting (checked against what Node prints for `String(x)`), the random
 * generator, and file I/O. */
/* `SO_REUSEPORT`, which a strict `-std=c11` hides, as runtime-net.c's own
   `_GNU_SOURCE` does for it. */
#define _DEFAULT_SOURCE
#include <assert.h>
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

/* WP20 T0: the arena's storage class is part of the ABI, so this file spells it
 * the way runtime.c, nish.h and runtime-wasm.c do. Without the macro a
 * -DNISH_THREADS build would not link at all -- a non-TLS reference to a TLS
 * definition is an error, which is the property the threads section below is
 * really resting on. */
#ifdef NISH_THREADS
#define NISH_TLS _Thread_local
#else
#define NISH_TLS
#endif

/* Built under AddressSanitizer (tests/run.js `runtime_sanitize`): the one
   assertion that measures the process's memory rather than the runtime's
   answers is left out, since ASan's own bookkeeping moves it. */
#if defined(__SANITIZE_ADDRESS__)
#define NISH_TEST_ASAN 1
#elif defined(__has_feature)
#if __has_feature(address_sanitizer)
#define NISH_TEST_ASAN 1
#endif
#endif
#ifndef NISH_TEST_ASAN
#define NISH_TEST_ASAN 0
#endif

typedef struct { uint64_t len; char data[]; } nish_str;
extern NISH_TLS struct nish_arena { char *buf; size_t off; size_t cap; void *chunks; } nish_arena;
void *nish_alloc_struct(size_t);
void nish_reset_arena(void);
void nish_free_arena(void);
uint64_t nish_arena_mark(void);
void nish_arena_release(uint64_t);
uint64_t nish_arena_used(void);
void *nish_arena_keep(uint64_t, void *);
nish_str *nish_str_new(const char *, uint64_t);
nish_str *nish_str_concat(const nish_str *, const nish_str *);
_Bool nish_str_eq(const nish_str *, const nish_str *);
uint64_t nish_str_len(const nish_str *);
nish_str *nish_str_from_i32(int32_t);
nish_str *nish_str_from_i64(int64_t);
nish_str *nish_str_from_f64(double);
/* The formatter under `nish_str_from_f64`: its length, no NUL, into a buffer
   of NISH_F64_MAX (runtime/nish.h) bytes. */
#define NISH_F64_MAX 32
int nish_f64_format(double, char[NISH_F64_MAX]);
int32_t nish_json_put_f64(uint8_t *, int32_t, int32_t, double);
int32_t nish_json_put_string(uint8_t *, int32_t, int32_t, const uint8_t *, int64_t, int64_t);
int64_t nish_str_index_of(const nish_str *, const nish_str *);
double nish_random(void);
/* runtime-parallel.c. Declared here like every other symbol this file calls:
   the test compiles against the same private copy of the ABI the rest of it
   uses, so a drift between the two shows up as a link error. */
typedef void (*nish_par_body)(int64_t lo, int64_t hi, void *ctx);
int64_t nish_cpu_count(void);
void nish_parallel_range(nish_par_body body, void *ctx, int64_t len, int64_t grain);
void nish_pool_disable(void);
typedef void (*nish_task_fn)(void *payload);
void nish_scope_spawn(void *scope, nish_task_fn run, nish_task_fn finish, const void *payload, int64_t size);
void nish_scope_join(void *scope);
void nish_channel_send(int64_t *state, int64_t value);
void nish_channel_count(int64_t *state, int64_t delta);
int32_t nish_channel_receive(int64_t *state, int64_t *out);
/* runtime-cross.c: a guard's string store, and a map element's keep. */
void *nish_guard_keep(void *old, const void *s);
void *nish_cross_keep(void *v, uint64_t esize, uint64_t mark);
void nish_cross_begin(void *state, void **list);
void nish_cross_end(void *state);
int32_t nish_read_file(const nish_str *, nish_str **);
int32_t nish_write_file(const nish_str *, const nish_str *);
int32_t nish_append_file(const nish_str *, const nish_str *);
/* The builders of `nish:string` (runtime-text.c) and their file calls, as nish.h declares them. */
typedef struct nish_builder_cell { struct nish_builder_cell *below; char *data; } nish_builder_cell;
typedef struct { char *data; int32_t length; int32_t cap; nish_builder_cell *cell; } nish_builder;
int32_t nish_write_file_builder(const nish_str *, const nish_builder *);
int32_t nish_file_create(const nish_str *);
int32_t nish_file_write(int32_t, const char *, int64_t);
int32_t nish_file_write_builder(int32_t, const nish_builder *);
int32_t nish_file_close(int32_t);
int32_t nish_append_file_builder(const nish_str *, const nish_builder *);
/* runtime-host.c (WP34 N3). */
int32_t nish_signal_fd(void);
int32_t nish_read_signal(int32_t fd);

static void expect_str(const nish_str *s, const char *want, const char *what) {
  if (s->len != strlen(want) || memcmp(s->data, want, s->len) != 0 || s->data[s->len] != 0) {
    fprintf(stderr, "runtime_test: %s: expected \"%s\", got \"%.*s\"\n", what, want, (int)s->len, s->data);
    assert(0);
  }
}

static void expect_f64(double v, const char *want) { expect_str(nish_str_from_f64(v), want, want); }

/* The double with these bits, and 2^e for -1074 <= e <= 1023, built from bits
   so the test needs no libm. */
static double f64_of_bits(uint64_t bits) {
  double v;
  memcpy(&v, &bits, sizeof v);
  return v;
}
static double pow2(int e) {
  return f64_of_bits(e >= -1022 ? (uint64_t)(e + 1023) << 52 : 1ull << (e + 1074));
}

static void expect_i64(int64_t got, int64_t want, const char *what) {
  if (got != want) {
    fprintf(stderr, "runtime_test: %s: expected %lld, got %lld\n", what, (long long)want, (long long)got);
    assert(0);
  }
}
/* WP4 */
typedef struct nish_array { uint64_t len; uint64_t cap; char *data; } nish_array;
void nish_array_grow(nish_array *, uint64_t);
nish_array *nish_alloc_array(uint64_t, uint64_t);
/* WP34 N5: runtime-net.c */
int32_t nish_net_address(nish_array *out, const nish_str *host, int32_t port);
int32_t nish_net_local_port(int32_t fd);
int32_t nish_tcp_listen(const nish_str *host, int32_t port, int32_t backlog);
int32_t nish_tcp_listen_flags(const nish_str *host, int32_t port, int32_t backlog, int32_t flags);
int32_t nish_tcp_accept(int32_t fd, nish_array *peer);
int32_t nish_net_read(int32_t fd, nish_array *buf, int64_t off, int64_t len);
int32_t nish_net_write(int32_t fd, const nish_array *buf, int64_t off, int64_t len);
int32_t nish_net_shutdown(int32_t fd, int32_t how);
int32_t nish_net_close(int32_t fd);
int32_t nish_udp_bind(const nish_str *host, int32_t port, int32_t flags);
int32_t nish_udp_send_to(int32_t fd, const nish_array *buf, int64_t off, int64_t len, const nish_array *to,
                         int32_t segment, int32_t ecn);
int32_t nish_udp_recv_from(int32_t fd, nish_array *buf, int64_t off, int64_t len, nish_array *from,
                           nish_array *meta);
int32_t nish_poll_create(void);
int32_t nish_poll_add(int32_t loop, int32_t fd, int32_t events, int32_t token);
int32_t nish_poll_remove(int32_t loop, int32_t fd);
int32_t nish_poll_wait(int32_t loop, nish_array *ready, int32_t timeout_ms);
/* WP7: process.argv and string parsing */
extern nish_array *nish_argv;
void nish_argv_init(int32_t, char **);
double nish_parse_number(const nish_str *, int32_t);

static nish_str *lit(const char *s) { return nish_str_new(s, strlen(s)); }
/* Expected text is `node -p "String(<js expression>)"`; a mode-2 result is what `parseInt` sees before saturation. */
static void expect_parse(const char *input, int32_t mode, const char *want) {
  char what[64];
  snprintf(what, sizeof what, "parse(\"%s\", %d)", input, mode);
  expect_str(nish_str_from_f64(nish_parse_number(lit(input), mode)), want, what);
}

/* ---- WP20 T0: the thread-local arena -------------------------------------
 * Only compiled into the -DNISH_THREADS build, which is the build where
 * `nish_arena` and the RNG seed are `_Thread_local`. Everything asserted here
 * is deterministic: the worker runs to completion before the parent looks
 * again, so nothing depends on how the two threads interleave.
 *
 * The RNG is exercised but its *values* are not pinned. Both threads seed
 * lazily from `time(0)` and the pid, so two threads starting in the same second
 * start from the same seed — which makes "the streams are independent"
 * indistinguishable from "the streams are identical" without reaching into the
 * seed word, and would make any equality assertion here a test of the clock.
 * What the thread-local seed buys is that neither thread's draw can tear the
 * other's state; the range check is what this file can honestly say about it. */
/* The chunk table `test_parallel_common` fills, and the mutex that makes filling
   it from several chunks at once well defined. Declared before the tests and
   defined for both configurations so the sequential build compiles the same
   assertions rather than a second copy of them. */
/* runtime-parallel.c's NISH_PAR_PIECES: the chunks a region makes per thread. */
#define NISH_PAR_TEST_PIECES 8
#define NISH_PAR_TEST_MAX (64 * NISH_PAR_TEST_PIECES)
#ifdef NISH_THREADS
#include <pthread.h>
static pthread_mutex_t par_lock = PTHREAD_MUTEX_INITIALIZER;
#define PAR_LOCK() pthread_mutex_lock(&par_lock)
#define PAR_UNLOCK() pthread_mutex_unlock(&par_lock)
#else
#define PAR_LOCK() ((void)0)
#define PAR_UNLOCK() ((void)0)
#endif
static void par_record_chunk(int64_t lo, int64_t hi);

/* ---- Parallel ranges (runtime-parallel.c) -----------------------------------
 *
 * Compiled in both configurations, because the entry point exists in both: with
 * `-DNISH_THREADS` the chunks run on their own threads and without it the whole
 * range runs on the calling one, and everything asserted here is true either
 * way. What only the threaded build can check is in `test_parallel_threads`.
 *
 * Every chunk writes only its own indices, which is the precondition the
 * partition exists to provide, so nothing below needs a lock to be
 * deterministic. */
#define PAR_N 10000
static int par_seen[PAR_N];
static int64_t par_chunks;
static int64_t par_lo_of_chunk[NISH_PAR_TEST_MAX];
static int64_t par_hi_of_chunk[NISH_PAR_TEST_MAX];

static void par_record_chunk(int64_t lo, int64_t hi) {
  PAR_LOCK();
  if (par_chunks < NISH_PAR_TEST_MAX) {
    par_lo_of_chunk[par_chunks] = lo;
    par_hi_of_chunk[par_chunks] = hi;
  }
  par_chunks++;
  PAR_UNLOCK();
}

static void par_count_body(int64_t lo, int64_t hi, void *ctx) {
  (void)ctx;
  for (int64_t i = lo; i < hi; i++) par_seen[i]++;
  /* The chunk table is the one thing here two chunks share, so it is the one
     thing that needs the lock. Under a sequential build there is no contention
     and the lock is still correct. */
  par_record_chunk(lo, hi);
}

static void test_parallel_common(void) {
  memset(par_seen, 0, sizeof par_seen);
  par_chunks = 0;
  nish_parallel_range(par_count_body, NULL, PAR_N, 1);
  /* Every index exactly once: a partition, not a cover and not a sample. */
  for (int i = 0; i < PAR_N; i++) assert(par_seen[i] == 1);
  assert(par_chunks >= 1);
  /* The chunks are contiguous, non-empty, and cover [0, PAR_N) with no gap and
     no overlap -- sorted by `lo`, since they are recorded in completion order. */
  int64_t n = par_chunks;
  for (int64_t i = 0; i < n; i++)
    for (int64_t j = i + 1; j < n; j++)
      if (par_lo_of_chunk[j] < par_lo_of_chunk[i]) {
        int64_t tl = par_lo_of_chunk[i], th = par_hi_of_chunk[i];
        par_lo_of_chunk[i] = par_lo_of_chunk[j];
        par_hi_of_chunk[i] = par_hi_of_chunk[j];
        par_lo_of_chunk[j] = tl;
        par_hi_of_chunk[j] = th;
      }
  assert(par_lo_of_chunk[0] == 0);
  assert(par_hi_of_chunk[n - 1] == PAR_N);
  int64_t longest = 0, shortest = PAR_N;
  for (int64_t i = 0; i < n; i++) {
    assert(par_hi_of_chunk[i] > par_lo_of_chunk[i]);
    if (i > 0) assert(par_lo_of_chunk[i] == par_hi_of_chunk[i - 1]);
    int64_t len = par_hi_of_chunk[i] - par_lo_of_chunk[i];
    if (len > longest) longest = len;
    if (len < shortest) shortest = len;
  }
  /* The remainder is spread one element at a time, so no chunk is more than one
     element longer than any other -- which is what keeps the last worker from
     being the one everybody waits for. */
  assert(longest - shortest <= 1);

  /* An empty or negative range runs the body zero times rather than once with
     an empty range, so a caller need not special-case it. */
  memset(par_seen, 0, sizeof par_seen);
  par_chunks = 0;
  nish_parallel_range(par_count_body, NULL, 0, 1);
  nish_parallel_range(par_count_body, NULL, -5, 1);
  assert(par_chunks == 0);

  /* A grain coarser than the range asks for one chunk, whatever the machine
     has: dividing four elements eight ways is all overhead. */
  memset(par_seen, 0, sizeof par_seen);
  par_chunks = 0;
  nish_parallel_range(par_count_body, NULL, 4, 1000);
  assert(par_chunks == 1);
  assert(par_lo_of_chunk[0] == 0 && par_hi_of_chunk[0] == 4);

  assert(nish_cpu_count() >= 1);
}

/* The pieces a divided region is claimed in: every element written exactly
 * once, at every length from 1 -- fewer elements than threads, where some
 * thread claims nothing -- to well past `cpus * NISH_PAR_TEST_PIECES`, so most
 * lengths do not divide by the piece count and the remainder lands on the first
 * pieces; and at grains that leave fewer chunks than `cpus * 8` pieces, where
 * the chunk count is the piece count. tests/run.js runs this binary under
 * `NISH_NUM_THREADS` 1, 2, 3, 4 and 8, so the claim is checked at each of those
 * thread counts the machine has. */
static void test_parallel_pieces(void) {
  int64_t most = 3 * nish_cpu_count() * NISH_PAR_TEST_PIECES + 7;
  if (most > PAR_N) most = PAR_N;
  for (int64_t grain = 1; grain <= 3; grain++)
    for (int64_t len = 1; len <= most; len++) {
      memset(par_seen, 0, (size_t)len * sizeof par_seen[0]);
      par_chunks = 0;
      nish_parallel_range(par_count_body, NULL, len, grain);
      for (int64_t i = 0; i < len; i++) assert(par_seen[i] == 1);
      int64_t chunks = len / grain + (len % grain != 0);
      assert(par_chunks >= 1 && par_chunks <= chunks);
    }
}

#ifdef NISH_THREADS
#include <pthread.h>
#include <sched.h>
#include <stdlib.h>
#include <sys/resource.h>

/* What the worker thread saw in its own arena, read by the parent after join. */
static struct {
  uint64_t used_at_entry;
  char *first;
  uint64_t used_after_two;
  uint64_t used_after_release;
  int random_in_range;
} worker;

static void *thread_body(void *unused) {
  (void)unused;
  /* A fresh thread starts with an empty arena however much the parent has
     bumped, because the arena it bumps is not the parent's. */
  worker.used_at_entry = nish_arena_used();
  worker.first = nish_alloc_struct(12);
  nish_alloc_struct(12);
  worker.used_after_two = nish_arena_used();
  /* WP20 §3.1: scopes are per-thread by construction, so a worker's release
     rewinds its own arena and cannot reach into the parent's. */
  uint64_t mark = nish_arena_mark();
  nish_alloc_struct(4096);
  nish_arena_release(mark);
  worker.used_after_release = nish_arena_used();
  worker.random_in_range = 1;
  for (int i = 0; i < 1000; i++) {
    double r = nish_random();
    if (!(r >= 0.0 && r < 1.0)) worker.random_in_range = 0;
  }
  /* The worker owns its chunks, so it frees them; the parent's are untouched. */
  nish_free_arena();
  return NULL;
}

/* What only the threaded build can check: that the range was actually divided,
   that each worker allocated in its own arena, and that a nested region does
   not multiply the thread count. */
static pthread_t par_tid[NISH_PAR_TEST_MAX];
static uint64_t par_used_at_entry[NISH_PAR_TEST_MAX];
static int64_t par_inner_chunks;

static void par_thread_body(int64_t lo, int64_t hi, void *ctx) {
  (void)ctx;
  /* Allocate before recording, so `used_at_entry` is read on a worker that has
     already touched its arena and the parent's total is still untouched. */
  uint64_t at_entry = nish_arena_used();
  char *block = nish_alloc_struct(64);
  block[0] = (char)(lo & 0x7f);
  PAR_LOCK();
  if (par_chunks < NISH_PAR_TEST_MAX) {
    par_lo_of_chunk[par_chunks] = lo;
    par_hi_of_chunk[par_chunks] = hi;
    par_tid[par_chunks] = pthread_self();
    par_used_at_entry[par_chunks] = at_entry;
  }
  par_chunks++;
  PAR_UNLOCK();
}

static void par_inner_body(int64_t lo, int64_t hi, void *ctx) {
  (void)lo;
  (void)hi;
  (void)ctx;
  PAR_LOCK();
  par_inner_chunks++;
  PAR_UNLOCK();
}

static void par_outer_body(int64_t lo, int64_t hi, void *ctx) {
  (void)ctx;
  /* A body that divides again. The guard is thread-local, so each of the outer
     chunks sees itself as already inside a region and the inner range comes
     back as exactly one chunk. */
  par_record_chunk(lo, hi);
  nish_parallel_range(par_inner_body, NULL, 1000, 1);
}

static void test_parallel_threads(void) {
  nish_free_arena();
  nish_str *parent = lit("parent string");
  char *parent_block = nish_alloc_struct(64);
  parent_block[0] = 'p';
  uint64_t used_before = nish_arena_used();

  par_chunks = 0;
  nish_parallel_range(par_thread_body, NULL, PAR_N, 1);
  int64_t n = par_chunks;
  assert(n >= 1 && n <= nish_cpu_count() * NISH_PAR_TEST_PIECES);
  /* On a machine with more than one core the range is actually divided, which
     is the whole point and the one thing a sequential build cannot assert. */
  if (nish_cpu_count() > 1) assert(n > 1);

  /* Chunk 0 runs on the calling thread, and so does any chunk no worker took
     first, since the caller drains the pool's queue while it waits. So at least
     one chunk's thread id is this one, and on a machine with workers to take
     them, not every chunk's. */
  int64_t on_caller = 0;
  for (int64_t i = 0; i < n; i++)
    if (pthread_equal(par_tid[i], pthread_self())) on_caller++;
  assert(on_caller >= 1);

  /* Every chunk a worker ran began with an empty arena, because the arena is
     per thread (WP20 T0) and a worker's is rewound after every job -- and the
     caller's began with what the parent had bumped, which is the asymmetry
     runtime-parallel.c documents rather than hides. */
  for (int64_t i = 0; i < n; i++) {
    if (pthread_equal(par_tid[i], pthread_self())) assert(par_used_at_entry[i] >= used_before);
    else assert(par_used_at_entry[i] == 0);
  }

  /* The parent's arena came through with only its own chunks' allocations
     added, and its contents intact: every worker rewound its own and reached
     none of the parent's. */
  assert(nish_arena_used() == used_before + 64 * (uint64_t)on_caller);
  assert(parent_block[0] == 'p');
  expect_str(parent, "parent string", "the parent's string survives a parallel range");

  /* Nesting runs sequentially: one inner chunk per outer chunk, never
     cpu_count() of them, so the thread count does not multiply by depth. */
  par_chunks = 0;
  par_inner_chunks = 0;
  nish_parallel_range(par_outer_body, NULL, PAR_N, 1);
  /* One inner chunk per outer chunk, rather than cpu_count() of them each, so
     the thread count does not multiply by the nesting depth. */
  assert(par_chunks > 0);
  assert(par_inner_chunks == par_chunks);

  nish_free_arena();
}

static void test_threads(void) {
  nish_free_arena();
  nish_str *parent = lit("parent string");
  uint64_t used_before = nish_arena_used();
  char *parent_block = nish_alloc_struct(64);
  parent_block[0] = 'p';
  assert(used_before > 0);

  pthread_t t;
  assert(pthread_create(&t, NULL, thread_body, NULL) == 0);
  assert(pthread_join(t, NULL) == 0);

  assert(worker.used_at_entry == 0);   /* its own arena, not the parent's */
  assert(worker.used_after_two == 32); /* two 12-byte bumps, 8-byte rounded */
  assert(worker.used_after_release == 32);
  assert(worker.random_in_range);
  /* Disjoint storage: the worker never bumped a byte of the parent's chunk. */
  assert(worker.first != parent_block);
  /* And the parent's arena came through the join exactly as it was, contents
     included — which one shared arena would not have survived, because the
     worker released and then freed everything it could see. */
  assert(nish_arena_used() == used_before + 64);
  assert(parent_block[0] == 'p');
  expect_str(parent, "parent string", "the parent's string survives a worker thread");

  double r = nish_random();
  assert(r >= 0.0 && r < 1.0);
  nish_free_arena();
}

/* ---- The worker pool (runtime-parallel.c) ----------------------------------
 *
 * What the pool promises beyond the partition: that its workers outlive a
 * region and run the next one, that each rewinds its arena between jobs, that a
 * scope with more tasks than workers still runs every task, in spawn order
 * where nothing is free to take them, and that a forked child and an unpooled
 * runtime get the same answers. tests/run.js runs this binary again under
 * `NISH_NUM_THREADS=1` (no workers: the caller runs everything) and `=2` (one
 * worker), so every assertion holds at those sizes too. */

/* How many regions this thread has run chunks of: a worker created for one
   job sees 1 and then exits, while a pooled worker sees its count climb from
   region to region. A thread takes several chunks of one region, so it counts
   a region once, when `pool_region` first differs from the last it saw. */
static _Thread_local int64_t pool_jobs_here;
static _Thread_local int64_t pool_region_here;
static int64_t pool_region; /* bumped by pool_region_partitions, before the region */
static int64_t pool_most_jobs; /* the highest count any worker reached */

static int pool_worker_ran; /* set by a worker's chunk; chunk 0 waits on it */

static void pool_count_body(int64_t lo, int64_t hi, void *ctx) {
  pthread_t caller = *(pthread_t *)ctx;
  for (int64_t i = lo; i < hi; i++) par_seen[i]++;
  if (pthread_equal(pthread_self(), caller)) {
    /* Chunk 0 waits, up to a second, for a worker to take a chunk, because a
       caller that finished first would drain the queue itself and a worker
       might never be seen to run anything. The wait is bounded, so a pool
       with no workers costs a second per region here rather than a hang. */
    if (lo == 0 && nish_cpu_count() > 1)
      for (int i = 0; i < 1000000 && !__atomic_load_n(&pool_worker_ran, __ATOMIC_ACQUIRE); i++) sched_yield();
    return;
  }
  __atomic_store_n(&pool_worker_ran, 1, __ATOMIC_RELEASE);
  int64_t region = __atomic_load_n(&pool_region, __ATOMIC_RELAXED);
  if (region == pool_region_here) return;
  pool_region_here = region;
  int64_t mine = ++pool_jobs_here;
  PAR_LOCK();
  if (mine > pool_most_jobs) pool_most_jobs = mine;
  PAR_UNLOCK();
}

/* A worker's arena as a job finds it, and a body that leaves plenty behind:
   twenty ordinary chunks' worth and one block larger than a chunk, the large
   block last on every other job, so the chunk a rewind would keep is the
   large one half the time (and is freed) and an ordinary one the other half
   (and is kept). */
static uint64_t pool_dirty_entries; /* worker jobs that began on a used arena */
static int pool_alloc_turn;

static void pool_alloc_body(int64_t lo, int64_t hi, void *ctx) {
  pthread_t caller = *(pthread_t *)ctx;
  (void)lo;
  (void)hi;
  int on_worker = !pthread_equal(pthread_self(), caller);
  if (on_worker && (nish_arena_used() != 0 || nish_arena.cap > 65536)) {
    PAR_LOCK();
    pool_dirty_entries++;
    PAR_UNLOCK();
  }
  if (!on_worker) return; /* the caller's arena is the caller's: leave it be */
  int large_last = __atomic_fetch_add(&pool_alloc_turn, 1, __ATOMIC_RELAXED) & 1;
  if (!large_last) memset(nish_alloc_struct(300000), 1, 300000);
  for (int k = 0; k < 20; k++) memset(nish_alloc_struct(60000), 1, 60000);
  if (large_last) memset(nish_alloc_struct(300000), 1, 300000);
}

static long pool_peak_rss_kb(void) {
  struct rusage ru;
  getrusage(RUSAGE_SELF, &ru);
#if defined(__APPLE__)
  /* Darwin counts `ru_maxrss` in bytes, Linux in kilobytes. */
  return ru.ru_maxrss / 1024;
#else
  return ru.ru_maxrss;
#endif
}

/* A scope's task: an index in, a square out, through `finish` on the caller. */
typedef struct {
  int64_t index;
  int64_t out;
} pool_task;
static int64_t pool_task_done[64];
static int64_t pool_finished[64];
static int64_t pool_finish_count;

static void pool_task_run(void *p) {
  pool_task *t = (pool_task *)p;
  t->out = t->index * t->index;
  __atomic_add_fetch(&pool_task_done[t->index], 1, __ATOMIC_RELAXED);
}

static void pool_task_finish(void *p) {
  pool_task *t = (pool_task *)p;
  assert(t->out == t->index * t->index);
  pool_finished[pool_finish_count++] = t->index;
}

/* Channels, spelled as the compiler spells them (src/features/parallel/emit.ts): a
   sender is counted at its spawn and uncounted when it returns, the scope's
   own 1 is taken away just before the join, and the receiver drains until
   the channel closes. Every sender is spawned before its receiver (wp29 C6),
   which is what the pool's queue order has to keep deadlock-free. */
typedef struct {
  int64_t *from; /* the channel received from, or 0 for a first sender */
  int64_t *to;   /* the channel sent to, or 0 for the last receiver */
  int64_t n;     /* values a first sender sends */
  int64_t sum;   /* what a receiver added up */
} pool_stage;

static void pool_stage_run(void *p) {
  pool_stage *st = (pool_stage *)p;
  if (st->from) {
    int64_t v;
    while (nish_channel_receive(st->from, &v)) {
      st->sum += v;
      if (st->to) nish_channel_send(st->to, v);
    }
  } else {
    for (int64_t i = 1; i <= st->n; i++) nish_channel_send(st->to, i);
  }
  if (st->to) nish_channel_count(st->to, -1);
}

static int64_t pool_chain_sum;
static void pool_stage_finish(void *p) {
  pool_stage *st = (pool_stage *)p;
  if (!st->to) pool_chain_sum = st->sum;
}

/* Twelve senders into `a`, one stage from `a` into `b`, one receiver of `b`,
   spawned in that order: more tasks than workers on any machine this runs on,
   and two receivers that wait on tasks queued before them. Answers the sum the
   last receiver saw, 12 * (1 + ... + 100) when nothing was lost. */
static int64_t pool_run_chain(void) {
  int64_t a = 0, b = 0;
  int scope;
  pool_stage st = {0, &a, 100, 0};
  for (int i = 0; i < 12; i++) {
    nish_channel_count(&a, 1);
    nish_scope_spawn(&scope, pool_stage_run, pool_stage_finish, &st, sizeof st);
  }
  st = (pool_stage){&a, &b, 0, 0};
  nish_channel_count(&b, 1);
  nish_scope_spawn(&scope, pool_stage_run, pool_stage_finish, &st, sizeof st);
  st = (pool_stage){&b, 0, 0, 0};
  nish_scope_spawn(&scope, pool_stage_run, pool_stage_finish, &st, sizeof st);
  nish_channel_count(&a, -1);
  nish_channel_count(&b, -1);
  pool_chain_sum = -1;
  nish_scope_join(&scope);
  return pool_chain_sum;
}

/* One scope with `count` tasks; answers whether each ran once and the
   answers were stored in spawn order. */
static int pool_run_tasks(int64_t count) {
  int scope;
  memset(pool_task_done, 0, sizeof pool_task_done);
  pool_finish_count = 0;
  for (int64_t i = 0; i < count; i++) {
    pool_task t = {i, 0};
    nish_scope_spawn(&scope, pool_task_run, pool_task_finish, &t, sizeof t);
  }
  nish_scope_join(&scope);
  int ok = pool_finish_count == count;
  for (int64_t i = 0; i < count; i++) ok = ok && pool_task_done[i] == 1 && pool_finished[i] == i;
  return ok;
}

/* One region over `par_seen`; answers whether every index was seen once. */
static int pool_region_partitions(pthread_t self) {
  memset(par_seen, 0, sizeof par_seen);
  pool_worker_ran = 0;
  __atomic_fetch_add(&pool_region, 1, __ATOMIC_RELAXED);
  nish_parallel_range(pool_count_body, &self, PAR_N, 1);
  int ok = 1;
  for (int i = 0; i < PAR_N; i++) ok = ok && par_seen[i] == 1;
  return ok;
}

/* The checks a forked child repeats: a region still partitions, a scope runs
   every task, and a channel chain still drains. */
static int pool_still_works(pthread_t self) {
  return pool_region_partitions(self) && pool_run_tasks(40) && pool_run_chain() == 12 * 5050;
}

static int sec_status(pid_t child); /* below, with the security checks: 128 + n for signal n */

static void test_pool(void) {
  pthread_t self = pthread_self();
  int64_t cpus = nish_cpu_count();
  const char *env = getenv("NISH_NUM_THREADS");
  if (env && strcmp(env, "1") == 0) assert(cpus == 1);
  if (env && strcmp(env, "2") == 0) assert(cpus <= 2);

  /* Reused: two hundred regions, and a worker that ran more than one chunk
     across them is a worker that outlived a region. With one CPU there are no
     workers and the caller runs every chunk. */
  pool_most_jobs = 0;
  for (int r = 0; r < 200; r++) assert(pool_region_partitions(self));
  if (cpus > 1) assert(pool_most_jobs > 1);
  else assert(pool_most_jobs == 0);

  /* Rewound: three hundred regions whose worker chunks each leave about 1.5 MB
     in the worker's arena -- 1.3 GB at four cores if any of it were kept. Each
     job finds its arena empty and holding one ordinary chunk at most, and the
     process's peak grows by a few megabytes, not by the total. */
  long rss_before = pool_peak_rss_kb();
  pool_dirty_entries = 0;
  for (int r = 0; r < 300; r++) nish_parallel_range(pool_alloc_body, &self, PAR_N, 1);
  assert(pool_dirty_entries == 0);
  /* AddressSanitizer's shadow memory and quarantine grow the peak with every
     allocation whether or not the arena keeps it, so under `runtime_sanitize`
     the bound measures ASan rather than the arena. */
#if !NISH_TEST_ASAN
  assert(pool_peak_rss_kb() - rss_before < 64 * 1024);
#endif

  /* More tasks than workers, at every size the pool can have: each runs once
     and each answer is stored in spawn order. */
  assert(pool_run_tasks(1));
  assert(pool_run_tasks(3 * cpus + 5 <= 64 ? 3 * cpus + 5 : 64));

  /* Receivers queued behind their senders drain, with no worker (the caller
     runs all fourteen in spawn order), one, or one per CPU. */
  for (int r = 0; r < 50; r++) assert(pool_run_chain() == 12 * 5050);

  /* A forked child has no workers, starts its own, and gets the same answers.
     The alarm turns a hang into a failure rather than a stuck suite. */
  pid_t child = fork();
  if (child == 0) {
    alarm(30);
    _exit(pool_still_works(self) ? 0 : 3);
  }
  assert(sec_status(child) == 0);

  /* Unpooled (a Node addon's runtime, nish.h): every worker chunk runs on a
     thread created for it, which therefore runs exactly one job, and the
     answers are the same. The fork gives a runtime whose pool has not started,
     which is the only state the switch takes effect in. */
  child = fork();
  if (child == 0) {
    alarm(30);
    nish_pool_disable();
    pool_most_jobs = 0;
    pool_jobs_here = 0;
    int ok = 1;
    for (int r = 0; r < 20; r++) ok = ok && pool_still_works(self);
    _exit(ok && pool_most_jobs <= 1 && (cpus == 1 || pool_most_jobs == 1) ? 0 : 4);
  }
  assert(sec_status(child) == 0);
}
#endif

#ifdef NISH_THREADS
#include <fcntl.h>
#include <signal.h>

/* A thread that was running, with nothing blocked, before `nish_signal_fd()`
   was called: it waits in `read` on a pipe of its own until the test lets it
   go. */
static int host_gate[2];
static void *host_waiting_thread(void *unused) {
  (void)unused;
  char b;
  while (read(host_gate[0], &b, 1) < 0) {
  }
  return NULL;
}

/* WP34 N3, review R1-1: a signal that lands on a thread which was already
   running when the descriptor was made is still read back, and does not end
   the process. `pthread_kill` aims each signal at that thread, so the test
   does not depend on which thread the kernel would have picked. A `signalfd`
   with the signals blocked only in the calling thread fails here: the waiting
   thread takes SIGINT at its default action and the whole test exits 130. */
static void test_host_signal_threads(void) {
  assert(pipe(host_gate) == 0);
  pthread_t t;
  assert(pthread_create(&t, NULL, host_waiting_thread, NULL) == 0);
  int32_t fd = nish_signal_fd();
  assert(fd >= 0);
  assert(nish_signal_fd() == fd);
  /* R1-2: the pipe is close-on-exec, so a child spawned meanwhile does not
     inherit it; on Linux it is from the moment `pipe2` makes it. */
  assert((fcntl(fd, F_GETFD) & FD_CLOEXEC) != 0);
  assert(pthread_kill(t, SIGINT) == 0);
  expect_i64(nish_read_signal(fd), 2, "SIGINT on a thread started before signalFd");
  assert(pthread_kill(t, SIGTERM) == 0);
  expect_i64(nish_read_signal(fd), 15, "SIGTERM on a thread started before signalFd");
  assert(kill(getpid(), SIGINT) == 0);
  expect_i64(nish_read_signal(fd), 2, "SIGINT to the process");
  expect_i64(nish_read_signal(fd + 1), -1, "a descriptor that is not the signal descriptor");
  assert(write(host_gate[1], "x", 1) == 1);
  assert(pthread_join(t, NULL) == 0);
}
#endif

#include <arpa/inet.h>
#include <fcntl.h>
#include <netinet/in.h>
#include <netinet/tcp.h>
#include <poll.h>
#include <sys/socket.h>

/* WP34 N5, runtime-net.c: what the Node-driven echo in tests/run.js cannot
   see from outside the process. A listener and an accepted connection are
   both non-blocking and close-on-exec; the peer's address arrives in the
   18-byte form with the port the client was given; a read with nothing
   waiting is -11; and a write to a peer that has gone is -32 rather than a
   SIGPIPE that would end this test. */
static void test_net(void) {
  char space[18];
  nish_array peer = {18, 18, space};
  const nish_str *loopback = nish_str_new("127.0.0.1", 9);
  int32_t fd = nish_tcp_listen(loopback, 0, 4);
  assert(fd >= 0);
  assert((fcntl(fd, F_GETFD) & FD_CLOEXEC) != 0 && (fcntl(fd, F_GETFL) & O_NONBLOCK) != 0);
  expect_i64(nish_tcp_accept(fd, &peer), -11, "an accept with no connection waiting");

  int client = socket(AF_INET, SOCK_STREAM, 0);
  struct sockaddr_in to = {0};
  to.sin_family = AF_INET;
  to.sin_port = htons((uint16_t)nish_net_local_port(fd));
  to.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  assert(client >= 0 && connect(client, (struct sockaddr *)&to, sizeof to) == 0);
  struct sockaddr_in from;
  socklen_t n = sizeof from;
  assert(getsockname(client, (struct sockaddr *)&from, &n) == 0);
  // Darwin's connect() can return before the listener's queue holds the
  // connection, and a non-blocking accept then answers -11: wait for it.
  struct pollfd queued = {fd, POLLIN, 0};
  assert(poll(&queued, 1, 5000) == 1);

  int32_t conn = nish_tcp_accept(fd, &peer);
  assert(conn >= 0);
  assert((fcntl(conn, F_GETFD) & FD_CLOEXEC) != 0 && (fcntl(conn, F_GETFL) & O_NONBLOCK) != 0);
  static const unsigned char mapped[16] = {0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0xff, 0xff, 127, 0, 0, 1};
  assert(memcmp(space, mapped, 16) == 0);
  expect_i64(((unsigned char)space[16] << 8) | (unsigned char)space[17], ntohs(from.sin_port), "the peer's port");

  char bytes[4] = {'p', 'i', 'n', 'g'};
  nish_array buf = {4, 4, bytes};
  expect_i64(nish_net_read(conn, &buf, 0, 4), -11, "a read with nothing waiting");
  assert(write(client, "abc", 3) == 3);
  // Linux's loopback queues the bytes before write returns; Darwin's may not
  // yet, so the non-blocking read waits until the socket is readable.
  struct pollfd readable = {conn, POLLIN, 0};
  assert(poll(&readable, 1, 5000) == 1);
  expect_i64(nish_net_read(conn, &buf, 1, 3), 3, "the three bytes the client sent");
  assert(memcmp(bytes, "pabc", 4) == 0);
  expect_i64(nish_net_write(conn, &buf, 0, 4), 4, "four bytes back");
  expect_i64(nish_net_shutdown(conn, 1), 0, "the write side shut");
  char back[8];
  expect_i64(read(client, back, sizeof back), 4, "the client reads what was written");
  expect_i64(read(client, back, sizeof back), 0, "and then the end of the stream");

  /* The client goes: the first write may still be accepted into the kernel's
     buffer, and a later one fails with EPIPE once the reset has arrived. */
  close(client);
  int32_t gone = 0;
  for (int i = 0; i < 1000 && gone >= 0; i++) {
    gone = nish_net_write(conn, &buf, 0, 4);
    if (gone == -11) gone = 0;
  }
  assert(gone == -32 || gone == -104);
  expect_i64(nish_net_close(conn), 0, "the connection closed");
  expect_i64(nish_net_close(conn), -9, "a descriptor closed twice");
  expect_i64(nish_net_close(fd), 0, "the listener closed");
}

/* `tcpListenFlags`: flag 1 is `SO_REUSEPORT` on the socket, set before the
   bind, so a second flagged listener shares the port; a `tcpListen` socket
   carries no such option, and a plain bind on the shared port is refused. The
   flagged socket is non-blocking and close-on-exec like any other listener. */
static void test_tcp_reuseport(void) {
  const nish_str *loopback = nish_str_new("127.0.0.1", 9);
  int32_t a = nish_tcp_listen_flags(loopback, 0, 4, 1);
  assert(a >= 0);
  assert((fcntl(a, F_GETFD) & FD_CLOEXEC) != 0 && (fcntl(a, F_GETFL) & O_NONBLOCK) != 0);
  int on = 0;
  socklen_t size = sizeof on;
  assert(getsockopt(a, SOL_SOCKET, SO_REUSEPORT, &on, &size) == 0);
  expect_i64(on != 0, 1, "SO_REUSEPORT on a flag-1 listener");
  int32_t port = nish_net_local_port(a);
  int32_t b = nish_tcp_listen_flags(loopback, port, 4, 1);
  assert(b >= 0);
  expect_i64(nish_net_local_port(b), port, "a second flagged listener on the same port");
  expect_i64(nish_tcp_listen(loopback, port, 4), -98, "a plain listener on the shared port");
  expect_i64(nish_tcp_listen_flags(loopback, port, 4, 0), -98, "flag 0 on the shared port");
  expect_i64(nish_tcp_listen_flags(loopback, 0, 4, 4), -22, "an unknown flag");
  expect_i64(nish_tcp_listen_flags(loopback, 0, 4, -1), -22, "a negative flags word");
  int32_t plain = nish_tcp_listen(loopback, 0, 4);
  assert(plain >= 0);
  on = 1;
  size = sizeof on;
  assert(getsockopt(plain, SOL_SOCKET, SO_REUSEPORT, &on, &size) == 0);
  expect_i64(on, 0, "no SO_REUSEPORT on a tcpListen socket");
  expect_i64(nish_net_close(plain), 0, "the plain listener closed");
  expect_i64(nish_net_close(b), 0, "the second listener closed");
  expect_i64(nish_net_close(a), 0, "the first listener closed");
}

/* `nish_tcp_accept` sets `TCP_NODELAY` on the connection itself whenever the
   listener holds it. Linux copies the option to a connection whose handshake
   finished after it was set, which would hide a missing set, so the listener
   is given it here only once the client's blocking `connect` has completed
   the handshake: the connection waiting in the queue then reads 0 until
   accept sets it. */
static void test_tcp_nodelay(void) {
  char space[18];
  nish_array peer = {18, 18, space};
  const nish_str *loopback = nish_str_new("127.0.0.1", 9);
  for (int late = 0; late < 2; late++) {
    int32_t fd = nish_tcp_listen_flags(loopback, 0, 4, 0);
    assert(fd >= 0);
    int client = socket(AF_INET, SOCK_STREAM, 0);
    struct sockaddr_in to = {0};
    to.sin_family = AF_INET;
    to.sin_port = htons((uint16_t)nish_net_local_port(fd));
    to.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
    assert(client >= 0 && connect(client, (struct sockaddr *)&to, sizeof to) == 0);
    struct pollfd queued = {fd, POLLIN, 0};
    assert(poll(&queued, 1, 5000) == 1);
    int on = late;
    assert(setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &on, sizeof on) == 0);
    int32_t conn = nish_tcp_accept(fd, &peer);
    assert(conn >= 0);
    on = -1;
    socklen_t size = sizeof on;
    assert(getsockopt(conn, IPPROTO_TCP, TCP_NODELAY, &on, &size) == 0);
    expect_i64(on != 0, late, late ? "TCP_NODELAY set by accept from a listener given it after the handshake"
                                   : "no TCP_NODELAY from a listener without it");
    close(client);
    expect_i64(nish_net_close(conn), 0, "the connection closed");
    expect_i64(nish_net_close(fd), 0, "the listener closed");
  }
}

/* The UDP half of runtime-net.c: a socket bound to 127.0.0.1 sends to itself,
   and on Linux one segmented send comes back from one GRO receive whole, with
   its segment size and the ECN bits it was sent with. */
static void test_udp(void) {
  const nish_str *loopback = nish_str_new("127.0.0.1", 9);
  int32_t fd = nish_udp_bind(loopback, 0, 2);
#if defined(__linux__)
  assert(fd >= 0);
  assert((fcntl(fd, F_GETFD) & FD_CLOEXEC) != 0 && (fcntl(fd, F_GETFL) & O_NONBLOCK) != 0);
  char space[18];
  nish_array to = {18, 18, space};
  expect_i64(nish_net_address(&to, loopback, nish_net_local_port(fd)), 0, "the socket's own address");
  static char payload[3000];
  for (int i = 0; i < 3000; i++) payload[i] = (char)(i % 251);
  nish_array data = {3000, 3000, payload};
  static char into[4096];
  nish_array buf = {4096, 4096, into};
  char who[18];
  nish_array from = {18, 18, who};
  int32_t words[2] = {-1, -1};
  nish_array meta = {2, 2, (char *)words};
  expect_i64(nish_udp_recv_from(fd, &buf, 0, 4096, &from, &meta), -11, "a receive with nothing waiting");
  expect_i64(nish_udp_send_to(fd, &data, 0, 3000, &to, 1000, 2), 3000, "one segmented send");
  int32_t got = -11;
  for (int i = 0; i < 1000000 && got == -11; i++) got = nish_udp_recv_from(fd, &buf, 0, 4096, &from, &meta);
  expect_i64(got, 3000, "the three segments in one receive");
  expect_i64(words[0], 1000, "the segment size");
  expect_i64(words[1], 2, "the ECN bits");
  assert(memcmp(into, payload, 3000) == 0 && memcmp(who, space, 18) == 0);
  nish_array word = {1, 1, (char *)words};
  expect_i64(nish_udp_recv_from(fd, &buf, 0, 4096, &from, &word), -22, "a one-word meta");
  expect_i64(nish_udp_send_to(fd, &data, 0, 3, &to, 0, 4), -22, "ECN bits past 3");
  expect_i64(nish_udp_bind(loopback, 0, 4), -22, "steering without SO_REUSEPORT");
  expect_i64(nish_udp_bind(loopback, 0, 8), -22, "an unknown flag");
  expect_i64(nish_net_close(fd), 0, "the socket closed");
#else
  expect_i64(fd, -95, "UDP_GRO where there is none");
#endif
}

#if defined(__linux__)
#include <linux/audit.h>
#include <linux/filter.h>
#include <linux/seccomp.h>
#include <stddef.h>
#include <sys/prctl.h>
#include <sys/syscall.h>
/* runtime-net.c's define; a header older than the kernel may not name it. */
#define SO_ATTACH_REUSEPORT_CBPF_TEST 51

/* One datagram of `n` bytes from `from` to 127.0.0.1:`port`, and the index of
   the group socket in `group` that received it, or -1 if none did. */
static int steer_lands(int32_t from, int32_t port, const char *bytes, int n, const int32_t *group, int count) {
  char space[18];
  nish_array to = {18, 18, space};
  const nish_str *loopback = nish_str_new("127.0.0.1", 9);
  assert(nish_net_address(&to, loopback, port) == 0);
  nish_array data = {n, n, (char *)bytes};
  assert(nish_udp_send_to(from, &data, 0, n, &to, 0, 0) == n);
  static char into[64];
  nish_array buf = {64, 64, into};
  char who[18];
  nish_array peer = {18, 18, who};
  int32_t words[2];
  nish_array meta = {2, 2, (char *)words};
  for (int spin = 0; spin < 1000000; spin++) {
    for (int i = 0; i < count; i++) {
      if (nish_udp_recv_from(group[i], &buf, 0, 64, &peer, &meta) == n) return i;
    }
  }
  return -1;
}
#endif

/* WP39 G6: `udpBind` flag 4 (docs/h3-multicore.md §3.1, §7 rows 1 and 14).
   Three sockets steered as one group: a datagram whose DCID byte 0 is k
   reaches socket k, short header or long, a byte at or above 3 reaches
   socket byte mod 3, and a runt reaches socket 0. Every malformed flags word
   is -22, before any socket. A child whose seccomp filter refuses the attach
   gets -1 with no socket left bound, and the port binds again with flag 1. */
static void test_udp_steer(void) {
  const nish_str *loopback = nish_str_new("127.0.0.1", 9);
  int32_t steer3 = 1 | 4 | (3 << 8);
  expect_i64(nish_udp_bind(loopback, 0, 1 | 4 | (3 << 8) | (1 << 16)), -22, "a bit above the count");
  expect_i64(nish_udp_bind(loopback, 0, 8 | 1), -22, "bit 3");
  expect_i64(nish_udp_bind(loopback, 0, steer3 | 2), -22, "steering with GRO");
  expect_i64(nish_udp_bind(loopback, 0, 4 | (3 << 8)), -22, "steering without SO_REUSEPORT");
  expect_i64(nish_udp_bind(loopback, 0, 1 | 4), -22, "steering a group of 0");
  expect_i64(nish_udp_bind(loopback, 0, 1 | (3 << 8)), -22, "a count without steering");
  expect_i64(nish_udp_bind(loopback, 0, -1), -22, "a negative flags word");
#if defined(__linux__)
  int32_t group[3];
  group[0] = nish_udp_bind(loopback, 0, steer3);
  assert(group[0] >= 0);
  int32_t port = nish_net_local_port(group[0]);
  for (int i = 1; i < 3; i++) {
    group[i] = nish_udp_bind(loopback, port, steer3);
    assert(group[i] >= 0);
  }
  int32_t client = nish_udp_bind(loopback, 0, 0);
  assert(client >= 0);
  char shortpkt[20] = {0x40};
  char longpkt[20] = {(char)0xc0, 0, 0, 0, 1, 8};
  for (int k = 0; k < 3; k++) {
    shortpkt[1] = (char)k;
    expect_i64(steer_lands(client, port, shortpkt, 20, group, 3), k, "a short header names its socket");
    longpkt[6] = (char)k;
    expect_i64(steer_lands(client, port, longpkt, 20, group, 3), k, "a long header names its socket");
  }
  shortpkt[1] = (char)200;
  expect_i64(steer_lands(client, port, shortpkt, 20, group, 3), 200 % 3, "a byte above the count, mod 3");
  longpkt[6] = (char)7;
  expect_i64(steer_lands(client, port, longpkt, 20, group, 3), 7 % 3, "a long header above the count, mod 3");
  char runt[1] = {(char)0xc0};
  expect_i64(steer_lands(client, port, runt, 1, group, 3), 0, "a runt reaches socket 0");
  /* A second client: the address plays no part. */
  int32_t other = nish_udp_bind(loopback, 0, 0);
  assert(other >= 0);
  shortpkt[1] = 2;
  expect_i64(steer_lands(other, port, shortpkt, 20, group, 3), 2, "another address, the same socket");
  nish_net_close(other);
  nish_net_close(client);
  for (int i = 0; i < 3; i++) nish_net_close(group[i]);

  /* Row 14: the attach refused. The child's filter fails
     setsockopt(SO_ATTACH_REUSEPORT_CBPF) with EPERM and allows the rest. */
  int32_t free_port = 0;
  {
    int32_t probe = nish_udp_bind(loopback, 0, 1);
    assert(probe >= 0);
    free_port = nish_net_local_port(probe);
    nish_net_close(probe);
  }
  pid_t child = fork();
  assert(child >= 0);
  if (child == 0) {
    struct sock_filter deny[] = {
        BPF_STMT(BPF_LD | BPF_W | BPF_ABS, offsetof(struct seccomp_data, nr)),
        BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, __NR_setsockopt, 0, 3),
        BPF_STMT(BPF_LD | BPF_W | BPF_ABS, offsetof(struct seccomp_data, args[2])),
        BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, SO_ATTACH_REUSEPORT_CBPF_TEST, 0, 1),
        BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ERRNO | 1),
        BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ALLOW),
    };
    struct sock_fprog prog = {(unsigned short)(sizeof deny / sizeof deny[0]), deny};
    if (prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0) != 0 || prctl(PR_SET_SECCOMP, SECCOMP_MODE_FILTER, &prog) != 0) _exit(3);
    if (nish_udp_bind(loopback, free_port, steer3) != -1) _exit(4);
    int32_t again = nish_udp_bind(loopback, free_port, 1);
    if (again < 0) _exit(5);
    /* Nothing of the refused bind holds the port: a bind without
       SO_REUSEPORT beside `again` would clash only with `again`. */
    nish_net_close(again);
    if (nish_udp_bind(loopback, free_port, 0) < 0) _exit(6);
    _exit(0);
  }
  int status = 0;
  assert(waitpid(child, &status, 0) == child);
  expect_i64(WIFEXITED(status) ? WEXITSTATUS(status) : 100 + WTERMSIG(status), 0,
             "a refused attach answers -1 and leaves the port free");
#else
  expect_i64(nish_udp_bind(loopback, 0, 1 | 4 | (3 << 8)), -95, "steering where there is none");
#endif
}

#include <signal.h>
#include <sys/resource.h>
#include <sys/time.h>
#include <time.h>

/* A signal that interrupts a wait and does nothing else. */
static void poll_interrupt(int sig) { (void)sig; }

/* The readiness loop of runtime-net.c: what `net_loop_calls` and the
   Node-driven `net_loop_two` cannot reach. The loop descriptor is
   close-on-exec; a negative token comes back as it went in; one wait reports
   at most 256 descriptors (NISH_POLL_CHUNK) however long `ready` is, and the
   rest stay ready for the next; a `ready` shorter than 2 is -22; and a signal that interrupts a
   wait answers 0 at once rather than waiting out the timeout. */
static void test_poll(void) {
  int32_t loop = nish_poll_create();
  assert(loop >= 0);
  assert((fcntl(loop, F_GETFD) & FD_CLOEXEC) != 0);
  const nish_str *loopback = nish_str_new("127.0.0.1", 9);
  enum { MANY = 270, CHUNK = 256 };
  /* MANY sockets past a runner's soft descriptor limit (256 on macOS) would
     fail to open, not test the cap: lift the soft limit toward the hard one. */
  struct rlimit nofile;
  if (getrlimit(RLIMIT_NOFILE, &nofile) == 0 && nofile.rlim_cur < MANY + 64) {
    nofile.rlim_cur = nofile.rlim_max < MANY + 64 ? nofile.rlim_max : MANY + 64;
    setrlimit(RLIMIT_NOFILE, &nofile);
  }
  int32_t fds[MANY];
  for (int i = 0; i < MANY; i++) {
    fds[i] = nish_udp_bind(loopback, 0, 0);
    assert(fds[i] >= 0);
    expect_i64(nish_poll_add(loop, fds[i], 2, -1000 - i), 0, "a writable socket watched");
  }
  static int32_t pairs[600];
  nish_array ready = {600, 600, (char *)pairs};
  expect_i64(nish_poll_wait(loop, &ready, 0), CHUNK, "one wait reports at most 256");
  for (int i = 0; i < CHUNK; i++) {
    int32_t token = pairs[2 * i];
    assert(token <= -1000 && token > -1000 - MANY && pairs[2 * i + 1] == 2);
  }
  expect_i64(nish_poll_wait(loop, &ready, 0), CHUNK, "and they are still ready at the next");
  nish_array one = {1, 1, (char *)pairs};
  expect_i64(nish_poll_wait(loop, &one, 0), -22, "a ready array of one number");
  for (int i = 0; i < MANY; i++) {
    expect_i64(nish_poll_remove(loop, fds[i]), 0, "a socket no longer watched");
    nish_net_close(fds[i]);
  }

  /* A descriptor readable and writable at once is one pair, 3. A second add
     of it answers -17; Linux keeps the first token, and Darwin moves both of
     its filters to the token the second add gave (docs/LANGUAGE.md), so one
     wait never reports it under two. */
  int both[2];
  assert(socketpair(AF_UNIX, SOCK_STREAM, 0, both) == 0);
  assert(write(both[1], "x", 1) == 1);
  expect_i64(nish_poll_add(loop, both[0], 3, 9), 0, "a socket watched both ways");
  expect_i64(nish_poll_add(loop, both[0], 3, 1), -17, "a second add of it");
#if defined(__linux__)
  const int32_t kept = 9;
#else
  const int32_t kept = 1;
#endif
  expect_i64(nish_poll_wait(loop, &ready, 1000), 1, "ready both ways is one pair");
  expect_i64(pairs[0], kept, "under one token");
  expect_i64(pairs[1], 3, "readable and writable");
  expect_i64(nish_poll_remove(loop, both[0]), 0, "the pair no longer watched");
  close(both[0]);
  close(both[1]);

  /* One SIGALRM 20 ms from now, into a ten-second wait on nothing: 0, and
     long before the timeout. A finite timeout, so a signal that arrived
     before the wait began costs ten seconds and a failure, never a hang. */
  signal(SIGALRM, poll_interrupt);
  time_t started = time(NULL);
  struct itimerval once = {{0, 0}, {0, 20000}};
  assert(setitimer(ITIMER_REAL, &once, NULL) == 0);
  expect_i64(nish_poll_wait(loop, &ready, 10000), 0, "a wait a signal interrupts");
  assert(time(NULL) - started < 5);
  signal(SIGALRM, SIG_DFL);
  expect_i64(nish_net_close(loop), 0, "the loop closed");
}

/* ---- The security audit (docs/security/runtime.md) ---------------------
 * One check per finding the audit fixed and per property it pinned. Each
 * names its finding, and a failed one says what it saw rather than stopping
 * the run, so a run against the old runtime lists every finding at once; the
 * last line of `test_security` turns any failure into the assertion the rest
 * of this file uses. Everything a check would do to this process for good --
 * exit, allocate gigabytes, overwrite a file -- happens in a child. */
#include <dirent.h>
#include <stdlib.h>
#include <sys/stat.h>

/* POSIX, and declared by <unistd.h> only under a feature macro this file does
   not define: -std=c11 alone is strict ISO C. */
int ftruncate(int, off_t);
int symlink(const char *, const char *);

int32_t nish_read_bytes(const nish_str *, nish_array **);
nish_array *nish_readdir(const nish_str *);
_Bool nish_is_dir(const nish_str *);
_Bool nish_mkdir(const nish_str *);
nish_str *nish_getenv(const nish_str *);
nish_str *nish_realpath(const nish_str *);
int32_t nish_spawn(const nish_array *);
int32_t nish_spawn_to(const nish_array *, const nish_str *, const nish_str *);
int32_t nish_spawn_child(const nish_array *);
int32_t nish_kill(int32_t, int32_t);
nish_array *nish_wait_pid(int32_t, int32_t);
int64_t nish_total_memory(void);
double nish_stat_mtime(const nish_str *);
int32_t nish_random_fill(nish_array *);
void nish_wipe(nish_array *);
int64_t nish_lstat_owner_mode(const nish_str *);
int64_t nish_euid(void);
_Bool nish_is_executable(const nish_str *);

#include <sys/mman.h>

/* The longest string or array the runtime may make, and a size every page
   size divides (4 KiB on Linux x86-64, 16 KiB on Darwin arm64, 64 KiB on some
   arm64 Linux). */
#define SEC_MAX 2147483647u
#define SEC_PAGE 65536u

/* Address space for the checks at exactly SEC_MAX, which must get past each
   limit without two gigabytes ever being resident. A sparse file is mapped
   whole with no access, private, so nothing is committed and nothing is
   written back: 4 GiB of address space in two halves, each of one
   read-write page followed by pages that fault. The first half's page holds
   a string header whose bytes start in the faulting pages; the second half
   is where the check points the arena. A fault in a child that has got past
   the limit lands in `sec_fault`, which answers 42 if the arena handed out
   exactly the block that length needs. */
#define SEC_HALF ((uint64_t)SEC_MAX + 1 + 2 * SEC_PAGE)
static char *sec_space;
static uint64_t sec_fault_off;

static void sec_fault(int sig) {
  (void)sig;
  _exit(nish_arena.off == sec_fault_off ? 42 : 43);
}

static int sec_reserve(const char *path) {
  int fd = open(path, O_RDWR | O_CREAT | O_TRUNC, 0644);
  int ok = fd >= 0 && ftruncate(fd, (off_t)(2 * SEC_HALF)) == 0;
  if (ok) sec_space = mmap(NULL, 2 * SEC_HALF, PROT_NONE, MAP_PRIVATE, fd, 0);
  if (fd >= 0) close(fd);
  unlink(path);
  return ok && sec_space != MAP_FAILED && mprotect(sec_space, SEC_PAGE, PROT_READ | PROT_WRITE) == 0 &&
         mprotect(sec_space + SEC_HALF, SEC_PAGE, PROT_READ | PROT_WRITE) == 0;
}

/* In a child: the arena is the second half from `at` bytes in, and a fault is
   `sec_fault`'s to answer. */
static void sec_arena_at(uint64_t at, uint64_t fault_off) {
  nish_arena.buf = sec_space + SEC_HALF + at;
  nish_arena.off = 0;
  nish_arena.cap = SEC_HALF - at;
  nish_arena.chunks = NULL;
  sec_fault_off = fault_off;
  signal(SIGSEGV, sec_fault);
#ifdef SIGBUS
  signal(SIGBUS, sec_fault);
#endif
}

static int sec_failed;

static void sec_check(int ok, const char *finding, const char *what) {
  if (!ok) {
    fprintf(stderr, "runtime_test: %s: %s\n", finding, what);
    sec_failed++;
  }
}

/* The status a child left: its exit code, 128 + n for signal n. */
static int sec_status(pid_t child) {
  int status = 0;
  waitpid(child, &status, 0);
  return WIFSIGNALED(status) ? 128 + WTERMSIG(status) : WEXITSTATUS(status);
}

static int sec_file_is(const char *path, const char *want) {
  nish_str *got = NULL;
  return nish_read_file(lit(path), &got) == 0 && got->len == strlen(want) && memcmp(got->data, want, got->len) == 0;
}

/* `strcmp`, counted while `sec_counting` is set. The definition here is the
   one the link resolves runtime-os.c's calls to, which is the only way to see
   how many compares `nish_readdir` makes without a hook in the runtime. */
static int sec_counting;
static uint64_t sec_compares;
int strcmp(const char *a, const char *b) {
  if (sec_counting) sec_compares++;
  const unsigned char *p = (const unsigned char *)a, *q = (const unsigned char *)b;
  while (*p && *p == *q) p++, q++;
  return *p - *q;
}

/* A few kilobytes of stack set to 0xA5, so that whatever the next call leaves
   unwritten in its frame reads back as that and not as a lucky zero. */
static void sec_dirty_stack(void) {
  volatile unsigned char junk[8192];
  for (size_t i = 0; i < sizeof junk; i++) junk[i] = 0xA5;
}

/* RT-10 to RT-13 each need a system call to misbehave on cue: a write that
   takes only part of what it was given, a call that a signal interrupts
   before it moves a byte, a second thread that makes the signal pipe first.
   None of those can be made to happen on time from outside the process, so,
   as with `strcmp` above, the definitions below are the ones the link
   resolves the runtime's calls to. Until a check arms them they do the real
   work through a neighbouring call (`writev`, `lseek` and `read`, `pipe` and
   `fcntl`), so the rest of this file sees the system calls it always did. */
#include <errno.h>
#include <sys/uio.h>

void nish_write(const nish_str *, int32_t, _Bool);
__attribute__((noreturn)) void nish_panic_overflow(uint32_t);

static size_t sec_write_max;   /* nonzero: no write takes more bytes than this */
static int sec_write_eintr;    /* writes left to fail with EINTR */
static int sec_pread_eintr;    /* preads left to fail with EINTR */
static int *sec_write_calls;   /* when set, counts every write, across a fork */
static int sec_watch;          /* record the descriptor flags of each call */
static int sec_cloexec = -1;   /* FD_CLOEXEC of the last descriptor recorded */

ssize_t write(int fd, const void *buf, size_t n) {
  if (sec_write_calls) ++*sec_write_calls;
  if (sec_watch) sec_cloexec = fcntl(fd, F_GETFD) & FD_CLOEXEC;
  if (sec_write_eintr > 0) {
    sec_write_eintr--;
    errno = EINTR;
    return -1;
  }
  struct iovec v = {(void *)buf, sec_write_max && n > sec_write_max ? sec_write_max : n};
  return writev(fd, &v, 1);
}

ssize_t pread(int fd, void *buf, size_t n, off_t at) {
  if (sec_watch) sec_cloexec = fcntl(fd, F_GETFD) & FD_CLOEXEC;
  if (sec_pread_eintr > 0) {
    sec_pread_eintr--;
    errno = EINTR;
    return -1;
  }
  return lseek(fd, at, SEEK_SET) < 0 ? -1 : read(fd, buf, n);
}

/* RT-10: armed, the next `pipe2` lets a whole other first `signalFd()` run
   to completion before it returns, which is the interleaving two threads
   reach only by luck. Linux only, because that is where the runtime makes the
   pipe with `pipe2`. */
#ifdef __linux__
#ifndef O_CLOEXEC
#define O_CLOEXEC 02000000 /* <fcntl.h> spells it only above strict C11 */
#endif
static int sec_race;          /* armed for the next pipe2 */
static int sec_race_pipe[2];  /* the ends the interrupted call made */
static int32_t sec_race_first; /* what the call that ran in between answered */
int pipe2(int p[2], int flags) {
  if (pipe(p) != 0) return -1;
  for (int i = 0; i < 2; i++) {
    if (flags & O_CLOEXEC) fcntl(p[i], F_SETFD, FD_CLOEXEC);
    if (flags & O_NONBLOCK) fcntl(p[i], F_SETFL, O_NONBLOCK);
  }
  if (sec_race) {
    sec_race = 0;
    sec_race_pipe[0] = p[0];
    sec_race_pipe[1] = p[1];
    sec_race_first = nish_signal_fd();
  }
  return 0;
}
#endif

static int32_t sec_recv_from(int fd, nish_array *from) {
  static char into[16];
  nish_array buf = {16, 16, into};
  int32_t words[2];
  nish_array meta = {2, 2, (char *)words};
  return nish_udp_recv_from(fd, &buf, 0, 16, from, &meta);
}

#ifdef NISH_THREADS
static int64_t sec_par_calls;
static void sec_par_body(int64_t lo, int64_t hi, void *ctx) {
  (void)lo;
  (void)hi;
  (void)ctx;
  PAR_LOCK();
  sec_par_calls++;
  PAR_UNLOCK();
}
#endif

/* `secureZero(bytes)` (#385). The stores `nish_wipe` makes are only worth
   anything where a plain `memset` would be dropped: the buffer's life ends
   straight after the wipe, and the optimiser can see both. That needs the
   runtime's body in view, which is what `-flto` -- the way every program is
   linked -- gives it, and this file is linked without it. So a probe is built
   here the way `--link` builds, `-O2 -flto` over the runtime's sources, and
   run three ways. A key is written to a fresh block, used, wiped, and freed,
   and the block's bytes past the 16 the allocator writes its own list into
   are read back through a pointer the optimiser cannot follow:

     - with no wipe, the key is still there: the path can see a secret;
     - with a `memset` wipe in another translation unit, the key is still
       there: LTO inlined the wipe and dropped it as a store before `free`;
     - with `nish_wipe`, nothing is left.

   The first two are what give the third its meaning; if either reads zeros,
   the probe has stopped being able to see a dropped wipe (an allocator that
   clears what it frees, as Darwin's does, is one way), and that is said
   rather than passed. Built once, in the default configuration: the probe
   does not depend on `-DNISH_THREADS`. */
#ifndef NISH_THREADS
static const char wipe_probe[] =
    "#include <stdlib.h>\n"
    "#include <string.h>\n"
    "#include \"nish.h\"\n"
    "void naive_wipe(nish_array *bytes);\n"
    "static unsigned char *volatile seen;\n"
    "__attribute__((noinline)) static void seal(char how) {\n"
    "  unsigned char *key = malloc(64);\n"
    "  if (!key) exit(99);\n"
    "  for (int i = 0; i < 64; i++) key[i] = (unsigned char)(0xA5 ^ i);\n"
    "  __asm__ __volatile__(\"\" : : \"r\"(key) : \"memory\"); /* the key is used */\n"
    "  seen = key;\n"
    "  nish_array a = {64, 64, (char *)key};\n"
    "  if (how == 'm') naive_wipe(&a);\n"
    "  if (how == 'w') nish_wipe(&a);\n"
    "  free(key);\n"
    "}\n"
    "int main(int argc, char **argv) {\n"
    "  seal(argc > 1 ? argv[1][0] : 'n');\n"
    "  volatile unsigned char *p = seen;\n"
    "  int left = 0;\n"
    "  for (int i = 16; i < 64; i++) left += p[i] != 0;\n"
    "  return left;\n"
    "}\n";
static const char wipe_naive[] =
    "#include <string.h>\n"
    "#include \"nish.h\"\n"
    "void naive_wipe(nish_array *bytes) { memset(bytes->data, 0, bytes->len); }\n";

static int wipe_write(const char *path, const char *text) {
  FILE *f = fopen(path, "w");
  int ok = f != NULL && fputs(text, f) >= 0;
  return f != NULL && fclose(f) == 0 && ok;
}

/* The probe's answer for one way of running it: how many of its 48 bytes
   still hold the key. */
static int32_t wipe_run(const char *how) {
  nish_str *argv[2] = {lit("build/test/rt_wipe/probe"), lit(how)};
  nish_array args = {2, 2, (char *)argv};
  return nish_spawn(&args);
}
#endif

static int wipe_failed;

/* WP34 N12's `spawn`, `kill` and `waitPid` (docs/security/runtime.md, RT-19):
   `kill` refuses a group, every process and a signal outside the four, before
   any reaches `kill(2)`; `waitPid` refuses a group and an unknown flag; and a
   child started without waiting is signalled and reaped with spawnSync's
   status convention. */
static void expect_wait(int32_t pid, int32_t flags, int32_t want0, int32_t want1, const char *what) {
  const int32_t *w = (const int32_t *)nish_wait_pid(pid, flags)->data;
  expect_i64(w[0], want0, what);
  expect_i64(w[1], want1, what);
}

static void test_process(void) {
  expect_i64(nish_kill(0, 0), -22, "kill of pid 0, the caller's process group");
  expect_i64(nish_kill(-1, 15), -22, "kill of pid -1, every process");
  expect_i64(nish_kill(-getpid(), 15), -22, "kill of a negative pid, a process group");
  expect_i64(nish_kill(getpid(), 1), -22, "kill with SIGHUP, outside the four");
  expect_i64(nish_kill(getpid(), 0), 0, "kill with 0 of this process");
  expect_wait(0, 0, -22, 0, "waitPid of pid 0, a process group");
  expect_wait(-2, 0, -22, 0, "waitPid of pid -2, a process group");
  expect_wait(-1, 2, -22, 0, "waitPid with a flag other than WNOHANG");
  expect_wait(-1, 1, -10, 0, "waitPid with no child");

  nish_str *argv[2] = {lit("sleep"), lit("30")};
  nish_array args = {2, 2, (char *)argv};
  int32_t child = nish_spawn_child(&args);
  assert(child > 0);
  expect_wait(child, 1, 0, 0, "a WNOHANG wait while the child sleeps");
  expect_i64(nish_kill(child, 15), 0, "SIGTERM to the child");
  expect_wait(child, 0, child, 128 + 15, "the child reaped, 128 + SIGTERM");
  expect_wait(-1, 1, -10, 0, "and then no child is left");
  nish_array empty = {0, 0, NULL};
  expect_i64(nish_spawn_child(&empty), -22, "spawn of an empty argv");
  assert(nish_total_memory() > 0);
}

static void wipe_check(int ok, const char *what) {
  if (!ok) {
    fprintf(stderr, "runtime_test: secureZero: %s\n", what);
    wipe_failed++;
  }
}

static void test_wipe(void) {
  /* The call itself: every byte of `len`, and not one past it. */
  unsigned char key[40];
  memset(key, 0xA5, sizeof key);
  nish_array a = {37, 37, (char *)key};
  nish_wipe(&a);
  int cleared = 1;
  for (int i = 0; i < 37; i++) cleared &= key[i] == 0;
  wipe_check(cleared, "a byte inside the array was left");
  wipe_check(key[37] == 0xA5 && key[38] == 0xA5 && key[39] == 0xA5, "a byte past the array was written");
  nish_array empty = {0, 0, NULL};
  nish_wipe(&empty); /* touches nothing, so a null `data` is fine */

#ifndef NISH_THREADS
  mkdir("build", 0777);
  mkdir("build/test", 0777);
  mkdir("build/test/rt_wipe", 0777);
  wipe_check(wipe_write("build/test/rt_wipe/probe.c", wipe_probe) &&
                 wipe_write("build/test/rt_wipe/naive.c", wipe_naive),
             "could not write the probe");
  nish_str *cc[] = {
      lit("clang"), lit("-O2"), lit("-flto"),
#ifdef __linux__
      lit("-fuse-ld=lld"),
#endif
      lit("-Iruntime"), lit("build/test/rt_wipe/probe.c"), lit("build/test/rt_wipe/naive.c"),
      lit("runtime/runtime.c"), lit("runtime/runtime-os.c"), lit("runtime/runtime-parallel.c"),
      lit("runtime/runtime-host.c"), lit("runtime/runtime-net.c"), lit("-lm"), lit("-o"),
      lit("build/test/rt_wipe/probe"),
  };
  nish_array cc_args = {sizeof cc / sizeof cc[0], sizeof cc / sizeof cc[0], (char *)cc};
  int32_t built = nish_spawn(&cc_args);
  wipe_check(built == 0, "the probe did not build with clang -O2 -flto");
  if (built == 0) {
    int32_t none = wipe_run("none");
    int32_t naive = wipe_run("memset");
    int32_t wiped = wipe_run("wipe");
    if (none != 48 || naive != 48) {
      fprintf(stderr,
              "runtime_test: secureZero: the probe cannot see a dropped wipe here "
              "(%d and %d of 48 bytes left with no wipe and with a memset one)\n",
              none, naive);
#ifdef __linux__
      wipe_failed++;
#endif
    }
    wipe_check(wiped == 0, "nish_wipe's stores did not survive -O2 -flto: the key is still in the freed block");
  }
#endif
  if (wipe_failed) {
    fprintf(stderr, "runtime_test: %d secureZero check(s) failed\n", wipe_failed);
  }
  assert(wipe_failed == 0);
}

static void test_security(void) {
  const char *dir = "build/test/rt_sec";
  char path[256];
  mkdir("build", 0777);
  mkdir("build/test", 0777);
  mkdir(dir, 0777);

  /* RT-1: a file of 2^31 bytes (sparse, so it costs no disk) is unreadable:
     EFBIG from readBytesSync and from readFileSync. Under i32 mode
     its length would read back as -2^31. */
  snprintf(path, sizeof path, "%s/big.bin", dir);
  int big = open(path, O_WRONLY | O_CREAT | O_TRUNC, 0644);
  sec_check(big >= 0 && ftruncate(big, 2147483648LL) == 0, "RT-1", "a sparse 2^31-byte file could not be made");
  close(big);
  pid_t child = fork();
  if (child == 0) {
    nish_array *bytes = NULL;
    _exit(nish_read_bytes(lit(path), &bytes) == EFBIG && bytes == NULL ? 0 : 3);
  }
  sec_check(sec_status(child) == 0, "RT-1", "readBytesSync of a 2^31-byte file was not EFBIG");
  nish_str *unread = NULL;
  sec_check(nish_read_file(lit(path), &unread) == EFBIG, "RT-1", "readFileSync of a 2^31-byte file was not EFBIG");
  unlink(path);

  /* RT-2: no string past 2^31 - 1 bytes. The header says 2^31 - 1 and the
     bytes behind it are eight, so the old concatenation copied two gigabytes
     out of this file's static data; the check is made before anything is
     read. A small concatenation is the strings block's, in main. */
  static struct { uint64_t len; char data[8]; } longest = {2147483647u, ""};
  child = fork();
  if (child == 0) {
    close(2);
    nish_str_concat((const nish_str *)&longest, lit("x"));
    _exit(3);
  }
  sec_check(sec_status(child) == 1, "RT-2", "a + b past 2^31 - 1 bytes was not refused");

  /* RT-7 (native half): the host entry refuses a length an array cannot have,
     before `len * elem_size` can wrap: 2^61 eight-byte elements wrapped to an
     empty block behind a header claiming 2^61. */
  uint64_t lengths[2] = {2147483648u, (uint64_t)1 << 61};
  for (int i = 0; i < 2; i++) {
    child = fork();
    if (child == 0) {
      close(2);
      nish_alloc_array(8, lengths[i]);
      _exit(3);
    }
    sec_check(sec_status(child) == 1, "RT-7", "nish_alloc_array of a length past 2^31 - 1 was not refused");
  }

  /* RT-1, RT-2 and RT-7 at exactly 2^31 - 1, which each must still allow:
     the checks above would pass against a limit one too low. Each child
     points its arena at `sec_space`, so getting past the limit costs address
     space and not memory. */
  snprintf(path, sizeof path, "%s/space.bin", dir);
  sec_check(sec_reserve(path), "RT-1", "4 GiB of address space could not be reserved");

  /* A u8[] of 2^31 - 1 elements from the host entry: the header in the
     read-write page, the elements never touched. */
  child = fork();
  if (child == 0) {
    close(2);
    sec_arena_at(0, 0);
    nish_array *a = nish_alloc_array(1, SEC_MAX);
    _exit(a->len == SEC_MAX && a->cap == SEC_MAX && a->data == sec_space + SEC_HALF + 24 ? 0 : 3);
  }
  sec_check(sec_status(child) == 0, "RT-7", "nish_alloc_array of exactly 2^31 - 1 elements was refused");

  /* `a + b` of exactly 2^31 - 1 bytes: `a` is 2^31 - 2 bytes that start in
     the faulting pages of the first half, so the copy faults on its first
     read, after the limit and with the whole result allocated. */
  child = fork();
  if (child == 0) {
    close(2);
    nish_str *x = lit("x");
    nish_str *a = (nish_str *)(sec_space + SEC_PAGE - 8);
    a->len = SEC_MAX - 1;
    sec_arena_at(0, 8 + (uint64_t)SEC_MAX + 1);
    nish_str_concat(a, x);
    _exit(3);
  }
  sec_check(sec_status(child) == 42, "RT-2", "a + b of exactly 2^31 - 1 bytes was refused");

  /* A file of exactly 2^31 - 1 bytes, sparse. The arena starts eight bytes
     short of the faulting pages, so the header is written and `pread`
     answers EFAULT without a byte: after the limit, with the whole block
     allocated. Refused at the limit, the reader answers EFBIG instead. */
  snprintf(path, sizeof path, "%s/longest.bin", dir);
  big = open(path, O_WRONLY | O_CREAT | O_TRUNC, 0644);
  sec_check(big >= 0 && ftruncate(big, SEC_MAX) == 0, "RT-1", "a sparse (2^31 - 1)-byte file could not be made");
  close(big);
  child = fork();
  if (child == 0) {
    close(2);
    nish_str *name = lit(path);
    sec_arena_at(SEC_PAGE - 8, 8 + (uint64_t)SEC_MAX + 1);
    nish_str *got;
    _exit(nish_read_file(name, &got) == EFAULT ? 0 : 3);
  }
  sec_check(sec_status(child) == 0, "RT-1", "readFileSync of exactly 2^31 - 1 bytes was refused");
  unlink(path);
  munmap(sec_space, 2 * SEC_HALF);

  /* RT-3: a NUL inside a path, a name or an argument is refused, never cut
     short at: every one of these names something real before its NUL. */
  snprintf(path, sizeof path, "%s/real.txt", dir);
  nish_write_file(lit(path), lit("real"));
  size_t n = strlen(path);
  memcpy(path + n, "\0.png", 6);
  nish_str *nul = nish_str_new(path, n + 5);
  nish_array *nul_bytes = NULL;
  sec_check(nish_read_bytes(nul, &nul_bytes) != 0 && nul_bytes == NULL, "RT-3", "readBytesSync read the file before the NUL");
  sec_check(isnan(nish_stat_mtime(nul)), "RT-3", "statMtimeSync answered for the file before the NUL");
  nish_str *nul_dir = nish_str_new("build\0x", 7);
  sec_check(!nish_is_dir(nul_dir), "RT-3", "isDirectorySync answered for the directory before the NUL");
  sec_check(!nish_mkdir(nul_dir), "RT-3", "mkdirSync answered for the directory before the NUL");
  sec_check(nish_readdir(nul_dir) == NULL, "RT-3", "readdirSync listed the directory before the NUL");
  sec_check(nish_realpath(nul_dir) == NULL, "RT-3", "realpathSync resolved the path before the NUL");
  sec_check(nish_getenv(nish_str_new("PATH\0X", 6)) == NULL, "RT-3", "getenv read the variable before the NUL");
  nish_str *true_nul = nish_str_new("true\0x", 6);
  nish_array argv1 = {1, 1, (char *)&true_nul};
  sec_check(nish_spawn(&argv1) == -1, "RT-3", "spawnSync ran the command before the NUL");
  nish_str *args[2] = {lit("true"), nish_str_new("a\0b", 3)};
  nish_array argv2 = {2, 2, (char *)args};
  sec_check(nish_spawn(&argv2) == -1, "RT-3", "spawnSync ran an argument cut at its NUL");
  nish_str *true_only = lit("true");
  nish_array argv3 = {1, 1, (char *)&true_only};
  snprintf(path, sizeof path, "%s/captured", dir);
  unlink(path);
  n = strlen(path);
  memcpy(path + n, "\0.log", 6);
  sec_check(nish_spawn_to(&argv3, nish_str_new(path, n + 5), lit("")) == -1, "RT-3",
            "spawnSyncTo wrote stdout to the path before the NUL");
  sec_check(access(path, F_OK) != 0, "RT-3", "spawnSyncTo created the file before the NUL");
  sec_check(nish_write_file(nish_str_new(path, n + 5), lit("written")) == ENOENT && access(path, F_OK) != 0, "RT-3",
            "writeFileSync wrote the file before the NUL");
  sec_check(nish_append_file(nish_str_new(path, n + 5), lit("written")) == ENOENT && access(path, F_OK) != 0, "RT-3",
            "appendFileSync wrote the file before the NUL");
  sec_check(nish_read_file(nul, &unread) == ENOENT, "RT-3", "readFileSync read the file before the NUL");
  sec_check(nish_spawn(&argv3) == 0, "RT-3", "spawnSync of a plain `true` stopped working");
  sec_check(nish_lstat_owner_mode(nul) == -1 && !nish_is_executable(nish_str_new("/bin/sh\0x", 9)), "RT-3",
            "the RT-9 primitives answered for the path before the NUL");

  /* RT-4: a symbolic link as the last component is refused by both writers and
     by spawnSyncTo, and the file it names keeps its bytes. A link to a
     directory on the way is still followed. */
  char target[256], link_path[256];
  snprintf(target, sizeof target, "%s/target.txt", dir);
  snprintf(link_path, sizeof link_path, "%s/planted.ll", dir);
  nish_write_file(lit(target), lit("keep"));
  unlink(link_path);
  sec_check(symlink("target.txt", link_path) == 0, "RT-4", "the symbolic link could not be made");
  sec_check(nish_write_file(lit(link_path), lit("overwritten")) == ELOOP, "RT-4", "writeFileSync followed a link");
  sec_check(nish_append_file(lit(link_path), lit(" and more")) == ELOOP, "RT-4", "appendFileSync followed a link");
  sec_check(nish_spawn_to(&argv3, lit(link_path), lit("")) == -1, "RT-4", "spawnSyncTo opened stdout through a link");
  sec_check(sec_file_is(target, "keep"), "RT-4", "the file behind the link was changed");
  sec_check(sec_file_is(link_path, "keep"), "RT-4", "reading through a link stopped working");
  snprintf(link_path, sizeof link_path, "%s/via", dir);
  unlink(link_path);
  sec_check(symlink(".", link_path) == 0, "RT-4", "the directory link could not be made");
  snprintf(path, sizeof path, "%s/via/through.txt", dir);
  nish_write_file(lit(path), lit("through"));
  snprintf(path, sizeof path, "%s/through.txt", dir);
  sec_check(sec_file_is(path, "through"), "RT-4", "a write through a linked directory did not land");

  /* RT-9: `lstat` answers for the link itself, owned by this user. */
  int64_t om = nish_lstat_owner_mode(lit(link_path));
  sec_check(om != -1 && S_ISLNK((mode_t)(om & 0xffffffff)) && (om >> 32) == nish_euid(), "RT-9",
            "nish_lstat_owner_mode did not describe the link");
  sec_check(nish_lstat_owner_mode(lit("build/test/rt_sec/missing")) == -1, "RT-9", "a missing path was not -1");
  sec_check(nish_is_executable(lit("/bin/sh")) && !nish_is_executable(lit(target)), "RT-9",
            "nish_is_executable gave the wrong answer");

  /* Creation modes, pinned: 0644 for a written file and a captured stream,
     0777 for a directory, both under the umask, as Node's defaults are or
     tighter. */
  mode_t old_mask = umask(022);
  snprintf(path, sizeof path, "%s/mode.txt", dir);
  unlink(path);
  nish_write_file(lit(path), lit("m"));
  struct stat st;
  sec_check(stat(path, &st) == 0 && (st.st_mode & 0777) == 0644, "modes", "writeFileSync did not create 0644");
  unlink(path);
  sec_check(nish_spawn_to(&argv3, lit(path), lit("")) == 0 && stat(path, &st) == 0 && (st.st_mode & 0777) == 0644,
            "modes", "spawnSyncTo did not create 0644");
  snprintf(path, sizeof path, "%s/sub", dir);
  rmdir(path);
  sec_check(nish_mkdir(lit(path)) && stat(path, &st) == 0 && (st.st_mode & 0777) == 0755, "modes",
            "mkdirSync did not create 0777 & ~umask");
  umask(old_mask);

  /* RT-5: listing 3,000 names takes at most 2 n (log2 n + 1) compares, under
     78,000 (60,266 measured), where the insertion sort took n^2 / 4, 2,229,361
     measured, for names in no order. The names are made in a scrambled order so that no file system's
     own order happens to be sorted. */
  enum { NAMES = 3000 };
  snprintf(path, sizeof path, "%s/many", dir);
  mkdir(path, 0777);
  for (int i = 0; i < NAMES; i++) {
    snprintf(path, sizeof path, "%s/many/f%05d", dir, (i * 7919) % NAMES);
    close(open(path, O_WRONLY | O_CREAT, 0644));
  }
  snprintf(path, sizeof path, "%s/many", dir);
  sec_compares = 0;
  sec_counting = 1;
  nish_array *names = nish_readdir(lit(path));
  sec_counting = 0;
  sec_check(names != NULL && names->len == NAMES, "RT-5", "readdirSync did not list every name");
  int sorted = names != NULL;
  for (uint64_t i = 0; sorted && i < names->len; i++) {
    char want[8];
    snprintf(want, sizeof want, "f%05d", (int)i);
    sorted = strcmp(((nish_str **)names->data)[i]->data, want) == 0;
  }
  sec_check(sorted, "RT-5", "readdirSync is not sorted by bytes");
  if (sec_compares > 2 * NAMES * 13) {
    fprintf(stderr, "runtime_test: RT-5: %llu compares to sort %d names\n", (unsigned long long)sec_compares, NAMES);
    sec_failed++;
  }
  for (int i = 0; i < NAMES; i++) {
    snprintf(path, sizeof path, "%s/many/f%05d", dir, i);
    unlink(path);
  }
  for (uint64_t k = 0; k < 4; k++) {
    /* The edges of the heap: no name, one, two and three. */
    snprintf(path, sizeof path, "%s/few", dir);
    mkdir(path, 0777);
    for (uint64_t i = 0; i < k; i++) {
      snprintf(path, sizeof path, "%s/few/%c", dir, (char)('c' - i));
      close(open(path, O_WRONLY | O_CREAT, 0644));
    }
    snprintf(path, sizeof path, "%s/few", dir);
    names = nish_readdir(lit(path));
    int ok = names != NULL && names->len == k;
    for (uint64_t i = 0; ok && i < k; i++) ok = ((nish_str **)names->data)[i]->data[0] == (char)('c' - k + 1 + i);
    sec_check(ok, "RT-5", "a listing of three names or fewer is not sorted");
    for (uint64_t i = 0; i < k; i++) {
      snprintf(path, sizeof path, "%s/few/%c", dir, (char)('c' - i));
      unlink(path);
    }
  }

  /* RT-6: a receive on a socket that reports no sender (here a Unix datagram
     pair) writes eighteen zeros, not the stack bytes the address was never
     given. */
  int pair[2];
  sec_check(socketpair(AF_UNIX, SOCK_DGRAM, 0, pair) == 0, "RT-6", "no socket pair");
  sec_check(write(pair[1], "hi", 2) == 2, "RT-6", "the datagram was not sent");
  unsigned char who[18];
  memset(who, 0xEE, sizeof who);
  nish_array from = {18, 18, (char *)who};
  sec_dirty_stack();
  int32_t got = sec_recv_from(pair[0], &from);
  static const unsigned char zeros[18];
  sec_check(got == 2, "RT-6", "the datagram was not received");
  sec_check(memcmp(who, zeros, sizeof who) == 0, "RT-6", "the sender's address is not all zeros");
  close(pair[0]);
  close(pair[1]);

  /* `crypto.getRandomValues`, pinned: the limit is 65,536 bytes, a call at
     the limit fills every byte and answers 0 (a zero run of 64 bytes from the
     kernel's CSPRNG is not going to happen), and one past it answers 22
     (`EINVAL`) without writing a byte. */
  static unsigned char entropy[65537];
  nish_array pool = {65536, 65536, (char *)entropy};
  sec_check(nish_random_fill(&pool) == 0, "entropy", "getRandomValues of 65,536 bytes did not answer 0");
  int zero_run = 0, longest_run = 0;
  for (int i = 0; i < 65536; i++) {
    zero_run = entropy[i] ? 0 : zero_run + 1;
    if (zero_run > longest_run) longest_run = zero_run;
  }
  sec_check(longest_run < 64, "entropy", "getRandomValues left a run of zeros");
  memset(entropy, 0, sizeof entropy);
  pool.len = 65537;
  sec_check(nish_random_fill(&pool) == 22, "entropy", "getRandomValues of 65,537 bytes did not answer 22");
  int untouched = 1;
  for (int i = 0; i < 65537; i++) untouched = untouched && entropy[i] == 0;
  sec_check(untouched, "entropy", "getRandomValues of 65,537 bytes wrote a byte");

  /* The number formatters' buffers, pinned at their widest: 25 bytes for a
     double, 20 digits and a sign for an i64. */
  expect_f64(-1.7976931348623157e308, "-1.7976931348623157e+308");
  expect_f64(-2.2250738585072014e-308, "-2.2250738585072014e-308");
  expect_f64(-0.0000012345678901234567, "-0.0000012345678901234567");
  expect_f64(-123456789012345680000.0, "-123456789012345680000");
  expect_f64(-1.2345678901234567e21, "-1.2345678901234568e+21");

  /* RT-11: a write that takes three bytes at a time still delivers the
     whole line. One `write` that ignored the count sent "hel" and the
     newline. */
  int out[2];
  sec_check(pipe(out) == 0, "RT-11", "the pipe could not be made");
  sec_write_max = 3;
  nish_write(lit("hello, world"), out[1], 1);
  sec_write_max = 0;
  close(out[1]);
  char line[64];
  ssize_t have = 0, n_read;
  while ((n_read = read(out[0], line + have, sizeof line - (size_t)have)) > 0) have += n_read;
  close(out[0]);
  sec_check(have == 13 && memcmp(line, "hello, world\n", 13) == 0, "RT-11", "console.log lost the rest of a short write");

  /* RT-11, revised (#611): a write that a signal interrupts before it moves a
     byte is retried, so a panic's message is not cut off by a handler a C host
     installed without `SA_RESTART`. The loop stopped there and sent nothing. */
  sec_check(pipe(out) == 0, "RT-11", "the pipe could not be made");
  sec_write_eintr = 1;
  sec_write_max = 4;
  nish_write(lit("interrupted"), out[1], 1);
  sec_write_max = 0;
  close(out[1]);
  have = 0;
  while ((n_read = read(out[0], line + have, sizeof line - (size_t)have)) > 0) have += n_read;
  close(out[0]);
  sec_check(sec_write_eintr == 0 && have == 12 && memcmp(line, "interrupted\n", 12) == 0, "RT-11",
            "nish_write took an interrupted write for a failure");

  /* An empty message is a line of one byte, its newline, retried the same
     way. */
  sec_check(pipe(out) == 0, "RT-11", "the pipe could not be made");
  sec_write_eintr = 1;
  nish_write(lit(""), out[1], 1);
  close(out[1]);
  have = 0;
  while ((n_read = read(out[0], line + have, sizeof line - (size_t)have)) > 0) have += n_read;
  close(out[0]);
  sec_check(sec_write_eintr == 0 && have == 1 && line[0] == '\n', "RT-11", "nish_write lost an interrupted newline");

  /* RT-11, revised (#1904): a line of at most 4,096 bytes, newline included,
     is one write, so another process on the same pipe cannot put its text
     between the two. The longest such line, and an empty one. */
  static struct { uint64_t len; char data[4096]; } text;
  static char long_line[4200];
  memset(text.data, 'x', sizeof text.data);
  for (int i = 0; i < 2; i++) {
    text.len = i == 0 ? 4095 : 0;
    sec_check(pipe(out) == 0, "RT-11", "the pipe could not be made");
    int calls = 0;
    sec_write_calls = &calls;
    nish_write((const nish_str *)&text, out[1], 1);
    sec_write_calls = NULL;
    close(out[1]);
    have = 0;
    while ((n_read = read(out[0], long_line + have, sizeof long_line - (size_t)have)) > 0) have += n_read;
    close(out[0]);
    sec_check(calls == 1, "RT-11", "a line of at most 4,096 bytes took more than one write");
    sec_check(have == (ssize_t)text.len + 1 && memcmp(long_line, text.data, text.len) == 0 && long_line[text.len] == '\n',
              "RT-11", "a line of at most 4,096 bytes did not arrive whole");
  }

  /* One byte longer and the text goes out from the string, its newline after
     it. Neither is lost, to a short write or to an interrupted one. */
  text.len = 4096;
  sec_check(pipe(out) == 0, "RT-11", "the pipe could not be made");
  sec_write_eintr = 1;
  sec_write_max = 1000;
  nish_write((const nish_str *)&text, out[1], 1);
  sec_write_max = 0;
  close(out[1]);
  have = 0;
  while ((n_read = read(out[0], long_line + have, sizeof long_line - (size_t)have)) > 0) have += n_read;
  close(out[0]);
  sec_check(sec_write_eintr == 0 && have == 4097 && memcmp(long_line, text.data, 4096) == 0 && long_line[4096] == '\n', "RT-11",
            "a line longer than nish_write's buffer did not arrive whole");

  /* An arithmetic panic's message (`nish_die`) goes through the same loop. It
     exits, so it runs in a child whose stderr is the pipe. `fputs` gave up on
     the interrupted write and printed nothing. libc's own writes do not reach
     the `write` above, so the count, shared with the child, is what shows the
     message went through the loop: the interrupted write and the one after. */
  sec_check(pipe(out) == 0, "RT-11", "the pipe could not be made");
  sec_write_calls = mmap(NULL, sizeof(int), PROT_READ | PROT_WRITE, MAP_SHARED | MAP_ANONYMOUS, -1, 0);
  sec_check(sec_write_calls != MAP_FAILED, "RT-11", "the shared count could not be mapped");
  *sec_write_calls = 0;
  child = fork();
  if (child == 0) {
    dup2(out[1], 2);
    sec_write_eintr = 1;
    nish_panic_overflow(0);
  }
  close(out[1]);
  have = 0;
  while ((n_read = read(out[0], line + have, sizeof line - (size_t)have)) > 0) have += n_read;
  close(out[0]);
  sec_check(sec_status(child) == 1 && *sec_write_calls == 2 && have == 29 &&
                memcmp(line, "attempt to add with overflow\n", 29) == 0,
            "RT-11", "an arithmetic panic lost its message to an interrupted write");
  munmap(sec_write_calls, sizeof(int));
  sec_write_calls = NULL;

  /* RT-12: the descriptors the file reads and writes open are close-on-exec,
     so a child another thread spawns meanwhile does not inherit them. */
  snprintf(path, sizeof path, "%s/cloexec.txt", dir);
  sec_watch = 1;
  sec_cloexec = -1;
  nish_write_file(lit(path), lit("x"));
  sec_check(sec_cloexec == FD_CLOEXEC, "RT-12", "writeFileSync's descriptor is not close-on-exec");
  sec_cloexec = -1;
  nish_str *read_back = NULL;
  nish_read_file(lit(path), &read_back);
  sec_check(sec_cloexec == FD_CLOEXEC, "RT-12", "readFileSync's descriptor is not close-on-exec");
  sec_watch = 0;

  /* RT-13: a `pread` or a `write` that a signal interrupts before it moves a
     byte is retried. The read stopped there and answered "" for the whole
     file; the write answered EINTR. The write runs in a child, so the hooks
     it arms cannot reach a later check. */
  snprintf(path, sizeof path, "%s/eintr.txt", dir);
  nish_write_file(lit(path), lit("hello"));
  sec_pread_eintr = 1;
  nish_str *whole = NULL;
  int32_t whole_err = nish_read_file(lit(path), &whole);
  sec_check(sec_pread_eintr == 0 && whole_err == 0 && whole->len == 5 && memcmp(whole->data, "hello", 5) == 0, "RT-13",
            "readFileSync took an interrupted pread for the end of the file");
  sec_pread_eintr = 0;
  child = fork();
  if (child == 0) {
    close(2);
    sec_write_eintr = 1;
    sec_write_max = 2;
    int32_t e = nish_write_file(lit(path), lit("again"));
    sec_write_max = 0;
    _exit(e == 0 && sec_file_is(path, "again") ? 0 : 3);
  }
  sec_check(sec_status(child) == 0, "RT-13", "writeFileSync failed on an interrupted write");

  /* A builder's write goes out of its own block by the same loop: short writes
     and an interrupted one still leave every byte, a NUL among them, and an
     append adds to them rather than replacing. */
  child = fork();
  if (child == 0) {
    close(2);
    nish_builder text = {"a\0builder", 9, 9, NULL};
    sec_write_eintr = 1;
    sec_write_max = 2;
    int32_t wrote = nish_write_file_builder(lit(path), &text);
    sec_write_eintr = 1;
    int32_t added = nish_append_file_builder(lit(path), &text);
    sec_write_max = 0;
    FILE *f = fopen(path, "rb");
    char got[32];
    size_t n = f ? fread(got, 1, sizeof got, f) : 0;
    _exit(wrote == 0 && added == 0 && sec_write_eintr == 0 && n == 18 &&
                  memcmp(got, "a\0buildera\0builder", 18) == 0
              ? 0
              : 3);
  }
  sec_check(sec_status(child) == 0, "RT-13", "a builder written in short, interrupted writes lost bytes");

  /* RT-68: `fileCreate` opens as `writeFileSync` does. A planted link is
     refused, a path holding a NUL names no file, and a child the program
     starts never holds the descriptor. Its writes go out in order by the same
     loop, short and interrupted ones whole. */
  snprintf(link_path, sizeof link_path, "%s/planted-writer.ts", dir);
  nish_write_file(lit(target), lit("keep"));
  unlink(link_path);
  sec_check(symlink("target.txt", link_path) == 0, "RT-68", "the symbolic link could not be made");
  sec_check(nish_file_create(lit(link_path)) == -ELOOP, "RT-68", "fileCreate followed a link");
  sec_check(sec_file_is(target, "keep"), "RT-68", "fileCreate emptied the file behind a link");
  sec_check(nish_file_create(nish_str_new("nul\0tail", 8)) == -ENOENT, "RT-68", "fileCreate opened a path cut at a NUL");
  child = fork();
  if (child == 0) {
    close(2);
    nish_builder text = {"first ", 6, 6, NULL};
    int32_t fd = nish_file_create(lit(path));
    int kept = fd >= 0 && fcntl(fd, F_GETFD) == FD_CLOEXEC;
    sec_write_eintr = 1;
    sec_write_max = 2;
    int32_t wrote = nish_file_write_builder(fd, &text);
    sec_write_eintr = 1;
    int32_t raw = nish_file_write(fd, "second", 6);
    sec_write_max = 0;
    int32_t closed = nish_file_close(fd);
    _exit(kept && wrote == 0 && raw == 0 && closed == 0 && sec_file_is(path, "first second") ? 0 : 3);
  }
  sec_check(sec_status(child) == 0, "RT-68", "a write handle lost bytes or leaked its descriptor to a child");
  sec_check(nish_file_write(-1, "x", 1) == EBADF, "RT-68", "a write that fails did not answer its errno");

#if defined(__linux__) && !defined(NISH_THREADS)
  /* RT-10: two first `signalFd()` calls that overlap answer one descriptor,
     the one the handler writes to, and the pipe that lost is closed. Before
     the compare-and-swap the call that finished last answered its own pipe,
     and the other caller's read end never heard a signal. Not in the threads
     build, whose `test_host_signal_threads` needs the first call to happen
     after its thread has started. */
  sec_race = 1;
  int32_t sig_fd = nish_signal_fd();
  sec_check(sec_race == 0 && sig_fd >= 0 && sig_fd == sec_race_first, "RT-10",
            "two overlapping first signalFd() calls answered different descriptors");
  sec_check(fcntl(sec_race_pipe[0], F_GETFD) < 0 && fcntl(sec_race_pipe[1], F_GETFD) < 0, "RT-10",
            "the pipe that lost the race was left open");
  sec_check(nish_signal_fd() == sig_fd, "RT-10", "a later signalFd() answered another descriptor");
  if (sig_fd >= 0 && sig_fd == sec_race_first) {
    raise(SIGINT);
    sec_check(nish_read_signal(sig_fd) == SIGINT, "RT-10", "the descriptor did not hear SIGINT");
  }
#endif

#ifdef NISH_THREADS
  /* RT-8: a range within `grain` of 2^63 is still divided, rather than
     overflowing the chunk count into a negative and running on one thread. */
  int64_t cpus = nish_cpu_count();
  int64_t pieces = cpus <= 1 ? 1 : cpus * NISH_PAR_TEST_PIECES; /* one thread runs it whole */
  int64_t want = pieces > NISH_PAR_TEST_MAX ? NISH_PAR_TEST_MAX : pieces;
  sec_par_calls = 0;
  nish_parallel_range(sec_par_body, NULL, INT64_MAX, 2);
  sec_check(sec_par_calls == want, "RT-8", "a range near 2^63 was not divided across the threads");
#endif

  if (sec_failed) {
    fprintf(stderr, "runtime_test: %d security check(s) failed\n", sec_failed);
  }
  assert(sec_failed == 0);
}

/* A guard's string store keeps a copy outside the arena and frees the copy it
 * replaces; a `null` store (`s` null) frees the copy and keeps nothing. A
 * block the store did not make, such as an arena string, is never freed, and a
 * freed copy is no longer one the next store would free again. */
static void test_guard_keep(void) {
  nish_str *a = nish_guard_keep(NULL, lit("ab"));
  assert(a != NULL && a->len == 2 && memcmp(a->data, "ab", 2) == 0);
  nish_str *b = nish_guard_keep(a, lit("cde"));
  assert(b != NULL && b != a && b->len == 3 && memcmp(b->data, "cde", 3) == 0);
  assert(nish_guard_keep(b, NULL) == NULL);
  assert(nish_guard_keep(b, NULL) == NULL); /* `b` was freed and forgotten: no double free */
  assert(nish_guard_keep(NULL, NULL) == NULL);
  nish_str *arena = lit("xyz");
  assert(nish_guard_keep(arena, NULL) == NULL && memcmp(arena->data, "xyz", 3) == 0);
  nish_str *c = nish_guard_keep(arena, lit("q"));
  assert(c != NULL && c->len == 1 && c->data[0] == 'q');
  assert(nish_guard_keep(c, NULL) == NULL);
}

/* A map element's keep in a chunk of a divided region, from a mark at the end
 * of a full chunk (a region's exactly sized `dst` leaves one): the 64 KB chunk
 * the first element's body grows stays, emptied, for every later element. A
 * plain release to the mark would free it, and the next body malloc it again:
 * a million-element map at one thread made a million of each. A body that
 * grows a chunk larger than 64 KB has it freed as before. */
static void test_cross_keep_rewind(void) {
  struct { void *list, *block; uint64_t off; void *prev; } state;
  void *list = NULL;
  nish_free_arena();
  nish_alloc_struct(1 << 20);
  void *full = nish_arena.chunks;
  nish_cross_begin(&state, &list);
  void *grown = NULL;
  for (int32_t i = 0; i < 1000; i++) {
    uint64_t m = nish_arena_mark();
    nish_alloc_struct(24); /* a temporary of the body's */
    nish_str *v = nish_cross_keep(nish_str_from_i32(i), 0, m);
    if (!grown) grown = nish_arena.chunks;
    assert(grown != full && nish_arena.chunks == grown && *(void **)grown == full);
    assert(nish_arena.buf == (char *)grown + 16 && nish_arena_used() == 0);
    char want[16];
    int n = snprintf(want, sizeof want, "%d", i);
    assert(v->len == (uint64_t)n && memcmp(v->data, want, (size_t)n) == 0);
  }
  uint64_t m = nish_arena_mark();
  nish_str *seven = nish_str_from_i32(7);
  nish_alloc_struct(1 << 17); /* a chunk of its own, larger than 64 KB */
  nish_cross_keep(seven, 0, m);
  assert(nish_arena.chunks == grown && nish_arena_used() == 0);
  nish_cross_end(&state);
  while (list) {
    void *next = *(void **)list;
    free(list);
    list = next;
  }
  nish_free_arena();
}

/* The builders of `nish:string` (runtime-text.c). */
struct nish_builders { nish_builder_cell *top; uint32_t depth; };
extern NISH_TLS struct nish_builders nish_builders;
void nish_builder_open(nish_builder *b);
void nish_builder_reserve(nish_builder *b, int32_t bytes);
void nish_builder_append(nish_builder *b, const char *bytes, uint64_t len);
void nish_builder_append_i64(nish_builder *b, int64_t v);
void nish_builder_append_u64(nish_builder *b, uint64_t v);
void nish_builder_append_f64(nish_builder *b, double v);
void nish_builder_append_builder(nish_builder *b, const nish_builder *other);
nish_str *nish_builder_to_string(const nish_builder *b);
void nish_builders_release(uint32_t depth);
uint64_t nish_region_new(void);
void nish_region_enter(uint64_t r);
void nish_region_leave(uint64_t r, void *root);
void nish_region_free(uint64_t r);

static nish_builder *builder_new(void) {
  nish_builder *b = nish_alloc_struct(sizeof *b);
  memset(b, 0, sizeof *b);
  nish_builder_open(b);
  return b;
}

/* Run `use(b)` in a child and require the runtime's out-of-memory exit. */
static void builder_dies(void (*use)(nish_builder *), nish_builder *b) {
  fflush(stdout);
  pid_t child = fork();
  assert(child >= 0);
  if (child == 0) {
    if (!freopen("/dev/null", "w", stderr)) _exit(3);
    use(b);
    _exit(0);
  }
  int status = 0;
  assert(waitpid(child, &status, 0) == child);
  assert(WIFEXITED(status) && WEXITSTATUS(status) == 1);
}
static void builder_append_two(nish_builder *b) { nish_builder_append(b, "ab", 2); }
static void builder_append_self(nish_builder *b) { nish_builder_append_builder(b, b); }

#ifdef NISH_THREADS
/* Each thread has a stack of its own: this one's starts empty, and what it
   releases is not the first thread's. */
static void *builder_other_thread(void *arg) {
  (void)arg;
  assert(nish_builders.depth == 0);
  nish_builder_append(builder_new(), "other", 5);
  assert(nish_builders.depth == 1);
  nish_builders_release(0);
  nish_free_arena();
  return NULL;
}
#endif

static void test_builders(void) {
  nish_free_arena();
  uint32_t depth = nish_builders.depth;

  /* No block until a byte needs one, and an empty builder has a string. */
  nish_builder *b = builder_new();
  assert(nish_builders.depth == depth + 1 && b->cell == nish_builders.top);
  assert(!b->data && !b->cell->data);
  nish_builder_append(b, "", 0);
  nish_builder_append_builder(b, b);
  nish_builder_reserve(b, 0);
  nish_builder_reserve(b, -5);
  assert(!b->data && b->cap == 0);
  assert(nish_builder_to_string(b)->len == 0);

  /* Appends write nothing to the arena, double, and keep the entry current. */
  uint64_t mark = nish_arena_mark();
  nish_builder_append(b, "0123456789", 10);
  assert(b->cap == 64 && b->length == 10);
  for (int i = 1; i < 1000; i++) {
    nish_builder_append(b, "0123456789", 10);
    assert(b->cell->data == b->data);
  }
  assert(nish_arena_mark() == mark);
  assert(b->length == 10000 && b->cap == 16384);
  for (int i = 0; i < 10000; i++) assert(b->data[i] == '0' + i % 10);

  /* A number part prints as `nish_str_from_*` does, and makes no string. */
  nish_builder *n = builder_new();
  mark = nish_arena_mark();
  nish_builder_append_i64(n, INT64_MIN);
  nish_builder_append_i64(n, 0);
  nish_builder_append_u64(n, UINT64_MAX);
  nish_builder_append_f64(n, -0.1);
  nish_builder_append_f64(n, 1e21);
  assert(nish_arena_mark() == mark);
  static const char digits[] = "-9223372036854775808" "0" "18446744073709551615" "-0.1" "1e+21";
  assert(n->length == (int32_t)sizeof digits - 1 && !memcmp(n->data, digits, sizeof digits - 1));

  /* `reserve` names the whole capacity and never shrinks it. */
  char *block = b->data;
  nish_builder_reserve(b, 16384);
  nish_builder_reserve(b, 1);
  assert(b->data == block && b->cap == 16384);
  nish_builder_reserve(b, 30000);
  assert(b->cap >= 30000 && b->length == 10000 && b->cell->data == b->data);

  /* The string is a copy: the builder goes on after it, and after a clear
     (length 0, which compiled code stores) in the block it has. */
  nish_str *whole = nish_builder_to_string(b);
  assert(whole->len == 10000 && whole->data[9999] == '9' && whole->data[10000] == 0);
  block = b->data;
  b->length = 0;
  nish_builder_append(b, "xy", 2);
  assert(b->data == block && b->length == 2 && whole->data[0] == '0');

  /* A builder appended to itself doubles, across the growth that moves it. */
  for (int i = 0; i < 14; i++) nish_builder_append_builder(b, b);
  assert(b->length == 32768);
  for (int i = 0; i < 32768; i++) assert(b->data[i] == "xy"[i & 1]);

  /* A release frees what was pushed above the depth, and only that; it reads
     no header, so a header already overwritten does not matter. */
  uint32_t outer = nish_builders.depth;
  for (int i = 0; i < 100; i++) {
    nish_builder *inner = builder_new();
    nish_builder_append(inner, "inner", 5);
    memset(inner, 0xA5, sizeof *inner);
  }
  assert(nish_builders.depth == outer + 100);
  nish_builders_release(outer);
  assert(nish_builders.depth == outer);
  nish_builders_release(outer + 7); /* above the depth: nothing */
  assert(nish_builders.depth == outer);
  assert(b->length == 32768 && b->data[0] == 'x');

#ifdef NISH_THREADS
  pthread_t other;
  assert(pthread_create(&other, NULL, builder_other_thread, NULL) == 0);
  assert(pthread_join(other, NULL) == 0);
  assert(nish_builders.depth == outer && b->data[0] == 'x');
#endif

  /* A region has a stack of its own: a builder made in one goes on the
     region's, survives leaving it, and is freed with the region. */
  uint64_t r = nish_region_new();
  nish_region_enter(r);
  assert(nish_builders.depth == 0 && !nish_builders.top);
  nish_builder *kept = builder_new();
  nish_builder_append(kept, "kept", 4);
  nish_region_leave(r, kept);
  assert(nish_builders.depth == outer && b->cell->data == b->data);
  assert(memcmp(kept->data, "kept", 4) == 0);
  nish_region_enter(r);
  /* RT-65: a builder made outside grows while the region is entered. The block
     that moves is recorded in its own cell, not in the region's stack. */
  nish_builder_reserve(b, 1 << 20);
  assert(b->cell->data == b->data && b->data[0] == 'x');
  assert(nish_builders.depth == 1 && nish_builders.top->data == kept->data);
  nish_region_leave(r, kept);
  nish_region_free(r);
  assert(nish_builders.depth == outer && b->cell->data == b->data);
  /* The next region takes the slot just freed. Its stack is empty only if the
     free released what the last one kept. */
  uint64_t again = nish_region_new();
  assert((again & 0xffffff) == (r & 0xffffff));
  nish_region_enter(again);
  assert(nish_builders.depth == 0 && !nish_builders.top);
  nish_region_leave(again, NULL);
  nish_region_free(again);

  /* A builder is held to a string's 2^31 - 1 bytes, from either append: the
     length never reads back negative. The block is reserved, not touched. */
  nish_builder *full = builder_new();
  nish_builder_reserve(full, INT32_MAX);
  assert(full->cap == INT32_MAX);
  full->length = INT32_MAX - 1;
  builder_dies(builder_append_two, full);
  builder_dies(builder_append_self, full);
  nish_builder_append(full, "z", 1);
  assert(full->length == INT32_MAX && full->data[INT32_MAX - 1] == 'z');
  nish_builder_append(full, "", 0);
  /* Doubling past half of it stops at the limit rather than wrapping. */
  nish_builders_release(outer);
  full = builder_new();
  nish_builder_reserve(full, (1 << 30) + 1);
  full->length = (1 << 30) + 1;
  nish_builder_append(full, "z", 1);
  assert(full->cap == INT32_MAX);

  nish_builders_release(0);
  assert(nish_builders.depth == 0 && !nish_builders.top);
  nish_free_arena();
}

int main(void) {
  test_builders();
  /* Bump allocation: consecutive, 8-byte rounded, 8-byte aligned. */
  char *a = nish_alloc_struct(12);
  char *b = nish_alloc_struct(1);
  char *c = nish_alloc_struct(8);
  assert(((uintptr_t)a & 7) == 0);
  assert(b - a == 16 && c - b == 8);
  size_t used = nish_arena.off;
  assert(used == 32);

  /* Reset recycles in place: the next allocation lands where `a` was. */
  nish_reset_arena();
  assert(nish_arena.off == 0);
  assert((char *)nish_alloc_struct(4) == a);

  /* Overflow grows into a new chunk and keeps working; reset keeps the newest. */
  char *big = nish_alloc_struct(1 << 20);
  assert(big != a);
  memset(big, 0xAB, 1 << 20);
  nish_reset_arena();
  assert(nish_arena.cap >= (1 << 20) - 8 && nish_arena.chunks != NULL);

  /* WP6 scopes: mark/release rewinds within a chunk, pops chunks pushed since
   * an older mark, and a mark of 0 (empty arena) behaves like a reset. */
  nish_free_arena();
  assert(nish_arena_mark() == 0 && nish_arena_used() == 0);
  char *base = nish_alloc_struct(16);
  uint64_t m = nish_arena_mark();
  assert(m == (uint64_t)(uintptr_t)(base + 16) && nish_arena_used() == 16);
  nish_alloc_struct(64);
  assert(nish_arena_used() == 80);
  nish_arena_release(m);
  assert(nish_arena_used() == 16 && (char *)nish_alloc_struct(8) == base + 16);
  void *before = nish_arena.chunks;
  char *huge = nish_alloc_struct(1 << 20); /* a second chunk */
  assert(nish_arena.chunks != before && huge != base);
  nish_arena_release(m);                    /* pops it, back to the first chunk */
  assert(nish_arena.chunks == before && nish_arena.buf == base && nish_arena_used() == 16);
  nish_arena_release(0);                    /* like a reset: keeps a chunk, offset 0 */
  assert(nish_arena_used() == 0 && nish_arena.chunks == before);
  for (int i = 0; i < 100000; i++) {       /* a scoped hot loop never grows the arena */
    uint64_t mk = nish_arena_mark();
    nish_alloc_struct(1000);
    nish_arena_release(mk);
  }
  assert(nish_arena_used() == 0 && nish_arena.chunks == before);

  /* WP9 call-site reclaim: `nish_arena_keep(mark, p)` releases back to `mark`
   * while preserving the newest block. Five behaviours, and the four refusals
   * matter more than the move, because each of them is a case where relocating
   * would corrupt live memory. */
  nish_free_arena();
  nish_alloc_struct(8); /* something below the mark, which must not move */
  uint64_t k = nish_arena_mark();
  char *garbage = nish_alloc_struct(400);
  nish_str *kept = nish_str_new("keepme", 6);
  nish_str *moved = nish_arena_keep(k, kept);
  assert((uint64_t)(uintptr_t)moved == k);                  /* moved down onto the mark */
  assert(moved->len == 6 && memcmp(moved->data, "keepme", 6) == 0 && moved->data[6] == 0);
  assert(nish_arena_used() == 8 + 16 && garbage != NULL);   /* the 400 bytes are gone */

  /* Across chunks, with room below the mark: the newer chunk is freed. */
  void *one = nish_arena.chunks;
  k = nish_arena_mark();
  nish_alloc_struct(1 << 20); /* pushes a second chunk */
  kept = nish_str_new("across", 6);
  assert(nish_arena.chunks != one);
  moved = nish_arena_keep(k, kept);
  assert((uint64_t)(uintptr_t)moved == k && nish_arena.chunks == one);
  assert(memcmp(moved->data, "across", 6) == 0);

  /* Across chunks with a *full* chunk below: `p` stays where it is and only the
   * chunks between it and the mark's chunk are freed. */
  nish_free_arena();
  nish_alloc_struct(1 << 20); /* chunk A, filled exactly, so the mark sits at its end */
  void *chunk_a = nish_arena.chunks;
  k = nish_arena_mark();
  nish_alloc_struct(1 << 20); /* chunk B: pure garbage */
  nish_alloc_struct(1 << 20); /* chunk C: pure garbage */
  kept = nish_str_new("stay", 4); /* chunk D */
  void *chunk_d = nish_arena.chunks;
  moved = nish_arena_keep(k, kept);
  assert(moved == kept && nish_arena.chunks == chunk_d); /* not relocated: A has no room */
  assert(memcmp(moved->data, "stay", 4) == 0);
  assert(*(void **)chunk_d == chunk_a); /* B and C were freed out of the middle */

  /* Refusals. A pointer that is not the newest arena block — a string literal
   * in read-only data, or anything older than the mark — is answered unchanged
   * and nothing is released. */
  nish_free_arena();
  nish_str *older = nish_str_new("old", 3);
  k = nish_arena_mark();
  nish_alloc_struct(64);
  size_t held = nish_arena_used();
  assert(nish_arena_keep(k, older) == older && nish_arena_used() == held);
  static const struct { uint64_t len; char data[4]; } literal = { 3, "lit" };
  assert(nish_arena_keep(k, (void *)&literal) == (void *)&literal);
  assert(nish_arena_used() == held);
  /* A stale mark (no live chunk holds it) is refused too. */
  kept = nish_str_new("fresh", 5);
  assert(nish_arena_keep(1, kept) == kept);

  /* Strings. */
  nish_str *hello = nish_str_new("hello", 5);
  nish_str *world = nish_str_new(", world", 7);
  nish_str *hw = nish_str_concat(hello, world);
  assert(nish_str_len(hw) == 12 && memcmp(hw->data, "hello, world", 12) == 0 && hw->data[12] == 0);
  assert(nish_str_eq(hw, nish_str_new("hello, world", 12)));
  assert(!nish_str_eq(hello, world));
  assert(((uintptr_t)hw & 7) == 0);

  /* Integers. */
  expect_str(nish_str_from_i32(-2147483647 - 1), "-2147483648", "i32 min");
  expect_str(nish_str_from_i32(0), "0", "i32 zero");
  expect_str(nish_str_from_i64(INT64_MIN), "-9223372036854775808", "i64 min");
  expect_str(nish_str_from_i64(INT64_MAX), "9223372036854775807", "i64 max");
  expect_str(nish_str_from_i64(10000000000LL), "10000000000", "i64 10^10");

  /* Doubles: JS Number.prototype.toString (expected text is `node -p "String(x)"`). */
  expect_f64(3.5, "3.5");
  expect_f64(0.1, "0.1");
  expect_f64(1.0 / 3.0, "0.3333333333333333");
  expect_f64(1e21, "1e+21");
  expect_f64(1e-7, "1e-7");
  expect_f64(0.000001, "0.000001");
  expect_f64(123456789012.0, "123456789012");
  expect_f64(-0.0, "0");
  expect_f64(NAN, "NaN");
  expect_f64(INFINITY, "Infinity");
  expect_f64(-INFINITY, "-Infinity");
  expect_f64(5e-324, "5e-324");
  expect_f64(1.7976931348623157e308, "1.7976931348623157e+308");
  expect_f64(100.0, "100");
  expect_f64(1.5, "1.5");
  expect_f64(-2.5, "-2.5");
  expect_f64(1e20, "100000000000000000000");
  expect_f64(123456789012345680000.0, "123456789012345680000");
  expect_f64(1.5e300, "1.5e+300");
  /* `indexOf` moved into the runtime (WP15): the edge cases the inline loop
     used to define, and the repeated-first-byte case the memchr fallback
     walks. `tests/run.js` runs this file against both paths. */
  expect_i64(nish_str_index_of(lit("hello world"), lit("world")), 6, "indexOf hit");
  expect_i64(nish_str_index_of(lit("hello"), lit("")), 0, "indexOf empty needle");
  expect_i64(nish_str_index_of(lit("hi"), lit("longer")), -1, "indexOf needle longer than haystack");
  expect_i64(nish_str_index_of(lit(""), lit("")), 0, "indexOf both empty");
  expect_i64(nish_str_index_of(lit(""), lit("x")), -1, "indexOf empty haystack");
  expect_i64(nish_str_index_of(lit("abc"), lit("abc")), 0, "indexOf whole string");
  expect_i64(nish_str_index_of(lit("abc"), lit("c")), 2, "indexOf last byte");
  expect_i64(nish_str_index_of(lit("abc"), lit("d")), -1, "indexOf absent");
  expect_i64(nish_str_index_of(lit("aaaaab"), lit("aab")), 3, "indexOf repeated first byte");
  expect_i64(nish_str_index_of(lit("aaaa"), lit("aaaaa")), -1, "indexOf needle one longer");
  expect_i64(nish_str_index_of(lit("h\xc3\xa9llo"), lit("\xc3\xa9")), 1, "indexOf utf-8 byte offset");

  /* WP15: the shortest string that round-trips at this length is not the
     correctly-rounded one, so the old snprintf/strtod search printed all
     seventeen digits of each of these. Node prints sixteen. */
  expect_f64(7.120236347223045e-307, "7.120236347223045e-307");
  expect_f64(7.291122019556398e-304, "7.291122019556398e-304");
  expect_f64(8.209073602596753e-289, "8.209073602596753e-289");
  expect_f64(5.641232424577593e-278, "5.641232424577593e-278");
  expect_f64(-1e-7, "-1e-7");
  expect_f64(2.5e-7, "2.5e-7");
  expect_f64(9007199254740992.0, "9007199254740992");
  expect_f64(4.35, "4.35");
  expect_f64(-0.49999999999999994, "-0.49999999999999994");
  expect_f64(0.000001234, "0.000001234");
  expect_f64(123e-20, "1.23e-18");
  expect_f64(1234.5678, "1234.5678");

  /* Zmij's edge classes (tests/f64-format-oracle.c holds all of them against
     Node; these are the ones a reader checks by eye). Powers of two take the
     irregular branch, where the lower neighbour is half as far away; 2^-1022
     is the smallest normal, whose lower neighbour is a subnormal at the same
     spacing, so it is regular -- V8 says so too. */
  expect_f64(pow2(-1074), "5e-324");
  expect_f64(pow2(-1073), "1e-323");
  expect_f64(pow2(-1023), "1.1125369292536007e-308");
  expect_f64(pow2(-1022), "2.2250738585072014e-308");
  expect_f64(pow2(-1000), "9.332636185032189e-302");
  expect_f64(pow2(-500), "3.054936363499605e-151");
  expect_f64(pow2(-1), "0.5");
  expect_f64(pow2(52), "4503599627370496");
  expect_f64(pow2(63), "9223372036854776000");
  expect_f64(pow2(64), "18446744073709552000");
  expect_f64(pow2(500), "3.273390607896142e+150");
  expect_f64(pow2(1000), "1.0715086071862673e+301");
  expect_f64(pow2(1023), "8.98846567431158e+307");
  /* Either side of the subnormal/normal boundary. */
  expect_f64(f64_of_bits(0x000fffffffffffffull), "2.225073858507201e-308");
  expect_f64(f64_of_bits(0x0010000000000001ull), "2.225073858507202e-308");
  /* Exact ties: 2^50 + 1/4 and + 3/4 have a 17th digit of exactly 5 after
     sixteen, and round it half to even. 2^40 + 1/32 is the same at a
     shorter length. */
  expect_f64(pow2(50) + 0.25, "1125899906842624.2");
  expect_f64(pow2(50) + 0.75, "1125899906842624.8");
  expect_f64(pow2(40) + 0.03125, "1099511627776.0312");
  /* The largest double under 1e21 is the last one spelled as an integer. */
  expect_f64(999999999999999868928.0, "999999999999999900000");
  expect_f64(9007199254740991.0, "9007199254740991");
  expect_f64(9007199254740994.0, "9007199254740994");

  /* Every power of two, and the integers up to 2^53 by a stride that steps
     through each digit count: each must read back as itself, and an integer
     must print as its own digits. */
  for (int e = -1074; e <= 1023; e++) {
    double v = pow2(e);
    char out[NISH_F64_MAX + 1];
    int n = nish_f64_format(v, out);
    out[n] = 0;
    if (n < 1 || n > 25 || strtod(out, NULL) != v) {
      fprintf(stderr, "runtime_test: 2^%d printed \"%s\", which does not read back\n", e, out);
      assert(0);
    }
  }
  for (int64_t i = 0; i <= 9007199254740992; i = i < 1000 ? i + 1 : i + i / 7 + 3) {
    char want[24];
    snprintf(want, sizeof want, "%lld", (long long)i);
    expect_f64((double)i, want);
  }

  /* The buffer claim: 25 bytes at most, nothing written past them, no NUL.
     The longest spelling is a sign, "0.", five zeros and seventeen digits;
     runtime.c says why nothing is longer. */
  {
    char out[NISH_F64_MAX];
    memset(out, '#', sizeof out);
    int n = nish_f64_format(-0.0000012345678901234567, out);
    if (n != 25 || memcmp(out, "-0.0000012345678901234567", 25) != 0) {
      fprintf(stderr, "runtime_test: the longest spelling is %d bytes, not 25\n", n);
      assert(0);
    }
    for (int i = 25; i < NISH_F64_MAX; i++) {
      if (out[i] != '#') {
        fprintf(stderr, "runtime_test: nish_f64_format wrote byte %d past its 25\n", i);
        assert(0);
      }
    }
  }

  /* nish_json_put_f64: the formatter's bytes at `at`, all or none. Each row
     checks the answer and that no byte outside the write moved: an exact fit,
     one byte short, a negative `at`, `at == len`, -0 and the longest
     spelling. */
  {
    uint8_t buf[40];
    memset(buf, '#', sizeof buf);
    assert(nish_json_put_f64(buf, 8, 3, 1.5) == 6);              /* "1.5" in [3, 6) */
    assert(memcmp(buf, "###1.5##", 8) == 0);
    memset(buf, '#', sizeof buf);
    assert(nish_json_put_f64(buf, 6, 3, 1.5) == 6);              /* fits exactly */
    assert(memcmp(buf, "###1.5#", 7) == 0);
    memset(buf, '#', sizeof buf);
    assert(nish_json_put_f64(buf, 5, 3, 1.5) == -1);             /* one byte short */
    assert(nish_json_put_f64(buf, 8, -1, 1.5) == -1);            /* `at` negative */
    assert(nish_json_put_f64(buf, 8, 8, 1.5) == -1);             /* `at == len` */
    assert(nish_json_put_f64(buf, -3, 0, 1.5) == -1);            /* a wrapped length */
    assert(nish_json_put_f64(NULL, 0, 0, 0.0) == -1);            /* an empty array */
    assert(nish_json_put_f64(buf, 2147483647, 2147483646, 12.0) == -1);
    for (size_t i = 0; i < sizeof buf; i++) assert(buf[i] == '#');
    assert(nish_json_put_f64(buf, 1, 0, -0.0) == 1 && buf[0] == '0' && buf[1] == '#');
    memset(buf, '#', sizeof buf);
    assert(nish_json_put_f64(buf, 30, 5, -0.0000012345678901234567) == 30);
    assert(memcmp(buf, "#####-0.0000012345678901234567##", 32) == 0);
    memset(buf, '#', sizeof buf);
    assert(nish_json_put_f64(buf, 29, 5, -0.0000012345678901234567) == -1);
    for (size_t i = 0; i < sizeof buf; i++) assert(buf[i] == '#');
  }

  /* nish_json_put_string: `src[from .. to)` quoted and escaped at `at`, or
     -1. tests/link/std_json_writer/put-string.ts compares its bytes with
     JsonWriter.stringBytes; these rows hold the cursor and the room: an exact
     fit, one byte short in the plain run, in an escape and at the closing
     quote, a negative `at`, `at == len`, a wrapped length, an empty array,
     and an empty window. No byte before `at` moves. */
  {
    uint8_t buf[40];
    const uint8_t *s = (const uint8_t *)"ab\ncd\"e\001"; /* 8 bytes, "ab\ncd\"e\u0001" quoted: 17 */
    memset(buf, '#', sizeof buf);
    assert(nish_json_put_string(buf, 40, 2, s, 0, 8) == 19);
    assert(memcmp(buf, "##\"ab\\ncd\\\"e\\u0001\"#", 20) == 0);
    memset(buf, '#', sizeof buf);
    assert(nish_json_put_string(buf, 19, 2, s, 0, 8) == 19);        /* fits exactly */
    assert(nish_json_put_string(buf, 18, 2, s, 0, 8) == -1);        /* the closing quote short */
    assert(nish_json_put_string(buf, 17, 2, s, 0, 8) == -1);        /* inside \u0001 */
    assert(nish_json_put_string(buf, 6, 2, s, 0, 8) == -1);         /* inside \n */
    assert(nish_json_put_string(buf, 4, 2, s, 0, 8) == -1);         /* in the plain run */
    assert(buf[0] == '#' && buf[1] == '#');
    assert(nish_json_put_string(buf, 40, -1, s, 0, 2) == -1);       /* `at` negative */
    assert(nish_json_put_string(buf, 40, 40, s, 0, 0) == -1);       /* `at == len` */
    assert(nish_json_put_string(buf, -3, 0, s, 0, 2) == -1);        /* a wrapped length */
    assert(nish_json_put_string(NULL, 0, 0, s, 0, 0) == -1);        /* an empty array */
    assert(nish_json_put_string(buf, 2, 0, NULL, 0, 0) == 2 && buf[0] == '"' && buf[1] == '"');
    assert(nish_json_put_string(buf, 1, 0, NULL, 0, 0) == -1);
  }

  /* nish_json_put_string across its walks: every length 0..96 and 128, 1K,
     4K and 8K, plain and with one quote, backslash, control or high byte at
     each position (every 61st past 96), against a byte-at-a-time encoder
     here. With room to the byte it answers that end; one byte short it
     answers -1, and no byte past `len` moves. tests/simd/byte-runs.c runs
     the same rows through each walk on its own. */
  {
    enum { MAX = 8192, OUT = 6 * MAX + 2 + 8 };
    static uint8_t src[MAX], want[OUT], got[OUT];
    static const int lens[] = {128, 1024, 4096, 8192};
    static const uint8_t kinds[] = {'"', '\\', 0x00, 0x08, 0x1f, 0x7f, 0x80, 0xff};
    for (int li = 0; li < 97 + 4; li++) {
      int n = li < 97 ? li : lens[li - 97];
      for (int k = -1; k < (int)sizeof kinds; k++) {
        for (int p = 0; p < (k < 0 ? 1 : n); p += (n > 96 ? 61 : 1)) {
          for (int i = 0; i < n; i++) src[i] = (uint8_t)('a' + i % 26);
          if (k >= 0) src[p] = kinds[k];
          int32_t w = 0;
          want[w++] = '"';
          for (int i = 0; i < n; i++) {
            uint8_t c = src[i];
            const char *e = c == '"' ? "\\\"" : c == '\\' ? "\\\\" : c == '\n' ? "\\n"
                          : c == '\r' ? "\\r" : c == '\t' ? "\\t" : c == '\b' ? "\\b"
                          : c == '\f' ? "\\f" : NULL;
            if (e) { while (*e) want[w++] = (uint8_t)*e++; }
            else if (c < 0x20) { w += sprintf((char *)want + w, "\\u%04x", c); }
            else want[w++] = c;
          }
          want[w++] = '"';
          memset(got, '#', sizeof got);
          assert(nish_json_put_string(got, w + 1, 1, src, 0, n) == w + 1);
          assert(got[0] == '#' && memcmp(got + 1, want, (size_t)w) == 0 && got[w + 1] == '#');
          memset(got, '#', sizeof got);
          assert(nish_json_put_string(got, w, 1, src, 0, n) == -1);
          for (int i = w; i < (int)sizeof got; i++) assert(got[i] == '#');
          assert(got[0] == '#');
        }
      }
    }
  }

  /* Math.random: doubles in [0, 1) that are not all equal. */
  double first = nish_random(), r;
  int distinct = 0;
  for (int i = 0; i < 1000; i++) {
    r = nish_random();
    assert(r >= 0.0 && r < 1.0);
    if (r != first) distinct++;
  }
  assert(distinct > 990);

  /* Files: write, append, read back, each answering 0; a failure answers its
     errno and does not exit. */
  nish_str *path = nish_str_new("build/test/runtime_test.txt", 27);
  nish_str *text = NULL;
  assert(nish_write_file(path, nish_str_new("alpha\n", 6)) == 0);
  assert(nish_append_file(path, nish_str_new("beta\n", 5)) == 0);
  assert(nish_read_file(path, &text) == 0);
  expect_str(text, "alpha\nbeta\n", "read back");
  assert(nish_write_file(path, nish_str_new("", 0)) == 0);
  assert(nish_read_file(path, &text) == 0);
  expect_str(text, "", "empty file");
  unlink(path->data);
  assert(nish_read_file(path, &text) == ENOENT);
  assert(nish_read_file(nish_str_new("build", 5), &text) == EISDIR);
  nish_str *nowhere = nish_str_new("build/test/no-such-dir/x.txt", 28);
  assert(nish_write_file(nowhere, nish_str_new("x", 1)) == ENOENT);
  assert(nish_append_file(nowhere, nish_str_new("x", 1)) == ENOENT);

  /* WP4 arrays: grow doubles cap (4 from empty), keeps len and the elements, 8-aligned.
     The block is the last one bumped from the arena, so the first doubling
     grows it where it is; once another block lies behind it, the next one
     moves it to a fresh block and copies the elements. */
  nish_array arr = { 0, 0, 0 };
  nish_array_grow(&arr, sizeof(int32_t));
  assert(arr.cap == 4 && arr.len == 0 && arr.data != NULL && ((uintptr_t)arr.data & 7) == 0);
  for (int i = 0; i < 4; i++) ((int32_t *)arr.data)[i] = i * 10;
  arr.len = 4;
  char *old = arr.data;
  nish_array_grow(&arr, sizeof(int32_t));
  assert(arr.cap == 8 && arr.len == 4 && arr.data == old);
  for (int i = 0; i < 4; i++) assert(((int32_t *)arr.data)[i] == i * 10);
  char *behind = nish_alloc_struct(8);
  assert(behind == old + 8 * sizeof(int32_t));
  nish_array_grow(&arr, sizeof(int32_t));
  assert(arr.cap == 16 && arr.len == 4 && arr.data != old && ((uintptr_t)arr.data & 7) == 0);
  for (int i = 0; i < 4; i++) assert(((int32_t *)arr.data)[i] == i * 10);
  /* K1-6 (docs/security/codegen.md): the capacity stops at 2^31 - 1 elements,
     and a full array of that length refuses to grow rather than let `length`
     wrap. Each runs in a child, so the 2 GiB chunk the first one reserves (and
     never touches) is not left in this process's arena. */
  for (int full = 0; full < 2; full++) {
    pid_t child = fork();
    if (child == 0) {
      nish_array big = { full ? 2147483647u : 0, full ? 2147483647u : 1u << 30, 0 };
      nish_array_grow(&big, 1);
      _exit(big.cap == 2147483647u ? 0 : 2);
    }
    int status = 0;
    waitpid(child, &status, 0);
    assert(WIFEXITED(status) && WEXITSTATUS(status) == full);
  }

  /* WP8 host entry: len == cap, 8-aligned data, elements writable; a zero length allocates only the header. */
  nish_array *fresh = nish_alloc_array(sizeof(double), 3);
  assert(fresh->len == 3 && fresh->cap == 3 && ((uintptr_t)fresh->data & 7) == 0);
  ((double *)fresh->data)[2] = 2.5;
  assert(((double *)fresh->data)[2] == 2.5);
  assert(nish_alloc_array(sizeof(int32_t), 0)->len == 0);
  /* WP7 process.argv: a string array outside the arena (a reset must not touch it). */
  char *argv[] = { "./app", "", "héllo", "42" };
  nish_argv_init(4, argv);
  assert(nish_argv->len == 4 && nish_argv->cap == 4);
  nish_reset_arena();
  expect_str(((nish_str **)nish_argv->data)[0], "./app", "argv[0]");
  expect_str(((nish_str **)nish_argv->data)[1], "", "argv[1]");
  expect_str(((nish_str **)nish_argv->data)[2], "héllo", "argv[2]");
  assert(((nish_str **)nish_argv->data)[2]->len == 6); /* bytes, not code points */
  expect_str(((nish_str **)nish_argv->data)[3], "42", "argv[3]");
  /* A program builds it once; this test builds it twice, so it frees the
     first copy itself rather than leave LeakSanitizer (`runtime_sanitize`) a
     block nothing points at. */
  for (uint64_t i = 0; i < nish_argv->len; i++) free(((nish_str **)nish_argv->data)[i]);
  free(nish_argv);
  nish_argv_init(0, argv);
  assert(nish_argv->len == 0);

  /* WP7 parsing. mode 0 = parseFloat, 1 = Number, 2 = parseInt (before the i32 saturation). */
  expect_parse("3.14xyz", 0, "3.14");
  expect_parse("  .5", 0, "0.5");
  expect_parse("-1e3", 0, "-1000");
  expect_parse("1e", 0, "1");
  expect_parse("1.5e+", 0, "1.5");
  expect_parse("+Infinity!", 0, "Infinity");
  expect_parse("-Infinity", 0, "-Infinity");
  expect_parse("Infinit", 0, "NaN");
  expect_parse("inf", 0, "NaN");
  expect_parse("nan", 0, "NaN");
  expect_parse("", 0, "NaN");
  expect_parse(".", 0, "NaN");
  expect_parse("+", 0, "NaN");
  expect_parse("abc", 0, "NaN");
  expect_parse("0.1", 0, "0.1");
  expect_parse("1e400", 0, "Infinity");
  expect_parse("0x1A", 0, "26"); /* documented: strtod reads hex, JS parseFloat would stop at the x */
  expect_parse("42", 1, "42");
  expect_parse("", 1, "0");
  expect_parse(" \t\n", 1, "0");
  expect_parse("  7.5  ", 1, "7.5");
  expect_parse("12px", 1, "NaN");
  expect_parse("1e3", 1, "1000");
  expect_parse("-.5", 1, "-0.5");
  expect_parse("0x1A", 1, "26");
  expect_parse("Infinity", 1, "Infinity");
  expect_parse("-Infinity ", 1, "-Infinity");
  expect_parse("Infinityx", 1, "NaN");
  expect_parse("infinity", 1, "NaN");
  expect_parse("NaN", 1, "NaN");
  expect_parse("1e", 1, "NaN");
  expect_parse("1 2", 1, "NaN");
  expect_parse("42", 2, "42");
  expect_parse("  -17abc", 2, "-17");
  expect_parse("+3.99", 2, "3");
  expect_parse("1e5", 2, "1");
  expect_parse("0x10", 2, "0");
  expect_parse("abc", 2, "0");
  expect_parse("", 2, "0");
  expect_parse("99999999999", 2, "99999999999"); /* the compiler saturates this into an i32 */
  { /* an embedded NUL ends the number for Number, like any other non-space byte */
    nish_str *nul = nish_str_new("5\0", 2);
    expect_str(nish_str_from_f64(nish_parse_number(nul, 1)), "NaN", "Number(\"5\\0\")");
    expect_str(nish_str_from_f64(nish_parse_number(nul, 0)), "5", "parseFloat(\"5\\0\")");
  }

  nish_free_arena();
  assert(nish_arena.chunks == NULL && nish_arena.cap == 0);
  /* The partition's contract holds in both configurations, so it is asserted in
     both; only the threaded build can check that it actually divided. */
  test_parallel_common();
  test_parallel_pieces();
  nish_free_arena();
  test_net();
  test_tcp_reuseport();
  test_tcp_nodelay();
  test_udp();
  test_udp_steer();
  test_poll();
  nish_free_arena();
  test_security();
  nish_free_arena();
  test_wipe();
  nish_free_arena();
  test_process();
  test_guard_keep();
  test_cross_keep_rewind();
  nish_free_arena();
#ifdef NISH_THREADS
  test_threads();
  test_parallel_threads();
  test_pool();
  test_host_signal_threads();
  puts("runtime_test: ok (threads)");
#else
  puts("runtime_test: ok");
#endif
  return 0;
}
