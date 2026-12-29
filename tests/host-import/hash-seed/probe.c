/* Reads the two hash keys a page's module fills itself, for the wasm-hash-seed
   checks: nothing a Nish program can say answers them. */
#include <stdint.h>

extern uint64_t nish_hash_key[2];
extern uint64_t nish_int_hash_key[2];

int32_t hashSeedHalf(int32_t integer, int32_t half) {
  const uint64_t *key = integer ? nish_int_hash_key : nish_hash_key;
  return (int32_t)(key[(half >> 1) & 1] >> ((half & 1) * 32));
}
