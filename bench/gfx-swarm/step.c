// bench/gfx-swarm/step.c: the C twin of examples/gfx/demos/swarm-sim.ts's
// step, a loop this bench wrote, not a library. It is the same operations in
// the same order on the same f32s: the xorshift seeding, the stable counting
// sort by cell, the neighbour sums kept in four lanes and added lane 0 first,
// `steer`, and the move in id order. Built with -ffp-contract=off, so no
// multiply and add fuse, it answers the same `swarmHash` as every Nish mode
// for the same count and steps, which bench/gfx-swarm/run.mjs checks.
//
//   step [--count N] [--steps N] [--threads N]
//
// Built plain, it runs on one thread and `--threads` is ignored. Built with
// -DSWARM_PTHREADS -pthread, step 2 runs across `--threads` threads (default
// every online core), each taking the next of eight pieces a thread from a
// shared counter, as the Nish runtime's parallel range does; the threads are
// made once and meet at a barrier each step.
//
// It is not a like-for-like ceiling on the Nish step: it skips the copy of
// each position before the step (the demo's OX and OY, which `draw`
// interpolates from), and in pthreads mode its threads write the new
// velocities straight into NVX and NVY, with no per-step answer buffer to
// fill and unpack, and stay alive across steps instead of being handed each
// step's work afresh. Its hash is held to the Nish step's by tests/gfx/checks/swarm.js
// ("gfx: bench/gfx-swarm/step.c built at -O3 -ffp-contract=off and stepped
// ... prints the hash bench/gfx-swarm/main.ts prints ...").
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#ifdef SWARM_PTHREADS
#include <pthread.h>
#include <stdatomic.h>
#include <unistd.h>
#endif

#define SWARM_MAX 1048576
#define PADDED (SWARM_MAX + 4)
#define CELLS_MAX 524288

static float PX[SWARM_MAX], PY[SWARM_MAX], VX[SWARM_MAX], VY[SWARM_MAX];
static float SX[PADDED], SY[PADDED], SVX[PADDED], SVY[PADDED];
static int32_t ORDER[SWARM_MAX], CELL[SWARM_MAX];
static int32_t START[CELLS_MAX + 1], CURSOR[CELLS_MAX];
static float NVX[SWARM_MAX], NVY[SWARM_MAX];

static int count, grid;
static float side;

#define ZERO ((float)0.0)
#define ONE ((float)1.0)
#define R2 ((float)1.0)
#define S2 ((float)0.16)
#define EPS2 ((float)0.000001)
#define ALIGN ((float)1.5)
#define COHERE ((float)0.9)
#define SEPARATE ((float)0.12)
#define WALL ((float)6.0)
#define MARGIN ((float)2.0)
#define VMIN ((float)1.5)
#define VMAX ((float)4.0)
#define DT ((float)0.008333334)

static uint32_t xorshift(uint32_t x) {
  x ^= x << 13;
  x ^= x >> 17;
  x ^= x << 5;
  return x;
}

static float unit(uint32_t s) { return (float)(s >> 8) * (float)0.000000059604645; }

static void init(int n) {
  count = n < 1 ? 1 : n > SWARM_MAX ? SWARM_MAX : n;
  double s0 = ceil(sqrt((double)count / 3.0));
  side = (float)s0;
  grid = (int)s0;
  uint32_t s = 2463534242u;
  for (int i = 0; i < count; i++) {
    s = xorshift(s);
    float x = unit(s) * side;
    s = xorshift(s);
    float y = unit(s) * side;
    s = xorshift(s);
    float ux = unit(s) - (float)0.5;
    s = xorshift(s);
    float uy = unit(s) - (float)0.5;
    PX[i] = x;
    PY[i] = y;
    VX[i] = ux * (float)4.0;
    VY[i] = uy * (float)4.0;
  }
}

static int cell_at(float v) {
  int c = (int)v;
  return c < 0 ? 0 : c >= grid ? grid - 1 : c;
}

