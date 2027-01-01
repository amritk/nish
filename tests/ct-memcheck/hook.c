/*
 * The test-only hook of tests/ct-memcheck.js: Valgrind memcheck client requests
 * that mark a buffer undefined (secret) or defined (public). memcheck reports a
 * conditional jump or an address that depends on an undefined value, so a marked
 * key turns it into a check for secret-dependent branches and addresses.
 *
 * Linked into the marked program alone. Nothing in runtime/ or std/ knows of it,
 * and outside Valgrind every request is a no-op.
 */
#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
#include <valgrind/memcheck.h>

#define SITES 64

/* The kernels' own answers for this machine and environment (runtime/runtime-*.c). */
int32_t nish_aes_hw(void);
int32_t nish_chacha20_hw(void);
int32_t nish_sha256_hw(void);

static uint8_t site_reached[SITES];
static uint8_t site_undefined[SITES];

void ct_secret(void *p, uint32_t n) { VALGRIND_MAKE_MEM_UNDEFINED(p, n); }

/* How many bytes of `p` hold a bit that is still undefined, leaving the marks. */
uint32_t ct_undefined(void *p, uint32_t n) {
  uint32_t count = 0;
  for (uint32_t i = 0; i < n; i++) {
    uint8_t bits = 0;
    if (VALGRIND_GET_VBITS((uint8_t *)p + i, &bits, 1) == 1) count += bits != 0;
  }
  return count;
}

/* `ct_undefined`, and then the whole buffer is public. */
uint32_t ct_publish(void *p, uint32_t n) {
  uint32_t count = ct_undefined(p, n);
  VALGRIND_MAKE_MEM_DEFINED(p, n);
  return count;
}

/*
 * The one-bit verdict a branch of std/crypto takes, made public at site `id` of
 * `DECLASSIFIED` in tests/ct-memcheck.js, which puts the call in the IR. It
 * records whether the bit was undefined, so an entry that opens nothing secret,
 * or a mark that no longer reaches it, fails the harness.
 */
bool ct_public_bit(bool bit, uint32_t id) {
  if (id < SITES) {
    site_reached[id] = 1;
    if (ct_undefined(&bit, sizeof bit) != 0) site_undefined[id] = 1;
  }
  VALGRIND_MAKE_MEM_DEFINED(&bit, sizeof bit);
  return bit;
}

/* One line for the kernels this run chose and one for each site it reached. */
void ct_report(void) {
  printf("kernels aes=%d chacha20=%d sha256=%d\n", nish_aes_hw(), nish_chacha20_hw(), nish_sha256_hw());
  for (int i = 0; i < SITES; i++) {
    if (site_reached[i]) printf("site %d %s\n", i, site_undefined[i] ? "secret" : "defined");
  }
  fflush(stdout);
}
