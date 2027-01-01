/* Nish runtime, the SHA-256 half: the block function of FIPS 180-4 §6.2.2 on
 * the CPU's own SHA-256 instructions. std/crypto/sha256.ts is the hash; this is
 * a faster body for its private `sha256Compress`, which the compiler calls in
 * that function's place when `nish_sha256_hw` says this machine can run it
 * (src/features/simd/kernels.ts).
 *
 * A translation unit of its own for the reason runtime-aes.c is one: its own
 * measured `.text*` ceiling in tests/runtime-budgets.js, and a program that
 * hashes links no AES and one that encrypts no SHA-256. Section GC means a
 * program that never calls the kernel links none of this file.
 *
 * There are three paths and no portable one. x86-64 runs the SHA extensions
 * (SHA-NI: `sha256rnds2`, `sha256msg1`, `sha256msg2`) with SSSE3's byte shuffle
 * and SSE4.1's word blend, compiled for those extensions alone with
 * `target(...)` so the binary stays a baseline binary; AArch64 runs the ARMv8
 * Cryptography Extension's SHA-256 instructions, likewise with
 * `target("+sha2")`. An x86-64 CPU with AVX2 and BMI2 and no SHA-NI (Skylake to
 * Cascade Lake servers) runs a third body, the message schedule four words at a
 * time in vector registers and the rounds on `rorx`, compiled with
 * `target("avx2,bmi,bmi2")` in a `noinline` function of its own so that the
 * SHA-NI body stays legacy-SSE encoded for CPUs with SHA and no AVX (Goldmont).
 * A machine with none of them, or a process with `NISH_SHA256=soft`, runs the
 * Nish code in std/crypto/sha256.ts instead: the compiler keeps that code and
 * branches on `nish_sha256_hw` at each call. `NISH_SHA256=avx2` asks for the
 * AVX2 body even where SHA-NI is there, and gets the Nish code on a CPU without
 * AVX2 and BMI2: it is how the body is tested and timed on SHA-NI hardware.
 * Every other target, wasm32 included, and a toolchain without the intrinsic
 * headers compile `nish_sha256_hw` to `return 0` and the kernel to a trap
 * nothing reaches, so a link that names it still resolves.
 *
 * The kernel checks the guard `sha256Compress` runs its body under and returns
 * 0 without touching anything when it fails, so the caller runs the Nish
 * function, which panics with its own message: both paths fail the same way.
 *
 * Constant time: the kernel's branches are on array headers, `at` and the AVX2
 * body's round counter, which are public, and its loads and stores are at
 * addresses fixed by them; the round-constant table is read whole, in order.
 * tests/ct-asm-runtime.js reads the `clang -O2` assembly of this file for both
 * targets, and for x86-64 at x86-64-v3, and holds the kernel and the AVX2 body
 * it calls to that. The one branch on anything else is in `nish_sha256_hw` and
 * the resolver it calls once, on the CPU's feature bits and `NISH_SHA256`
 * (docs/security/ct-verification.md).
 *
 * Wiping: the SHA-NI and ARMv8 kernels keep no buffer of their own: the state
 * and the message words are six named vectors and two saved ones, few enough
 * for the registers to hold at every optimisation level. The AVX2 body writes
 * W + K for the 64 rounds into the caller's schedule array `w`, the same 64
 * words the Nish body writes W into, so it adds no buffer the callers do not
 * already wipe (std/crypto/hmac.ts wipes each hasher's `schedule` with its
 * state and pending block). What the compiler spills of its state words,
 * `nish_sha256_burn` overwrites before the call returns, and
 * `nish_sha256_forget` zeroes the registers the last round left its values in
 * (docs/security/crypto-sha256-hw.md, SHA256HW-2).
 *
 * The algorithm is FIPS 180-4 §6.2.2; the instruction sequences are the ones
 * the instructions are defined for, written here from Intel's "Intel SHA
 * Extensions" (S. Gulley et al., 2013) and Arm's description of SHA256H,
 * SHA256H2, SHA256SU0 and SHA256SU1 (Arm ARM, DDI 0487). The AVX2 body's shape,
 * the schedule in XMM registers interleaved with `rorx` rounds that read W + K
 * from memory, is the one Intel's "Fast SHA-256 Implementations on Intel
 * Architecture Processors" (J. Guilford et al., 2012) describes; its code is
 * written here from FIPS 180-4, not copied.
 */
