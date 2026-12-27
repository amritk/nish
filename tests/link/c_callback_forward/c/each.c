/* Adds up what the callback gives for 0 to n-1. */
#include <stdint.h>

int32_t cb_each(int32_t n, int32_t (*f)(int32_t)) {
  int32_t sum = 0;
  for (int32_t i = 0; i < n; i++) {
    sum += f(i);
  }
  return sum;
}
