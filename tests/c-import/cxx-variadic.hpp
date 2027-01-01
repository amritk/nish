#pragma once
// Variadic functions in a C++ header (WP99 S7), of C's linkage and of C++'s.
#define PRINTF_LIKE(f, a) __attribute__((format(printf, f, a)))

extern "C" {
int va_c_log(int level, const char *format, ...) PRINTF_LIKE(2, 3);
int va_c_any(...);
int error(const char *format, ...) PRINTF_LIKE(1, 2);
void warn(const char *message);
long syscall(long number, ...);
}

int va_cxx_log(const char *format, ...) PRINTF_LIKE(1, 2);
int va_cxx_any(...);

struct Log {
  Log();
  int put(const char *format, ...) PRINTF_LIKE(2, 3);
  int plain(int level);
};
