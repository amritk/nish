/* Adapted from bench/blood/mandelbrot.ts, whose notice is:
   Ported to Nish from Blood's benchmark suite
   (https://github.com/anomalyco/blood-benchmarks). Copyright (c) 2026 Anomaly.
   Used under the MIT License; see bench/blood/LICENSE.
   Upstream file: benches/clbg-kernels/mandelbrot/main.blood, at commit 0e90979.
   The program is the Computer Language Benchmarks Game's mandelbrot,
   https://benchmarksgame-team.pages.debian.net/benchmarksgame/.
   Copyright (c) 2004-2008 Brent Fulgham, 2005-2025 Isaac Gouy.
   Revised BSD licence; see bench/LICENSE-benchmarksgame.md. */
/* WP38 S20, mandelbrot: the set's bitmap eight pixels, one output byte, at a
   time, in vectors of LANES doubles. mandelbrot-pair.c sets LANES to 2 and
   mandelbrot-wide.c to 4, so the vector's width is the only thing the two
   forms differ in (docs/wp38-simd.md §7, S20). A pixel past |z| = 2 never
   comes back, so the lanes run on together and the last test answers for all
   fifty steps, as the scalar program's early exit does. */
#include <stdint.h>
#include <stdio.h>
#include <string.h>

#define N 4000
#define STEPS 50
#define PIXELS 8
#define VECTORS (PIXELS / LANES)

typedef double f64s __attribute__((vector_size(8 * LANES)));
typedef int64_t i64s __attribute__((vector_size(8 * LANES)));

/* The byte of pixels x to x + 7, whose real parts are cr: pixel x is bit 7. */
static inline uint8_t pixels(const double *cr, double ci) {
  f64s c[VECTORS], zr[VECTORS], zi[VECTORS], tr[VECTORS], ti[VECTORS];
  i64s in[VECTORS];
  for (int v = 0; v < VECTORS; v++) {
    memcpy(&c[v], cr + v * LANES, sizeof c[v]);
    zr[v] = zi[v] = tr[v] = ti[v] = (f64s){0};
  }
  for (int i = 0; i < STEPS; i++) {
    i64s any = {0};
    for (int v = 0; v < VECTORS; v++) {
      zi[v] = 2.0 * zr[v] * zi[v] + ci;
      zr[v] = tr[v] - ti[v] + c[v];
      tr[v] = zr[v] * zr[v];
      ti[v] = zi[v] * zi[v];
      in[v] = tr[v] + ti[v] <= 4.0;
      any |= in[v];
    }
    if (!__builtin_reduce_or(any)) return 0;
  }
  uint8_t byte = 0;
  for (int x = 0; x < PIXELS; x++) byte = (uint8_t)(byte << 1 | (in[x / LANES][x % LANES] & 1));
  return byte;
}

int main(void) {
  static double cr[N];
  double inv = 2.0 / N;
  for (int32_t x = 0; x < N; x++) cr[x] = x * inv - 1.5;
  int64_t checksum = 0;
  for (int32_t y = 0; y < N; y++) {
    double ci = y * inv - 1.0;
    for (int32_t x = 0; x < N; x += PIXELS) checksum = (checksum * 31 + pixels(cr + x, ci)) % 1000003;
  }
  printf("%lld\n", (long long)checksum);
  return 0;
}
