#include "visits.h"

#include <stdlib.h>

const char visits_version[] = "visits 1.2";
int visits_weights[3] = {30, 10, 20};

void visits_sort(void *base, size_t count, size_t size, int (*compare)(const void *, const void *)) {
  qsort(base, count, size, compare);
}

int visits_each(int (*f)(void *, int), void *ctx) {
  if (f == NULL) {
    return -1;
  }
  int sum = 0;
  for (int i = 0; i < 3; i++) {
    sum += f(ctx, visits_weights[i]);
  }
  return sum;
}
