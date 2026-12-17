/* Driver for c_callback: the C side of each callback the program registers,
 * calling it the way a C library calls a function pointer. */
#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>

int32_t run(void);

static int32_t noted = 0;
void cb_note(int32_t i) { noted += i; }
int32_t cb_noted(void) { return noted; }
void cb_reset(void) { noted = 0; }

void cb_each(int32_t n, void (*f)(int32_t)) {
  for (int32_t i = 0; i < n; i++) {
    f(i);
  }
}

int32_t cb_fold(int32_t n, int32_t (*f)(int32_t, int32_t)) {
  int32_t acc = 0;
  for (int32_t i = 0; i < n; i++) {
    acc = f(acc, i);
  }
  return acc;
}

double cb_scale(double x, double (*f)(double)) { return f(f(x)); }

int32_t cb_count(int32_t n, bool (*keep)(int32_t)) {
  int32_t kept = 0;
  for (int32_t i = 0; i < n; i++) {
    kept += keep(i) ? 1 : 0;
  }
  return kept;
}

int32_t cb_with_box(int32_t (*f)(void *)) {
  int box = 7;
  return f(&box) * 10 + f(NULL);
}

int main(void) { return run(); }
