/* The SHA-256 bodies the CPU this runs on can take, one word a line: `sha-ni`
   and `avx2`, under the checks runtime/runtime-sha256.c makes before it runs
   either. run.mjs --instructions runs it under cachegrind, whose CPU is not the
   host's: Valgrind's cpuid leaves out what it cannot run. */
#include <cpuid.h>
#include <stdio.h>

int main(void) {
  unsigned a, b, c, d;
  if (!__get_cpuid(1, &a, &b, &c, &d)) return 0;
  /* Leaf 1's ECX: SSSE3 (bit 9) and SSE4.1 (bit 19); OSXSAVE (27) and AVX (28). */
  int sse = (c >> 9 & 1) && (c >> 19 & 1);
  int ymm = (c >> 27 & 1) && (c >> 28 & 1);
  if (ymm) {
    unsigned lo, hi;
    __asm__("xgetbv" : "=a"(lo), "=d"(hi) : "c"(0));
    ymm = (lo & 6) == 6;
  }
  if (!__get_cpuid_count(7, 0, &a, &b, &c, &d)) return 0;
  /* Leaf 7's EBX: BMI1 (bit 3), AVX2 (5), BMI2 (8) and SHA (29). */
  if (sse && (b >> 29 & 1)) puts("sha-ni");
  if (ymm && (b >> 5 & 1) && (b >> 3 & 1) && (b >> 8 & 1)) puts("avx2");
  return 0;
}
