/* Driver and callees for ffi_small_signed: each reads its argument as an
   `int`, so a missing `signext` shows as another sum. tests/ffi-abi.js also
   builds them into a shared object (-DNARROW_CALLEES_ONLY) and links `main`
   alone (-DNARROW_MAIN_ONLY), so no inlining can hide the ABI. */
#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
struct pair {
  signed char small;
  short wide;
};
#ifndef NARROW_MAIN_ONLY
int32_t widen_i8(signed char x) { return x; }
int32_t widen_i16(short x) { return x; }
signed char negate_i8(signed char x) { return (signed char)-x; }
short halve_i16(short x) { return (short)(x / 2); }
void store_i16(short *out, short x) { *out = x; }
int32_t pair_sum(const struct pair *p) { return p->small + p->wide; }
bool is_negative(short x) { return x < 0; }
#endif
#ifndef NARROW_CALLEES_ONLY
int32_t run(int32_t n);
int main(void) {
  int32_t r = run(-3);
  fflush(stdout);
  printf("sum: %d\n", r);
  return 0;
}
#endif
