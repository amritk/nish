/* The two symbols a string-keyed `Map` needs that runtime-wasm.c does not
   define: `nish_hash_key`, the SipHash key every string hash reads, and the
   `getentropy` the compiler's constructor fills it from before the first
   hash. runtime.c defines the key and libc the call on a native target; the
   wasm-host runtime has neither, so a wasm-host program with a `Map<string, V>`
   does not link without this file. openapi.ts is such a program.

   The entropy comes from the host, one 32-bit word per call, through the
   import `bench.random32` (the harness answers it with
   `crypto.getRandomValues`). A word is returned by value, not written through
   a pointer, because the constructor can run before the instance's memory is
   reachable from JavaScript. */
#include <stddef.h>
#include <stdint.h>

uint64_t nish_hash_key[2];

__attribute__((import_module("bench"), import_name("random32"))) uint32_t bench_random32(void);

int getentropy(void *buf, size_t len) {
  uint8_t *out = buf;
  while (len > 0) {
    uint32_t w = bench_random32();
    for (int i = 0; i < 4 && len > 0; i++, len--) {
      *out++ = (uint8_t)(w >> (8 * i));
    }
  }
  return 0;
}