#include <stddef.h>
#include <stdint.h>

#include "nish.h"

#if defined(__has_include)
#define NISH_SHA256_HAS(h) __has_include(h)
#else
#define NISH_SHA256_HAS(h) 0
#endif

#if defined(__x86_64__) && NISH_SHA256_HAS(<cpuid.h>) && NISH_SHA256_HAS(<immintrin.h>)
#include <cpuid.h>
#include <immintrin.h>
#define NISH_SHA256_X86 1
#elif defined(__aarch64__) && __BYTE_ORDER__ == __ORDER_LITTLE_ENDIAN__ && NISH_SHA256_HAS(<arm_neon.h>)
#include <arm_neon.h>
#define NISH_SHA256_ARM 1
#endif

#if defined(NISH_SHA256_X86) || defined(NISH_SHA256_ARM)

/* Named here rather than through <stdlib.h>, for runtime-aes.c's reason: the
   constant-time check compiles this file for targets whose libc headers the
   host does not have. */
char *getenv(const char *name);

#if defined(__has_attribute) && __has_attribute(no_builtin)
#define NISH_SHA256_NO_LIBC no_builtin
#else
#define NISH_SHA256_NO_LIBC
#endif
#if defined(NISH_SHA256_X86)
#define NISH_SHA256_TARGET __attribute__((target("sha,sse4.1,ssse3"), NISH_SHA256_NO_LIBC))
#else
#define NISH_SHA256_TARGET __attribute__((target("+sha2"), NISH_SHA256_NO_LIBC))
#endif
#define NISH_SHA256_INLINE static inline __attribute__((always_inline)) NISH_SHA256_TARGET

/* K of FIPS 180-4 §4.2.2: the first 32 bits of the fractional parts of the cube
   roots of the first sixty-four primes. */
static const uint32_t nish_sha256_k[64] __attribute__((aligned(16))) = {
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
};

#if defined(NISH_SHA256_X86)
/* One block. `sha256rnds2` runs two rounds on the state split as ABEF and CDGH
   (the words high lane to low), taking W + K for the two rounds from its third
   operand's low two lanes, so the eight words are shuffled into that order
   once, on the way in, and back on the way out. */
