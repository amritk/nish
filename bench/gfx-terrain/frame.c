// bench/gfx-terrain/frame.c: the C twin of examples/gfx/demos/terrain-sim.ts,
// a port this bench wrote, not a library. It makes the same maps and draws
// the same frame with the same operations in the same order on the same
// f64s (the heights stored as f32, as the Nish map is), so built with
// -ffp-contract=off, where no multiply and add fuse, it prints the hash
// bench/gfx-terrain/main.ts prints for the same flags, which
// bench/gfx-terrain/run.mjs and tests/gfx/checks/terrain.js check:
//
//   frame [--side N] [--size WxH] [--frames N] [--time T] [--threads N] [--grid]
//
// Built plain, it runs on one thread and `--threads` is ignored. Built with
// -DTERRAIN_PTHREADS -pthread, the map rows and the frame's bands run across
// `--threads` threads (default every online core), each taking the next row
// or band from a shared counter; the threads are made once and meet at a
// barrier each pass.
//
// It is not a like-for-like ceiling on the Nish frame: its bands write the
// frame directly, with no per-band answer to fill and copy across, and its
// threads stay alive across frames instead of being handed each frame's work
// afresh. Like the Nish bench, it times the render alone: no upload, no
// present.
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#ifdef TERRAIN_PTHREADS
#include <pthread.h>
#include <stdatomic.h>
#include <unistd.h>
#endif

#define SIDE_MAX 2048
#define SIDE_MIN 256
#define WIDTH_MAX 3840
#define HEIGHT_MAX 2160
#define PERIOD 64.0
#define WATER_BIT 16777216
#define ALT 170.0
#define WATER 54.0
#define CARVE_R 150.0
#define CARVE_FLOOR 4.0
#define CARVE_WALL 85.0
#define CARVE_POINTS 2048
#define SUN_TAN 0.2
#define STEPS 384
#define Z0 1.5
#define GROW 1.0175
#define FOG_K 0.0021
#define HAZE_R 178.0
#define HAZE_G 196.0
#define HAZE_B 218.0
#define GOLD_R 255.0
#define GOLD_G 176.0
#define GOLD_B 112.0
#define ZENITH_R 34.0
#define ZENITH_G 66.0
#define ZENITH_B 138.0
#define COLS 8

static float HEIGHT[SIDE_MAX * SIDE_MAX];
static int32_t COLOR[SIDE_MAX * SIDE_MAX];
static int side_n, mask_n;
static double Z[STEPS], FOG[STEPS];
static double SKY_R[HEIGHT_MAX], SKY_G[HEIGHT_MAX], SKY_B[HEIGHT_MAX];
static int32_t TARGET[WIDTH_MAX * HEIGHT_MAX];

/* One frame's view, set before its bands run. */
static int view_w, view_h, view_glint;
static double cam_x, cam_y, cam_z, view_fx, view_fy, view_rx, view_ry, view_tan, view_focal, view_horizon,
    sun_x, sun_y, sun_r;

static double lattice(int ix, int iy, int seed) {
  uint32_t h = (uint32_t)(ix & 65535) * 374761393u + (uint32_t)(iy & 65535) * 668265263u +
               (uint32_t)(seed & 65535) * 3266489917u;
  h = (h ^ (h >> 15)) * 2246822519u;
  h = (h ^ (h >> 13)) * 3266489917u;
  h = h ^ (h >> 16);
  return (double)(h >> 8) / 16777216.0;
}

static double noise(double u, double v, int mask, int seed) {
  double cells = (double)mask + 1.0;
  double x = u * cells;
  double y = v * cells;
  double fx = floor(x);
  double fy = floor(y);
  double tx = x - fx;
  double ty = y - fy;
  int ix = (int)fx & mask & 65535;
  int iy = (int)fy & mask & 65535;
  int jx = (ix + 1) & mask;
  int jy = (iy + 1) & mask;
  double sx = tx * tx * tx * (tx * (tx * 6.0 - 15.0) + 10.0);
  double sy = ty * ty * ty * (ty * (ty * 6.0 - 15.0) + 10.0);
  double a = lattice(ix, iy, seed);
  double b = lattice(jx, iy, seed);
  double c = lattice(ix, jy, seed);
  double d = lattice(jx, jy, seed);
  double top = a + (b - a) * sx;
  double bottom = c + (d - c) * sx;
  return top + (bottom - top) * sy;
}

