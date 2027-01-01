/* The C half of ffi_by_value: each function takes or returns its struct by
   value, so clang decides where the bytes go. `main` only calls `run`. */
#include <stdint.h>

int32_t run(void);

typedef struct { int32_t a, b; } Small;
typedef struct { int64_t id; double x; } Mixed;
typedef struct { Mixed first; uint8_t bytes[3]; float last; } Wide;

static int32_t calls;

int32_t small_calls(void) { return calls; }

Small small_swap(Small s) {
  calls++;
  int32_t a = s.a;
  s.a = s.b;
  s.b = a;
  return s;
}

Mixed mixed_scale(Mixed m, double by) {
  m.id += 1;
  m.x *= by;
  return m;
}

Wide wide_bump(Wide w) {
  w.first.id += 1;
  w.first.x += 1;
  w.bytes[2] += 1;
  w.last += 1;
  return w;
}

double wide_total(Wide w, Mixed m) {
  return (double)w.first.id + w.first.x + w.bytes[0] + w.bytes[1] + w.bytes[2] + (double)w.last +
         (double)m.id + m.x;
}

int main(void) {
  return run();
}
