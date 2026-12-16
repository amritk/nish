// bench/gfx-raytrace/frame.c: the C twin of examples/gfx/demos/raytrace-kernel.ts,
// a port this bench wrote, not a library. It traces the same scene from the
// same camera with the same f32 operations in the same order, the same
// random sequence a pixel and sample, and tone maps the sum the same way, so
// built with -ffp-contract=off, where no multiply and add fuse, it prints the
// hash bench/gfx-raytrace/main.ts prints for the same flags, which
// bench/gfx-raytrace/run.mjs and tests/gfx/checks/raytrace.js check:
//
//   frame [--size WxH] [--samples N] [--yaw A] [--threads N] [--grid] [--cells CxR]
//
// Its sphere test is the Nish kernel's scalar one, a sphere at a time; the
// kernel's f32x4 test answers the same bits, so the hash is one hash. Built
// plain, it runs on one thread and `--threads` is ignored. Built with
// -DRAYTRACE_PTHREADS -pthread, bands of rows run across `--threads` threads
// (default every online core), each taking the next band from a shared
// counter.
//
// It is not a like-for-like ceiling on the Nish frame: a thread traces every
// sample of its band at once and adds into the accumulator directly, where
// the Nish kernel hands each sample's bands out afresh and copies each
// band's answer in on the calling thread. A pixel's samples add in the same
// order either way, so the sums are the same bits. Like the Nish bench, it
// times the samples alone, not the tone map.
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#ifdef RAYTRACE_PTHREADS
#include <pthread.h>
#include <stdatomic.h>
#include <unistd.h>
#endif

#define WIDTH_MAX 1920
#define HEIGHT_MAX 1080
#define AIM_X 0.4
#define AIM_Y 0.75
#define AIM_Z 0.45
#define TAN_HALF 0.5
#define PITCH 0.3
#define DISTANCE 7.0
#define GLASS 0
#define MIRROR 1
#define FLOOR_HIT 4
#define LIGHT_HIT 5
#define NONE (-1)
#define LIGHT_Y 5.5f
#define LIGHT_X0 (-1.25f)
#define LIGHT_W 2.5f
#define LIGHT_Z0 (-0.75f)
#define LIGHT_D 1.5f
#define LIGHT_AREA 3.75f
#define LE_R 17.0f
#define LE_G 15.5f
#define LE_B 13.0f
#define GLASS_SHADOW 0.55f
#define GLASS_ETA 1.5f
#define GLASS_F0 0.04f
#define MIRROR_KEEP 0.9f
#define EPS 0.001f
#define FAR 1.0e30f
#define FLOOR_FAR 80.0f
#define DEPTH_MAX 8
#define INV_PI 0.31830987f
#define BAND_ROWS 2

static float ACC[WIDTH_MAX * HEIGHT_MAX * 3];
static int32_t TARGET[WIDTH_MAX * HEIGHT_MAX];
static float SX[4] = {-1.2f, 1.35f, 0.35f, 2.45f};
static float SY[4] = {1.0f, 1.0f, 0.5f, 0.6f};
static float SZ[4] = {0.7f, -0.6f, 2.1f, 1.45f};
static float SR[4] = {1.0f, 1.0f, 0.5f, 0.6f};
static float SR2[4];
static float SA_R[4] = {0.0f, 0.0f, 0.85f, 0.1f};
static float SA_G[4] = {0.0f, 0.0f, 0.36f, 0.55f};
static float SA_B[4] = {0.0f, 0.0f, 0.12f, 0.55f};
static float CAM[14];
static int WIDTH;
static int HEIGHT;
static int SAMPLES;