static double ground(double u, double v) {
  double wu = u + (noise(u, v, 3, 101) - 0.5) * 0.09 + (noise(u, v, 7, 103) - 0.5) * 0.04;
  double wv = v + (noise(u, v, 3, 102) - 0.5) * 0.09 + (noise(u, v, 7, 104) - 0.5) * 0.04;
  double base = 0.0, amp = 0.5;
  int mask = 3;
  for (int o = 0; o < 5; o++) {
    base = base + amp * noise(wu, wv, mask, 11 + o);
    amp = amp * 0.5;
    mask = (mask << 1) | 1;
  }
  double ridge = 0.0, weight = 1.0;
  amp = 0.55;
  mask = 3;
  for (int o = 0; o < 8; o++) {
    double n = noise(wu, wv, mask, 31 + o);
    double fold = 2.0 * n - 1.0;
    double r = -(fold < 0.0 ? -fold : fold) + 1.0;
    r = r * r;
    ridge = ridge + amp * r * weight;
    weight = r * 1.6;
    if (weight > 1.0) weight = 1.0;
    amp = amp * 0.5;
    mask = (mask << 1) | 1;
  }
  double lift = base * base * 1.6;
  double h = base * 0.42 + 0.18 + ridge * lift * 0.9;
  if (h < 0.0) h = 0.0;
  return h * ALT;
}

static double path_x(double p, double s) { return s * (sin(p * 6.283185307179586) * 0.34 + 0.5); }
static double path_y(double p, double s) { return s * (sin(p * 12.566370614359172) * 0.22 + 0.5); }

static double height_at(int x, int y) { return (double)HEIGHT[(y & mask_n & 2047) * 2048 + (x & mask_n & 2047)]; }

static void height_row(int y) {
  double inv = 1.0 / (double)side_n;
  double v = (double)y * inv;
  for (int x = 0; x < side_n; x++) HEIGHT[y * 2048 + x] = (float)ground((double)x * inv, v);
}

static void carve(int side) {
  double s = (double)side;
  double scale = s / 2048.0;
  double r = CARVE_R * (scale < 0.25 ? 0.25 : scale);
  int reach = (int)ceil(r) & 255;
  int mask = side - 1;
  for (int k = 0; k < CARVE_POINTS; k++) {
    double p = (double)k / (double)CARVE_POINTS;
    double cx = path_x(p, s);
    double cy = path_y(p, s);
    int bx = (int)floor(cx) & 4095;
    int by = (int)floor(cy) & 4095;
    for (int dy = -reach; dy <= reach; dy++) {
      for (int dx = -reach; dx <= reach; dx++) {
        int x = bx + dx, y = by + dy;
        double ex = (double)x - cx;
        double ey = (double)y - cy;
        double d2 = (ex * ex + ey * ey) / (r * r);
        if (d2 < 1.0) {
          double fl = WATER - CARVE_FLOOR + d2 * CARVE_WALL;
          double e = -d2 + 1.0;
          double wgt = e * e * (e * -2.0 + 3.0);
          int i = (y & mask & 2047) * 2048 + (x & mask & 2047);
          double old = (double)HEIGHT[i];
          double blended = old + (fl - old) * wgt;
          if (old > blended) HEIGHT[i] = (float)blended;
        }
      }
    }
  }
}

static int byte(double v) { return v <= 0.0 ? 0 : v >= 255.0 ? 255 : (int)v; }
static int32_t rgb(double r, double g, double b) { return (byte(r) << 16) | (byte(g) << 8) | byte(b); }