NISH_SHA256_INLINE void nish_sha256_block(char *state, const char *in) {
  /* Each of the sixteen bytes' places in a big-endian word read little-endian. */
  const __m128i bswap = _mm_set_epi64x(0x0c0d0e0f08090a0bLL, 0x0405060700010203LL);
  __m128i dcba = _mm_loadu_si128((const __m128i *)state);
  __m128i hgfe = _mm_loadu_si128((const __m128i *)(state + 16));
  __m128i cdab = _mm_shuffle_epi32(dcba, 0xb1);
  __m128i efgh = _mm_shuffle_epi32(hgfe, 0x1b);
  __m128i abef = _mm_alignr_epi8(cdab, efgh, 8);
  __m128i cdgh = _mm_blend_epi16(efgh, cdab, 0xf0);
  const __m128i abef0 = abef;
  const __m128i cdgh0 = cdgh;
  /* W[4i .. 4i + 16) for round group i, in four named vectors that turn. An
     array indexed by i is memory whenever the loop is not unrolled, and the last
     sixteen words give back the whole block. */
  __m128i w0 = _mm_shuffle_epi8(_mm_loadu_si128((const __m128i *)in), bswap);
  __m128i w1 = _mm_shuffle_epi8(_mm_loadu_si128((const __m128i *)(in + 16)), bswap);
  __m128i w2 = _mm_shuffle_epi8(_mm_loadu_si128((const __m128i *)(in + 32)), bswap);
  __m128i w3 = _mm_shuffle_epi8(_mm_loadu_si128((const __m128i *)(in + 48)), bswap);
  for (int i = 0; i < 16; i++) {
    __m128i wk = _mm_add_epi32(w0, _mm_load_si128((const __m128i *)&nish_sha256_k[4 * i]));
    cdgh = _mm_sha256rnds2_epu32(cdgh, abef, wk);
    abef = _mm_sha256rnds2_epu32(abef, cdgh, _mm_shuffle_epi32(wk, 0x0e));
    /* (6.2) for t = 4i + 16 .. 4i + 20: msg1 adds σ0 of the next word to
       W[t - 16], the align brings in W[t - 7], and msg2 adds σ1 of W[t - 2], two
       of which it computes itself from the words before. */
    __m128i next = w0;
    if (i < 12)
      next = _mm_sha256msg2_epu32(_mm_add_epi32(_mm_sha256msg1_epu32(w0, w1), _mm_alignr_epi8(w3, w2, 4)), w3);
    w0 = w1, w1 = w2, w2 = w3, w3 = next;
  }
  abef = _mm_add_epi32(abef, abef0);
  cdgh = _mm_add_epi32(cdgh, cdgh0);
  __m128i feba = _mm_shuffle_epi32(abef, 0x1b);
  __m128i dchg = _mm_shuffle_epi32(cdgh, 0xb1);
  _mm_storeu_si128((__m128i *)state, _mm_blend_epi16(feba, dchg, 0xf0));
  _mm_storeu_si128((__m128i *)(state + 16), _mm_alignr_epi8(dchg, feba, 8));
}

/* The second x86-64 body, for a CPU with AVX2 and BMI2 and no SHA-NI (Skylake
   to Cascade Lake servers, Zen 1): the message schedule four words at a time in
   XMM registers, the rounds on general registers with BMI2's `rorx`, which
   rotates into a fresh register and leaves the flags alone, and BMI1's `andn`
   for Ch. It is OpenSSL's and Intel's scheme ("Fast SHA-256 Implementations on
   Intel Architecture Processors", J. Guilford et al., 2012), written here in C
   from FIPS 180-4.

   Its own target, and never inlined: inlined into `nish_sha256_compress` it
   would make that function's SHA-NI body VEX-encoded, which a CPU with SHA-NI
   and no AVX (Goldmont) cannot run. */
#define NISH_SHA256_AVX2 __attribute__((target("avx2,bmi,bmi2"), NISH_SHA256_NO_LIBC))
#define NISH_SHA256_BURN 256 /* bytes; the body's frame is at most half that (tests/suite/simd.js) */
#define NISH_SHA256_AVX2_INLINE static inline __attribute__((always_inline)) NISH_SHA256_AVX2

NISH_SHA256_AVX2_INLINE uint32_t nish_sha256_rotr(uint32_t x, int n) {
  return (x >> n) | (x << (32 - n));
}

/* σ0 of (4.6) on four words. SSE has no 32-bit rotate: each is two shifts. */
NISH_SHA256_AVX2_INLINE __m128i nish_sha256_sigma0(__m128i x) {
  __m128i t = _mm_xor_si128(_mm_srli_epi32(x, 7), _mm_slli_epi32(x, 25));
  t = _mm_xor_si128(t, _mm_srli_epi32(x, 18));
  t = _mm_xor_si128(t, _mm_slli_epi32(x, 14));
  return _mm_xor_si128(t, _mm_srli_epi32(x, 3));
}

/* σ1 of (4.7) on two words: `d` holds each twice, {x, x, y, y}, so a 64-bit
   shift right by 17 or 19 leaves the word rotated in the low half of each pair.
   The answers are in lanes 0 and 2; lanes 1 and 3 are junk the caller drops. */
