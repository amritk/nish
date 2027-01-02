/*
 * What std/crypto/aes.ts's seal and open leave of the GHASH key on the stack below them.
 *
 * H, its powers and the three scalings the kernels and the module use (the power itself, divided
 * by x and times x) are computed here, from the key, with a bitwise GHASH multiply. Each message is
 * then sealed, sealed in place, opened and opened with a wrong tag over a painted stack, under a
 * 12-byte IV and under two of other lengths, whose J0 is a GHASH too. The painted area is searched for either half of any of them, in either byte order, at any offset
 * (docs/security/crypto-aead.md, AEAD-9). Every count in the line this prints has to be 0, except
 * `planted`: that run leaves one half of H below the caller on purpose, and a search that misses it
 * reports nothing about the others.
 *
 * It reads the path the kernels take. Without them it says so and stops, unless it is given an
 * argument: then `NISH_AES=soft` counts what the portable GHASH leaves, which is not 0
 * (AEAD-10). That still needs a CPU with the instructions, since the patterns are made with them.
 *
 * tests/suite/simd.js links this with the module's own LLVM IR, runtime/runtime.c,
 * runtime/runtime-aes.c and runtime/runtime-chacha20.c (which holds `nish_dit_enter`), with
 * `-flto`, at the levels scripts/build.sh's profiles use. H reaches the stack when a compiled
 * function keeps it in a register across a call and the callee saves that register, so which
 * function leaves it is the optimiser's choice at each level.
 */
#include "nish.h"

#include <stdio.h>
#include <string.h>

/* The module's exports, under the names the compiler gives them. */
extern void *nish_ts_key(nish_array *key) __asm__("nish.aesKey");
extern nish_array *nish_ts_seal(void *key, nish_array *iv, nish_array *aad, nish_array *text) __asm__(
    "nish.aesGcmSeal");
extern _Bool nish_ts_seal_in_place(void *key, nish_array *iv, nish_array *aad, nish_array *text) __asm__(
    "nish.aesGcmSealInPlace");
extern nish_array *nish_ts_open(void *key, nish_array *iv, nish_array *aad, nish_array *sealed) __asm__(
    "nish.aesGcmOpen");

void nish_aes_schedule(const nish_array *key, int32_t rounds, nish_array *out);
void nish_aes_block(const nish_array *key, int32_t rounds, const nish_array *in, nish_array *out);
int32_t nish_aes_hw(void);

#define OUTER __attribute__((noinline))

enum { DEPTH = 32768, TEXT = 4096, POWERS = 8, PATTERNS = POWERS * 3 * 2 * 2 };

/* No text, a part of a block, one block, and both sides of 4 and 8 blocks. */
static const int32_t LENGTHS[] = {0, 5, 16, 64, 112, 127, 128, 129, 256, 1400, 2100, 4096};
/* J0 is the IV itself at 12 bytes; at any other length it is a GHASH, here of a part of a block
   and of more than three. */
static const int32_t IV_LENGTHS[] = {12, 8, 60};
enum {
  LENGTH_COUNT = sizeof LENGTHS / sizeof LENGTHS[0],
  IV_COUNT = sizeof IV_LENGTHS / sizeof IV_LENGTHS[0]
};

static uint8_t key[32], counter[60], aad[20], text[TEXT], held[TEXT + 16], zero[16], block[16], dead[DEPTH];
static uint64_t round_keys[120], patterns[PATTERNS];
static int pattern_count;
static nish_array KEY, ROUND_KEYS, IV, AAD, TEXT_IN, HELD, ZERO, BLOCK;
/* Volatile, so that no run is folded into another and none of these is held in a register. */
static void *volatile schedule;
static nish_array *volatile sealed;
static nish_array *volatile opened;
static volatile _Bool replaced;

OUTER static void paint(void) {
  volatile uint8_t area[DEPTH];
  for (int i = 0; i < DEPTH; i++) area[i] = 0xa5;
}

OUTER static void grab(void) {
  volatile uint8_t area[DEPTH];
  for (int i = 0; i < DEPTH; i++) dead[i] = area[i];
}

OUTER static void run_seal(void) { sealed = nish_ts_seal(schedule, &IV, &AAD, &TEXT_IN); }
OUTER static void run_seal_in_place(void) { replaced = nish_ts_seal_in_place(schedule, &IV, &AAD, &HELD); }
OUTER static void run_open(void) { opened = nish_ts_open(schedule, &IV, &AAD, sealed); }
OUTER static void run_plant(void) {
  volatile uint8_t area[256];
  for (int i = 0; i < 256; i++) area[i] = 0;
  /* At an odd offset, since a search of aligned words would miss a copy a vector store split. */
  for (int i = 0; i < 8; i++) area[101 + i] = (uint8_t)(patterns[0] >> (8 * i));
}