static void color_row(int y) {
  int side = side_n, mask = side - 1;
  double shade[SIDE_MAX];
  double horizon = -1000000.0;
  for (int k = 0; k < 2 * side; k++) {
    int x = k & mask;
    double h = height_at(x, y);
    double under = horizon - h;
    if (k >= side) shade[x] = under;
    horizon = horizon - SUN_TAN;
    if (h > horizon) horizon = h;
  }
  double ln = sqrt(SUN_TAN * SUN_TAN + 1.0);
  double lx = -1.0 / ln;
  double lz = SUN_TAN / ln;
  double yv = (double)y / (double)side;
  for (int x = 0; x < side; x++) {
    double h = height_at(x, y);
    double gx = height_at(x + 1, y) - height_at(x - 1, y);
    double gy = height_at(x, y + 1) - height_at(x, y - 1);
    double nlen = sqrt(gx * gx * 0.25 + gy * gy * 0.25 + 1.0);
    double nx = (-0.5 * gx) / nlen;
    double nz = 1.0 / nlen;
    double steep = 1.0 - nz;
    double grain = lattice(x, y, 7);
    double patch = noise((double)x / (double)side, yv, 63, 9);
    double r, g, b;
    int wet = 0;
    if (h < WATER) {
      double depth = (WATER - h) / CARVE_FLOOR;
      double t = depth > 1.0 ? 1.0 : depth;
      r = t * -30.0 + 52.0;
      g = t * -40.0 + 104.0;
      b = t * -10.0 + 112.0;
      wet = 1;
    } else {
      double snow_line = ALT * (patch * 0.1 + 0.6);
      if (h < WATER + 3.0 + 2.0 * grain && steep < 0.1) {
        r = 196.0;
        g = 178.0;
        b = 128.0;
      } else if (h > snow_line && steep < 0.3) {
        r = grain * 10.0 + 236.0;
        g = grain * 8.0 + 240.0;
        b = grain * 6.0 + 246.0;
      } else if (steep > patch * -0.07 + 0.17 || h > snow_line - 22.0) {
        double strata = sin(h * 0.37 + patch * 3.0) * 0.2 + 0.8;
        r = (grain * 10.0 + 158.0) * strata;
        g = (grain * 8.0 + 120.0) * strata;
        b = (grain * 6.0 + 94.0) * strata;
      } else {
        double dry = (h - WATER) / (ALT * 0.5);
        double t = dry > 1.0 ? 1.0 : dry;
        r = t * 60.0 + 58.0 + patch * 24.0 + grain * 14.0;
        g = t * 18.0 + 112.0 + patch * 20.0 + grain * 14.0;
        b = t * 14.0 + 44.0 + grain * 8.0;
      }
    }
    double lit = nx * lx + nz * lz;
    if (lit < 0.0) lit = 0.0;
    double sun = shade[x] / -6.0 + 1.0;
    sun = sun < 0.0 ? 0.0 : sun > 1.0 ? 1.0 : sun;
    if (wet) lit = lz;
    double d = lit * sun * 1.55;
    double around =
        (height_at((x & 4095) + 3, y) + height_at(x - 3, y) + height_at(x, y + 3) + height_at(x, y - 3)) * 0.25;
    double cavity = (h - around) * 0.08 + 1.0;
    cavity = cavity < 0.55 ? 0.55 : cavity > 1.3 ? 1.3 : cavity;
    double fill = (nz * 0.24 + 0.44) * cavity;
    r = r * (fill * 0.82 + d * 1.0);
    g = g * (fill * 0.9 + d * 0.86);
    b = b * (fill * 1.12 + d * 0.66);
    COLOR[y * 2048 + x] = wet ? rgb(r, g, b) | WATER_BIT : rgb(r, g, b);
  }
}

static double height_bilinear(double x, double y) {
  double fx = floor(x), fy = floor(y);
  double tx = x - fx, ty = y - fy;
  int ix = (int)fx & mask_n & 2047;
  int iy = (int)fy & mask_n & 2047;
  int jx = (ix + 1) & mask_n & 2047;
  int jy = (iy + 1) & mask_n & 2047;
  double a = (double)HEIGHT[iy * 2048 + ix];
  double b = (double)HEIGHT[iy * 2048 + jx];
  double c = (double)HEIGHT[jy * 2048 + ix];
  double d = (double)HEIGHT[jy * 2048 + jx];
  double top = a + (b - a) * tx;
  double bottom = c + (d - c) * tx;
  return top + (bottom - top) * ty;
}