NISH_SHA256_AVX2_INLINE __m128i nish_sha256_sigma1(__m128i d) {
  __m128i r = _mm_xor_si128(_mm_srli_epi32(d, 10), _mm_srli_epi64(d, 17));
  return _mm_xor_si128(r, _mm_srli_epi64(d, 19));
}

/* (6.2) for the next four words, from the sixteen before them in x0 .. x3,
   oldest first. W[t - 2] for the last two of the four is among the four
   themselves, so σ1 runs twice: on the two words of x3 for the first pair, and
   on the first pair's answers for the second. */
NISH_SHA256_AVX2_INLINE __m128i nish_sha256_next(__m128i x0, __m128i x1, __m128i x2, __m128i x3) {
  const __m128i low = _mm_set_epi64x(-1, 0x0b0a090803020100LL);  /* lanes 0, 2 to 0, 1; zero above */
  const __m128i high = _mm_set_epi64x(0x0b0a090803020100LL, -1); /* lanes 0, 2 to 2, 3; zero below */
  __m128i w = _mm_add_epi32(x0, _mm_alignr_epi8(x3, x2, 4));     /* W[t - 16] + W[t - 7] */
  w = _mm_add_epi32(w, nish_sha256_sigma0(_mm_alignr_epi8(x1, x0, 4)));
  w = _mm_add_epi32(w, _mm_shuffle_epi8(nish_sha256_sigma1(_mm_shuffle_epi32(x3, 0xfa)), low));
  return _mm_add_epi32(w, _mm_shuffle_epi8(nish_sha256_sigma1(_mm_shuffle_epi32(w, 0x50)), high));
}

/* One round of (6.2) step 3 with the names turning instead of the values: the
   caller passes the eight in the round's order. Ch is (e & f) + (~e & g), whose
   two terms share no bit; Maj is b ^ ((a ^ b) & (b ^ c)), with b ^ c carried
   from the round before, where it was that round's a ^ b. */
#define NISH_SHA256_ROUND(a, b, c, d, e, f, g, h, i)                                                     \
  do {                                                                                                   \
    h += wk[i] + (e & f) + _andn_u32(e, g) +                                                             \
         (nish_sha256_rotr(e, 6) ^ nish_sha256_rotr(e, 11) ^ nish_sha256_rotr(e, 25));                   \
    d += h;                                                                                              \
    uint32_t ab = a ^ b;                                                                                 \
    h += (nish_sha256_rotr(a, 2) ^ nish_sha256_rotr(a, 13) ^ nish_sha256_rotr(a, 22)) + (b ^ (ab & bc)); \
    bc = ab;                                                                                             \
  } while (0)
#define NISH_SHA256_ROUNDS8(i)                     \
  NISH_SHA256_ROUND(a, b, c, d, e, f, g, h, i);     \
  NISH_SHA256_ROUND(h, a, b, c, d, e, f, g, i + 1); \
  NISH_SHA256_ROUND(g, h, a, b, c, d, e, f, i + 2); \
  NISH_SHA256_ROUND(f, g, h, a, b, c, d, e, i + 3); \
  NISH_SHA256_ROUND(e, f, g, h, a, b, c, d, i + 4); \
  NISH_SHA256_ROUND(d, e, f, g, h, a, b, c, i + 5); \
  NISH_SHA256_ROUND(c, d, e, f, g, h, a, b, i + 6); \
  NISH_SHA256_ROUND(b, c, d, e, f, g, h, a, i + 7)

/* One block. W + K for the sixty-four rounds goes to `wk`, the caller's `w`,
   which the Nish path fills with W: the schedule for the next sixteen rounds is
   computed while the eight before run, so the two halves overlap. */
