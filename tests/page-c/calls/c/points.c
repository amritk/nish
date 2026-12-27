/* What tests/page-c/calls/main.ts declares, compiled with the package's own
 * include directory and define. */
#include <stddef.h>

#include "point.h"

int add_gain(int n) { return n + GAIN; }

void hit(struct Point *p) {
  p->x *= 2;
  p->hits += 1;
}

float amplify(float *v, size_t n, float by) {
  float sum = 0;
  for (size_t i = 0; i < n; i++) {
    v[i] *= by;
    sum += v[i];
  }
  return sum;
}
