/* Nish runtime, the parallel half: how one range of work becomes several
 * threads, and nothing else.
 *
 * A third translation unit rather than a third of `runtime-os.c`, for the
 * reason that file's header gives for being a second one: a budget should mean
 * one thing. `runtime-os.c` is the syscall wrappers and it had 29 bytes of its
 * ceiling left; `pthread_create` plus a partitioner does not fit in 29 bytes,
 * and raising the syscall half's ceiling to make room would move the number a
 * reader sees for "the operating-system surface" for a reason that has nothing
 * to do with the operating-system surface. So this file carries its own
 * measured ceiling in tests/runtime-budgets.js beside the other two,
 * and a program that runs nothing in parallel pays nothing for it:
 * `-ffunction-sections -Wl,--gc-sections` drops every function no program
 * calls, whichever translation unit defined it.
 *
 * It compiles in both configurations on purpose. With `-DNISH_THREADS` it
 * spawns; without it, and on WASI where there are no threads to spawn, the same
 * entry point runs the whole range on the calling thread. That is what keeps it
 * linkable beside a default build and keeps the caller from needing two
 * spellings -- the flag decides whether the work is divided, never whether the
 * function exists. The thread-local arena the divided case needs is WP20 T0 and
 * arrives with the same macro.
 *
 * docs/wp29-thread-surface.md is the surface this is the stage under: P1's
 * `parallelMapInto` and `parallelReduce` divide a range here, P2's scopes
 * run their tasks here (`nish_scope_spawn`, `nish_scope_join`), P3's lock
 * waits here when it finds its word held (`nish_mutex_wait`), and P3's
 * channels keep their buffers here (`nish_channel_send`, `nish_channel_count`,
 * `nish_channel_receive`).
 *
 * Since the pool (docs/wp20-threads.md, section 8e) a divided region or a
 * joined scope no longer creates a thread per chunk or task: it hands them to
 * workers that are started once, on the first region or join that divides, and
 * park between calls.
 */
#include "nish.h"

#ifdef NISH_WASM_THREADS
/* The browser's threads (docs/wp89-gfx.md, section 21): Web Workers on one
 * shared memory, which the page's loader starts (runtime/page-gfx.mjs).
 * A freestanding module has no libc, so the heap is runtime-wasm.c's. */
#define NISH_PAR_WASM 1
#define malloc(n) nish_wasm_malloc(n)
#define calloc(n, each) nish_wasm_calloc((n), (each))
#define free(p) nish_wasm_free(p)
#define memcpy(d, s, n) __builtin_memcpy((d), (s), (n))
#else
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#endif

#if defined(NISH_THREADS) && !defined(__wasi__) && !defined(__wasm__)
#define NISH_PAR_REAL 1
#include <errno.h>
#include <pthread.h>
#include <sched.h>
#ifdef __GLIBC__
#include <malloc.h> /* `mallopt` and `malloc_trim`, for the pool */
#endif
#endif
/* Either pool: what divides a region and runs a scope's tasks is the same
 * code over both, and only the queue and the threads under it differ. */
#if defined(NISH_PAR_REAL) || defined(NISH_PAR_WASM)
#define NISH_PAR_POOL 1
#endif

/* The ceiling on how many threads one region may use. A fixed bound keeps the
 * job array on the stack -- 64 jobs is 3.5 KB -- so a region never allocates
 * to divide itself, which matters because the arena it would allocate from is
 * the very thing being made per-thread. */
#define NISH_PAR_MAX 64

/* How many pieces a divided region is cut into per thread, grain permitting
 * (`nish_parallel_range`). Eight, measured on bench/par-heavy.ts at four
 * threads, nine interleaved rounds: 2 pieces was slower and noisier (868 ms
 * median, 766-1121), 4 to 32 were flat within the copy band (805-822 ms), and
 * so was bench/par-scale.ts's memory-bound map (262-270 ms). Among the flat
 * counts, 8 bounds the tail a preempted core leaves idle at an eighth of one
 * thread's share while keeping the claims per region at 8n. */
#define NISH_PAR_PIECES 8

/* Cached, because the answer is not a cheap read: `sysconf` alone was 3.7 us
 * measured here (glibc parses /sys/devices/system/cpu/online), and the affinity
 * mask and the cgroup quota `nish_cpu_online` reads are more system calls on
 * top -- which `nish_parallel_range` would otherwise pay on every region,
 * including the ones too small to divide, where it was the entire cost. The
 * race between two threads filling it is benign (both compute the same number)
 * but it is still a race, so the word is read and written with relaxed atomic
 * builtins (a plain `int64_t`, since `__atomic_*` does not take an
 * `_Atomic`-qualified pointer): on x86-64 that is a plain load and store and
 * costs nothing, and it is defined behaviour.
 *
 * A machine whose CPU count changes under a running process therefore keeps
 * the count it started with, which is the right trade for a number that
 * decides how many threads a loop is divided into. */
static int64_t nish_cpu_cached = 0;

#ifdef NISH_PAR_WASM
/* How many workers have entered `nish_worker_run`. */
static int32_t nish_wasm_workers = 0;
#endif

#ifdef NISH_PAR_REAL
/* What `nish_cpu_prime` read before `--sandbox` confined the process, or 0. */
static int64_t nish_cpu_ceiling = 0;
#endif

/* The CPUs a region may use: `nish_cpu_online` (runtime-os.c), which
 * `availableParallelism` reads in every build, and 1 in the sequential one,
 * which divides nothing. */
int64_t nish_cpu_count(void) {
  int64_t n = __atomic_load_n(&nish_cpu_cached, __ATOMIC_RELAXED);
  if (n != 0) return n;
#ifdef NISH_PAR_REAL
  /* Under `--sandbox` the count is read again for `NISH_NUM_THREADS`, and
   * the primed ceiling bounds it where the cgroup read is now refused. */
  n = nish_cpu_online();
  if (nish_cpu_ceiling != 0 && nish_cpu_ceiling < n) n = nish_cpu_ceiling;
#elif defined(NISH_PAR_WASM)
  /* The workers the page has started so far, and this thread: not cached,
   * since they register one by one after the module starts, and a page that
   * is not cross-origin isolated never starts any. */
  return 1 + __atomic_load_n(&nish_wasm_workers, __ATOMIC_ACQUIRE);
#else
  n = 1;
#endif
  __atomic_store_n(&nish_cpu_cached, n, __ATOMIC_RELAXED);
  return n;
}

