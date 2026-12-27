// The C twin of bench/ffi-crossing/main.ts: the same calls into lib.c, made by
// a C caller, as the floor each shape's Nish figure is read against.
//
//   twin <shape> <calls>
//
// prints `sum N`, the same sum main.ts prints for the shape, so run.mjs can
// check both did the same calls. A string argument is passed as C passes one,
// with no NUL test, and a string result is read where C keeps it, with no
// copy: that difference is the cost the string rows record.
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int32_t ffi_i32(int32_t x);
double ffi_f64(double x);
uint8_t ffi_u8(uint8_t x);
void *ffi_ptr_new(void);
void *ffi_ptr(void *p);
struct handle;
struct handle *ffi_handle_open(void);
int32_t ffi_handle_use(struct handle *h);
int32_t ffi_str(const char *s);
const char *ffi_name(void);
const char *ffi_name_or_null(void);
int32_t ffi_buf(const uint8_t *b, uint64_t n);

/**
 * `a + b`, stopping the process where it overflows, as Nish's checked `+=`
 * does: the loop around each call is then the same on both sides, and a row's
 * difference is the crossing alone.
 */
static inline int64_t add(int64_t a, int64_t b) {
  int64_t r;
  if (__builtin_add_overflow(a, b, &r)) {
    abort();
  }
  return r;
}

/** A string of `n` bytes of `x`, made at run time as main.ts makes its own. */
static char *text(size_t n) {
  char *s = malloc(n + 1);
  if (s == NULL) {
    exit(1);
  }
  memset(s, 'x', n);
  s[n] = 0;
  return s;
}

int main(int argc, char **argv) {
  if (argc < 3) {
    fprintf(stderr, "usage: twin <shape> <calls>\n");
    return 2;
  }
  const char *shape = argv[1];
  int32_t n = (int32_t)atoi(argv[2]);
  int64_t sum = 0;
  if (strcmp(shape, "i32") == 0) {
    int32_t x = 0;
    for (int32_t i = 0; i < n; i++) x = ffi_i32(x);
    sum = x;
  } else if (strcmp(shape, "f64") == 0) {
    double x = 0;
    for (int32_t i = 0; i < n; i++) x = ffi_f64(x);
    sum = (int64_t)x;
  } else if (strcmp(shape, "u8") == 0) {
    uint8_t x = 0;
    for (int32_t i = 0; i < n; i++) x = ffi_u8(x);
    sum = x;
  } else if (strcmp(shape, "cptr") == 0) {
    void *p = ffi_ptr_new();
    for (int32_t i = 0; i < n; i++) p = ffi_ptr(p);
    sum = p == NULL ? 0 : n;
  } else if (strcmp(shape, "handle") == 0) {
    struct handle *h = ffi_handle_open();
    if (h == NULL) return 1;
    for (int32_t i = 0; i < n; i++) sum = add(sum, ffi_handle_use(h));
  } else if (strcmp(shape, "str-literal") == 0) {
    for (int32_t i = 0; i < n; i++) sum = add(sum, ffi_str("a literal string"));
  } else if (strcmp(shape, "str-proven") == 0 || strcmp(shape, "str-16") == 0) {
    char *s = text(16);
    for (int32_t i = 0; i < n; i++) sum = add(sum, ffi_str(s));
  } else if (strcmp(shape, "str-1024") == 0) {
    char *s = text(1024);
    for (int32_t i = 0; i < n; i++) sum = add(sum, ffi_str(s));
  } else if (strcmp(shape, "str-16-each") == 0 || strcmp(shape, "str-1024-each") == 0) {
    size_t len = strcmp(shape, "str-16-each") == 0 ? 16 : 1024;
    char *s = text(len);
    char *other = text(len);
    for (int32_t i = 0; i < n; i++) {
      sum = add(sum, ffi_str(s));
      char *t = s;
      s = other;
      other = t;
    }
  } else if (strcmp(shape, "result") == 0) {
    for (int32_t i = 0; i < n; i++) sum = add(sum, (int64_t)strlen(ffi_name()));
  } else if (strcmp(shape, "result-or-null") == 0) {
    for (int32_t i = 0; i < n; i++) {
      const char *s = ffi_name_or_null();
      sum = add(sum, s == NULL ? 0 : (int64_t)strlen(s));
    }
  } else if (strcmp(shape, "buffer") == 0) {
    uint8_t buf[64];
    for (int i = 0; i < 64; i++) buf[i] = (uint8_t)i;
    for (int32_t i = 0; i < n; i++) sum = add(sum, ffi_buf(buf, 64));
  } else {
    fprintf(stderr, "twin: no shape %s\n", shape);
    return 2;
  }
  printf("sum %lld\n", (long long)sum);
  return 0;
}
