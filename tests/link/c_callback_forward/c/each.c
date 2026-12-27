/* Adds up what the callback gives for 0 to n-1. */
#include <stdint.h>

int32_t cb_each(int32_t n, int32_t (*f)(int32_t)) {
  int32_t sum = 0;
  for (int32_t i = 0; i < n; i++) {
    sum += f(i);
  }
  return sum;
}

/* The same, for a caller who may have no callback: `NULL` adds up to -1. */
int32_t cb_each_or_none(int32_t n, int32_t (*f)(int32_t)) {
  return f == 0 ? -1 : cb_each(n, f);
}