/* `--sandbox` calls this from `.preinit_array`, before it confines the
 * process: `nish_cpu_online` reads the cgroup quota from /sys/fs/cgroup, which
 * Landlock refuses a program without `fs.read`, and a pool divided without it
 * would oversubscribe a container. It keeps the count as a ceiling rather
 * than the answer, because a dynamically linked glibc has not yet set
 * `environ` there, so `NISH_NUM_THREADS` reads as unset; `nish_cpu_count`
 * reads the count again when the first region asks and keeps the smaller. */
void nish_cpu_prime(void) {
#ifdef NISH_PAR_REAL
  nish_cpu_ceiling = nish_cpu_online();
#endif
}

#ifdef NISH_PAR_POOL
/* Non-zero inside a region, so a body that itself calls `nish_parallel_range`
 * runs its range on one thread instead of multiplying the thread count by the
 * nesting depth. Thread-local, so the guard is per worker rather than a lock.
 * Sequential nesting is the conservative answer and the only one that needs no
 * scheduler: work stealing is what a library would do here and it is not what
 * this file is for. */
static NISH_TLS int nish_par_depth = 0;
/* Non-zero on a pool worker or an unpooled job's thread, whose arena holds
 * nothing of the caller's. */
static NISH_TLS int nish_pool_thread = 0;

/* ---- The worker pool (docs/wp20-threads.md, section 8e) ----
 *
 * One unit of work for another thread: a region's chunk or a scope's task,
 * each of which embeds one of these as its first member. `pending` is the
 * count its caller waits on, and lives in the caller's frame until the last
 * job is done; the unpooled path waits on the job's own thread, `th`, instead. */
typedef struct nish_job {
  struct nish_job *next;
  void (*run)(struct nish_job *);
#ifdef NISH_PAR_REAL
  union {
    int64_t *pending; /* pooled */
    pthread_t th;     /* unpooled */
  };
#else
  int64_t *pending;
#endif
} nish_job;
#endif

#ifdef NISH_PAR_REAL

/* The workers, started once and parked between calls, and the one queue they
 * take jobs from. It is strictly first in, first out, and the thread that
 * hands jobs in takes them off the same front until the queue is empty, which
 * is what keeps channels deadlock-free with any number of workers, none
 * included: a receiving task is spawned after every task that sends to it
 * (wp29 C6, docs/wp29-thread-surface.md section 4.4), so by the time any
 * thread takes the receiver off the queue, every sender has already been
 * taken by a thread that is running it. A work-stealing deque, which takes
 * the newest job first, would break that, and is declined for that reason.
 *
 * `state` is 0 until the first divided region or join starts the workers, 1
 * once it has, and -1 when `nish_pool_disable` keeps the runtime unpooled. It
 * changes only under the lock, and is read without it once it is not 0. */
static struct {
  pthread_mutex_t mu;
  pthread_cond_t work; /* a worker waits here for a job */
  pthread_cond_t done; /* a caller waits here for its count to reach 0 */
  nish_job *head, *tail;
  int state;
  int low; /* the trim threshold was lowered for a parked pool */
} nish_pool = {PTHREAD_MUTEX_INITIALIZER, PTHREAD_COND_INITIALIZER, PTHREAD_COND_INITIALIZER, 0, 0, 0, 0};

/* The front of the queue, or 0 when it is empty. The lock is held. `head` is
 * also read without it, by a thread spinning before it parks, so it is
 * written with an atomic store (relaxed: the lock still orders the job's
 * contents, since nothing takes a job without it). */
static nish_job *nish_job_take(void) {
  nish_job *j = nish_pool.head;
  if (j) {
    __atomic_store_n(&nish_pool.head, j->next, __ATOMIC_RELAXED);
    if (!j->next) nish_pool.tail = 0;
  }
  return j;
}

/* One job finished, with the lock held. Nothing may touch `j` after the count
 * reaches 0, since its caller is then free to return and take its frame. The
 * count is read without the lock by a caller spinning, as `head` is. */
static void nish_job_done(nish_job *j) {
  if (__atomic_sub_fetch(j->pending, 1, __ATOMIC_RELAXED) == 0) pthread_cond_broadcast(&nish_pool.done);
}

/* How long a thread that finds nothing to do looks again before it sleeps:
 * 2,048 pauses, measured at 18 us on the four-core Xeon of docs/wp20-threads.md
 * section 8e. A program that divides one region usually divides the next one
 * straight after it, and a worker still spinning picks that up without the
 * futex wake that costs more than the spin; a caller still spinning sees its
 * last job finish without one either. The look is a relaxed load and a pause,
 * which leaves the core to its hyperthread sibling meanwhile. */
#define NISH_POOL_SPIN 2048

static void nish_cpu_relax(void) {
#if defined(__x86_64__) || defined(__i386__)
  __builtin_ia32_pause();
#elif defined(__aarch64__)
  __asm__ __volatile__("yield");
#endif
}

/* Takes jobs off the front of the queue and runs them until `*pending` is 0,
 * spinning and then sleeping on `cv` while the queue is empty and the count is
 * not. A worker passes a count that never reaches 0 and sleeps on `work`; a
 * caller passes its own count and sleeps on `done`. The count is read under
 * the lock before the caller returns, which orders every job's writes before
 * it. A worker's arena is its own, not a caller's: the storage class is what
 * makes the two disjoint (WP20 T0). Nothing a job leaves in it outlives the
 * job -- a string or an array of scalars a chunk or a task answers, sends or
 * stores through a guard is copied out before the job returns (runtime-cross.c),
 * and the language refuses every other result that would point into the arena
 * -- so it is rewound for the next one rather than freed, and kept only when it
 * is one ordinary chunk. A larger one goes back to malloc, which under glibc
 * keeps it for the next job (`nish_pool_ready`'s thresholds); a worker that
 * then finds the queue empty for a second hands the memory back once before it
 * sleeps for good, so a parked pool does not hold a burst's temporaries.
 * `malloc_trim` alone cuts back only the main arena's top: a worker's own arena
 * is cut back when a large free reaches its top and the top is past the trim
 * threshold. So the worker lowers the threshold to glibc's own 128 KB, frees a
 * 16 MB block through its arena to make that cut, and then trims. The
 * threshold stays low until the next region starts (`nish_jobs_run`), so the
 * blocks a join adopted from a worker's arena go back to the system too when
 * the caller frees them later. The lowering and the restore both run under the
 * pool lock, so a region never runs with the low threshold; the free and the
 * trim run outside it, and a region that starts meanwhile only makes that free
 * keep its block in the arena, to be trimmed after the next job it runs. */
