/* Nish runtime, the ChaCha20 half: the keystream of RFC 8439 §2.3 and §2.4,
 * several blocks at once in vector registers. std/crypto/chacha20poly1305.ts
 * is the cipher and the AEAD; this is a faster body for its private
 * `chacha20XorInto`, which the compiler calls in that function's place when
 * `nish_chacha20_hw` says this machine runs it (src/features/simd/kernels.ts). Poly1305
 * stays in Nish: WP38 S10 timed it beside this kernel and found the Nish
 * code within the noise of a C copy (docs/wp38-simd.md §3.1).
 *
 * A translation unit of its own for the reason runtime-aes.c is one: its own
 * measured `.text*` ceiling in tests/runtime-budgets.js, and a program that
 * never encrypts with ChaCha20 links none of it (section GC).
 *
 * The paths. x86-64 runs eight blocks at once in AVX2's 256-bit registers,
 * then four in 128-bit ones, then one at a time for what is left, all
 * compiled with `target("avx2")` alone so the binary stays a baseline binary.
 * A block is a lane: word `i` of block `b` is lane `b` of vector `i`, so the
 * rounds are the scalar quarter rounds on vectors, and nothing shuffles
 * until the words are written out. AArch64 has the same four-block loop in
 * NEON, which every AArch64 CPU has; `NISH_CHACHA20_ARM_ON` says whether the
 * resolver takes it (see there). A CPU without AVX2, a process with
 * `NISH_CHACHA20=soft`, and every other target, wasm32 included, run the Nish
 * code: the compiler keeps it and branches on `nish_chacha20_hw` at each call,
 * and here the resolver answers 0 and the kernel is a trap nothing reaches.
 *
 * The kernel takes every buffer of a byte or more. A short one (a TLS record
 * header, the Poly1305 key's one block, a QUIC header mask) is keyed by the
 * same secret as a long one, and the Nish code leaves words of that key on
 * the stack, where no wipe it can write reaches them. So a buffer under four
 * blocks runs the one-block loop here, whose frame is small, and only that
 * much stack is zeroed after it. The kernel answers 0 for no bytes, touching
 * nothing, when a window is outside its array or the two windows overlap
 * without being the same bytes, so the Nish function runs and fails, or
 * writes in its own order, as it would have.
 *
 * Constant time: ChaCha20 is additions, xors and rotations by constants, with
 * no table and no secret-dependent branch. The kernel's branches are on array
 * headers, offsets and the length, which are public, and its loads and stores
 * are at addresses fixed by them. tests/ct-asm-runtime.js reads the
 * `clang -O2` assembly of this file for both targets and holds the kernel to
 * that. The one branch on anything else is `nish_chacha20_hw`'s, on the CPU's
 * feature bits and `NISH_CHACHA20` (docs/security/ct-verification.md).
 *
 * Last in the file, and no part of the cipher, is PSTATE.DIT: `nish_dit_enter`
 * and `nish_dit_leave`, which std/crypto's AEADs, HMAC, HKDF, key agreement and
 * signing call through std/crypto/ct.ts. They live here because this unit is
 * already linked beside them and garbage-collected by section, so a program
 * that calls neither links neither.
 *
 * Wiping: the working words, the per-call input block and the keystream
 * buffers on the stack are zeroed by volatile stores before the kernel
 * returns, the mechanism runtime-aes.c and `nish:secret`'s wipe use. Sixteen
 * working vectors, their inputs and the rotate constants do not fit the
 * registers, so the compiler also keeps copies of its own on the stack, which
 * no store inside the kernel can name. So the kernel is never inlined, and
 * `nish_chacha20_burn`, called after it from the same place, zeroes the whole
 * stretch of stack its frame was in. `nish_chacha20_forget` then zeroes the
 * vector registers and the general ones a call may change. The caller's state
 * is the caller's to wipe, as with the Nish function. What these do not cover
 * is in docs/security/crypto-chacha20-hw.md.
 *
 * Written from RFC 8439 in this file's own structure; the block-a-lane layout
 * is the one §3 of the RFC points at ("SIMD"), and nothing is ported.
 */