static void sort_by_cell(void) {
  int cells = grid * grid;
  memset(CURSOR, 0, sizeof(int32_t) * (size_t)cells);
  for (int i = 0; i < count; i++) {
    int c = cell_at(PY[i]) * grid + cell_at(PX[i]);
    CELL[i] = c;
    CURSOR[c]++;
  }
  int at = 0;
  for (int c = 0; c < cells; c++) {
    START[c] = at;
    int here = CURSOR[c];
    CURSOR[c] = at;
    at += here;
  }
  START[cells] = at;
  for (int i = 0; i < count; i++) {
    int k = CURSOR[CELL[i]]++;
    ORDER[k] = i;
    SX[k] = PX[i];
    SY[k] = PY[i];
    SVX[k] = VX[i];
    SVY[k] = VY[i];
  }
}

static void steer(int k, float x, float y, float vx, float vy, float n, float ax, float ay, float cx,
                  float cy, float px, float py) {
  float fx = px * SEPARATE;
  float fy = py * SEPARATE;
  if (n > ZERO) {
    fx = fx + (ax / n - vx) * ALIGN + (cx / n) * COHERE;
    fy = fy + (ay / n - vy) * ALIGN + (cy / n) * COHERE;
  }
  if (x < MARGIN) fx = fx + (MARGIN - x) * WALL;
  if (x > side - MARGIN) fx = fx - (x - (side - MARGIN)) * WALL;
  if (y < MARGIN) fy = fy + (MARGIN - y) * WALL;
  if (y > side - MARGIN) fy = fy - (y - (side - MARGIN)) * WALL;
  float nx = vx + fx * DT;
  float ny = vy + fy * DT;
  float s = (float)sqrt((double)(nx * nx + ny * ny));
  if (s > VMAX) {
    float f = VMAX / s;
    nx = nx * f;
    ny = ny * f;
  } else if (s < VMIN && s > ZERO) {
    float f = VMIN / s;
    nx = nx * f;
    ny = ny * f;
  }
  NVX[k] = nx;
  NVY[k] = ny;
}

// Step 2 for sorted place k: four lanes' sums, lane l taking the neighbours
// at j + l of each run of four, added lane 0 first as nish:simd's `sum` adds.
static void kernel(int k) {
  float x = SX[k], y = SY[k];
  int gx = cell_at(x), gy = cell_at(y);
  int left = gx > 0 ? gx - 1 : 0;
  int right = gx < grid - 1 ? gx + 2 : grid;
  float n[4] = {0}, ax[4] = {0}, ay[4] = {0}, cx[4] = {0}, cy[4] = {0}, px[4] = {0}, py[4] = {0};
  for (int row = gy > 0 ? gy - 1 : 0; row <= gy + 1 && row < grid; row++) {
    int hi = START[row * grid + right];
    for (int j = START[row * grid + left]; j < hi; j += 4) {
      for (int l = 0; l < 4; l++) {
        int jl = j + l;
        if (jl < hi && jl != k) {
          float dx = SX[jl] - x;
          float dy = SY[jl] - y;
          float d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            n[l] = n[l] + ONE;
            ax[l] = ax[l] + SVX[jl];
            ay[l] = ay[l] + SVY[jl];
            cx[l] = cx[l] + dx;
            cy[l] = cy[l] + dy;
            if (d2 < S2 && d2 > EPS2) {
              px[l] = px[l] - dx / d2;
              py[l] = py[l] - dy / d2;
            }
          }
        }
      }
    }
  }
#define SUM4(v) (((v[0] + v[1]) + v[2]) + v[3])
  steer(k, x, y, SVX[k], SVY[k], SUM4(n), SUM4(ax), SUM4(ay), SUM4(cx), SUM4(cy), SUM4(px), SUM4(py));
#undef SUM4
}

static float clamp_to(float v) { return v < ZERO ? ZERO : v > side ? side : v; }

static void move(void) {
  for (int k = 0; k < count; k++) {
    int i = ORDER[k];
    VX[i] = NVX[k];
    VY[i] = NVY[k];
    PX[i] = clamp_to(PX[i] + NVX[k] * DT);
    PY[i] = clamp_to(PY[i] + NVY[k] * DT);
  }
}

#ifdef SWARM_PTHREADS
#define PIECES 8
static int threads = 1;
static atomic_int next_piece;
static int pieces;
static int stop;
/* A barrier from a mutex and a condition variable: macOS has no
 * pthread_barrier_t. A generation count lets it be reused step after step. */
