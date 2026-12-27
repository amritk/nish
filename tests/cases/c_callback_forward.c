/* Driver for c_callback_forward: the C functions its forwarders lend a
 * callback to. */
#include <stdint.h>
#include <stddef.h>

int32_t run(void);

int32_t cb_each(int32_t n, int32_t (*f)(int32_t)) {
  int32_t sum = 0;
  for (int32_t i = 0; i < n; i++) {
    sum += f(i);
  }
  return sum;
}

int32_t cb_with_box(int32_t (*f)(void *)) {
  int box = 7;
  return f(&box) * 10 + f(NULL);
}

int main(void) { return run(); }
