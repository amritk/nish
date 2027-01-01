/* WP38 S20: depth-vector.c's kernel over 32-byte blocks, in vectors of BYTES
   bytes. depth-pair.c sets BYTES to 16, two vectors a block, and depth-wide.c
   to 32, one, so the vector's width is the only thing the two forms differ in
   (docs/wp38-simd.md §7, S20). */
#include "depth-doc.h"
#include "depth-step.h"

#define BLOCK 32
#define VECTORS (BLOCK / BYTES)

typedef uint8_t bytes __attribute__((vector_size(BYTES)));
typedef _Bool flags __attribute__((ext_vector_type(BYTES)));

static int32_t scan(const uint8_t *b, size_t n) {
  State s = {0, 0, 0, SIZE_MAX};
  size_t p = 0;
  for (; p + BLOCK <= n; p += BLOCK) {
    bytes hit[VECTORS];
    bytes any = {0};
    for (int v = 0; v < VECTORS; v++) {
      bytes x;
      memcpy(&x, b + p + v * BYTES, BYTES);
      /* `[` and `]` differ from `{` and `}` only in bit 5. */
      bytes folded = x | 0x20;
      hit[v] = (bytes)((x == '"') | (x == '\\') | (folded == '{') | (folded == '}'));
      any |= hit[v];
    }
    if (!__builtin_reduce_or(any)) continue;
    uint32_t bits = 0;
    for (int v = 0; v < VECTORS; v++) {
      flags mask = __builtin_convertvector(hit[v], flags);
      uint32_t lanes = 0;
      memcpy(&lanes, &mask, BYTES / 8);
      bits |= lanes << (v * BYTES % BLOCK);
    }
    while (bits) {
      unsigned k = (unsigned)__builtin_ctz(bits);
      bits &= bits - 1;
      if (step(&s, b[p + k], p + k)) return -1;
    }
  }
  for (; p < n; p++) {
    uint8_t c = b[p];
    if ((c == '"' || c == '\\' || (c | 0x20) == '{' || (c | 0x20) == '}') && step(&s, c, p)) return -1;
  }
  return s.in || s.depth != 0 ? -2 : s.tokens;
}

int main(int argc, char **argv) { return run(argc, argv); }
