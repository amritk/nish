/* The C half of ffi_c_layout: clang lays each struct out, so a field the Nish
   side puts anywhere else is read here as another value. */
#include <stdint.h>
#include <stddef.h>

int32_t run(void);

typedef struct __attribute__((packed)) { uint8_t tag; int32_t id; double weight; int16_t marks[3]; } Packed;
typedef struct { uint32_t ready : 1; int32_t level : 5; uint32_t code : 20; uint32_t extra : 12; uint8_t after; } Flags;
typedef union __attribute__((aligned(8))) { uint32_t word; uint8_t bytes[4]; float real; } Overlay;
typedef struct __attribute__((aligned(32))) { int32_t first; char gap[5]; Packed inner; char rest[30]; } Wide;
typedef struct { uint32_t skip : 2, low : 3, gap : 8, high : 9; } Placed;

_Static_assert(sizeof(Packed) == 19 && sizeof(Flags) == 8, "sizes");
_Static_assert(offsetof(Wide, inner) == 9 && sizeof(Wide) == 64, "Wide");

double packed_bump(Packed *p) {
  p->tag += 1;
  p->id *= 2;
  p->marks[0] -= 1;
  return p->weight + p->marks[2];
}

Packed packed_pass(Packed p) {
  p.weight *= 2;
  p.marks[2] += 1;
  return p;
}

int32_t flags_flip(Flags *f) {
  int32_t was = f->level;
  f->level = -f->level;
  f->ready ^= 1;
  f->extra += 5;
  return was;
}

Flags flags_pass(Flags f) {
  f.code -= 1;
  f.after += 1;
  return f;
}

Overlay overlay_pass(Overlay o) {
  o.word += 1;
  return o;
}

int32_t wide_total(Wide *w) {
  return ((uintptr_t)w % 32 == 0 ? w->first : -1) + w->inner.id + w->inner.marks[1];
}

void placed_swap(Placed *p) {
  uint32_t low = p->low;
  p->low = p->high & 7;
  p->high = low + 100;
}

int main(void) { return run(); }