/* Band `band` of COLS columns, written straight into TARGET. */
static void render_band(int band) {
  int w = view_w, h = view_h;
  double inv_w = 1.0 / (double)w;
  for (int c = 0; c < COLS; c++) {
    int x = band * COLS + c;
    if (x >= w) break;
    double s = ((2.0 * (double)x + 1.0) * inv_w - 1.0) * view_tan;
    double dx = view_fx + view_rx * s;
    double dy = view_fy + view_ry * s;
    double dlen = sqrt(dx * dx + dy * dy);
    double toward = -dx / dlen;
    toward = toward < 0.0 ? 0.0 : toward;
    double t2 = toward * toward;
    double t4 = t2 * t2;
    double gold = t4 * t4 * 0.85;
    double haze_r = HAZE_R + (GOLD_R - HAZE_R) * gold;
    double haze_g = HAZE_G + (GOLD_G - HAZE_G) * gold;
    double haze_b = HAZE_B + (GOLD_B - HAZE_B) * gold;
    double sparkle = t4 * t4 * t4 * t4;
    int bottom = h;
    for (int k = 0; k < STEPS; k++) {
      double z = Z[k];
      double px = cam_x + dx * z;
      double py = cam_y + dy * z;
      double gx = floor(px), gy = floor(py);
      double tx = px - gx, ty = py - gy;
      int ix = (int)gx & mask_n & 2047;
      int iy = (int)gy & mask_n & 2047;
      int jx = (ix + 1) & mask_n & 2047;
      int jy = (iy + 1) & mask_n & 2047;
      double a = (double)HEIGHT[iy * 2048 + ix];
      double b = (double)HEIGHT[iy * 2048 + jx];
      double cc = (double)HEIGHT[jy * 2048 + ix];
      double d = (double)HEIGHT[jy * 2048 + jx];
      double top = a + (b - a) * tx;
      double gr = top + (cc + (d - cc) * tx - top) * ty;
      double sy = view_horizon + ((cam_z - gr) * view_focal) / z;
      if (sy < (double)bottom) {
        int row = sy <= 0.0 ? 0 : (int)ceil(sy);
        if (row < bottom) {
          int nx = tx < 0.5 ? ix : jx;
          int ny = ty < 0.5 ? iy : jy;
          int32_t texel = COLOR[(ny & 2047) * 2048 + (nx & 2047)];
          double r = (double)((texel >> 16) & 255);
          double g = (double)((texel >> 8) & 255);
          double bl = (double)(texel & 255);
          if ((texel & WATER_BIT) != 0) {
            r = r + (haze_r - r) * 0.35;
            g = g + (haze_g - g) * 0.35;
            bl = bl + (haze_b - bl) * 0.35;
            double fine = lattice((int)(px * 4.0) & 65535, (int)(py * 4.0) & 65535, view_glint);
            if (k > 120 && fine > 0.94) {
              r = r + 200.0 * sparkle;
              g = g + 190.0 * sparkle;
              bl = bl + 160.0 * sparkle;
            }
          }
          double f = FOG[k];
          int32_t pixel = rgb(r + (haze_r - r) * f, g + (haze_g - g) * f, bl + (haze_b - bl) * f);
          for (int yy = row; yy < bottom; yy++) TARGET[yy * w + x] = pixel;
          bottom = row;
          if (bottom <= 0) break;
        }
      }
    }
    double ex = (double)x - sun_x;
    for (int yy = 0; yy < bottom; yy++) {
      double ey = (double)yy - sun_y;
      double q = (ex * ex + ey * ey) / (sun_r * sun_r);
      double glow = q < 1.0 ? 1.0 : pow((q - 1.0) * 0.08 + 1.0, -1.0);
      double near = ((double)yy - view_horizon) * inv_w;
      double lift = near > 0.0 ? 1.0 : pow(near * -7.0 + 1.0, -1.0);
      double m = lift * gold;
      double r = SKY_R[yy] + (GOLD_R - SKY_R[yy]) * m + 255.0 * glow * 0.9;
      double g = SKY_G[yy] + (GOLD_G - SKY_G[yy]) * m + 236.0 * glow * 0.9;
      double bl = SKY_B[yy] + (GOLD_B - SKY_B[yy]) * m + 200.0 * glow * 0.9;
      TARGET[yy * w + x] = rgb(r, g, bl);
    }
  }
}