/* raytraceCamera: the eye and its axes, worked in f64 and stored as f32. */
static void camera(double yaw, double pitch, double distance, int width, int height) {
  for (int k = 0; k < 4; k++) SR2[k] = SR[k] * SR[k];
  double p = pitch < 0.05 ? 0.05 : pitch > 1.45 ? 1.45 : pitch;
  double r = distance < 2.0 ? 2.0 : distance > 30.0 ? 30.0 : distance;
  double ex = AIM_X + r * cos(p) * sin(yaw);
  double ey = AIM_Y + r * sin(p);
  double ez = AIM_Z + r * cos(p) * cos(yaw);
  double fx = AIM_X - ex, fy = AIM_Y - ey, fz = AIM_Z - ez;
  double fl = sqrt(fx * fx + fy * fy + fz * fz);
  fx = fx / fl;
  fy = fy / fl;
  fz = fz / fl;
  double rx = -fz, rz = fx;
  double rl = sqrt(rx * rx + rz * rz);
  rx = rx / rl;
  rz = rz / rl;
  double ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
  CAM[0] = (float)ex;
  CAM[1] = (float)ey;
  CAM[2] = (float)ez;
  CAM[3] = (float)rx;
  CAM[4] = 0.0f;
  CAM[5] = (float)rz;
  CAM[6] = (float)ux;
  CAM[7] = (float)uy;
  CAM[8] = (float)uz;
  CAM[9] = (float)fx;
  CAM[10] = (float)fy;
  CAM[11] = (float)fz;
  CAM[12] = (float)TAN_HALF;
  CAM[13] = height > 0 ? (float)((double)width / (double)height) : 1.0f;
}

static uint32_t seed_of(int x, int y, int sample) {
  uint32_t h = ((uint32_t)(x & 65535) * 73856093u) ^ ((uint32_t)(y & 65535) * 19349663u) ^
               ((uint32_t)(sample & 16777215) * 83492791u);
  h = (h ^ (h >> 16)) * 2246822519u;
  h = (h ^ (h >> 13)) * 3266489917u;
  return h ^ (h >> 16);
}

static uint32_t next(uint32_t s) { return s * 747796405u + 2891336453u; }

static float unit(uint32_t s) {
  uint32_t w = ((s >> ((s >> 28) + 4)) ^ s) * 277803737u;
  return (float)(((w >> 22) ^ w) >> 8) * 0.000000059604645f;
}

static float root(float x) { return (float)sqrt((double)x); }

static float sphere_at(int k, float ox, float oy, float oz, float dx, float dy, float dz) {
  if (k < 0 || k >= 4) return FAR;
  float ocx = ox - SX[k], ocy = oy - SY[k], ocz = oz - SZ[k];
  float b = ocx * dx + ocy * dy + ocz * dz;
  float c = ocx * ocx + ocy * ocy + ocz * ocz - SR2[k];
  float disc = b * b - c;
  if (!(disc > 0.0f)) return FAR;
  float s = root(disc);
  float t0 = -b - s;
  if (t0 > EPS) return t0;
  float t1 = -b + s;
  if (t1 > EPS) return t1;
  return FAR;
}

static int nearest(float ox, float oy, float oz, float dx, float dy, float dz) {
  float best = FAR;
  int hit = NONE;
  for (int k = 0; k < 4; k++) {
    float t = sphere_at(k, ox, oy, oz, dx, dy, dz);
    if (t < best) {
      best = t;
      hit = k;
    }
  }
  return hit;
}

static float passes(int k, float t, float far) {
  if (!(t < far)) return 1.0f;
  return k == GLASS ? GLASS_SHADOW : 0.0f;
}

static float shadow(float ox, float oy, float oz, float dx, float dy, float dz, float far) {
  return passes(0, sphere_at(0, ox, oy, oz, dx, dy, dz), far) * passes(1, sphere_at(1, ox, oy, oz, dx, dy, dz), far) *
         passes(2, sphere_at(2, ox, oy, oz, dx, dy, dz), far) * passes(3, sphere_at(3, ox, oy, oz, dx, dy, dz), far);
}

static float sky(float dy, float horizon, float zenith) {
  float up = dy < 0.0f ? 0.0f : dy;
  return horizon + (zenith - horizon) * up;
}