static NISH_SHA256_AVX2 __attribute__((noinline)) void nish_sha256_block_avx2(char *state,
                                                                              uint32_t *wk,
                                                                              const char *in) {
  const __m128i bswap = _mm_set_epi64x(0x0c0d0e0f08090a0bLL, 0x0405060700010203LL);
#define NISH_SHA256_WK(n, x) /* W + K for rounds 4n .. 4n + 3, indexed by word */ \
  _mm_storeu_si128((__m128i *)(wk + 4 * (n)), _mm_add_epi32(x, _mm_load_si128((const __m128i *)(nish_sha256_k + 4 * (n)))))
  __m128i x0 = _mm_shuffle_epi8(_mm_loadu_si128((const __m128i *)in), bswap);
  __m128i x1 = _mm_shuffle_epi8(_mm_loadu_si128((const __m128i *)(in + 16)), bswap);
  __m128i x2 = _mm_shuffle_epi8(_mm_loadu_si128((const __m128i *)(in + 32)), bswap);
  __m128i x3 = _mm_shuffle_epi8(_mm_loadu_si128((const __m128i *)(in + 48)), bswap);
  NISH_SHA256_WK(0, x0);
  NISH_SHA256_WK(1, x1);
  NISH_SHA256_WK(2, x2);
  NISH_SHA256_WK(3, x3);
  uint32_t *s = (uint32_t *)(void *)state;
  uint32_t a = s[0], b = s[1], c = s[2], d = s[3], e = s[4], f = s[5], g = s[6], h = s[7];
  uint32_t bc = b ^ c;
  for (int t = 0; t < 48; t += 16) {
    x0 = nish_sha256_next(x0, x1, x2, x3);
    NISH_SHA256_WK(t / 4 + 4, x0);
    x1 = nish_sha256_next(x1, x2, x3, x0);
    NISH_SHA256_WK(t / 4 + 5, x1);
    NISH_SHA256_ROUNDS8(t);
    x2 = nish_sha256_next(x2, x3, x0, x1);
    NISH_SHA256_WK(t / 4 + 6, x2);
    x3 = nish_sha256_next(x3, x0, x1, x2);
    NISH_SHA256_WK(t / 4 + 7, x3);
    NISH_SHA256_ROUNDS8(t + 8);
  }
  NISH_SHA256_ROUNDS8(48);
  NISH_SHA256_ROUNDS8(56);
  s[0] += a, s[1] += b, s[2] += c, s[3] += d, s[4] += e, s[5] += f, s[6] += g, s[7] += h;
}

/* Zeroes the NISH_SHA256_BURN bytes below its own return address: the stack
   where the AVX2 body, which its caller has just called, kept what did not fit
   the general registers (eight words of state, two temporaries and three
   pointers). In assembly, with no prologue, so that the area starts where that
   body's frame did: as a C array it moved with the frame the compiler gave this
   function, and left the top eight bytes. SSE stores, since the body ends in
   `vzeroupper` and a baseline build has no AVX. */
__attribute__((naked, noinline)) static void nish_sha256_burn(void) {
  __asm__ volatile("subq $%c0, %%rsp\n\t"
                   "xorps %%xmm0, %%xmm0\n\t"
                   "movl $%c0, %%eax\n"
                   "1:\n\t"
                   "movups %%xmm0, -16(%%rsp,%%rax)\n\t"
                   "movups %%xmm0, -32(%%rsp,%%rax)\n\t"
                   "subl $32, %%eax\n\t"
                   "jnz 1b\n\t"
                   "addq $%c0, %%rsp\n\t"
                   "retq"
                   :
                   : "i"(NISH_SHA256_BURN));
}
#else
/* One block. SHA256H and SHA256H2 run four rounds on ABCD and EFGH together,
   each giving one half of the new state, with W + K for the four in their
   third operand. */
