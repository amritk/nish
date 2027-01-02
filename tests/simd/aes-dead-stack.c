/*
 * What runtime/runtime-aes.c's kernels leave on the stack below them.
 *
 * Each kernel runs twice, under two keys, over the same painted stack and the same public input.
 * A byte of dead stack that differs between the two runs depends on the key: a round key, a power
 * of H or a keystream block that the kernel stored and did not wipe (docs/security/crypto-aead.md,
 * AEAD-4). The line this prints names each kernel with the most such bytes any length left, and
 * every one has to be 0.
 *
 * tests/suite/simd.js compiles this file with runtime/runtime-aes.c and `-flto`, the way
 * scripts/build.sh links a program, at the levels its profiles use: what reaches the stack is the
 * optimiser's choice, so one level answers for that level only. Each call goes through a wrapper
 * that is not inlined, so a kernel that link-time optimisation folds into its caller still has its
 * frame inside the painted area.
 */
#include "nish.h"

#include <stdio.h>
#include <string.h>

void nish_aes_schedule(const nish_array *key, int32_t rounds, nish_array *out);
void nish_aes_block(const nish_array *key, int32_t rounds, const nish_array *in, nish_array *out);
void nish_aes_ctr(const nish_array *key, int32_t rounds, const nish_array *j0, const nish_array *in, nish_array *out,
                  int32_t length);
void nish_aes_ghash(nish_array *y, uint64_t h_hi, uint64_t h_lo, const nish_array *key, const nish_array *data,
                    int32_t length);
int32_t nish_aes_hw(void);

#define OUTER __attribute__((noinline))

/* Ends a `run_*` wrapper, so that the kernel's call is not a jump. `grab` keeps its own caller's
   registers directly below this frame, 16 bytes on AArch64, and cannot read under them: a wrapper
   that stays on the stack puts its own frame there, and a wrapper that jumps puts the kernel's. */
#define STAY() __asm__ volatile("" : : : "memory")

enum { DEPTH = 6144, TEXT = 4096 };

/* Lengths that end in each kernel's every loop: the grouped blocks, the single ones and a part. */
static const int32_t LENGTHS[] = {5, 16, 63, 64, 128, 256, 1000, 1024, 1200, 4096};
enum { LENGTH_COUNT = sizeof LENGTHS / sizeof LENGTHS[0] };

static uint64_t round_keys[120], tag[2];
static uint8_t key[32], counter[16], text[TEXT], sealed[TEXT], block[16];
static uint8_t dead[2][DEPTH];
/* Volatile, so that which run this is never sits in a register a kernel saves for its caller. */
static volatile int run;
static nish_array KEY, ROUND_KEYS, COUNTER, TEXT_IN, SEALED, TAG, BLOCK;

OUTER static void paint(void) {
  volatile uint8_t area[DEPTH];
  for (int i = 0; i < DEPTH; i++) area[i] = 0xa5;
}

OUTER static void grab(uint8_t *to) {
  volatile uint8_t area[DEPTH];
  for (int i = 0; i < DEPTH; i++) to[i] = area[i];
}

OUTER static void run_schedule(int32_t rounds) {
  nish_aes_schedule(&KEY, rounds, &ROUND_KEYS);
  STAY();
}
OUTER static void run_block(int32_t rounds) {
  nish_aes_block(&ROUND_KEYS, rounds, &COUNTER, &BLOCK);
  STAY();
}
OUTER static void run_ctr(int32_t rounds, int32_t length) {
  nish_aes_ctr(&ROUND_KEYS, rounds, &COUNTER, &TEXT_IN, &SEALED, length);
  STAY();
}
OUTER static void run_ghash(int32_t length) {
  /* H comes from the round keys: the kernel does not read the two arguments that also carry it. */
  nish_aes_ghash(&TAG, 0, 0, &ROUND_KEYS, &TEXT_IN, length);
  STAY();
}

static nish_array view(void *data, int64_t length) {
  nish_array a;
  memset(&a, 0, sizeof a);
  a.data = data;
  a.len = length;
  return a;
}

/* The bytes of dead stack that depend on the key after kernel `which` over `length` bytes. */
static int residue(int which, int32_t rounds, int32_t length) {
  for (run = 0; run < 2; run++) {
    memset(key, run == 0 ? 0x11 : 0x6c, sizeof key);
    memset(round_keys, 0, sizeof round_keys);
    memset(tag, 0, sizeof tag);
    KEY = view(key, rounds == 10 ? 16 : 32);
    ROUND_KEYS = view(round_keys, rounds == 10 ? 88 : 120);
    /* The other kernels read what the schedule wrote, so it runs first, above the paint. */
    if (which != 0) run_schedule(rounds);
    paint();
    if (which == 0) run_schedule(rounds);
    if (which == 1) run_block(rounds);
    if (which == 2) run_ctr(rounds, length);
    if (which == 3) run_ghash(length);
    grab(dead[run]);
  }
  int differ = 0;
  for (int i = 0; i < DEPTH; i++) differ += dead[0][i] != dead[1][i];
  return differ;
}

int main(void) {
  static const char *const NAMES[] = {"schedule", "block", "ctr", "ghash"};
  static const int32_t ROUNDS[] = {10, 14};
  if (!nish_aes_hw()) {
    puts("aes-dead-stack: no AES instructions");
    return 0;
  }
  for (int i = 0; i < TEXT; i++) text[i] = (uint8_t)(i * 7);
  COUNTER = view(counter, 16);
  TEXT_IN = view(text, TEXT);
  SEALED = view(sealed, TEXT);
  TAG = view(tag, 2);
  BLOCK = view(block, 16);
  printf("aes-dead-stack:");
  for (int which = 0; which < 4; which++) {
    int most = 0;
    for (int r = 0; r < 2; r++) {
      for (int i = 0; i < (which < 2 ? 1 : LENGTH_COUNT); i++) {
        const int n = residue(which, ROUNDS[r], LENGTHS[i]);
        if (n > most) most = n;
      }
    }
    printf(" %s %d", NAMES[which], most);
  }
  puts("");
  return 0;
}