/* Runs `job(0 .. n-1)`, across the threads when built with them. */
#ifdef TERRAIN_PTHREADS
static int threads = 1;
static atomic_int next_item;
static int items;
static void (*job)(int);
static int stop;
/* A barrier from a mutex and a condition variable: macOS has no
 * pthread_barrier_t. A generation count lets it be reused pass after pass. */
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

static void run_items(void) {
  for (;;) {
    int i = atomic_fetch_add(&next_item, 1);
    if (i >= items) return;
    job(i);
  }
}

static void *worker(void *arg) {
  (void)arg;
  for (;;) {
    barrier_wait(&start_line);
    if (stop) return NULL;
    run_items();
    barrier_wait(&finish_line);
  }
}

static void run_all(int n, void (*fn)(int)) {
  items = n;
  job = fn;
  atomic_store(&next_item, 0);
  barrier_wait(&start_line);
  run_items();
  barrier_wait(&finish_line);
}
#else
static void run_all(int n, void (*fn)(int)) {
  for (int i = 0; i < n; i++) fn(i);
}
#endif

static void init(int side) {
  side_n = side;
  mask_n = side - 1;
  double z = Z0;
  for (int k = 0; k < STEPS; k++) {
    Z[k] = z;
    FOG[k] = -exp(-FOG_K * z) + 1.0;
    z = z * GROW;
  }
  run_all(side, height_row);
  carve(side);
  run_all(side, color_row);
  for (int y = 0; y < side; y++) {
    for (int x = 0; x < side; x++) {
      int i = y * 2048 + x;
      if ((double)HEIGHT[i] < WATER) HEIGHT[i] = (float)WATER;
    }
  }
}

static void place_camera(double seconds) {
  double s = (double)side_n;
  double p = seconds / PERIOD;
  double x = path_x(p, s);
  double y = path_y(p, s);
  double swell = sin(p * 31.41592653589793) * 0.5 + 0.5;
  double z = WATER + 22.0 + 40.0 * swell;
  for (int k = 0; k < 24; k++) {
    double q = p + (double)k * 0.0025;
    double under = height_bilinear(path_x(q, s), path_y(q, s)) + 18.0 - (double)k * 3.0;
    z = z < under ? under : z;
  }
  cam_x = x;
  cam_y = y;
  cam_z = z;
}

static void render(int width, int height, double seconds, double yaw, double pitch) {
  double s = (double)side_n;
  place_camera(seconds);
  double p = seconds / PERIOD;
  double ax = path_x(p + 0.004, s) - cam_x;
  double ay = path_y(p + 0.004, s) - cam_y;
  double heading = atan2(ay, ax) + yaw;
  double fx = cos(heading);
  double fy = sin(heading);
  double w = (double)width;
  double h = (double)height;
  double tan_half = 0.62;
  double focal = (w * 0.5) / tan_half;
  double horizon = h * (0.5 - pitch);
  view_w = width;
  view_h = height;
  view_fx = fx;
  view_fy = fy;
  view_rx = -fy;
  view_ry = fx;
  view_tan = tan_half;
  view_focal = focal;
  view_horizon = horizon;
  double depth = -fx;
  double sd = fy;
  if (depth > 0.05) {
    sun_x = w * 0.5 + (focal * sd) / depth;
    sun_y = horizon - (focal * SUN_TAN) / depth;
  } else {
    sun_x = -100000.0;
    sun_y = -100000.0;
  }
  sun_r = w * 0.018;
  view_glint = (int)floor(seconds * 8.0);
  for (int y = 0; y < height; y++) {
    double up = (horizon - (double)y) / (h * 0.9);
    double t = up <= 0.0 ? 0.0 : up >= 1.0 ? 1.0 : up;
    double m = sqrt(t);
    SKY_R[y] = HAZE_R + (ZENITH_R - HAZE_R) * m;
    SKY_G[y] = HAZE_G + (ZENITH_G - HAZE_G) * m;
    SKY_B[y] = HAZE_B + (ZENITH_B - HAZE_B) * m;
  }
  run_all((width + COLS - 1) / COLS, render_band);
}

static uint32_t hash_of(int count) {
  uint32_t h = 2166136261u;
  for (int i = 0; i < count; i++) {
    int32_t p = TARGET[i];
    h = (h ^ (uint32_t)((p >> 16) & 255)) * 16777619u;
    h = (h ^ (uint32_t)((p >> 8) & 255)) * 16777619u;
    h = (h ^ (uint32_t)(p & 255)) * 16777619u;
  }
  return h;
}

