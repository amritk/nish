/*
 * What one call of the SHA-256 kernel leaves on the stack below its caller.
 *
 * The block and the chaining state are secret under HMAC and HKDF, so a word
 * of either that the kernel or the register allocator puts on the stack has to
 * be gone when the call returns. This runs the kernel twice over the same
 * painted stack, the second time with another state and another block. A byte
 * of the dead stack that differs between the two depends on them. The line
 * printed must end in 0:
 *
 *   sha256-dead-stack: path <name> block N
 *
 * `path` is the body NISH_SHA256 and the CPU pick: `sha` is the SHA-256
 * instructions, `avx2` the AVX2 schedule, which NISH_SHA256=avx2 asks for on a
 * CPU that has both.
 *
 * With `-DSTAIN=N` it is linked with a kernel whose AVX2 body is replaced by
 * `nish_sha256_stain`, which fills the N bytes below the body's return address,
 * and says how many are left: 0 says that `nish_sha256_burn` reaches all of
 * them.
 *
 * tests/suite/simd.js compiles this file with runtime/runtime-sha256.c and
 * `-flto`, the way scripts/build.sh links a program, at the levels its
 * profiles use. The call goes through a wrapper that is not inlined, so a
 * kernel that link-time optimisation folds into its caller still has its frame
 * inside the painted area.
 */

#include "nish.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

extern int32_t nish_sha256_hw(void);
extern int32_t nish_sha256_compress(nish_array *h, const nish_array *w,
                                    const nish_array *src, int32_t off);

#define OUTER __attribute__((noinline))

/* Ends a `run_*` wrapper, so that the kernel's call is not a jump. `grab` keeps its own caller's
   registers directly below this frame, 16 bytes on AArch64, and cannot read under them: a wrapper
   that stays on the stack puts its own frame there, and a wrapper that jumps puts the kernel's. */
#define STAY() __asm__ volatile("" : : : "memory")

enum { DEPTH = 6144, STATE = 8, SCHEDULE = 64, BLOCK = 64 };

static uint8_t dead[2][DEPTH];

/* Volatile, so that which run this is never sits in a register a kernel saves
 * for its caller. */
static volatile int run;

static uint32_t h[STATE], w[SCHEDULE];
static uint8_t block[BLOCK];
static nish_array h_view, w_view, block_view;

OUTER static void paint(void) {
  volatile uint8_t area[DEPTH];
  for (int i = 0; i < DEPTH; i++) area[i] = 0xa5;
}

OUTER static void grab(uint8_t *to) {
  volatile uint8_t area[DEPTH];
  for (int i = 0; i < DEPTH; i++) to[i] = area[i];
}

OUTER static void run_block(void) {
  nish_sha256_compress(&h_view, &w_view, &block_view, 0);
  STAY();
}

static nish_array view(void *data, int64_t length) {
  nish_array a;
  memset(&a, 0, sizeof a);
  a.data = data;
  a.len = length;
  return a;
}

#ifdef STAIN
#define TEXT_(x) #x
#define TEXT(x) TEXT_(x)
uint8_t nish_stain_byte;
__asm__(".text\n.globl nish_sha256_stain\n.type nish_sha256_stain, @function\nnish_sha256_stain:\n"
        "  movq $-" TEXT(STAIN) ", %rcx\n  movb nish_stain_byte(%rip), %al\n"
        "1: movb %al, (%rsp,%rcx)\n  incq %rcx\n  jnz 1b\n  retq\n"
        ".size nish_sha256_stain, .-nish_sha256_stain\n");
#endif

int main(void) {
  h_view = view(h, STATE);
  w_view = view(w, SCHEDULE);
  block_view = view(block, BLOCK);
  const char *asked = getenv("NISH_SHA256");
  const char *path = asked != NULL && strcmp(asked, "avx2") == 0 ? "avx2" : "sha";
  if (!nish_sha256_hw()) {
    printf("sha256-dead-stack: no SHA instructions\n");
    return 0;
  }
#ifdef STAIN
  // Two values, and a byte counts when it held both: an address the harness
  // leaves there has the same bytes in both runs, so it is never a stain.
  static const uint8_t stains[2] = {0x5c, 0xa3};
  for (run = 0; run < 2; run++) {
    nish_stain_byte = stains[run];
    paint();
    run_block();
    grab(dead[run]);
  }
  int left = 0;
  for (int j = 0; j < DEPTH; j++) left += dead[0][j] == stains[0] && dead[1][j] == stains[1];
  printf("sha256-dead-stack: path %s %d of %d stained bytes left\n", path, left, STAIN);
#else
  for (run = 0; run < 2; run++) {
    for (int j = 0; j < STATE; j++) h[j] = (run ? 0x9e3779b9u : 0x1234567u) * (uint32_t)(j + 3);
    for (int j = 0; j < BLOCK; j++) block[j] = (uint8_t)(run ? j * 5 + 1 : j * 11 + 7);
    paint();
    run_block();
    grab(dead[run]);
  }
  int left = 0;
  for (int j = 0; j < DEPTH; j++) left += dead[0][j] != dead[1][j];
  printf("sha256-dead-stack: path %s block %d\n", path, left);
#endif
  return 0;
}