typedef struct {
  pthread_mutex_t lock;
  pthread_cond_t all_in;
  int need, waiting;
  unsigned generation;
} barrier_t;
static barrier_t start_line, finish_line;

static void barrier_init(barrier_t *b, int need) {
  pthread_mutex_init(&b->lock, NULL);
  pthread_cond_init(&b->all_in, NULL);
  b->need = need;
  b->waiting = 0;
  b->generation = 0;
}

static void barrier_wait(barrier_t *b) {
  pthread_mutex_lock(&b->lock);
  unsigned generation = b->generation;
  if (++b->waiting == b->need) {
    b->waiting = 0;
    b->generation++;
    pthread_cond_broadcast(&b->all_in);
  } else {
    while (generation == b->generation) pthread_cond_wait(&b->all_in, &b->lock);
  }
  pthread_mutex_unlock(&b->lock);
}

static void run_pieces(void) {
  for (;;) {
    int p = atomic_fetch_add(&next_piece, 1);
    if (p >= pieces) return;
    long lo = (long)count * p / pieces, hi = (long)count * (p + 1) / pieces;
    for (long k = lo; k < hi; k++) kernel((int)k);
  }
}

static void *worker(void *arg) {
  (void)arg;
  for (;;) {
    barrier_wait(&start_line);
    if (stop) return NULL;
    run_pieces();
    barrier_wait(&finish_line);
  }
}

static void kernels(void) {
  pieces = threads * PIECES;
  atomic_store(&next_piece, 0);
  barrier_wait(&start_line);
  run_pieces();
  barrier_wait(&finish_line);
}
#else
static void kernels(void) {
  for (int k = 0; k < count; k++) kernel(k);
}
#endif

static void step(void) {
  sort_by_cell();
  kernels();
  move();
}

static uint32_t fnv(uint32_t h, float f) {
  uint32_t b;
  memcpy(&b, &f, 4);
  for (int s = 0; s < 32; s += 8) {
    h ^= (b >> s) & 255u;
    h *= 16777619u;
  }
  return h;
}

static uint32_t hash(void) {
  uint32_t h = 2166136261u;
  for (int i = 0; i < count; i++) {
    h = fnv(h, PX[i]);
    h = fnv(h, PY[i]);
    h = fnv(h, VX[i]);
    h = fnv(h, VY[i]);
  }
  return h;
}

static long flag(int argc, char **argv, const char *name, long fallback) {
  for (int i = 1; i < argc - 1; i++) {
    if (strcmp(argv[i], name) == 0) return strtol(argv[i + 1], NULL, 10);
  }
  return fallback;
}

int main(int argc, char **argv) {
  int steps = (int)flag(argc, argv, "--steps", 100);
  init((int)flag(argc, argv, "--count", 100000));
#ifdef SWARM_PTHREADS
  long online = sysconf(_SC_NPROCESSORS_ONLN);
  threads = (int)flag(argc, argv, "--threads", online > 0 ? online : 1);
  if (threads < 1) threads = 1;
  barrier_init(&start_line, threads);
  barrier_init(&finish_line, threads);
  pthread_t *pool = malloc(sizeof(pthread_t) * (size_t)threads);
  for (int t = 1; t < threads; t++) pthread_create(&pool[t], NULL, worker, NULL);
  const char *mode = "pthreads";
#else
  int threads = 1;
  const char *mode = "1t";
#endif
  struct timespec t0, t1;
  clock_gettime(CLOCK_MONOTONIC, &t0);
  for (int s = 0; s < steps; s++) step();
  clock_gettime(CLOCK_MONOTONIC, &t1);
#ifdef SWARM_PTHREADS
  stop = 1;
  barrier_wait(&start_line);
  for (int t = 1; t < threads; t++) pthread_join(pool[t], NULL);
  free(pool);
#endif
  double ms = (double)(t1.tv_sec - t0.tv_sec) * 1e3 + (double)(t1.tv_nsec - t0.tv_nsec) / 1e6;
  printf("swarm-c count %d steps %d %s threads %d hash %u ms %f per-step %f\n", count, steps, mode, threads,
         hash(), ms, steps > 0 ? ms / steps : 0.0);
  return 0;
}
