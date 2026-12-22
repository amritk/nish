/*
 * OpenSSL's 8-lane AVX2 SHA-256 (`sha256_multi_block`, the multibuffer body
 * libcrypto runs for TLS 1.1+ CBC records) on eight messages of one length at
 * once, under the contract in bench/crypto/README.md for the `block` kernel.
 *
 *   block <size>   eight messages of `size` bytes hashed together, each padded
 *                  as SHA256_Final pads it. Lane 0 is the message openssl.c and
 *                  main.ts hash, so its digest folds to their checksum; the
 *                  other lanes differ from it, and a digest of any lane that is
 *                  not SHA256()'s ends the run before the timed loop.
 *
 * A call costs the same however many of its lanes are full, so its time over
 * one message's is how many must be ready before it wins; run.mjs's
 * --multibuffer prints that. A call streams eight messages, so eight times the
 * bytes of openssl.c's: past the level 1 cache that can only slow it, and so only
 * raise the number of messages. The function is libcrypto's own but internal: the
 * shared library does not export it, so this links libcrypto.a. Which body it
 * runs is OPENSSL_ia32cap's to say: run.mjs's `openssl avx2` mask, without
 * which a CPU with SHA-NI runs two lanes at a time through that.
 */
#define OPENSSL_SUPPRESS_DEPRECATED
#include <openssl/sha.h>

#include "gen.h"

#define LANES 8

/* crypto/evp/e_aes_cbc_hmac_sha256.c's own declarations. */
typedef struct {
  uint32_t h[8][LANES];
} __attribute__((aligned(32))) lanes_t;
typedef struct {
  const uint8_t *ptr;
  int blocks;
} desc_t;
extern void sha256_multi_block(lanes_t *ctx, const desc_t *in, int fours);

static const uint32_t H0[8] = {0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
                               0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19};

/* Each lane's digest of its message in `msg`, `blocks` whole blocks, then the padding block all lanes share. */
static void hash_lanes(lanes_t *ctx, uint8_t *const msg[LANES], const uint8_t pad[64], int blocks) {
  desc_t body[LANES], last[LANES];
  for (int l = 0; l < LANES; l++) {
    for (int k = 0; k < 8; k++) {
      ctx->h[k][l] = H0[k];
    }
    body[l] = (desc_t){msg[l], blocks};
    last[l] = (desc_t){pad, 1};
  }
  sha256_multi_block(ctx, body, LANES / 4);
  sha256_multi_block(ctx, last, LANES / 4);
}

static void digest_of(const lanes_t *ctx, int lane, uint8_t out[SHA256_DIGEST_LENGTH]) {
  for (int k = 0; k < 8; k++) {
    uint32_t w = __builtin_bswap32(ctx->h[k][lane]);
    memcpy(out + 4 * k, &w, 4);
  }
}

int main(int argc, char **argv) {
  const char *kernel;
  long size, iterations;
  parse_args(argc, argv, &kernel, &size, &iterations);
  if (strcmp(kernel, "block") != 0 || size < 64 || size % 64 != 0 || size > 1 << 24) {
    fprintf(stderr, "multibuffer: the `block` kernel only, on whole blocks up to 16 MiB\n");
    return 2;
  }
  uint8_t *msg[LANES];
  for (int l = 0; l < LANES; l++) {
    msg[l] = inputs(kernel, size, 0, 0, 0, (size_t)size).msg;
    msg[l][size - 1] ^= (uint8_t)l;
  }
  uint8_t pad[64] = {0x80};
  uint64_t bits = __builtin_bswap64((uint64_t)size * 8);
  memcpy(pad + 56, &bits, 8);

  lanes_t ctx;
  uint8_t out[SHA256_DIGEST_LENGTH], want[SHA256_DIGEST_LENGTH];
  hash_lanes(&ctx, msg, pad, (int)(size / 64));
  for (int l = 0; l < LANES; l++) {
    digest_of(&ctx, l, out);
    SHA256(msg[l], (size_t)size, want);
    if (memcmp(out, want, sizeof out) != 0) {
      fprintf(stderr, "multibuffer: lane %d's digest is not SHA256()'s\n", l);
      return 1;
    }
  }

  uint8_t base[4];
  memcpy(base, msg[0], 4);
  uint32_t sum = FOLD_START;
  int64_t started = now_ns();
  for (long i = 0; i < iterations; i++) {
    for (int l = 0; l < LANES; l++) {
      tweak(msg[l], base, (uint32_t)i);
    }
    hash_lanes(&ctx, msg, pad, (int)(size / 64));
    digest_of(&ctx, 0, out);
    sum = fold(sum, out, sizeof out);
  }
  report(sum, started);
  return 0;
}
