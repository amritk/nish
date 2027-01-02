/* WP99 S12: what `c:vec` links, one of the package's own sources. */
#define VEC_WIDE 1
#define VEC_SOURCE
#include "vec.h"
int vec_sum(int a, int b) { return a + b; }
int vec_total(int a, int b, int c) { return a + b + c; }
long vec_wide(long a) { return a + 1; }
