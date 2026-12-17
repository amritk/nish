/* Calls the callback n times, then says so: the line never prints when a
 * call panics. */
#include <stdint.h>
#include <stdio.h>

void cb_each(int32_t n, void (*f)(int32_t)) {
  for (int32_t i = 0; i < n; i++) {
    f(i);
  }
  printf("C: the loop finished\n");
}