/* One sample of pixel (x, y): traceBand's body, its radiance into rgb. */
static void trace(int x, int y, int sample, float *rgb) {
  float ex = CAM[0], ey = CAM[1], ez = CAM[2], tan = CAM[12], aspect = CAM[13];
  float fw = (float)WIDTH, fh = (float)HEIGHT;
  uint32_t s = seed_of(x, y, sample);
  s = next(s);
  float jx = unit(s);
  s = next(s);
  float jy = unit(s);
  float u = ((((float)x + jx) / fw) * 2.0f - 1.0f) * tan * aspect;
  float v = (1.0f - (((float)y + jy) / fh) * 2.0f) * tan;
  float dx = CAM[9] + u * CAM[3] + v * CAM[6];
  float dy = CAM[10] + u * CAM[4] + v * CAM[7];
  float dz = CAM[11] + u * CAM[5] + v * CAM[8];
  float dl = root(dx * dx + dy * dy + dz * dz);
  dx = dx / dl;
  dy = dy / dl;
  dz = dz / dl;
  float ox = ex, oy = ey, oz = ez;
  float tr = 1.0f, tg = 1.0f, tb = 1.0f;
  float r = 0.0f, g = 0.0f, b = 0.0f;
  for (int depth = 0; depth < DEPTH_MAX; depth++) {
    int hit = nearest(ox, oy, oz, dx, dy, dz);
    float t = sphere_at(hit, ox, oy, oz, dx, dy, dz);
    if (dy < 0.0f) {
      float tp = -oy / dy;
      if (tp > EPS && tp < t && tp < FLOOR_FAR) {
        t = tp;
        hit = FLOOR_HIT;
      }
    } else if (dy > 0.0f) {
      float tl = (LIGHT_Y - oy) / dy;
      if (tl > EPS && tl < t) {
        float lx = ox + tl * dx - LIGHT_X0;
        float lz = oz + tl * dz - LIGHT_Z0;
        if (lx >= 0.0f && lx <= LIGHT_W && lz >= 0.0f && lz <= LIGHT_D) {
          t = tl;
          hit = LIGHT_HIT;
        }
      }
    }
    if (hit == LIGHT_HIT) {
      r = r + tr * LE_R;
      g = g + tg * LE_G;
      b = b + tb * LE_B;
      break;
    }
    if (hit == NONE) {
      r = r + tr * sky(dy, 0.62f, 0.2f);
      g = g + tg * sky(dy, 0.68f, 0.32f);
      b = b + tb * sky(dy, 0.78f, 0.62f);
      break;
    }
    float px = ox + t * dx, py = oy + t * dy, pz = oz + t * dz;
    float nx = 0.0f, ny = 1.0f, nz = 0.0f;
    if (hit >= 0 && hit < 4) {
      nx = (px - SX[hit]) / SR[hit];
      ny = (py - SY[hit]) / SR[hit];
      nz = (pz - SZ[hit]) / SR[hit];
    }
    float dn = dx * nx + dy * ny + dz * nz;
    if (hit == MIRROR) {
      dx = dx - 2.0f * dn * nx;
      dy = dy - 2.0f * dn * ny;
      dz = dz - 2.0f * dn * nz;
      ox = px + EPS * nx;
      oy = py + EPS * ny;
      oz = pz + EPS * nz;
      tr = tr * MIRROR_KEEP;
      tg = tg * MIRROR_KEEP;
      tb = tb * MIRROR_KEEP;
      continue;
    }
    if (hit == GLASS) {
      int outside = dn < 0.0f;
      float fx = outside ? nx : -nx, fy = outside ? ny : -ny, fz = outside ? nz : -nz;
      float cosi = outside ? -dn : dn;
      float eta = outside ? 1.0f / GLASS_ETA : GLASS_ETA;
      float k = 1.0f - eta * eta * (1.0f - cosi * cosi);
      float m = 1.0f - cosi;
      float fresnel = GLASS_F0 + (1.0f - GLASS_F0) * m * m * m * m * m;
      s = next(s);
      if (k < 0.0f || unit(s) < fresnel) {
        dx = dx + 2.0f * cosi * fx;
        dy = dy + 2.0f * cosi * fy;
        dz = dz + 2.0f * cosi * fz;
        ox = px + EPS * fx;
        oy = py + EPS * fy;
        oz = pz + EPS * fz;
      } else {
        float along = eta * cosi - root(k);
        dx = eta * dx + along * fx;
        dy = eta * dy + along * fy;
        dz = eta * dz + along * fz;
        ox = px - EPS * fx;
        oy = py - EPS * fy;
        oz = pz - EPS * fz;
      }
      tr = tr * 0.98f;
      tg = tg * 0.99f;
      tb = tb * 0.97f;
      continue;
    }
    float ar = 0.0f, ag = 0.0f, ab = 0.0f;
    if (hit == FLOOR_HIT) {
      int32_t cx = (int32_t)floor((double)px);
      int32_t cz = (int32_t)floor((double)pz);
      if (((cx & 1) ^ (cz & 1)) == 0) {
        ar = 0.78f;
        ag = 0.78f;
        ab = 0.74f;
      } else {
        ar = 0.16f;
        ag = 0.17f;
        ab = 0.2f;
      }
    } else if (hit >= 0 && hit < 4) {
      ar = SA_R[hit];
      ag = SA_G[hit];
      ab = SA_B[hit];
    }
    s = next(s);
    float lu = unit(s);
    s = next(s);
    float lv = unit(s);
    float lx = LIGHT_X0 + lu * LIGHT_W - px;
    float ly = LIGHT_Y - py;
    float lz = LIGHT_Z0 + lv * LIGHT_D - pz;
    float d2 = lx * lx + ly * ly + lz * lz;
    float dist = root(d2);
    lx = lx / dist;
    ly = ly / dist;
    lz = lz / dist;
    float cos_s = nx * lx + ny * ly + nz * lz;
    if (cos_s > 0.0f && ly > 0.0f) {
      float sx = px + EPS * nx, sy = py + EPS * ny, sz = pz + EPS * nz;
      float seen = shadow(sx, sy, sz, lx, ly, lz, dist);
      float w = ((cos_s * ly * LIGHT_AREA * INV_PI) / d2) * seen;
      r = r + tr * ar * LE_R * w;
      g = g + tg * ag * LE_G * w;
      b = b + tb * ab * LE_B * w;
    }
    float open = 0.5f + 0.5f * ny;
    r = r + tr * ar * 0.2f * open;
    g = g + tg * ag * 0.24f * open;
    b = b + tb * ab * 0.32f * open;
    break;
  }
  rgb[0] = r;
  rgb[1] = g;
  rgb[2] = b;
}