static nish_array view(void *data, int64_t length) {
  nish_array a;
  memset(&a, 0, sizeof a);
  a.data = data;
  a.len = length;
  return a;
}

/* SP 800-38D's field: bit 0 is the top bit of `hi`, and times x is one shift right. */
typedef struct {
  uint64_t hi, lo;
} element;

static element times_x(element v) {
  const element out = {(v.hi >> 1) ^ ((v.lo & 1) ? 0xe100000000000000u : 0), (v.hi << 63) | (v.lo >> 1)};
  return out;
}

static element over_x(element v) {
  const uint64_t carry = v.hi >> 63;
  if (carry) v.hi ^= 0xe100000000000000u;
  const element out = {(v.hi << 1) | (v.lo >> 63), (v.lo << 1) | carry};
  return out;
}

static element multiply(element a, element b) {
  element z = {0, 0};
  for (int i = 0; i < 128; i++) {
    if (((i < 64 ? a.hi >> (63 - i) : a.lo >> (127 - i)) & 1) != 0) {
      z.hi ^= b.hi;
      z.lo ^= b.lo;
    }
    b = times_x(b);
  }
  return z;
}

static void add(element v) {
  patterns[pattern_count++] = v.hi;
  patterns[pattern_count++] = v.lo;
  patterns[pattern_count++] = __builtin_bswap64(v.hi);
  patterns[pattern_count++] = __builtin_bswap64(v.lo);
}

static uint64_t big_endian(const uint8_t *from) {
  uint64_t v = 0;
  for (int i = 0; i < 8; i++) v = (v << 8) | from[i];
  return v;
}

/* Schedules `key` and fills `patterns`. Its own frames are above the paint or under it. */
OUTER static void prepare(int32_t rounds) {
  for (int i = 0; i < 32; i++) key[i] = (uint8_t)(i * 7 + 3);
  KEY = view(key, rounds == 10 ? 16 : 32);
  ROUND_KEYS = view(round_keys, rounds == 10 ? 88 : 120);
  nish_aes_schedule(&KEY, rounds, &ROUND_KEYS);
  nish_aes_block(&ROUND_KEYS, rounds, &ZERO, &BLOCK);
  const element h = {big_endian(block), big_endian(block + 8)};
  element power = h;
  pattern_count = 0;
  for (int i = 0; i < POWERS; i++) {
    add(power);
    add(over_x(power));
    add(times_x(power));
    power = multiply(power, h);
  }
  schedule = nish_ts_key(&KEY);
}

/* How many places in the painted area hold a half of one of the powers. */
OUTER static int found(void) {
  int count = 0;
  for (int at = 0; at + 8 <= DEPTH; at++) {
    uint64_t word;
    memcpy(&word, dead + at, 8);
    for (int i = 0; i < pattern_count; i++) count += word == patterns[i];
  }
  return count;
}

int main(int argc, char **argv) {
  static const int32_t ROUNDS[] = {10, 14};
  int seal = 0, in_place = 0, open = 0, refused = 0, planted = 0;
  for (int i = 0; i < TEXT; i++) text[i] = (uint8_t)(i * 7);
  ZERO = view(zero, 16);
  BLOCK = view(block, 16);
  (void)argv;
  if (!nish_aes_hw() && argc < 2) {
    puts("aes-gcm-dead-stack: no AES instructions");
    return 0;
  }
  for (int r = 0; r < 2; r++) {
    prepare(ROUNDS[r]);
    for (int run = 0; run < LENGTH_COUNT * IV_COUNT; run++) {
      const int i = run % LENGTH_COUNT;
      const size_t length = (size_t)LENGTHS[i];
      IV = view(counter, IV_LENGTHS[run / LENGTH_COUNT]);
      TEXT_IN = view(text, LENGTHS[i]);
      AAD = view(aad, i % 2 == 0 ? 5 : 20);
      paint();
      run_seal();
      grab();
      seal += found();
      if (sealed == NULL || sealed->len != length + 16) return 1;

      memcpy(held, text, length);
      HELD = view(held, LENGTHS[i] + 16);
      paint();
      run_seal_in_place();
      grab();
      in_place += found();
      if (!replaced || memcmp(held, sealed->data, length + 16) != 0) return 4;

      paint();
      run_open();
      grab();
      open += found();
      if (opened == NULL || opened->len != length || memcmp(opened->data, text, length) != 0) return 2;

      ((uint8_t *)sealed->data)[sealed->len - 1] ^= 1;
      paint();
      run_open();
      grab();
      refused += found();
      if (opened != NULL) return 3;
    }
    paint();
    run_plant();
    grab();
    planted += found();
  }
  printf("aes-gcm-dead-stack: seal %d in-place %d open %d refused %d planted %d\n", seal, in_place, open, refused, planted);
  return 0;
}
