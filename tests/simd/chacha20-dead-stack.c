/* What runtime/runtime-chacha20.c leaves below the stack pointer.
   tests/suite/simd.js links this with the runtime file under -flto, as
   scripts/build.sh links a program, at each level and CPU, and reads the line
   it prints.

   Plain: paints the stack, runs the kernel, copies the dead stack out, twice
   with a different key, nonce, counter and text. A byte that differs came from
   one of those, and the kernel may leave none:

     chacha20 dead stack: 1:0 5:0 32:0 ... differing bytes

   With -DSTAIN=N, against a twin of the runtime file that calls
   `nish_chacha20_stain` where it calls its kernel, for a call of STAIN_LENGTH bytes: the stain writes the N bytes
   directly below its own return address, which is where a frame of N bytes lies,
   and the line counts those the burn did not reach:

     chacha20 dead stack: 0 of N stained bytes left

   Linked with -flto, because the frame that matters is the one in a program. */
#include "nish.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

extern int32_t nish_chacha20_xor(nish_array *state, const nish_array *src, int32_t src_at, int32_t len,
                                 nish_array *dst, int32_t dst_at);
extern int32_t nish_chacha20_hw(void);

#define OUTER __attribute__((noinline))

/* DEPTH is more than the burn's area and two frames. */
enum { DEPTH = 12288, MOST = 4352 };

static uint8_t dead[2][DEPTH];
static uint32_t state[16];
static uint8_t from[MOST], to[MOST];
/* Volatile, so that which run this is never sits in a register a kernel saves for its caller. */
static volatile int run;

static OUTER void paint(void) {
  volatile uint8_t area[DEPTH];
  for (int i = 0; i < DEPTH; i++) area[i] = 0xa5;
}

static OUTER void grab(uint8_t *out) {
  volatile uint8_t area[DEPTH];
  for (int i = 0; i < DEPTH; i++) out[i] = area[i];
}

static nish_array view(void *data, int64_t length) {
  nish_array a;
  memset(&a, 0, sizeof a);
  a.data = data;
  a.len = length;
  return a;
}

static nish_array words, text, sealed;

#ifndef STAIN_LENGTH
/* The length of the stained call: under 256 the twin's tail is the one stained. */
#define STAIN_LENGTH 256
#endif

static OUTER int run_xor(int32_t length) {
  const int32_t ran = nish_chacha20_xor(&words, &text, 0, length, &sealed, 0);
  /* Read after the call, so that it is not the wrapper's last act. */
  return ran + run * 0;
}

#ifdef STAIN
#define TEXT_(x) #x
#define TEXT(x) TEXT_(x)
uint8_t nish_stain_byte;
#if defined(__x86_64__)
__asm__(".text\n.globl nish_chacha20_stain\n.type nish_chacha20_stain, @function\nnish_chacha20_stain:\n"
        "  movq $-" TEXT(STAIN) ", %rcx\n  movb nish_stain_byte(%rip), %al\n"
        "1: movb %al, (%rsp,%rcx)\n  incq %rcx\n  jnz 1b\n  retq\n"
        ".size nish_chacha20_stain, .-nish_chacha20_stain\n");
#else
__asm__(".text\n.globl nish_chacha20_stain\n.type nish_chacha20_stain, %function\nnish_chacha20_stain:\n"
        "  mov x9, #" TEXT(STAIN) "\n  adrp x10, nish_stain_byte\n  ldrb w10, [x10, :lo12:nish_stain_byte]\n  mov x11, sp\n"
        "1: sub x12, x11, x9\n  strb w10, [x12]\n  subs x9, x9, #1\n  b.ne 1b\n  ret\n"
        ".size nish_chacha20_stain, .-nish_chacha20_stain\n");
#endif
#endif

int main(void) {
  if (!nish_chacha20_hw()) {
    printf("chacha20 dead stack: no kernel path on this CPU\n");
    return 0;
  }
  words = view(state, 16);
  text = view(from, MOST);
  sealed = view(to, MOST);
#ifdef STAIN
  // Two values, and a byte counts when it held both: an address the harness
  // leaves there has the same bytes in both runs, so it is never a stain.
  static const uint8_t stains[2] = {0x5c, 0xa3};
  for (run = 0; run < 2; run++) {
    nish_stain_byte = stains[run];
    paint();
    if (run_xor(STAIN_LENGTH) != 1) return 1;
    grab(dead[run]);
  }
  int left = 0;
  for (int i = 0; i < DEPTH; i++) left += dead[0][i] == stains[0] && dead[1][i] == stains[1];
  printf("chacha20 dead stack: %d of %d stained bytes left\n", left, STAIN);
#else
  static const int32_t lengths[] = {1, 5, 32, 63, 64, 128, 255, 256, 300, 512, 1023, 1200, 4096, 4351};
  printf("chacha20 dead stack:");
  for (size_t n = 0; n < sizeof lengths / sizeof lengths[0]; n++) {
    for (run = 0; run < 2; run++) {
      srand(7 + 1000 * (unsigned)run + (unsigned)n);
      for (int i = 0; i < 16; i++) state[i] = (uint32_t)rand() * 2654435761u;
      for (int i = 0; i < MOST; i++) from[i] = (uint8_t)(rand() >> 7);
      paint();
      const int ran = run_xor(lengths[n]);
      grab(dead[run]);
      if (ran != 1) return 1;
    }
    int differ = 0;
    for (int i = 0; i < DEPTH; i++) differ += dead[0][i] != dead[1][i];
    printf(" %d:%d", lengths[n], differ);
  }
  printf(" differing bytes\n");
#endif
  return 0;
}