static void nish_pool_drain(int64_t *pending, pthread_cond_t *cv, int worker) {
#ifdef __GLIBC__
  int held = 0;
#endif
  pthread_mutex_lock(&nish_pool.mu);
  for (;;) {
    nish_job *j = nish_job_take();
    if (j) {
      pthread_mutex_unlock(&nish_pool.mu);
      j->run(j);
      if (worker) {
        nish_reset_arena();
        if (nish_arena.cap > 65536) nish_free_arena();
#ifdef __GLIBC__
        held = 1;
#endif
      }
      pthread_mutex_lock(&nish_pool.mu);
      nish_job_done(j);
    } else if (*pending == 0) {
      break;
    } else {
      pthread_mutex_unlock(&nish_pool.mu);
      for (int i = 0; i < NISH_POOL_SPIN && __atomic_load_n(pending, __ATOMIC_RELAXED) &&
                      !__atomic_load_n(&nish_pool.head, __ATOMIC_RELAXED);
           i++)
        nish_cpu_relax();
      pthread_mutex_lock(&nish_pool.mu);
      if (*pending != 0 && !nish_pool.head) {
#ifdef __GLIBC__
        if (held) {
          struct timespec t;
          clock_gettime(CLOCK_REALTIME, &t);
          t.tv_sec++;
          if (pthread_cond_timedwait(cv, &nish_pool.mu, &t) != 0) {
            held = 0;
            if (!nish_pool.low) mallopt(M_TRIM_THRESHOLD, 128 << 10);
            nish_pool.low = 1;
            pthread_mutex_unlock(&nish_pool.mu);
            void *volatile top = malloc(16 << 20);
            free(top);
            malloc_trim(0);
            pthread_mutex_lock(&nish_pool.mu);
          }
        } else
#endif
          pthread_cond_wait(cv, &nish_pool.mu);
      }
    }
  }
  pthread_mutex_unlock(&nish_pool.mu);
}

static void *nish_pool_worker(void *unused) {
  (void)unused;
  nish_par_depth = 1;
  nish_pool_thread = 1;
  int64_t never = 1;
  nish_pool_drain(&never, &nish_pool.work, 1);
  return 0;
}

/* A forked child has only the thread that forked, so it starts with an empty
 * queue and no workers, and starts its own on its first divided call. It takes
 * fresh copies of the lock and the condition variables rather than the ones
 * the parent's workers may have held or been waiting on, so nothing has to be
 * held across the fork. */
static void nish_pool_child(void) {
  nish_pool.head = nish_pool.tail = 0;
  if (nish_pool.state > 0) nish_pool.state = 0;
  pthread_mutex_init(&nish_pool.mu, 0);
  pthread_cond_init(&nish_pool.work, 0);
  pthread_cond_init(&nish_pool.done, 0);
}

/* Whether jobs go to the pool, starting it on the first call: one worker per
 * CPU but the caller's, up to `NISH_PAR_MAX`. A worker that cannot be created
 * leaves fewer, and none is a pool that works, because the caller drains the
 * queue itself. Detached, since nothing joins a worker: it parks until the
 * process exits. */
static int nish_pool_ready(void) {
  int state = __atomic_load_n(&nish_pool.state, __ATOMIC_ACQUIRE);
  if (state != 0) return state > 0;
  pthread_mutex_lock(&nish_pool.mu);
  if (nish_pool.state == 0) {
    int64_t n = nish_cpu_count() - 1;
    if (n > NISH_PAR_MAX - 1) n = NISH_PAR_MAX - 1; /* a region queues at most this many */
    for (int64_t i = 0; i < n; i++) {
      pthread_t th;
      if (pthread_create(&th, 0, nish_pool_worker, 0) != 0) break;
      pthread_detach(th);
    }
    pthread_atfork(0, 0, nish_pool_child);
#ifdef __GLIBC__
    /* glibc otherwise trims the heap top, or unmaps, every chunk of 128 KB or
     * more an arena release frees, and a task or element that builds a 1 MB
     * temporary then pays a page fault per 4 KB of it on every call: 200 such
     * tasks took 314 ms at one thread, 48 ms with these. glibc's own threshold
     * starts at 128 KB and rises only once an mmapped chunk is freed, to at
     * most 32 MB on a 64-bit target with a trim threshold of twice that, so
     * these are the values it reaches by itself, from the first call on; a
     * worker's idle trim in `nish_pool_drain` lowers the trim threshold and
     * hands the memory back once the pool parks, and the next region sets it
     * to 64 MB again. Without that a parked pool kept each worker's arena top,
     * 82 MB after four maps of 1.2 million strings on four threads, rather than
     * 2.3 MB (`tests/link/par_map_idle`). Set here, once a program first runs work on other threads; a
     * region below its grain, or at one thread, runs as the loop it would have
     * been and keeps that loop's costs. A pool with no worker, at one CPU or
     * `NISH_NUM_THREADS=1`, has nothing that parks to trim, and keeps what a
     * join freed up to the 64 MB at which glibc trims the heap top itself.
     * Trimming at the end of each join instead took that idle 18 MB to 2 MB,
     * but took ten joins of eight 16 MB tasks from 93 ms to 121-138 ms, since
     * every join faulted its temporaries in again. */
    mallopt(M_MMAP_THRESHOLD, 32 << 20);
    mallopt(M_TRIM_THRESHOLD, 64 << 20);
#endif
    __atomic_store_n(&nish_pool.state, 1, __ATOMIC_RELEASE);
  }
  state = nish_pool.state;
  pthread_mutex_unlock(&nish_pool.mu);
  return state > 0;
}

