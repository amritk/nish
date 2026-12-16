/*
** A vectorised WAL checksum: the function upstream's walChecksumBytes
** (runtime/sqlite/sqlite3.c) computes, in its signature, for x86-64-v3.
** Our own code, not a copy: bench/sqlite-wal/README.md says what it is for.
**
** Upstream's loop is, per pair (x, y) of 32-bit words,
**
**   s1 += x + s2;  s2 += y + s1;
**
** that is v' = M v + (x, x + y) mod 2^32 for v = (s1, s2) and
** M = [[1, 1], [1, 2]]. It is linear, so after L pairs
**
**   v_L = M^L v_0 + sum over pair p of M^(L-1-p) (x_p, x_p + y_p).
**
** M is symmetric, and so is each power: M^e = [[a, b], [b, c]]. Pair p
** therefore adds (a+b) x + b y to s1 and (b+c) x + c y to s2, with the a, b,
** c of e = L-1-p. Those four weights per pair are fixed for a pair's place
** in a block, so a block of up to WALP_K pairs is two weighted lane sums
** (vpmulld, vpaddd), and blocks chain through M^L on the scalar pair.
** Every product and sum wraps mod 2^32 as upstream's u32 sums do.
**
** The input is a sequence of 8-byte pairs, any count from 1: the first
** count mod 4 pairs run upstream's scalar step, then a block of the count's
** remainder mod WALP_K in groups of 4, then whole blocks. nativeCksum 0 byte
** swaps each word first, as upstream's BYTESWAP32 does.
**
** WAL_CKSUM_PROTO names the function (walChecksumProto unless defined);
** run.mjs defines it as walChecksumBytes in the scratch copy it splices.
*/
#ifndef WALP_PROTO_H
#define WALP_PROTO_H

#include <immintrin.h>
#include <stdint.h>
#include <string.h>

#ifndef __AVX2__
#error "bench/sqlite-wal/proto.h needs AVX2: build with -march=x86-64-v3"
#endif

#ifndef WAL_CKSUM_PROTO
#define WAL_CKSUM_PROTO walChecksumProto
#endif

/* Pairs a block holds: 64 pairs, 512 bytes, 16 loads. */
#define WALP_K 64

/*
** walpW1[2p], walpW1[2p+1]: the weights of pair p's x and y in s1, for a
** block of WALP_K pairs; walpW2 the same for s2. A block of L < WALP_K pairs
** reads them from WALP_K - L on, where pair p has e = L-1-p left.
*/
static uint32_t walpW1[2 * WALP_K] __attribute__((aligned(32)));
static uint32_t walpW2[2 * WALP_K] __attribute__((aligned(32)));
/* walpPow[e] is M^e as its a, b, c. */
static uint32_t walpPow[WALP_K + 1][3];

/*
** Fills the tables before main, so no call races to fill them.
** M^(e+1) = M^e M = [[a+b, a+2b], [b+c, b+2c]], and a+2b = b+c.
*/
__attribute__((constructor)) static void walpInit(void){
  uint32_t a = 1, b = 0, c = 1;
  for(int e = 0; e <= WALP_K; e++){
    walpPow[e][0] = a;
    walpPow[e][1] = b;
    walpPow[e][2] = c;
    if( e < WALP_K ){
      int p = WALP_K - 1 - e;
      walpW1[2 * p] = a + b;
      walpW1[2 * p + 1] = b;
      walpW2[2 * p] = b + c;
      walpW2[2 * p + 1] = c;
    }
    uint32_t na = a + b, nb = b + c, nc = b + c + c;
    a = na; b = nb; c = nc;
  }
}

static inline uint32_t walpHsum(__m256i v){
  __m128i x = _mm_add_epi32(_mm256_castsi256_si128(v), _mm256_extracti128_si256(v, 1));
  x = _mm_add_epi32(x, _mm_shuffle_epi32(x, 0x4e));
  x = _mm_add_epi32(x, _mm_shuffle_epi32(x, 0xb1));
  return (uint32_t)_mm_cvtsi128_si32(x);
}

/*
** One block of nPair pairs (a multiple of 4, 4 to WALP_K) at d, folded into
** (*ps1, *ps2): v = M^nPair v + the block's weighted sums.
*/
static inline void walpBlock(const uint8_t *d, int nPair, int swap, uint32_t *ps1, uint32_t *ps2){
  const __m256i bswap = _mm256_setr_epi8(3, 2, 1, 0, 7, 6, 5, 4, 11, 10, 9, 8, 15, 14, 13, 12,
                                         3, 2, 1, 0, 7, 6, 5, 4, 11, 10, 9, 8, 15, 14, 13, 12);
  const uint32_t *w1 = walpW1 + 2 * (WALP_K - nPair);
  const uint32_t *w2 = walpW2 + 2 * (WALP_K - nPair);
  __m256i acc1 = _mm256_setzero_si256(), acc2 = _mm256_setzero_si256();
  for(int i = 0; i < nPair * 2; i += 8){
    __m256i v = _mm256_loadu_si256((const __m256i *)(d + 4 * i));
    if( swap ) v = _mm256_shuffle_epi8(v, bswap);
    acc1 = _mm256_add_epi32(acc1, _mm256_mullo_epi32(v, _mm256_load_si256((const __m256i *)(w1 + i))));
    acc2 = _mm256_add_epi32(acc2, _mm256_mullo_epi32(v, _mm256_load_si256((const __m256i *)(w2 + i))));
  }
  uint32_t a = walpPow[nPair][0], b = walpPow[nPair][1], c = walpPow[nPair][2];
  uint32_t s1 = *ps1, s2 = *ps2;
  *ps1 = a * s1 + b * s2 + walpHsum(acc1);
  *ps2 = b * s1 + c * s2 + walpHsum(acc2);
}

static void WAL_CKSUM_PROTO(
  int nativeCksum, /* True for native byte-order, false for non-native */
  uint8_t *a,      /* Content to be checksummed */
  int nByte,       /* Bytes of content in a[]: a multiple of 8, 8 to 65536 */
  const uint32_t *aIn, /* Initial checksum value input, or 0 for (0, 0) */
  uint32_t *aOut   /* OUT: Final checksum value output */
){
  uint32_t s1 = aIn ? aIn[0] : 0, s2 = aIn ? aIn[1] : 0;
  int swap = !nativeCksum;
  int nPair = nByte >> 3;
  int head = nPair & 3;
  for(int p = 0; p < head; p++){
    uint32_t x, y;
    memcpy(&x, a, 4);
    memcpy(&y, a + 4, 4);
    if( swap ){ x = __builtin_bswap32(x); y = __builtin_bswap32(y); }
    s1 += x + s2;
    s2 += y + s1;
    a += 8;
  }
  nPair -= head;
  int part = nPair % WALP_K;
  if( part ){
    walpBlock(a, part, swap, &s1, &s2);
    a += 8 * part;
    nPair -= part;
  }
  for(; nPair > 0; nPair -= WALP_K){
    walpBlock(a, WALP_K, swap, &s1, &s2);
    a += 8 * WALP_K;
  }
  aOut[0] = s1;
  aOut[1] = s2;
}

#endif
