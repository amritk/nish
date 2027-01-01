/* Driver for ffi_bytes: `slab` is the memory the Nish side reads with
   `readCBytes` and writes with `writeCBytes`, and `scramble` rewrites it after
   the copies are made. `main` only calls `run`, which prints. */
#include <stddef.h>
#include <stdint.h>
#include <string.h>

int32_t run(void);

static uint8_t slab[8];

void *slabPtr(void) {
  return slab;
}

void *nullPtr(void) {
  return NULL;
}

void scramble(void) {
  memset(slab, 42, sizeof slab);
}

int32_t slabSum(void) {
  int32_t sum = 0;
  for (size_t i = 0; i < sizeof slab; i++) {
    sum += slab[i];
  }
  return sum;
}

void *shifted(uint8_t *bytes, size_t count) {
  return count < 2 ? bytes : bytes + 2;
}

int main(void) {
  return run();
}
