/* Driver for c_callback_null: C functions that document NULL for a callback. */
#include <stddef.h>
#include <stdint.h>

int32_t run(void);

int32_t cb_visit(int32_t n, void (*f)(int32_t)) {
  if (f == NULL) {
    return -1;
  }
  for (int32_t i = 0; i < n; i++) {
    f(i);
  }
  return n;
}

int32_t cb_pair(int32_t (*first)(int32_t), int32_t (*second)(int32_t)) {
  int32_t a = first == NULL ? 1 : first(10);
  int32_t b = second == NULL ? 2 : second(100);
  return a + b;
}

int main(void) { return run(); }
