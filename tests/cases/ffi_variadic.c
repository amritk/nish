/* The C side of ffi_variadic.ts: a variadic function that reads its arguments
 * by a format of its own, one that reads `int`s, one that writes through its
 * arguments as `scanf` does, and one that answers a struct. */
#include <stdarg.h>
#include <stdint.h>
#include <stdio.h>

extern int run(void);

/* Reads one argument for each letter of `kinds`: i an int, u an unsigned, l a
 * long long, d a double, s a string, p a pointer. */
int32_t show(const char *kinds, ...) {
  va_list ap;
  int32_t read = 0;
  va_start(ap, kinds);
  for (; *kinds; kinds++, read++) {
    switch (*kinds) {
    case 'i': printf("i=%d ", va_arg(ap, int)); break;
    case 'u': printf("u=%u ", va_arg(ap, unsigned)); break;
    case 'l': printf("l=%lld ", va_arg(ap, long long)); break;
    case 'd': printf("d=%.3f ", va_arg(ap, double)); break;
    case 's': printf("s=%s ", va_arg(ap, const char *)); break;
    case 'p': printf("p=%d ", *(int *)va_arg(ap, void *)); break;
    }
  }
  va_end(ap);
  printf("\n");
  fflush(stdout);
  return read;
}

int32_t total(int32_t count, ...) {
  va_list ap;
  int32_t sum = 0;
  va_start(ap, count);
  while (count-- > 0)
    sum += va_arg(ap, int);
  va_end(ap);
  return sum;
}

int32_t logged(int32_t level, const char *format, ...) {
  va_list ap;
  printf("[%d] ", level);
  va_start(ap, format);
  int32_t n = vprintf(format, ap);
  va_end(ap);
  printf("\n");
  fflush(stdout);
  return n;
}

int32_t *cell(void) {
  static int32_t held = 7;
  return &held;
}

int32_t cell_value(void) { return *cell(); }

int main(void) {
  return run();
}
