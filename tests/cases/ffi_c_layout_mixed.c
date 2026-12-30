/* The C half of ffi_c_layout_mixed: the sums weigh each field, so one read
   from the wrong bits changes them. */
#include <stdint.h>

int32_t run(void);

typedef struct { int64_t first; int32_t count; uint32_t low : 3; int32_t high : 6; uint32_t last : 23; } Mixed;
typedef struct { uint8_t tag; Mixed inner; } Holder;

typedef struct { uint32_t a : 3; uint32_t b : 5; } After;
typedef struct { int : 32; float f; } UpperHalf;

_Static_assert(sizeof(Mixed) == 16, "Mixed");

int64_t mixed_total(Mixed *m) {
  return m->first + m->count + m->low * 1000 + m->high * 10000 + (int64_t)m->last * 1000000;
}

int64_t holder_total(Holder *h) { return h->tag + mixed_total(&h->inner); }

int32_t after_total(After *a) { return a->a * 100 + a->b; }

float upper_half(UpperHalf u) { return u.f * 2; }

int main(void) { return run(); }
