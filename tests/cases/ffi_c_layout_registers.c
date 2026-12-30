/* The C half of ffi_c_layout_registers: each argument has a weight of its own,
   so one read from the wrong place changes the sum. */
#include <stdint.h>

int32_t run(void);

typedef struct { long long : 64; double d; } PadFirst;
typedef struct { long long : 35; float f; } PadFloat;
typedef struct { PadFirst inner; } HoldsPad;
typedef struct { long long : 64; int64_t n; } PadInteger;

_Static_assert(sizeof(PadFirst) == 16 && sizeof(PadInteger) == 16, "eight bytes of padding first");

double pad_first(double a, double b, double c, double d, double e, double f, double g, double h, PadFirst s,
                 HoldsPad t, double last) {
  return a + b + c + d + e + f + g + h + s.d * 100 + t.inner.d * 10000 + last * 1000000;
}

double pad_float(double a, double b, double c, double d, double e, double f, double g, PadFloat s, double last,
                 PadFloat t, int32_t n) {
  return a + b + c + d + e + f + g + s.f * 100 + last * 1000 + t.f * 100000 + n * 1000000;
}

int64_t pad_integer(int64_t a, int64_t b, int64_t c, int64_t d, int64_t e, PadInteger s, PadInteger t,
                    int64_t last) {
  return a + b + c + d + e + s.n * 100 + t.n * 1000 + last * 10000;
}

int main(void) { return run(); }