static void print_grid(int width, int height) {
  for (int row = 0; row < 9; row++) {
    int y0 = (int)floor((double)(row * height) / 9.0);
    int y1 = (int)floor((double)((row + 1) * height) / 9.0);
    for (int column = 0; column < 16; column++) {
      int x0 = (int)floor((double)(column * width) / 16.0);
      int x1 = (int)floor((double)((column + 1) * width) / 16.0);
      double r = 0.0, g = 0.0, b = 0.0, n = 0.0;
      for (int y = y0; y < y1; y++) {
        for (int x = x0; x < x1; x++) {
          int32_t p = TARGET[y * width + x];
          r = r + (double)((p >> 16) & 255);
          g = g + (double)((p >> 8) & 255);
          b = b + (double)(p & 255);
          n = n + 1.0;
        }
      }
      double d = n > 0.0 ? n : 1.0;
      printf("%s%.0f,%.0f,%.0f", column > 0 ? " " : "", floor(r / d + 0.5), floor(g / d + 0.5),
             floor(b / d + 0.5));
    }
    printf("\n");
  }
}

static const char *flag_text(int argc, char **argv, const char *name) {
  for (int i = 1; i < argc - 1; i++) {
    if (strcmp(argv[i], name) == 0) return argv[i + 1];
  }
  return NULL;
}

static double flag(int argc, char **argv, const char *name, double fallback) {
  const char *t = flag_text(argc, argv, name);
  return t ? strtod(t, NULL) : fallback;
}

int main(int argc, char **argv) {
  int side = (int)flag(argc, argv, "--side", SIDE_MAX);
  int frames = (int)flag(argc, argv, "--frames", 30);
  double time_at = flag(argc, argv, "--time", 30.0);
  const char *size = flag_text(argc, argv, "--size");
  int width = 1920, height = 1080;
  if (size && sscanf(size, "%dx%d", &width, &height) != 2) width = 0;
  if (width < 1 || height < 1 || width > WIDTH_MAX || height > HEIGHT_MAX) {
    fprintf(stderr, "--size takes WxH, 1x1 up to %dx%d\n", WIDTH_MAX, HEIGHT_MAX);
    return 2;
  }
  if (side < SIDE_MIN || side > SIDE_MAX || (side & (side - 1)) != 0) {
    fprintf(stderr, "--side takes a power of two, %d to %d\n", SIDE_MIN, SIDE_MAX);
    return 2;
  }
  if (frames < 1 || !(time_at >= 0.0 && time_at <= 100000.0)) {
    fprintf(stderr, "--frames takes a whole 1 or more, --time 0 to 100000 seconds\n");
    return 2;
  }
  int grid = 0;
  for (int i = 1; i < argc; i++) {
    if (strcmp(argv[i], "--grid") == 0) grid = 1;
  }
#ifdef TERRAIN_PTHREADS
  long online = sysconf(_SC_NPROCESSORS_ONLN);
  threads = (int)flag(argc, argv, "--threads", online > 0 ? (double)online : 1.0);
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
  init(side);
  struct timespec t0, t1;
  clock_gettime(CLOCK_MONOTONIC, &t0);
  for (int f = 0; f < frames; f++) render(width, height, time_at, 0.0, 0.06);
  clock_gettime(CLOCK_MONOTONIC, &t1);
#ifdef TERRAIN_PTHREADS
  stop = 1;
  barrier_wait(&start_line);
  for (int t = 1; t < threads; t++) pthread_join(pool[t], NULL);
  free(pool);
#endif
  double ms = (double)(t1.tv_sec - t0.tv_sec) * 1e3 + (double)(t1.tv_nsec - t0.tv_nsec) / 1e6;
  double per = ms / frames;
  double mpps = per > 0.0 ? (double)width * (double)height / (per * 1000.0) : 0.0;
  printf("terrain-c side %d size %dx%d frames %d mode %s threads %d hash %u ms %.3f per-frame %.3f mpps %.1f\n",
         side, width, height, frames, mode, threads, hash_of(width * height), ms, per, mpps);
  if (grid) print_grid(width, height);
  return 0;
}
