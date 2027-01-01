/* Adapted from the Computer Language Benchmarks Game spectral-norm program
   (Node.js #1, contributed by Ian Osgood, modified by Isaac Gouy),
   https://benchmarksgame-team.pages.debian.net/benchmarksgame/.
   Copyright (c) 2004-2008 Brent Fulgham, 2005-2025 Isaac Gouy.
   Revised BSD licence; see bench/LICENSE-benchmarksgame.md. */
/* WP38 S20, mat-vec: mat-vec-vector.c with its pair of f64x2 accumulators as
   one f64x4. Lane j mod 4 holds what that form's two vectors hold, and the
   halves add in the same order, so the vector's width is the only difference
   (docs/wp38-simd.md §7, S20). */
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define N 2000
#define ROUNDS 100

typedef double f64x2 __attribute__((vector_size(16)));
typedef double f64x4 __attribute__((vector_size(32)));
typedef int32_t i32x4 __attribute__((vector_size(16)));

static void mulAv(int32_t n, const double *v, double *av) {
  const i32x4 one = {1, 1, 1, 1};
  const i32x4 two = {2, 2, 2, 2};
  const i32x4 four = {4, 4, 4, 4};
  for (int32_t i = 0; i < n; i++) {
    const i32x4 iv = {i, i, i, i};
    i32x4 jv = {0, 1, 2, 3};
    f64x4 s0123 = {0, 0, 0, 0};
    for (int32_t j = 0; j + 3 < n; j += 4) {
      /* Vector integer arithmetic wraps, as the scalar forms' wrappingAdd does. */
      i32x4 ij = iv + jv;
      i32x4 d = ij * (ij + one) / two + iv + one;
      f64x4 d0123 = __builtin_convertvector(d, f64x4);
      f64x4 v0123;
      memcpy(&v0123, v + j, sizeof v0123);
      s0123 = s0123 + 1 / d0123 * v0123;
      jv = jv + four;
    }
    f64x2 s = __builtin_shufflevector(s0123, s0123, 0, 1) + __builtin_shufflevector(s0123, s0123, 2, 3);
    av[i] = s[0] + s[1];
  }
}

int main(void) {
  double *v = malloc(N * sizeof(double));
  double *av = malloc(N * sizeof(double));
  for (int32_t i = 0; i < N; i++) {
    v[i] = 1;
    av[i] = 0;
  }
  int64_t checksum = 0;
  for (int32_t r = 0; r < ROUNDS; r++) {
    v[(r * 7) % N] = v[(r * 7) % N] + 0.5;
    mulAv(N, v, av);
    double total = 0;
    for (int32_t i = 0; i < N; i++) {
      total = total + av[i];
    }
    checksum = (checksum * 31 + (int64_t)(total * 1000)) % 1000003;
  }
  printf("%lld\n", (long long)checksum);
  free(v);
  free(av);
  return 0;
}