/* The unpooled path's thread: one job, then the arena freed, since nothing
 * else has a pointer to it once the thread exits. */
static void *nish_job_thread(void *p) {
  nish_job *j = (nish_job *)p;
  nish_par_depth = 1;
  nish_pool_thread = 1;
  j->run(j);
  nish_free_arena();
  return 0;
}

/* What a sized scope's threads wait on before they run their jobs: 0 until
 * every thread is started, then 1 to run, or -1 when one could not be started
 * and none of them may run. */
typedef struct {
  pthread_mutex_t mu;
  pthread_cond_t cv;
  int state;
} nish_gate;

/* A sized scope's thread's argument: its job and the gate it waits on. */
typedef struct {
  nish_job *job;
  nish_gate *gate;
} nish_sized_start;

/* A sized scope's thread: it waits at the gate, then runs its job as the
 * unpooled path does, or returns at once when the start was called off. */
static void *nish_sized_thread(void *p) {
  nish_sized_start *start = (nish_sized_start *)p;
  nish_gate *gate = start->gate;
  pthread_mutex_lock(&gate->mu);
  while (gate->state == 0) pthread_cond_wait(&gate->cv, &gate->mu);
  int go = gate->state > 0;
  pthread_mutex_unlock(&gate->mu);
  return go ? nish_job_thread(start->job) : 0;
}

/* Runs every job of the list `jobs` on a thread of its own with a stack of
 * `stack` bytes, and returns 0 once every one has finished, or the positive
 * errno of the first thing that failed: `pthread_attr_init`,
 * `pthread_attr_setguardsize`, `pthread_attr_setstacksize` or a
 * `pthread_create` (EAGAIN when the system is out of threads or of memory
 * for the stack), or ENOMEM when the starts cannot be allocated. The start is
 * all or nothing: each thread waits at a gate until every one has been
 * created, so on a failure the threads that did start are joined having run
 * nothing, and no job runs at all. Running the jobs on a smaller stack instead
 * would trade the error for an overflow nobody can read.
 *
 * The calling thread runs none of the jobs, since its own stack is the one
 * that was too small. The size is rounded up to the page and to the
 * platform's minimum, a page is added for what the C library keeps at the top
 * of a thread's stack, and a guard page sits below it, so a task that
 * overflows faults. A job runs at depth 1, as on a worker, so anything it
 * divides runs inline. Out of line and cold, so `nish_scope_try_join` keeps
 * the body it had before the option, plus one load and a branch. */