#include <stddef.h>
#include <stdint.h>

#include "nish.h"

#if defined(__x86_64__)
#include <cpuid.h>
#define NISH_CHACHA20_X86 1
#elif defined(__aarch64__) && defined(__ARM_NEON) && defined(__ORDER_LITTLE_ENDIAN__) && \
    __BYTE_ORDER__ == __ORDER_LITTLE_ENDIAN__
#include <arm_neon.h>
#define NISH_CHACHA20_ARM 1
#endif

#if defined(NISH_CHACHA20_X86) || defined(NISH_CHACHA20_ARM)

/* Named here rather than through <stdlib.h>, for runtime-aes.c's reason: the
   constant-time check compiles this file for targets whose libc headers the
   host does not have. */
char *getenv(const char *name);

#if defined(__has_attribute) && __has_attribute(no_builtin)
#define NISH_CHACHA20_NO_LIBC no_builtin
#else
#define NISH_CHACHA20_NO_LIBC
#endif
#if defined(NISH_CHACHA20_X86)
#define NISH_CHACHA20_TARGET __attribute__((target("avx2"), NISH_CHACHA20_NO_LIBC))
#else
#define NISH_CHACHA20_TARGET __attribute__((NISH_CHACHA20_NO_LIBC))
#endif
#define NISH_CHACHA20_INLINE static inline __attribute__((always_inline)) NISH_CHACHA20_TARGET
#define NISH_CHACHA20_NOINLINE static __attribute__((noinline)) NISH_CHACHA20_TARGET

/* The bytes the vector loops take at a time: four blocks. What is left of a
   buffer past the last whole four goes to `nish_chacha20_tail`. */
#define NISH_CHACHA20_WIDE 256

/* The bytes of stack `nish_chacha20_burn` zeroes: more than the largest frame
   `nish_chacha20_blocks` has at any level a profile ships, and for a buffer
   under four blocks, which runs `nish_chacha20_tail` alone, more than that
   one's. C promises nothing about the size of a frame: these are bounds
   measured with clang 18.1.3, and tests/suite/simd.js reads both frames from
   the listings of the clang it runs with and fails when either is larger
   (docs/security/crypto-chacha20-hw.md, CHACHAHW-2). Multiples of 128. */
#define NISH_CHACHA20_BURN 4096
#define NISH_CHACHA20_TAIL_BURN 512

/* One register's worth of zeros to store, at any 8-byte address. */
#if defined(NISH_CHACHA20_X86)
typedef long long nish_chacha20_zeros __attribute__((vector_size(32), aligned(8)));
#else
typedef long long nish_chacha20_zeros __attribute__((vector_size(16), aligned(8)));
#endif

/* Zeroes `n` bytes, a multiple of a register's width, by volatile stores a register wide. */
NISH_CHACHA20_INLINE void nish_chacha20_wipe(void *p, size_t n) {
  volatile nish_chacha20_zeros *v = (volatile nish_chacha20_zeros *)p;
  for (size_t i = 0; i < n / sizeof *v; i++) v[i] = (nish_chacha20_zeros){0};
}

/* Zeroes the `n` bytes below its own return address, a multiple of 128: the
   stack where the kernel its caller has just called kept what it spilled. In
   assembly, with no prologue, so that the area starts where the kernel's frame
   did: as a C array it moved with whatever frame the compiler gave this
   function, and at -Oz left the top eight bytes. */