NISH_SHA256_INLINE void nish_sha256_block(char *state, const char *in) {
  uint32x4_t abcd = vld1q_u32((const uint32_t *)state);
  uint32x4_t efgh = vld1q_u32((const uint32_t *)(state + 16));
  const uint32x4_t abcd0 = abcd;
  const uint32x4_t efgh0 = efgh;
  /* Four named vectors that turn, for the x86-64 body's reason. */
  uint32x4_t w0 = vreinterpretq_u32_u8(vrev32q_u8(vld1q_u8((const uint8_t *)in)));
  uint32x4_t w1 = vreinterpretq_u32_u8(vrev32q_u8(vld1q_u8((const uint8_t *)(in + 16))));
  uint32x4_t w2 = vreinterpretq_u32_u8(vrev32q_u8(vld1q_u8((const uint8_t *)(in + 32))));
  uint32x4_t w3 = vreinterpretq_u32_u8(vrev32q_u8(vld1q_u8((const uint8_t *)(in + 48))));
  for (int i = 0; i < 16; i++) {
    uint32x4_t wk = vaddq_u32(w0, vld1q_u32(&nish_sha256_k[4 * i]));
    uint32x4_t before = abcd;
    abcd = vsha256hq_u32(abcd, efgh, wk);
    efgh = vsha256h2q_u32(efgh, before, wk);
    /* (6.2) for t = 4i + 16 .. 4i + 20: SU0 adds σ0 to W[t - 16], SU1 adds
       W[t - 7] and σ1 of W[t - 2]. */
    uint32x4_t next = w0;
    if (i < 12) next = vsha256su1q_u32(vsha256su0q_u32(w0, w1), w2, w3);
    w0 = w1, w1 = w2, w2 = w3, w3 = next;
  }
  vst1q_u32((uint32_t *)state, vaddq_u32(abcd, abcd0));
  vst1q_u32((uint32_t *)(state + 16), vaddq_u32(efgh, efgh0));
}
#endif

/* Zeroes every vector register and every general one a callee may leave
   changed: the last message words and the chaining state are in them when a
   body returns. By number, so a change of register allocation cannot open a
   gap. */
NISH_SHA256_INLINE void nish_sha256_forget(void) {
#if defined(NISH_SHA256_X86)
  __asm__ volatile("pxor %%xmm0, %%xmm0\n\tpxor %%xmm1, %%xmm1\n\tpxor %%xmm2, %%xmm2\n\tpxor %%xmm3, %%xmm3\n\t"
                   "pxor %%xmm4, %%xmm4\n\tpxor %%xmm5, %%xmm5\n\tpxor %%xmm6, %%xmm6\n\tpxor %%xmm7, %%xmm7\n\t"
                   "pxor %%xmm8, %%xmm8\n\tpxor %%xmm9, %%xmm9\n\tpxor %%xmm10, %%xmm10\n\tpxor %%xmm11, %%xmm11\n\t"
                   "pxor %%xmm12, %%xmm12\n\tpxor %%xmm13, %%xmm13\n\tpxor %%xmm14, %%xmm14\n\tpxor %%xmm15, %%xmm15\n\t"
                   "xorl %%eax, %%eax\n\txorl %%ecx, %%ecx\n\txorl %%edx, %%edx\n\txorl %%esi, %%esi\n\t"
                   "xorl %%edi, %%edi\n\txorl %%r8d, %%r8d\n\txorl %%r9d, %%r9d\n\txorl %%r10d, %%r10d\n\t"
                   "xorl %%r11d, %%r11d"
                   :
                   :
                   : "xmm0", "xmm1", "xmm2", "xmm3", "xmm4", "xmm5", "xmm6", "xmm7", "xmm8", "xmm9", "xmm10", "xmm11",
                     "xmm12", "xmm13", "xmm14", "xmm15", "rax", "rcx", "rdx", "rsi", "rdi", "r8", "r9", "r10", "r11",
                     "cc", "memory");
#else
  __asm__ volatile(
      "movi v0.16b, #0\n\tmovi v1.16b, #0\n\tmovi v2.16b, #0\n\tmovi v3.16b, #0\n\t"
      "movi v4.16b, #0\n\tmovi v5.16b, #0\n\tmovi v6.16b, #0\n\tmovi v7.16b, #0\n\t"
      "movi v16.16b, #0\n\tmovi v17.16b, #0\n\tmovi v18.16b, #0\n\tmovi v19.16b, #0\n\t"
      "movi v20.16b, #0\n\tmovi v21.16b, #0\n\tmovi v22.16b, #0\n\tmovi v23.16b, #0\n\t"
      "movi v24.16b, #0\n\tmovi v25.16b, #0\n\tmovi v26.16b, #0\n\tmovi v27.16b, #0\n\t"
      "movi v28.16b, #0\n\tmovi v29.16b, #0\n\tmovi v30.16b, #0\n\tmovi v31.16b, #0"
      :
      :
      : "v0", "v1", "v2", "v3", "v4", "v5", "v6", "v7", "v16", "v17", "v18", "v19", "v20", "v21", "v22", "v23", "v24",
        "v25", "v26", "v27", "v28", "v29", "v30", "v31", "memory");
#endif
}

