#include <stddef.h>
#include <stdint.h>

/* Calls `f` for each index below `n` when there is one, and counts the calls. */
int32_t visit_all(int32_t n, void (*f)(int32_t)) {
  int32_t calls = 0;
  for (int32_t i = 0; f != NULL && i < n; i++) {
    f(i);
    calls++;
  }
  return calls;
}