__attribute__((noinline, cold)) static int nish_jobs_run_sized(nish_job *jobs, int64_t stack) {
#ifdef _WIN32
  /* WP79 S3b: winpthreads has no `sysconf` and no guard size. A Windows
   * thread's stack ends in the guard page the system keeps below its committed
   * part, so an overflow faults there with nothing set, and the page is the
   * x86-64 one, 4096 bytes, with no minimum below it. */
  size_t page = 4096;
  size_t size = ((size_t)stack + page - 1) / page * page;
#else
  long sys = sysconf(_SC_PAGESIZE);
  size_t page = sys > 0 ? (size_t)sys : 4096;
  size_t size = ((size_t)stack + page - 1) / page * page;
  /* sysconf, not PTHREAD_STACK_MIN: a strict -std=c11 build hides the macro. */
  long min = sysconf(_SC_THREAD_STACK_MIN);
  if (min > 0 && size < (size_t)min) size = (size_t)min;
#endif
  size_t count = 0;
  for (nish_job *j = jobs; j; j = j->next) count++;
  nish_sized_start *starts = (nish_sized_start *)malloc(count * sizeof *starts);
  if (!starts) return ENOMEM;
  pthread_attr_t attr;
  int rc = pthread_attr_init(&attr);
  if (rc != 0) {
    free(starts);
    return rc;
  }
#ifdef _WIN32
  if ((rc = pthread_attr_setstacksize(&attr, size + page)) != 0) {
#else
  if ((rc = pthread_attr_setguardsize(&attr, page)) != 0 ||
      (rc = pthread_attr_setstacksize(&attr, size + page)) != 0) {
#endif
    pthread_attr_destroy(&attr);
    free(starts);
    return rc;
  }
  nish_gate gate;
  pthread_mutex_init(&gate.mu, 0);
  pthread_cond_init(&gate.cv, 0);
  gate.state = 0;
  size_t started = 0;
  for (nish_job *j = jobs; j; j = j->next) {
    starts[started].job = j;
    starts[started].gate = &gate;
    rc = pthread_create(&j->th, &attr, nish_sized_thread, &starts[started]);
    if (rc != 0) break;
    started++;
  }
  pthread_attr_destroy(&attr);
  pthread_mutex_lock(&gate.mu);
  gate.state = rc == 0 ? 1 : -1;
  pthread_cond_broadcast(&gate.cv);
  pthread_mutex_unlock(&gate.mu);
  for (size_t i = 0; i < started; i++) pthread_join(starts[i].job->th, 0);
  pthread_cond_destroy(&gate.cv);
  pthread_mutex_destroy(&gate.mu);
  free(starts);
  return rc;
}

/* Runs `lead` on this thread and the list `rest` elsewhere, oldest first, and
 * returns once every one of them has finished. The caller runs `lead` itself,
 * so N jobs keep N-1 other threads busy and this one is not idle, and then
 * takes queued jobs off the front until the queue is empty: a job no worker is
 * free for runs here, in order, so running short of threads costs speed and
 * never an answer, and a region never waits for a worker to wake when it
 * could be doing the work. A job taken here runs in this thread's arena, as
 * `lead` does.
 *
 * The queue is shared, so a caller can take a job another caller queued. That
 * is safe for the same reason the order is: a job only ever waits on jobs
 * queued before it, and those have all been taken by a thread already. */
static void nish_jobs_run(nish_job *lead, nish_job *rest) {
  int64_t pending = 0;
  int pooled = rest && nish_par_depth == 0 && nish_pool_ready();
  nish_job *last = 0, *inline_from = 0;
  if (pooled) {
    for (nish_job *j = rest; j; j = j->next) {
      j->pending = &pending;
      pending++;
      last = j;
    }
    pthread_mutex_lock(&nish_pool.mu);
    if (nish_pool.tail) nish_pool.tail->next = rest;
    else __atomic_store_n(&nish_pool.head, rest, __ATOMIC_RELAXED);
    nish_pool.tail = last;
#ifdef __GLIBC__
    /* A parked pool lowered the trim threshold (`nish_pool_drain`): a burst
       keeps its temporaries again. */
    if (nish_pool.low) mallopt(M_TRIM_THRESHOLD, 64 << 20);
    nish_pool.low = 0;
#endif
    /* One wake per job, rather than every parked worker for a job or two. */
    for (int64_t i = 0; i < pending; i++) pthread_cond_signal(&nish_pool.work);
    pthread_mutex_unlock(&nish_pool.mu);
  } else {
    /* Unpooled, a thread per job, and every job from the first thread that
     * cannot be created on runs here. Inside a job there is no thread at all:
     * a region or a scope in a chunk or a task runs on that one thread, in
     * order, rather than multiplying the threads by the nesting depth. */
    for (inline_from = rest; inline_from && nish_par_depth == 0; inline_from = inline_from->next)
      if (pthread_create(&inline_from->th, 0, nish_job_thread, inline_from) != 0) break;
  }
  nish_par_depth++;
  lead->run(lead);
  if (pooled) {
    nish_pool_drain(&pending, &nish_pool.done, 0);
  } else {
    for (nish_job *j = inline_from; j; j = j->next) j->run(j);
    for (nish_job *j = rest; j != inline_from; j = j->next) pthread_join(j->th, 0);
  }
  nish_par_depth--;
}
#endif

#ifdef NISH_PAR_WASM
/* ---- The browser's pool (docs/wp89-gfx.md, section 21) ----
 *
 * The page's loader starts the workers, each a Web Worker that instantiates
 * this module on the same shared memory and calls `nish_worker_run` with its
 * index, which never returns. The queue is the native pool's -- first in,
 * first out, the caller draining it too -- under a spinlock, since every
 * critical section is a few loads and stores. A worker with nothing to do
 * waits on `nish_wq_seq`, which every hand-in bumps; the main thread of a
 * page may not wait (`memory.atomic.wait32` throws there), so a caller spins
 * until its count reaches 0, watching for a worker's panic as it does. */
static int32_t nish_wq_lock;
static nish_job *nish_wq_head, *nish_wq_tail;
static int32_t nish_wq_seq;
/* Pieces of a region each worker ran: the gallery's check that more than one
 * worker drew a frame (tests/gfx-demos) reads them, through
 * `nish_worker_pieces`. */
static int32_t nish_wq_pieces[NISH_PAR_MAX];
static NISH_TLS int32_t nish_wq_index = -1;

static nish_job *nish_wq_take(void) {
  nish_wasm_lock(&nish_wq_lock);
  nish_job *j = nish_wq_head;
  if (j) {
    __atomic_store_n(&nish_wq_head, j->next, __ATOMIC_RELAXED);
    if (!j->next) nish_wq_tail = 0;
  }
  nish_wasm_unlock(&nish_wq_lock);
  return j;
}

/* The release orders the job's writes before its caller reads 0. */
static void nish_job_done(nish_job *j) { __atomic_sub_fetch(j->pending, 1, __ATOMIC_RELEASE); }

static void nish_jobs_run(nish_job *lead, nish_job *rest) {
  int64_t pending = 0;
  int pooled = rest && nish_par_depth == 0 && __atomic_load_n(&nish_wasm_workers, __ATOMIC_ACQUIRE) > 0;
  if (pooled) {
    nish_job *last = 0;
    for (nish_job *j = rest; j; j = j->next) {
      j->pending = &pending;
      pending++;
      last = j;
    }
    nish_wasm_lock(&nish_wq_lock);
    if (nish_wq_tail) nish_wq_tail->next = rest;
    else __atomic_store_n(&nish_wq_head, rest, __ATOMIC_RELAXED);
    nish_wq_tail = last;
    __atomic_fetch_add(&nish_wq_seq, 1, __ATOMIC_RELEASE);
    nish_wasm_unlock(&nish_wq_lock);
    __builtin_wasm_memory_atomic_notify(&nish_wq_seq, (uint32_t)pending);
  }
  nish_par_depth++;
  lead->run(lead);
  if (pooled) {
    nish_job *j;
    while ((j = nish_wq_take())) {
      j->run(j);
      nish_job_done(j);
    }
    while (__atomic_load_n(&pending, __ATOMIC_ACQUIRE) != 0)
      if (__atomic_load_n(&nish_wasm_failed, __ATOMIC_ACQUIRE)) nish_wasm_replay();
  } else {
    for (nish_job *j = rest; j; j = j->next) j->run(j);
  }
  nish_par_depth--;
}

/* The word `nish_worker_run` writes at the low end of a worker's stack. A
 * worker's stack is a block of the shared heap with no guard below it, so a
 * piece that overflows it writes over the heap; the word is a canary, read
 * after every piece, which turns an overflow that crossed it into a panic
 * the page reports. One that skips it (a frame larger than the word's
 * distance from the overflow) is not caught: docs/security/gfx.md, GFX-23. */
#define NISH_WQ_CANARY 0x6e697368u
static const char nish_wq_overflow[] = "a worker's piece overflowed its stack";

/* A worker's whole life: its script calls this once, with its index and the
 * low end of its stack. It runs at depth 1, as a native worker does, so a
 * region inside a job runs inline. An index past the pool's ceiling returns
 * at once and runs nothing. */
void nish_worker_run(int32_t index, uint32_t stack) {
  if (index < 0 || index >= NISH_PAR_MAX) return;
  volatile uint32_t *canary = (volatile uint32_t *)(uintptr_t)stack;
  *canary = NISH_WQ_CANARY;
  nish_wasm_worker = 1;
  nish_par_depth = 1;
  nish_pool_thread = 1;
  nish_wq_index = index;
  __atomic_fetch_add(&nish_wasm_workers, 1, __ATOMIC_RELEASE);
  for (;;) {
    int32_t seq = __atomic_load_n(&nish_wq_seq, __ATOMIC_ACQUIRE);
    nish_job *j = nish_wq_take();
    if (!j) {
      /* A frame's next region usually follows at once: look a while before
         sleeping, as the native pool does (NISH_POOL_SPIN). */
      for (int i = 0; i < 2048 && !__atomic_load_n(&nish_wq_head, __ATOMIC_RELAXED); i++) {
      }
      if (!__atomic_load_n(&nish_wq_head, __ATOMIC_RELAXED))
        __builtin_wasm_memory_atomic_wait32(&nish_wq_seq, seq, -1);
      continue;
    }
    j->run(j);
    if (*canary != NISH_WQ_CANARY) nish_wasm_die(0, -1, nish_wq_overflow, sizeof nish_wq_overflow - 1, 0, 0);
    nish_reset_arena();
    if (nish_arena.cap > 65536) nish_free_arena();
    nish_job_done(j);
  }
}

/* How many pieces of a region worker `index` has run, or -1 past the pool. */
int32_t nish_worker_pieces(int32_t index) {
  if (index < 0 || index >= NISH_PAR_MAX) return -1;
  return __atomic_load_n(&nish_wq_pieces[index], __ATOMIC_RELAXED);
}
#endif

#ifdef NISH_PAR_POOL
/* A divided region: `pieces` contiguous pieces of `[0, len)`, at most one
 * element apart in size, which the threads running it claim one at a time off
 * `next`. It lives in the caller's frame until every piece has run. */
typedef struct {
  nish_par_body body;
  void *ctx;
  int64_t base; /* the shortest piece's length */
  int64_t rem;  /* the first `rem` pieces are one longer */
  int64_t pieces;
  int64_t next; /* the next piece to claim; atomic */
} nish_par_region;

/* One thread's share of a region: the pieces it claims, however many. */
typedef struct {
  nish_job job;
  nish_par_region *region;
} nish_par_job;

static void nish_par_piece(nish_par_region *r, int64_t i) {
  int64_t lo = i * r->base + (i < r->rem ? i : r->rem);
  r->body(lo, lo + r->base + (i < r->rem ? 1 : 0), r->ctx);
}

/* Claims pieces until none is left. A worker rewinds its arena between them,
 * and frees it when the chunk it kept is larger than an ordinary one, so each
 * piece it runs finds the arena a whole job finds (`nish_pool_drain`). The
 * claim is relaxed: the pieces are fixed before the jobs are queued, under the
 * lock, and the join orders every piece's writes before the caller goes on. */
static void nish_par_run(nish_job *j) {
  nish_par_region *r = ((nish_par_job *)j)->region;
  int64_t i;
  while ((i = __atomic_fetch_add(&r->next, 1, __ATOMIC_RELAXED)) < r->pieces) {
    nish_par_piece(r, i);
    if (nish_pool_thread) {
      nish_reset_arena();
      if (nish_arena.cap > 65536) nish_free_arena();
#ifdef NISH_PAR_WASM
      __atomic_fetch_add(&nish_wq_pieces[nish_wq_index], 1, __ATOMIC_RELAXED);
#endif
    }
  }
}

/* The caller's share: piece 0 first, which `next` starts past, then whatever
 * is left when it is done. */
static void nish_par_run_lead(nish_job *j) {
  nish_par_piece(((nish_par_job *)j)->region, 0);
  nish_par_run(j);
}
#endif

/* Without the pool every later region and join creates its threads and joins
 * them, as before it existed. For a library that can be unloaded, a Node addon
 * above all: a parked worker would outlive the code it runs. nish.h calls this
 * from a constructor in the shim, before any call can start the pool. */
void nish_pool_disable(void) {
#ifdef NISH_PAR_REAL
  pthread_mutex_lock(&nish_pool.mu);
  if (nish_pool.state == 0) __atomic_store_n(&nish_pool.state, -1, __ATOMIC_RELAXED);
  pthread_mutex_unlock(&nish_pool.mu);
#endif
}

void nish_parallel_range(nish_par_body body, void *ctx, int64_t len, int64_t grain) {
  if (len <= 0) return;
#ifdef NISH_PAR_POOL
  if (grain < 1) grain = 1;
  /* Never more threads than there is work for at the requested granularity,
   * and never more than the machine has. */
  /* Rounded up without `len + grain - 1`, which overflows -- undefined
     behaviour, and in practice a negative count that ran the whole range on
     one thread -- once `len` is within `grain` of 2^63
     (docs/security/runtime.md, RT-8). */
  int64_t chunks = len / grain + (len % grain != 0);
  int64_t n = nish_cpu_count();
  if (n > NISH_PAR_MAX) n = NISH_PAR_MAX;
  if (chunks < n) n = chunks;
  if (n <= 1 || nish_par_depth != 0) {
    body(0, len, ctx);
    return;
  }

  /* More pieces than threads, so a thread that runs slow -- a core shared
   * with another process, a worker that woke late -- takes fewer of them
   * rather than holding up the join: with one piece a thread, the join on the
   * four-core Xeon of docs/BENCHMARKS.md waited a quarter of each region for
   * the slowest. Never finer than the grain, which is what a piece must be
   * worth; a claim is one atomic add.
   *
   * Where the grain caps the count, it is rounded down to a multiple of the
   * threads, so every thread runs the same number of pieces: bench/par-nbody's
   * 3072 probes at grain 250 are 13 chunks, and 13 pieces on four threads left
   * one thread a fourth piece while three sat idle at the join -- about a fifth
   * of each region's wall time. Twelve pieces of 256 end together. Fewer than `n`
   * chunks are dropped and `n` is at most `chunks`, so `pieces` stays at least
   * `n` and a piece stays under two grains. */
  int64_t pieces = n * NISH_PAR_PIECES;
  if (chunks < pieces) pieces = chunks - chunks % n;
  /* Contiguous pieces, the remainder spread one element at a time over the
   * first `len % pieces` of them, so the longest is never more than one
   * element longer than the shortest. Contiguous rather than strided because
   * two threads then never write the same cache line except at a boundary. */
  nish_par_region region = {body, ctx, len / pieces, len % pieces, pieces, 1};
  nish_par_job jobs[NISH_PAR_MAX];
  for (int64_t i = 0; i < n; i++) {
    jobs[i].job.next = &jobs[i + 1].job;
    jobs[i].job.run = i == 0 ? nish_par_run_lead : nish_par_run;
    jobs[i].region = &region;
  }

  /* The caller runs piece 0 itself, in its own arena, which means piece 0
   * behaves exactly as a sequential call would -- the asymmetry is deliberate
   * and is why what a body's result may hold is the surface's question rather
   * than this file's: a string or an array of scalars is copied out of the
   * piece's arena, whichever it ran in, by the trampoline the compiler emits
   * (runtime-cross.c), and the surface refuses every other allocated result. */
  jobs[n - 1].job.next = 0;
  nish_jobs_run(&jobs[0].job, jobs[0].job.next);
#else
  (void)grain;
  body(0, len, ctx);
#endif
}

/* ---- A scope's tasks (wp29 P2) ----
 *
 * A task is filed when it is spawned and run when its scope joins, which is
 * what keeps a scope race-free without a borrow checker: while the tasks run,
 * the thread that opened the scope is inside the join and runs nothing else,
 * the tasks write nothing but their own payloads (the language's rule), and
 * every store into the caller's memory is a `finish` made on the caller's
 * thread after the last task has finished.
 *
 * The filed tasks are one list per thread, newest first, and each carries the
 * scope it belongs to. Only the thread that opened a scope files into it or
 * joins it, so the list needs no lock, and scopes may nest: a join takes its
 * own scope's tasks out of the list and leaves the rest. */
typedef struct nish_task {
#ifdef NISH_PAR_POOL
  nish_job job;
#endif
  struct nish_task *next;
  void *scope;
  nish_task_fn run;
  nish_task_fn finish;
  /* The copied payload, aligned for any field it holds. */
  uint64_t payload[];
} nish_task;

static NISH_TLS nish_task *nish_tasks = 0;

#ifdef NISH_PAR_POOL
static void nish_task_run(nish_job *j) {
  nish_task *t = (nish_task *)j;
  t->run(t->payload);
}
#endif

/* The end of the program when an allocation of this file's fails: the scope's
 * task list and a channel's buffer are the two, and neither has a way to go on
 * without the memory. */
static void nish_par_oom(void) {
#ifdef NISH_PAR_WASM
  nish_wasm_oom();
#else
  nish_panic_claim();
  (void)!write(2, "nish: out of memory\n", 20);
  nish_fatal_exit();
#endif
}

void nish_scope_spawn(void *scope, nish_task_fn run, nish_task_fn finish, const void *payload, int64_t size) {
  nish_task *t = (nish_task *)malloc(sizeof(nish_task) + (size_t)size);
  /* Out of memory is the end of the program, as it is for every other
   * allocation the runtime makes: running the task here instead would store
   * its answer ahead of tasks filed before it, and a later spawn into the same
   * slot has to be the one that stays. */
  if (!t) nish_par_oom();
  t->scope = scope;
  t->run = run;
  t->finish = finish;
#ifdef NISH_PAR_POOL
  t->job.run = nish_task_run;
#endif
  memcpy(t->payload, payload, (size_t)size);
  t->next = nish_tasks;
  nish_tasks = t;
}

int32_t nish_scope_try_join(void *scope) {
  /* This scope's tasks, oldest first: the list is newest first, and moving each
   * one to the front of `mine` reverses it. */
  nish_task *mine = 0;
  nish_task **link = &nish_tasks;
  while (*link) {
    nish_task *t = *link;
    if (t->scope == scope) {
      *link = t->next;
      t->next = mine;
#ifdef NISH_PAR_POOL
      t->job.next = (nish_job *)mine;
#endif
      mine = t;
    } else {
      link = &t->next;
    }
  }
  if (!mine) return 0;
#ifdef NISH_PAR_REAL
  /* The stack `scopeWithStack` asked for, `ThreadScope`'s first and only field
   * (std/threads.ts), or 0 for `scope()`. A scope with one runs every task on
   * a thread of its own that has it; the checker refuses a scope inside a
   * task, so this thread is never one of those. */
  int32_t stack = *(const int32_t *)scope;
  if (__builtin_expect(stack > 0, 0)) {
    int rc = nish_jobs_run_sized(&mine->job, stack);
    if (__builtin_expect(rc != 0, 0)) {
      /* No task ran, so none has an answer to store: the tasks are freed
       * and the error is the join's (`ThreadScope.join`). */
      while (mine) {
        nish_task *t = mine;
        mine = t->next;
        free(t);
      }
      return rc;
    }
  } else {
    /* The first task on this thread and the rest on the pool, in the order
     * they were spawned, which is the order a task no worker is free for runs
     * in here, and the order every task runs in when the scope is joined
     * inside another job (`nish_jobs_run`). */
    nish_jobs_run(&mine->job, mine->job.next);
  }
#elif defined(NISH_PAR_WASM)
  /* A worker's stack is the page's to size: `scopeWithStack` runs as `scope`
   * does. */
  nish_jobs_run(&mine->job, mine->job.next);
#else
  for (nish_task *t = mine; t; t = t->next) t->run(t->payload);
#endif
  /* The stores, in the order the tasks were spawned, so two tasks with one
   * destination leave the later one's answer there, as they would in sequence. */
  while (mine) {
    nish_task *t = mine;
    mine = t->next;
    t->finish(t->payload);
    free(t);
  }
  return 0;
}

/* The join the compiler emits at each exit of a scope's block. It never sees
 * a sized scope with a task left: the checker requires a sized scope's own
 * `join()` as a statement of its block, with no exit before it and no
 * `spawn` after it, and that join took every task. So the status is always
 * 0 here. */
void nish_scope_join(void *scope) { (void)nish_scope_try_join(scope); }

/* The wasm threads configuration (NISH_PAR_WASM) defines neither a lock's
 * contended path nor a channel: a program that uses either fails at the
 * page's link, which names the symbol (docs/wp89-gfx.md, section 21, "Left
 * out"). Both would wait, and the page's main thread may not. */
#ifndef NISH_PAR_WASM

/* ---- A lock's contended path (wp29 P3) ----
 *
 * The compiler takes a free lock inline, so this runs only when the word was
 * held: another task is inside its critical section, which the language keeps
 * short -- one lock at a time, nothing waited on while it is held -- so a few
 * relaxed reads usually see it free again. Past that the holder may have been
 * descheduled, and spinning would only keep it off the core, so each further
 * try first yields. The swap that takes the word is the acquire the inline
 * path would have made. */
void nish_mutex_wait(int32_t *word) {
#ifdef NISH_PAR_REAL
  int spins = 0;
#endif
  for (;;) {
    int32_t free_word = 0;
    if (__atomic_load_n(word, __ATOMIC_RELAXED) == 0 &&
        __atomic_compare_exchange_n(word, &free_word, 1, 0, __ATOMIC_ACQUIRE, __ATOMIC_RELAXED))
      return;
#ifdef NISH_PAR_REAL
    if (spins < 64) spins++;
    else sched_yield();
#endif
  }
}

/* ---- A channel of scalars (wp29 P3, section 4.4) ----
 *
 * The `Channel` object lives in the arena of the thread that declared it, and
 * holds one 64-bit word, `state`, that this file owns: 0 before the channel is
 * first used, the address of its `nish_channel` after that, and
 * `NISH_CHANNEL_DRAINED` once its receiver has drained it closed and it has
 * been given back. Every function here takes the address of that word.
 *
 * The buffer is outside every arena, because the senders' arenas are freed
 * when their scope joins and a value sent has to outlive its sender. Each slot
 * is 8 bytes: the compiler widens a scalar into one and narrows it back
 * (src/features/parallel/emit.ts). The channel is unbounded, so `send` never waits.
 *
 * `pending` is what keeps the channel open: 1 for the scope that has not yet
 * started to join, plus 1 for each task filed that may send on it. The
 * compiler adds a sender at its spawn and takes it away when the task returns,
 * and takes the scope's 1 away just before the join (`nish_channel_count`,
 * -1), so the channel closes when the join has started and every sender has
 * returned -- at once, when no task may send on it. All three happen on the
 * thread that declared the channel until the join, so the word is made there,
 * before any task can touch it, and never by two threads at once.
 *
 * One receiver, the language's rule, takes values off the front. When it
 * finds the channel closed and empty it gives the buffer back and records
 * that, so a second loop over the channel ends at once. Nothing is left to
 * touch it then: every sender has returned, and the parent sends only before
 * the scope's block (docs/LANGUAGE.md, "Channels"). */
#define NISH_CHANNEL_DRAINED 1

typedef struct {
  int64_t *slots;
  int64_t head, tail, cap;
  int64_t pending;
#ifdef NISH_PAR_REAL
  pthread_mutex_t mu;
  pthread_cond_t cv;
#endif
} nish_channel;

static nish_channel *nish_channel_of(int64_t *state) {
  nish_channel *c = (nish_channel *)(intptr_t)*state;
  if (!c) {
    c = (nish_channel *)calloc(1, sizeof(nish_channel));
    if (!c) nish_par_oom();
    c->pending = 1;
#ifdef NISH_PAR_REAL
    pthread_mutex_init(&c->mu, 0);
    pthread_cond_init(&c->cv, 0);
#endif
    *state = (int64_t)(intptr_t)c;
  }
#ifdef NISH_PAR_REAL
  pthread_mutex_lock(&c->mu);
#endif
  return c;
}

/* Every path out of `nish_channel_of` holds the lock; this gives it back,
 * waking the receiver first, since whatever changed may be what it waits on. */
static void nish_channel_done(nish_channel *c) {
#ifdef NISH_PAR_REAL
  pthread_cond_broadcast(&c->cv);
  pthread_mutex_unlock(&c->mu);
#else
  (void)c;
#endif
}

void nish_channel_send(int64_t *state, int64_t value) {
  /* The checker keeps a send off a drained channel (every sender has returned
   * before it closes, and the parent sends only before its scope); this keeps
   * the sentinel from being read as an address if that ever slips. */
  if (*state == NISH_CHANNEL_DRAINED) return;
  nish_channel *c = nish_channel_of(state);
  if (c->tail == c->cap) {
    c->cap = c->cap ? c->cap * 2 : 64;
    c->slots = (int64_t *)realloc(c->slots, (size_t)c->cap * sizeof(int64_t));
    if (!c->slots) nish_par_oom();
  }
  c->slots[c->tail++] = value;
  nish_channel_done(c);
}

void nish_channel_count(int64_t *state, int64_t delta) {
  if (*state == NISH_CHANNEL_DRAINED) return; /* as in `nish_channel_send` */
  nish_channel *c = nish_channel_of(state);
  c->pending += delta;
  nish_channel_done(c);
}

int32_t nish_channel_receive(int64_t *state, int64_t *out) {
  if (*state == NISH_CHANNEL_DRAINED) return 0;
  nish_channel *c = nish_channel_of(state);
#ifdef NISH_PAR_REAL
  while (c->head == c->tail && c->pending != 0) pthread_cond_wait(&c->cv, &c->mu);
#endif
  if (c->head != c->tail) {
    *out = c->slots[c->head++];
    /* Emptied: the next value goes back to the front, so a buffer only grows
     * while the senders are ahead of the receiver. */
    if (c->head == c->tail) c->head = c->tail = 0;
    nish_channel_done(c);
    return 1;
  }
  /* Without threads every sender has returned by the time a receiver runs:
   * the tasks run one after another in spawn order, and every sender is
   * spawned before the one receiver (C6). An empty channel that is still open
   * here is a broken invariant, not a wait. */
  if (c->pending != 0) __builtin_trap();
#ifdef NISH_PAR_REAL
  pthread_mutex_unlock(&c->mu);
  pthread_mutex_destroy(&c->mu);
  pthread_cond_destroy(&c->cv);
#endif
  free(c->slots);
  free(c);
  *state = NISH_CHANNEL_DRAINED;
  return 0;
}

#endif /* !NISH_PAR_WASM */