__attribute__((naked, noinline)) static void nish_chacha20_burn(size_t n) {
#if defined(NISH_CHACHA20_X86)
  /* The top 32 bytes where they lie, then 128 at a time down from the aligned
     address under them: half of 128 stores that cross a cache line cost a
     256-byte call 40 ns. */
  __asm__ volatile("movq %rsp, %rdx\n\t"
                   "movq %rsp, %rax\n\t"
                   "subq %rdi, %rsp\n\t"
                   "subq $32, %rsp\n\t"
                   "vpxor %xmm0, %xmm0, %xmm0\n\t"
                   "vmovdqu %ymm0, -32(%rax)\n\t"
                   "andq $-32, %rax\n"
                   "1:\n\t"
                   "vmovdqa %ymm0, -32(%rax)\n\t"
                   "vmovdqa %ymm0, -64(%rax)\n\t"
                   "vmovdqa %ymm0, -96(%rax)\n\t"
                   "vmovdqa %ymm0, -128(%rax)\n\t"
                   "addq $-128, %rax\n\t"
                   "addl $-128, %edi\n\t"
                   "jnz 1b\n\t"
                   "movq %rdx, %rsp\n\t"
                   "vzeroupper\n\t"
                   "retq");
#else
  __asm__ volatile("mov x2, sp\n\t"
                   "sub sp, sp, x0\n\t"
                   "movi v0.2d, #0\n\t"
                   "mov x1, x2\n"
                   "1:\n\t"
                   "stp q0, q0, [x1, #-32]\n\t"
                   "stp q0, q0, [x1, #-64]!\n\t"
                   "subs w0, w0, #64\n\t"
                   "b.ne 1b\n\t"
                   "mov sp, x2\n\t"
                   "ret");
#endif
}

/* Zeroes every vector register and every general one a callee may leave
   changed: the kernel's last state words and keystream are in them when it
   returns. By number, so a change of register allocation cannot open a gap. */
