/* The C side of ffi_variadic_forms.ts: one variadic function that reads its
 * arguments by letters, and one each that hands them to `printf` and `sscanf`. */
#include <stdarg.h>
#include <stdint.h>
#include <stdio.h>

extern int run(void);

/* Reads one argument for each letter of `kinds`: i an int, d a double. */
int32_t show(const char *kinds, ...) {
  va_list ap;
  int32_t read = 0;
  va_start(ap, kinds);
  for (; *kinds; kinds++, read++) {
    if (*kinds == 'i')
      printf("i=%d ", va_arg(ap, int));
    else
      printf("d=%.3f ", va_arg(ap, double));
  }
  va_end(ap);
  printf("\n");
  fflush(stdout);
  return read;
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

int32_t filled(const char *text, const char *format, ...) {
  va_list ap;
  va_start(ap, format);
  int32_t n = vsscanf(text, format, ap);
  va_end(ap);
  return n;
}

int32_t *cell(void) {
  static int32_t held = 7;
  return &held;
}

int32_t cell_value(void) { return *cell(); }

int main(void) { return run(); }