/* The answer: 0 until the first call, then 1 for the SHA-256 instructions, 2
   for the Nish path or 3 for the AVX2 body, with runtime-aes.c's relaxed
   atomics for the same reason. */
static int32_t nish_sha256_answer;

/* `sha256Compress`'s own guard, then the block. That guard reads the source's
   length through `toI32`, which saturates at 2^31 - 1, so it refuses a block
   ending past that offset whatever the length: `at > INT32_MAX - 64`. Which
   body runs is the resolver's answer, read again here: the compiler calls this
   only after `nish_sha256_hw` said 1 or 3. */
NISH_SHA256_TARGET int32_t nish_sha256_compress(nish_array *h, const nish_array *w, const nish_array *src,
                                                int32_t at) {
  if (h->len < 8 || w->len < 64 || at < 0 || at > INT32_MAX - 64 || src->len < 64 || (uint64_t)at > src->len - 64)
    return 0;
#if defined(NISH_SHA256_X86)
  if (__atomic_load_n(&nish_sha256_answer, __ATOMIC_RELAXED) == 3) {
    nish_sha256_block_avx2(h->data, (uint32_t *)(void *)w->data, src->data + at);
    nish_sha256_burn();
    nish_sha256_forget();
    return 1;
  }
#endif
  nish_sha256_block(h->data, src->data + at);
  nish_sha256_forget();
  return 1;
}

#if defined(NISH_SHA256_X86)
/* Whether this CPU runs the kernel: CPUID leaf 7's EBX has SHA (bit 29), and
   leaf 1's ECX SSE4.1 (bit 19) and SSSE3 (bit 9). Asked through `cpuid.h`, for
   runtime-aes.c's reason; `__get_cpuid_count` answers 0 when leaf 7 is past
   the CPU's highest. */
static int32_t nish_sha256_cpu(void) {
  unsigned a, b, c, d;
  if (!__get_cpuid(1, &a, &b, &c, &d)) return 0;
  if ((c & bit_SSE4_1) == 0 || (c & bit_SSSE3) == 0) return 0;
  if (!__get_cpuid_count(7, 0, &a, &b, &c, &d)) return 0;
  return (b & bit_SHA) != 0;
}

/* Whether this CPU runs the AVX2 body: leaf 1's ECX has AVX (bit 28) and
   OSXSAVE (bit 27), the OS saves the YMM state (XCR0 bits 1 and 2, read with
   `xgetbv`), and leaf 7's EBX has AVX2 (bit 5), BMI1 (bit 3) and BMI2 (bit 8).
   runtime-chacha20.c asks the same first three. */
static int32_t nish_sha256_cpu_avx2(void) {
  unsigned a, b, c, d;
  if (!__get_cpuid(1, &a, &b, &c, &d)) return 0;
  if ((c & bit_OSXSAVE) == 0 || (c & bit_AVX) == 0) return 0;
  unsigned lo, hi;
  __asm__("xgetbv" : "=a"(lo), "=d"(hi) : "c"(0));
  (void)hi;
  if ((lo & 6) != 6) return 0;
  if (!__get_cpuid_count(7, 0, &a, &b, &c, &d)) return 0;
  return (b & bit_AVX2) != 0 && (b & bit_BMI) != 0 && (b & bit_BMI2) != 0;
}
#elif defined(__linux__)
/* Linux reports the ARMv8 SHA-256 instructions in the auxiliary vector:
   AT_HWCAP is 16, and its HWCAP_SHA2 bit is 6
   (arch/arm64/include/uapi/asm/hwcap.h). */