/* Every sample of band `band`'s rows, added into ACC in sample order. */
static void band_run(int band) {
  int y0 = band * BAND_ROWS;
  for (int y = y0; y < y0 + BAND_ROWS && y < HEIGHT; y++) {
    for (int x = 0; x < WIDTH; x++) {
      float *at = &ACC[(y * WIDTH + x) * 3];
      for (int k = 0; k < SAMPLES; k++) {
        float rgb[3];
        trace(x, y, k, rgb);
        at[0] = k == 0 ? rgb[0] : at[0] + rgb[0];
        at[1] = k == 0 ? rgb[1] : at[1] + rgb[1];
        at[2] = k == 0 ? rgb[2] : at[2] + rgb[2];
      }
    }
  }
}

#ifdef RAYTRACE_PTHREADS
static atomic_int NEXT_BAND;
static int BANDS;

static void *worker(void *unused) {
  (void)unused;
  for (;;) {
    int band = atomic_fetch_add(&NEXT_BAND, 1);
    if (band >= BANDS) return NULL;
    band_run(band);
  }
}
#endif

static int32_t tone_of(float sum, float scale) {
  float v = sum * scale;
  float a = (v * (2.51f * v + 0.03f)) / (v * (2.43f * v + 0.59f) + 0.14f);
  if (!(a > 0.0f)) {
    a = 0.0f;
  } else if (a > 1.0f) {
    a = 1.0f;
  }
  return (int32_t)(root(a) * 255.0f + 0.5f);
}