NISH_CHACHA20_INLINE void nish_chacha20_forget(void) {
#if defined(NISH_CHACHA20_X86)
  __asm__ volatile("vzeroall\n\t"
                   "xorl %%eax, %%eax\n\txorl %%ecx, %%ecx\n\txorl %%edx, %%edx\n\txorl %%esi, %%esi\n\t"
                   "xorl %%edi, %%edi\n\txorl %%r8d, %%r8d\n\txorl %%r9d, %%r9d\n\txorl %%r10d, %%r10d\n\t"
                   "xorl %%r11d, %%r11d"
                   :
                   :
                   : "xmm0", "xmm1", "xmm2", "xmm3", "xmm4", "xmm5", "xmm6", "xmm7", "xmm8", "xmm9", "xmm10", "xmm11",
                     "xmm12", "xmm13", "xmm14", "xmm15", "rax", "rcx", "rdx", "rsi", "rdi", "r8", "r9", "r10", "r11",
                     "cc", "memory");
#if defined(__AVX512F__)
  /* `vzeroall` stops at register 15, and a v4 build allocates past it. */
#define NISH_CHACHA20_Z(a, b, c, d)                                                                                    \
  __asm__ volatile("vpxord %%zmm" #a ", %%zmm" #a ", %%zmm" #a "\n\tvpxord %%zmm" #b ", %%zmm" #b ", %%zmm" #b       \
                   "\n\tvpxord %%zmm" #c ", %%zmm" #c ", %%zmm" #c "\n\tvpxord %%zmm" #d ", %%zmm" #d ", %%zmm" #d \
                   :                                                                                                   \
                   :                                                                                                   \
                   : "xmm" #a, "xmm" #b, "xmm" #c, "xmm" #d)
  NISH_CHACHA20_Z(16, 17, 18, 19);
  NISH_CHACHA20_Z(20, 21, 22, 23);
  NISH_CHACHA20_Z(24, 25, 26, 27);
  NISH_CHACHA20_Z(28, 29, 30, 31);
#undef NISH_CHACHA20_Z
#endif
#else
  __asm__ volatile(
      "movi v0.16b, #0\n\tmovi v1.16b, #0\n\tmovi v2.16b, #0\n\tmovi v3.16b, #0\n\t"
      "movi v4.16b, #0\n\tmovi v5.16b, #0\n\tmovi v6.16b, #0\n\tmovi v7.16b, #0\n\t"
      "movi v16.16b, #0\n\tmovi v17.16b, #0\n\tmovi v18.16b, #0\n\tmovi v19.16b, #0\n\t"
      "movi v20.16b, #0\n\tmovi v21.16b, #0\n\tmovi v22.16b, #0\n\tmovi v23.16b, #0\n\t"
      "movi v24.16b, #0\n\tmovi v25.16b, #0\n\tmovi v26.16b, #0\n\tmovi v27.16b, #0\n\t"
      "movi v28.16b, #0\n\tmovi v29.16b, #0\n\tmovi v30.16b, #0\n\tmovi v31.16b, #0\n\t"
      "mov x0, xzr\n\tmov x1, xzr\n\tmov x2, xzr\n\tmov x3, xzr\n\tmov x4, xzr\n\tmov x5, xzr\n\t"
      "mov x6, xzr\n\tmov x7, xzr\n\tmov x8, xzr\n\tmov x9, xzr\n\tmov x10, xzr\n\tmov x11, xzr\n\t"
      "mov x12, xzr\n\tmov x13, xzr\n\tmov x14, xzr\n\tmov x15, xzr\n\tmov x16, xzr\n\tmov x17, xzr"
      :
      :
      : "v0", "v1", "v2", "v3", "v4", "v5", "v6", "v7", "v16", "v17", "v18", "v19", "v20", "v21", "v22", "v23", "v24",
        "v25", "v26", "v27", "v28", "v29", "v30", "v31", "x0", "x1", "x2", "x3", "x4", "x5", "x6", "x7", "x8", "x9",
        "x10", "x11", "x12", "x13", "x14", "x15", "x16", "x17", "memory");
#endif
}

/* The rotate lane by lane; LLVM turns 16 and 8 into byte shuffles. */
#define NISH_CHACHA20_VROTL(x, n) (((x) << (n)) | ((x) >> (32 - (n))))

#define NISH_CHACHA20_VQR(a, b, c, d)        \
  a += b;                                    \
  d = NISH_CHACHA20_VROTL(d ^ a, 16);        \
  c += d;                                    \
  b = NISH_CHACHA20_VROTL(b ^ c, 12);        \
  a += b;                                    \
  d = NISH_CHACHA20_VROTL(d ^ a, 8);         \
  c += d;                                    \
  b = NISH_CHACHA20_VROTL(b ^ c, 7)

/* Four words of one block's state: a row of it. */
typedef uint32_t nish_chacha20_row __attribute__((vector_size(16)));

NISH_CHACHA20_INLINE nish_chacha20_row nish_chacha20_row_at(const uint32_t *words) {
  nish_chacha20_row row;
  __builtin_memcpy(&row, words, 16);
  return row;
}

/* Sixteen bytes of text XORed with a row of keystream, whose words are its
   bytes in order on these little-endian targets. */
NISH_CHACHA20_INLINE void nish_chacha20_row_xor(uint8_t *dst, const uint8_t *src, nish_chacha20_row ks) {
  nish_chacha20_row text;
  __builtin_memcpy(&text, src, 16);
  text ^= ks;
  __builtin_memcpy(dst, &text, 16);
}

/* What is left after the vector loops, a block at a time: `len` bytes under
   the keystream from `s`'s counter on, the counter moved one a block. The
   block is four rows in four registers, a round's four quarter rounds at
   once, and the rows turned so that the diagonals line up for the next. A
   function of its own, never inlined, so that its frame is the small one
   NISH_CHACHA20_TAIL_BURN covers. */
NISH_CHACHA20_NOINLINE void nish_chacha20_tail(uint32_t s[16], const uint8_t *src, uint8_t *dst, size_t len) {
  while (len > 0) {
    nish_chacha20_row a = nish_chacha20_row_at(s), b = nish_chacha20_row_at(s + 4);
    nish_chacha20_row c = nish_chacha20_row_at(s + 8), d = nish_chacha20_row_at(s + 12);
    for (int r = 0; r < 10; r++) {
      NISH_CHACHA20_VQR(a, b, c, d);
      b = __builtin_shufflevector(b, b, 1, 2, 3, 0);
      c = __builtin_shufflevector(c, c, 2, 3, 0, 1);
      d = __builtin_shufflevector(d, d, 3, 0, 1, 2);
      NISH_CHACHA20_VQR(a, b, c, d);
      b = __builtin_shufflevector(b, b, 3, 0, 1, 2);
      c = __builtin_shufflevector(c, c, 2, 3, 0, 1);
      d = __builtin_shufflevector(d, d, 1, 2, 3, 0);
    }
    a += nish_chacha20_row_at(s);
    b += nish_chacha20_row_at(s + 4);
    c += nish_chacha20_row_at(s + 8);
    d += nish_chacha20_row_at(s + 12);
    s[12] += 1;
    size_t take = len < 64 ? len : 64;
    if (take == 64) {
      nish_chacha20_row_xor(dst, src, a);
      nish_chacha20_row_xor(dst + 16, src + 16, b);
      nish_chacha20_row_xor(dst + 32, src + 32, c);
      nish_chacha20_row_xor(dst + 48, src + 48, d);
    } else {
      nish_chacha20_row ks[4] = {a, b, c, d};
      const uint8_t *ks_bytes = (const uint8_t *)ks;
      /* A byte at a time, and not made wider by the compiler: eight bytes
         read from the stack at a counted place could be a saved frame
         pointer as far as tests/ct-asm.js can tell, and it refuses storing
         one to `dst`. */
#pragma clang loop vectorize(disable) interleave(disable)
      for (size_t i = 0; i < take; i++) dst[i] = src[i] ^ ks_bytes[i];
      nish_chacha20_wipe(ks, sizeof ks);
    }
    src += take;
    dst += take;
    len -= take;
  }
}

#if defined(NISH_CHACHA20_X86)

typedef uint32_t nish_u32x4 __attribute__((vector_size(16)));
typedef uint32_t nish_u32x8 __attribute__((vector_size(32)));

#define NISH_CHACHA20_VROUNDS(x)                       \
  for (int r = 0; r < 10; r++) {                       \
    NISH_CHACHA20_VQR(x[0], x[4], x[8], x[12]);        \
    NISH_CHACHA20_VQR(x[1], x[5], x[9], x[13]);        \
    NISH_CHACHA20_VQR(x[2], x[6], x[10], x[14]);       \
    NISH_CHACHA20_VQR(x[3], x[7], x[11], x[15]);       \
    NISH_CHACHA20_VQR(x[0], x[5], x[10], x[15]);       \
    NISH_CHACHA20_VQR(x[1], x[6], x[11], x[12]);       \
    NISH_CHACHA20_VQR(x[2], x[7], x[8], x[13]);        \
    NISH_CHACHA20_VQR(x[3], x[4], x[9], x[14]);        \
  }

/* `lanes` blocks at once, `vec` lanes of `lanes` words: the input block with
   the counter stepped one a lane, the rounds, then the sum written out word
   by word (lane `b` of word `i` to byte 64b + 4i of the keystream) and
   xored into `dst` a vector at a time. Answers the bytes it covered. */
#define NISH_CHACHA20_LOOP(vec, lanes, s, src, dst, len, ...)                             \
  {                                                                                       \
    vec x[16];                                                                            \
    vec in[16];                                                                           \
    uint8_t ks[64 * (lanes)] __attribute__((aligned(32)));                                \
    const vec step = {__VA_ARGS__};                                                       \
    int ran = (len) >= 64 * (lanes);                                                      \
    while ((len) >= 64 * (lanes)) {                                                       \
      for (int i = 0; i < 16; i++) in[i] = (vec){0} + (s)[i];                             \
      in[12] += step;                                                                     \
      for (int i = 0; i < 16; i++) x[i] = in[i];                                          \
      NISH_CHACHA20_VROUNDS(x)                                                            \
      for (int i = 0; i < 16; i++) {                                                      \
        vec w = x[i] + in[i];                                                             \
        for (int b = 0; b < (lanes); b++) __builtin_memcpy(ks + 64 * b + 4 * i, (const uint8_t *)&w + 4 * b, 4); \
      }                                                                                   \
      for (size_t i = 0; i < 64 * (lanes); i += sizeof(vec)) {                            \
        vec p, k;                                                                         \
        __builtin_memcpy(&p, (src) + i, sizeof p);                                        \
        __builtin_memcpy(&k, ks + i, sizeof k);                                           \
        p ^= k;                                                                           \
        __builtin_memcpy((dst) + i, &p, sizeof p);                                        \
      }                                                                                   \
      (s)[12] += (lanes);                                                                 \
      (src) += 64 * (lanes);                                                              \
      (dst) += 64 * (lanes);                                                              \
      (len) -= 64 * (lanes);                                                              \
    }                                                                                     \
    if (ran) {                                                                            \
      nish_chacha20_wipe(x, sizeof x);                                                    \
      nish_chacha20_wipe(in, sizeof in);                                                  \
      nish_chacha20_wipe(ks, sizeof ks);                                                  \
    }                                                                                     \
  }

/* `len` bytes, whole fours of blocks. */
NISH_CHACHA20_NOINLINE void nish_chacha20_blocks(uint32_t s[16], const uint8_t *src, uint8_t *dst, size_t len) {
  NISH_CHACHA20_LOOP(nish_u32x8, 8, s, src, dst, len, 0, 1, 2, 3, 4, 5, 6, 7)
  NISH_CHACHA20_LOOP(nish_u32x4, 4, s, src, dst, len, 0, 1, 2, 3)
}

#else

#define NISH_CHACHA20_NROTL(x, n) vsriq_n_u32(vshlq_n_u32((x), (n)), (x), 32 - (n))
#define NISH_CHACHA20_NROT16(x) vreinterpretq_u32_u16(vrev32q_u16(vreinterpretq_u16_u32(x)))
#define NISH_CHACHA20_NQR(a, b, c, d)            \
  a = vaddq_u32(a, b);                           \
  d = NISH_CHACHA20_NROT16(veorq_u32(d, a));     \
  c = vaddq_u32(c, d);                           \
  b = NISH_CHACHA20_NROTL(veorq_u32(b, c), 12);  \
  a = vaddq_u32(a, b);                           \
  d = NISH_CHACHA20_NROTL(veorq_u32(d, a), 8);   \
  c = vaddq_u32(c, d);                           \
  b = NISH_CHACHA20_NROTL(veorq_u32(b, c), 7)

/* Four blocks at once in NEON, a block a lane; `vst4q` interleaves four
   words so each 16-byte row it stores is one row of one block. `len` is whole
   fours of blocks. */
NISH_CHACHA20_NOINLINE void nish_chacha20_blocks(uint32_t s[16], const uint8_t *src, uint8_t *dst, size_t len) {
  uint32x4_t x[16];
  uint32x4_t in[16];
  uint32_t rows[16] __attribute__((aligned(16)));
  uint8_t ks[256] __attribute__((aligned(16)));
  const uint32_t step_words[4] = {0, 1, 2, 3};
  const uint32x4_t step = vld1q_u32(step_words);
  int ran = len >= 256;
  while (len >= 256) {
    for (int i = 0; i < 16; i++) in[i] = vdupq_n_u32(s[i]);
    in[12] = vaddq_u32(in[12], step);
    for (int i = 0; i < 16; i++) x[i] = in[i];
    for (int r = 0; r < 10; r++) {
      NISH_CHACHA20_NQR(x[0], x[4], x[8], x[12]);
      NISH_CHACHA20_NQR(x[1], x[5], x[9], x[13]);
      NISH_CHACHA20_NQR(x[2], x[6], x[10], x[14]);
      NISH_CHACHA20_NQR(x[3], x[7], x[11], x[15]);
      NISH_CHACHA20_NQR(x[0], x[5], x[10], x[15]);
      NISH_CHACHA20_NQR(x[1], x[6], x[11], x[12]);
      NISH_CHACHA20_NQR(x[2], x[7], x[8], x[13]);
      NISH_CHACHA20_NQR(x[3], x[4], x[9], x[14]);
    }
    for (int i = 0; i < 16; i += 4) {
      uint32x4x4_t w;
      w.val[0] = vaddq_u32(x[i], in[i]);
      w.val[1] = vaddq_u32(x[i + 1], in[i + 1]);
      w.val[2] = vaddq_u32(x[i + 2], in[i + 2]);
      w.val[3] = vaddq_u32(x[i + 3], in[i + 3]);
      vst4q_u32(rows, w);
      for (int b = 0; b < 4; b++) __builtin_memcpy(ks + 64 * b + 4 * i, rows + 4 * b, 16);
    }
    for (size_t i = 0; i < 256; i += 16) vst1q_u8(dst + i, veorq_u8(vld1q_u8(src + i), vld1q_u8(ks + i)));
    s[12] += 4;
    src += 256;
    dst += 256;
    len -= 256;
  }
  if (ran) {
    nish_chacha20_wipe(x, sizeof x);
    nish_chacha20_wipe(in, sizeof in);
    nish_chacha20_wipe(rows, sizeof rows);
    nish_chacha20_wipe(ks, sizeof ks);
  }
}

#endif

/* `chacha20XorInto`'s contract, checked rather than trusted: 1 when it ran,
   0, writing nothing, unless `state` has its sixteen words, `len` is at
   least one, both windows are inside their arrays and end before
   INT32_MAX - 64, and the windows are the same bytes or do not overlap.
   The Nish function reads and writes byte
   by byte in order, so an in-place call (the AEAD's and `chacha20Block`'s)
   agrees with a kernel that loads a vector before it stores it; a shifted
   overlap would not, and is left to the Nish function. */
NISH_CHACHA20_TARGET int32_t nish_chacha20_xor(nish_array *state, const nish_array *src, int32_t src_at,
                                               int32_t len, nish_array *dst, int32_t dst_at) {
  if (state->len < 16 || len < 1 || src_at < 0 || dst_at < 0) return 0;
  if ((uint64_t)src_at + (uint64_t)len > src->len || (uint64_t)dst_at + (uint64_t)len > dst->len) return 0;
  /* The Nish function's i32 sums reach a window's end and its last block's
     end, so past INT32_MAX - 64 it panics on an overflow; past that the
     kernel refuses, and the Nish function panics as it would have. */
  if ((uint64_t)src_at + (uint64_t)len > INT32_MAX - 64 || (uint64_t)dst_at + (uint64_t)len > INT32_MAX - 64) return 0;
  const uint8_t *from = (const uint8_t *)src->data + src_at;
  uint8_t *to = (uint8_t *)dst->data + dst_at;
  uintptr_t f = (uintptr_t)from, t = (uintptr_t)to;
  if (f != t && f < t + (uintptr_t)len && t < f + (uintptr_t)len) return 0;
  uint32_t *words = (uint32_t *)(void *)state->data;
  const size_t wide = (size_t)len & ~(size_t)(NISH_CHACHA20_WIDE - 1), rest = (size_t)len - wide;
  if (wide > 0) nish_chacha20_blocks(words, from, to, wide);
  if (rest > 0) nish_chacha20_tail(words, from + wide, to + wide, rest);
  nish_chacha20_burn(wide > 0 ? NISH_CHACHA20_BURN : NISH_CHACHA20_TAIL_BURN);
  /* After the burn, so that the call above is an ordinary one: as a tail call
     it would start from a different stack address than the kernel did. */
  nish_chacha20_forget();
  return 1;
}

#if defined(NISH_CHACHA20_X86)
/* Whether this CPU and its OS give AVX2: CPUID leaf 1's OSXSAVE and AVX,
   XCR0's SSE and AVX state, and leaf 7's AVX2. Asked through `cpuid.h`, for
   runtime-aes.c's reason. */
static int32_t nish_chacha20_cpu(void) {
  unsigned a, b, c, d;
  if (!__get_cpuid(1, &a, &b, &c, &d)) return 0;
  if ((c & bit_OSXSAVE) == 0 || (c & bit_AVX) == 0) return 0;
  unsigned lo, hi;
  __asm__("xgetbv" : "=a"(lo), "=d"(hi) : "c"(0));
  (void)hi;
  if ((lo & 6) != 6) return 0;
  if (!__get_cpuid_count(7, 0, &a, &b, &c, &d)) return 0;
  return (b & bit_AVX2) != 0;
}
#else
/* NEON is in every AArch64 CPU, so the question is only whether the kernel
   pays here: `NISH_CHACHA20_ARM_ON` is S10's AArch64 verdict
   (docs/wp38-simd.md §3.1). */
#ifndef NISH_CHACHA20_ARM_ON
#define NISH_CHACHA20_ARM_ON 1
#endif
static int32_t nish_chacha20_cpu(void) {
  return NISH_CHACHA20_ARM_ON;
}
#endif

/* The answer: 0 until the first call, then 1 for the kernel or 2 for the Nish
   path, with runtime-aes.c's relaxed atomics for the same reason. */
static int32_t nish_chacha20_answer;

int32_t nish_chacha20_hw(void) {
  int32_t answer = __atomic_load_n(&nish_chacha20_answer, __ATOMIC_RELAXED);
  if (answer == 0) {
    /* `soft` pins the Nish path and never asks the CPU; anything else, or
       nothing, means the best this machine has. */
    const char *pin = getenv("NISH_CHACHA20");
    int soft = pin != 0 && pin[0] == 's' && pin[1] == 'o' && pin[2] == 'f' && pin[3] == 't' && pin[4] == 0;
    answer = !soft && nish_chacha20_cpu() ? 1 : 2;
    __atomic_store_n(&nish_chacha20_answer, answer, __ATOMIC_RELAXED);
  }
  return answer == 1;
}

#else

/* A target with no vector path here, wasm32 among them: the Nish path
   always, and a kernel that a program whose every call is behind
   `nish_chacha20_hw` never reaches. */
int32_t nish_chacha20_hw(void) {
  return 0;
}

int32_t nish_chacha20_xor(nish_array *state, const nish_array *src, int32_t src_at, int32_t len, nish_array *dst,
                          int32_t dst_at) {
  (void)state, (void)src, (void)src_at, (void)len, (void)dst, (void)dst_at;
  __builtin_trap();
}

#endif

/* ---- PSTATE.DIT on Linux AArch64 ------------------------------------------
 * nish.h says what the two functions promise. DIT is one bit of the thread's
 * processor state, bit 24 of the register the generic name below reads and
 * writes, so no assembler or compiler needs `+dit`, and the kernel saves it
 * with the thread. Under it the architecture guarantees that the time of the
 * instructions it lists does not depend on their data. HWCAP_DIT is bit 24 of
 * AT_HWCAP (16), and an MSR to a CPU without FEAT_DIT is undefined, so nothing
 * touches the register before that answer is yes.
 *
 * `memory` in each clobber keeps the loads and stores of the work between the
 * two, as the calls themselves do in the caller. */
#if defined(__aarch64__) && defined(__linux__)

unsigned long getauxval(unsigned long type);

#define NISH_DIT_BIT (1ul << 24)

/* 0 until asked, then 1 for a CPU with FEAT_DIT and 2 for one without. Every
   thread that races here finds the same answer, so relaxed is enough. */
static int32_t nish_dit_answer;

int32_t nish_dit_enter(void) {
  int32_t answer = __atomic_load_n(&nish_dit_answer, __ATOMIC_RELAXED);
  if (answer == 0) {
    answer = (getauxval(16) & NISH_DIT_BIT) != 0 ? 1 : 2;
    __atomic_store_n(&nish_dit_answer, answer, __ATOMIC_RELAXED);
  }
  if (answer != 1) {
    return 0;
  }
  uint64_t before;
  __asm__ volatile("mrs %0, S3_3_C4_C2_5" : "=r"(before) : : "memory");
  if ((before & NISH_DIT_BIT) != 0) {
    return 0;
  }
  __asm__ volatile("msr S3_3_C4_C2_5, %0" : : "r"(NISH_DIT_BIT) : "memory");
  return 1;
}

void nish_dit_leave(int32_t entered) {
  if (entered != 0) {
    __asm__ volatile("msr S3_3_C4_C2_5, xzr" : : : "memory");
  }
}

#else

int32_t nish_dit_enter(void) {
  return 0;
}

void nish_dit_leave(int32_t entered) {
  (void)entered;
}

#endif