unsigned long getauxval(unsigned long type);

static int32_t nish_sha256_cpu(void) {
  return (getauxval(16) & (1ul << 6)) != 0;
}
#elif defined(__APPLE__)
/* macOS names the feature in sysctl (macOS 12 and later). A system that does
   not know the name answers as a CPU without it: the Nish path. */
int sysctlbyname(const char *name, void *oldp, size_t *oldlenp, void *newp, size_t newlen);

static int32_t nish_sha256_cpu(void) {
  int32_t has = 0;
  size_t size = sizeof has;
  if (sysctlbyname("hw.optional.arm.FEAT_SHA256", &has, &size, 0, 0) != 0) return 0;
  return has != 0;
}
#else
/* Another AArch64 system: no question asked, so the Nish path. */
static int32_t nish_sha256_cpu(void) {
  return 0;
}
#endif

#if !defined(NISH_SHA256_X86)
/* AArch64 has no second body: `NISH_SHA256=avx2` gets the Nish path there. */
static int32_t nish_sha256_cpu_avx2(void) {
  return 0;
}
#endif

/* The first call's question, kept out of `nish_sha256_hw` so that function
   stays small enough for the link's LTO to inline into `sha256Absorb`, as it
   was before this file had a second body: a call there costs every block of
   the Nish path about six instructions more (`bench/run.mjs --instructions`,
   crypto-sha256). */
static __attribute__((noinline, cold)) int32_t nish_sha256_resolve(void) {
  /* `soft` pins the Nish path and never asks the CPU. `avx2` pins the AVX2
     body even where the CPU has SHA-NI, so it can be tested and measured
     there, and gets the Nish path where the CPU cannot run it. Anything else,
     or nothing, means the best this machine has: SHA-NI, then AVX2. */
  const char *pin = getenv("NISH_SHA256");
  int soft = pin != 0 && pin[0] == 's' && pin[1] == 'o' && pin[2] == 'f' && pin[3] == 't' && pin[4] == 0;
  int avx2 = pin != 0 && pin[0] == 'a' && pin[1] == 'v' && pin[2] == 'x' && pin[3] == '2' && pin[4] == 0;
  int32_t answer;
  if (soft) {
    answer = 2;
  } else if (avx2) {
    answer = nish_sha256_cpu_avx2() ? 3 : 2;
  } else {
    answer = nish_sha256_cpu() ? 1 : nish_sha256_cpu_avx2() ? 3 : 2;
  }
  __atomic_store_n(&nish_sha256_answer, answer, __ATOMIC_RELAXED);
  return answer;
}

int32_t nish_sha256_hw(void) {
  int32_t answer = __atomic_load_n(&nish_sha256_answer, __ATOMIC_RELAXED);
  if (answer == 0) answer = nish_sha256_resolve();
  /* Spelled as two compares, not `answer & 1`: the shorter form cost the Nish
     body `sha256Compress` 4 instructions a block under the same LTO link, which
     lost a range it had kept for `at` (crypto-sha256, +0.1%). */
  return answer == 1 || answer == 3;
}

#else

/* A target with no SHA-256 instructions this file uses, wasm32 among them: the
   Nish path always, and a kernel that a program whose every call is behind
   `nish_sha256_hw` never reaches. */
int32_t nish_sha256_hw(void) {
  return 0;
}

int32_t nish_sha256_compress(nish_array *h, const nish_array *w, const nish_array *src, int32_t at) {
  (void)h, (void)w, (void)src, (void)at;
  __builtin_trap();
}

#endif