static void tonemap(void) {
  float scale = 1.0f / (float)SAMPLES;
  for (int i = 0; i < WIDTH * HEIGHT; i++) {
    TARGET[i] = (tone_of(ACC[i * 3], scale) << 16) | (tone_of(ACC[i * 3 + 1], scale) << 8) |
                tone_of(ACC[i * 3 + 2], scale);
  }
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

/* gridOf in main.ts: each cell's mean r,g,b, rounded half up. */
static void grid(int columns, int rows) {
  for (int row = 0; row < rows; row++) {
    int y0 = (int)floor((double)row * HEIGHT / rows), y1 = (int)floor((double)(row + 1) * HEIGHT / rows);
    for (int column = 0; column < columns; column++) {
      int x0 = (int)floor((double)column * WIDTH / columns);
      int x1 = (int)floor((double)(column + 1) * WIDTH / columns);
      double r = 0, g = 0, b = 0, n = 0;
      for (int y = y0; y < y1; y++) {
        for (int x = x0; x < x1; x++) {
          int32_t p = TARGET[y * WIDTH + x];
          r += (p >> 16) & 255;
          g += (p >> 8) & 255;
          b += p & 255;
          n += 1;
        }
      }
      double d = n > 0 ? n : 1;
      printf("%s%.0f,%.0f,%.0f", column > 0 ? " " : "", floor(r / d + 0.5), floor(g / d + 0.5),
             floor(b / d + 0.5));
    }
    printf("\n");
  }
}

static const char *flag(int argc, char **argv, const char *name) {
  for (int i = 1; i < argc - 1; i++) {
    if (strcmp(argv[i], name) == 0) return argv[i + 1];
  }
  return NULL;
}

static int given(int argc, char **argv, const char *name) {
  for (int i = 1; i < argc; i++) {
    if (strcmp(argv[i], name) == 0) return 1;
  }
  return 0;
}

int main(int argc, char **argv) {
  const char *size = flag(argc, argv, "--size");
  const char *cells = flag(argc, argv, "--cells");
  const char *samples = flag(argc, argv, "--samples");
  const char *yaw_text = flag(argc, argv, "--yaw");
  int w = 640, h = 360, columns = 16, rows = 9;
  if (size && (sscanf(size, "%dx%d", &w, &h) != 2 || w < 1 || h < 1 || w > WIDTH_MAX || h > HEIGHT_MAX)) {
    fprintf(stderr, "--size takes WxH, 1x1 up to %dx%d, not %s\n", WIDTH_MAX, HEIGHT_MAX, size);
    return 2;
  }
  if (cells && (sscanf(cells, "%dx%d", &columns, &rows) != 2 || columns < 1 || rows < 1 || columns > 256 ||
                rows > 256)) {
    fprintf(stderr, "--cells takes CxR, 1x1 up to 256x256\n");
    return 2;
  }
  int n = samples ? atoi(samples) : 16;
  if (n < 1 || n > 100000) {
    fprintf(stderr, "--samples takes a whole 1 to 100000\n");
    return 2;
  }
  double yaw = yaw_text ? atof(yaw_text) : 0.0;
  if (!(yaw >= -100.0 && yaw <= 100.0)) {
    fprintf(stderr, "--yaw takes radians, -100 to 100\n");
    return 2;
  }
  WIDTH = w;
  HEIGHT = h;
  SAMPLES = n;
  camera(yaw, PITCH, DISTANCE, w, h);
  int bands = (h + BAND_ROWS - 1) / BAND_ROWS;
  int threads = 1;
  const char *mode = "serial";
  struct timespec t0, t1;
  clock_gettime(CLOCK_MONOTONIC, &t0);
#ifdef RAYTRACE_PTHREADS
  const char *threads_text = flag(argc, argv, "--threads");
  threads = threads_text ? atoi(threads_text) : (int)sysconf(_SC_NPROCESSORS_ONLN);
  if (threads < 1) threads = 1;
  if (threads > 256) threads = 256;
  BANDS = bands;
  atomic_store(&NEXT_BAND, 0);
  pthread_t pool[256];
  // A thread that does not start leaves its bands to the others, so the
  // frame is whole; only the threads that started are joined and counted.
  int started = 1;
  for (int t = 1; t < threads; t++) {
    if (pthread_create(&pool[started], NULL, worker, NULL) == 0) started++;
  }
  worker(NULL);
  for (int t = 1; t < started; t++) pthread_join(pool[t], NULL);
  threads = started;
  mode = "pthreads";
#else
  for (int band = 0; band < bands; band++) band_run(band);
#endif
  clock_gettime(CLOCK_MONOTONIC, &t1);
  tonemap();
  double ms = (double)(t1.tv_sec - t0.tv_sec) * 1e3 + (double)(t1.tv_nsec - t0.tv_nsec) / 1e6;
  double per = ms / n;
  double mpps = per > 0 ? (double)w * h / (per * 1000.0) : 0.0;
  printf("raytrace-c size %dx%d samples %d mode %s threads %d hash %u ms %.3f per-sample %.3f mpps %.1f\n", w, h, n,
         mode, threads, hash_of(w * h), ms, per, mpps);
  if (given(argc, argv, "--grid")) grid(columns, rows);
  return 0;
}
