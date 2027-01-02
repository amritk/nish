/**
 * `nish/crypto/mlkem` — ML-KEM-768, the module-lattice key-encapsulation
 * mechanism of FIPS 203, in pure Nish over `nish/crypto/sha3`.
 *
 *     import {
 *       mlkem768Decaps, mlkem768DecapsulationKey, mlkem768EncapsCiphertext,
 *       mlkem768EncapsSharedSecret, mlkem768EncapsulationKey,
 *     } from "nish/crypto/mlkem";
 *     import { Secret, secret } from "nish:secret";
 *
 *     const seedBytes: u8[] = new Array<u8>(64)
 *     crypto.getRandomValues(seedBytes).expect("no entropy")  // d || z
 *     const seed: Secret<u8[]> = secret(seedBytes)
 *     const ek: u8[] | null = mlkem768EncapsulationKey(seed)  // 1184 bytes, public
 *     const dk: Secret<u8[]> | null = mlkem768DecapsulationKey(seed)
 *
 *     const mBytes: u8[] = new Array<u8>(32)
 *     crypto.getRandomValues(mBytes).expect("no entropy")
 *     const m: Secret<u8[]> = secret(mBytes)
 *     const ct: u8[] | null = mlkem768EncapsCiphertext(ek, m)  // send this
 *     const k: Secret<u8[]> | null = mlkem768EncapsSharedSecret(ek, m)
 *     const k2: Secret<u8[]> | null = mlkem768Decaps(dk, ct)   // the same 32 bytes
 *
 * The functions are FIPS 203's deterministic internal forms (§6): key
 * generation takes the 64-byte seed d || z and encapsulation the 32-byte
 * message m, so the caller draws that randomness (§3.3), as the example does
 * with `crypto.getRandomValues`. The seed, m, the decapsulation key and the
 * shared secret are `Secret`s. Every secret intermediate — s-hat, e, the
 * noise of an encryption, the decrypted message, the hash outputs — is wiped
 * before a function returns.
 *
 * Encapsulation refuses an encapsulation key that is not 1184 bytes or holds a
 * coefficient of q or more (§7.2), and decapsulation a decapsulation key that
 * is not 2400 bytes or whose stored H(ek) is wrong, and a ciphertext that is
 * not 1088 bytes (§7.3); each answers `null`. A well-formed ciphertext that
 * does not re-encrypt to itself is not refused: decapsulation answers the
 * implicit-rejection key J(z || c) in its place, chosen without a branch.
 *
 * Constant time: nothing branches or indexes on a secret. Reduction mod q is
 * Barrett's multiply and shift with a masked correction, never `%` or `/`
 * (a division's latency varies with its operands on many CPUs); compression
 * is the same; the decapsulation compare ORs every byte difference into one
 * `u32` and hands it to `ctEq`, and the key is chosen byte by byte with
 * `ctSelect`. The only branches are on lengths, loop counters, and the public
 * encapsulation key and ciphertext (the matrix sampler's rejection, the
 * modulus and hash checks).
 *
 * Written from FIPS 203, not ported from another implementation.
 */

import { ditEnter, ditLeave } from "nish/crypto/ct"
import { Shake128, sha3_256, sha3_512, shake256 } from "nish/crypto/sha3"
import { Secret, expose, exposeWith, secret, wipe } from "nish:secret"

/** The length of a key-generation seed d || z in bytes (FIPS 203 §6.1). */
export const MLKEM768_SEED_SIZE: i32 = 64

/** The length of an ML-KEM-768 encapsulation key in bytes (FIPS 203 §8, 384k + 32). */
export const MLKEM768_EK_SIZE: i32 = 1184

/** The length of an ML-KEM-768 decapsulation key in bytes (FIPS 203 §8, 768k + 96). */
export const MLKEM768_DK_SIZE: i32 = 2400

/** The length of an ML-KEM-768 ciphertext in bytes (FIPS 203 §8, 32(du k + dv)). */
export const MLKEM768_CT_SIZE: i32 = 1088

/** The length of a shared secret, and of the message m, in bytes (FIPS 203 §8). */
export const MLKEM768_SS_SIZE: i32 = 32

/** The bytes of k ByteEncode12'd polynomials, t-hat in ek and s-hat in dk: 3 * 384. */
const MLKEM_VEC_BYTES: i32 = 1152

/** The bytes of c1 = ByteEncode10(Compress10(u)): 3 * 320. */
const MLKEM_C1_BYTES: i32 = 960

/**
 * The twiddle factors of the NTT, built once per top-level call: `zetas[i]` is
 * 17^BitRev7(i) mod q (FIPS 203 Appendix A) and `gammas[i]` is
 * 17^(2 BitRev7(i) + 1) mod q, the moduli of BaseCaseMultiply (Algorithm 11).
 * Public constants; indexed by loop counters only.
 */
class MlkemTables {
  /** 17^BitRev7(i) mod q for i in 0..128. */
  readonly zetas: u32[]
  /** 17^(2 BitRev7(i) + 1) mod q for i in 0..128. */
  readonly gammas: u32[]

  /** Both tables, from their literal values. */
  constructor() {
    this.zetas = [
      1, 1729, 2580, 3289, 2642, 630, 1897, 848, 1062, 1919, 193, 797, 2786, 3260, 569, 1746, 296, 2447, 1339,
      1476, 3046, 56, 2240, 1333, 1426, 2094, 535, 2882, 2393, 2879, 1974, 821, 289, 331, 3253, 1756, 1197,
      2304, 2277, 2055, 650, 1977, 2513, 632, 2865, 33, 1320, 1915, 2319, 1435, 807, 452, 1438, 2868, 1534,
      2402, 2647, 2617, 1481, 648, 2474, 3110, 1227, 910, 17, 2761, 583, 2649, 1637, 723, 2288, 1100, 1409,
      2662, 3281, 233, 756, 2156, 3015, 3050, 1703, 1651, 2789, 1789, 1847, 952, 1461, 2687, 939, 2308, 2437,
      2388, 733, 2337, 268, 641, 1584, 2298, 2037, 3220, 375, 2549, 2090, 1645, 1063, 319, 2773, 757, 2099,
      561, 2466, 2594, 2804, 1092, 403, 1026, 1143, 2150, 2775, 886, 1722, 1212, 1874, 1029, 2110, 2935, 885,
      2154,
    ]
    this.gammas = [
      17, 3312, 2761, 568, 583, 2746, 2649, 680, 1637, 1692, 723, 2606, 2288, 1041, 1100, 2229, 1409, 1920,
      2662, 667, 3281, 48, 233, 3096, 756, 2573, 2156, 1173, 3015, 314, 3050, 279, 1703, 1626, 1651, 1678,
      2789, 540, 1789, 1540, 1847, 1482, 952, 2377, 1461, 1868, 2687, 642, 939, 2390, 2308, 1021, 2437, 892,
      2388, 941, 733, 2596, 2337, 992, 268, 3061, 641, 2688, 1584, 1745, 2298, 1031, 2037, 1292, 3220, 109,
      375, 2954, 2549, 780, 2090, 1239, 1645, 1684, 1063, 2266, 319, 3010, 2773, 556, 757, 2572, 2099, 1230,
      561, 2768, 2466, 863, 2594, 735, 2804, 525, 1092, 2237, 403, 2926, 1026, 2303, 1143, 2186, 2150, 1179,
      2775, 554, 886, 2443, 1722, 1607, 1212, 2117, 1874, 1455, 1029, 2300, 2110, 1219, 2935, 394, 885, 2444,
      2154, 1175,
    ]
  }
}

/*
 * Coefficients are `u32` in [0, q) throughout. The arithmetic below is `u32`,
 * whose wrap is its type's: `mlkemCsub` relies on `r - q` wrapping for `r < q`
 * and adds q back under a mask, so no step can overflow into a panic.
 *
 * Every index is proven in range by the compiler (`std/crypto` is panic-free):
 * a helper that takes an offset checks its window on entry, a loop that walks
 * a byte string tests the string's length in its condition, and the NTT
 * butterflies test both indexes against the length. The checks are on public
 * offsets and lengths only and always pass for the callers here.
 */

/** `r - q` when `r >= q`, else `r`, for `r` in [0, 2q), by a mask and not a branch. */
const mlkemCsub = (r: u32): u32 => {
  const s: u32 = r - 3329
  return s + ctSelect(toU32(0) - (s >> 31), 3329, 0)
}

/**
 * `x mod q` for `x` in [0, 2^24), by Barrett reduction: 5039 = floor(2^24 / q),
 * so the quotient estimate is at most one low and one masked subtraction
 * finishes it. No division, so no operand-dependent latency.
 */
const mlkemReduce = (x: u32): u32 => {
  const t: u32 = toU32((toU64(x) * toU64(5039)) >> toU64(24))
  return mlkemCsub(x - t * 3329)
}

/** `a * b mod q` for `a`, `b` in [0, q). */
const mlkemMul = (a: u32, b: u32): u32 => mlkemReduce(a * b)

/** `a + b mod q` for `a`, `b` in [0, q). */
const mlkemAdd = (a: u32, b: u32): u32 => mlkemCsub(a + b)

/** `a - b mod q` for `a`, `b` in [0, q). */
const mlkemSub = (a: u32, b: u32): u32 => mlkemCsub(a - b + 3329)

/** The NTT of the polynomial at `f[o .. o + 256)`, in place (FIPS 203 Algorithm 9). */
const mlkemNtt = (tables: MlkemTables, f: u32[], o: u32): void => {
  const zetas: u32[] = tables.zetas
  let i: u32 = 1
  for (let layer: u32 = 0; layer < 7; layer++) {
    const len: u32 = toU32(128) >> layer
    for (let start: u32 = 0; start < 256 && i < toU32(zetas.length); start += 2 * len) {
      const zeta: u32 = zetas[i]
      i++
      for (let j: u32 = start; j < start + len; j++) {
        const lo: u32 = o + j
        const hi: u32 = lo + len
        if (hi < toU32(f.length) && lo < toU32(f.length)) {
          const t: u32 = mlkemMul(zeta, f[hi])
          f[hi] = mlkemSub(f[lo], t)
          f[lo] = mlkemAdd(f[lo], t)
        }
      }
    }
  }
}

/**
 * The inverse NTT of the polynomial at `f[o .. o + 256)`, in place, scaled by
 * 128^-1 = 3303 mod q (FIPS 203 Algorithm 10).
 */
const mlkemInvNtt = (tables: MlkemTables, f: u32[], o: u32): void => {
  const zetas: u32[] = tables.zetas
  let i: u32 = 127
  for (let layer: u32 = 0; layer < 7; layer++) {
    const len: u32 = toU32(2) << layer
    for (let start: u32 = 0; start < 256 && i < toU32(zetas.length); start += 2 * len) {
      const zeta: u32 = zetas[i]
      i--
      for (let j: u32 = start; j < start + len; j++) {
        const lo: u32 = o + j
        const hi: u32 = lo + len
        if (hi < toU32(f.length) && lo < toU32(f.length)) {
          const t: u32 = f[lo]
          f[lo] = mlkemAdd(t, f[hi])
          f[hi] = mlkemMul(zeta, mlkemSub(f[hi], t))
        }
      }
    }
  }
  for (let j: u32 = 0; j < 256; j++) {
    const at: u32 = o + j
    if (at < toU32(f.length)) {
      f[at] = mlkemMul(f[at], 3303)
    }
  }
}

/**
 * Adds the NTT-domain product of `a[ao ..]` and `b[bo ..]` to `acc[co ..]`:
 * 128 BaseCaseMultiply products (FIPS 203 Algorithms 11 and 12).
 */
const mlkemMulAcc = (
  tables: MlkemTables,
  acc: u32[],
  co: i32,
  a: u32[],
  ao: i32,
  b: u32[],
  bo: i32
): void => {
  const gammas: u32[] = tables.gammas
  let pc: i32 = co
  let pa: i32 = ao
  let pb: i32 = bo
  for (
    let i: i32 = 0;
    i < 128 &&
    i < toI32(gammas.length) &&
    pc >= 0 &&
    pc < toI32(acc.length) - 1 &&
    pa >= 0 &&
    pa < toI32(a.length) - 1 &&
    pb >= 0 &&
    pb < toI32(b.length) - 1;
    i++
  ) {
    const a0: u32 = a[pa]
    const a1: u32 = a[pa + 1]
    const b0: u32 = b[pb]
    const b1: u32 = b[pb + 1]
    const c0: u32 = mlkemAdd(mlkemMul(a0, b0), mlkemMul(mlkemMul(a1, b1), gammas[i]))
    const c1: u32 = mlkemAdd(mlkemMul(a0, b1), mlkemMul(a1, b0))
    acc[pc] = mlkemAdd(acc[pc], c0)
    acc[pc + 1] = mlkemAdd(acc[pc + 1], c1)
    pc += 2
    pa += 2
    pb += 2
  }
}

/**
 * A-hat(i, j) into `out[0 .. 256)`: SampleNTT of rho || j || i, reading SHAKE128
 * 168 bytes at a time and keeping each 12-bit value below q (FIPS 203
 * Algorithm 7), where rho is the first 32 bytes of `rho`. rho is public, so
 * the rejection may branch.
 */
const mlkemSampleNtt = (rho: u8[], i: i32, j: i32, out: u32[]): void => {
  const seed: u8[] = new Array<u8>(34)
  mlkemCopy(seed, 0, rho, 0, 32)
  seed[32] = toU8(j)
  seed[33] = toU8(i)
  const xof: Shake128 = new Shake128()
  xof.absorb(seed)
  const block: u8[] = new Array<u8>(168)
  let n: i32 = 0
  while (n < toI32(out.length)) {
    xof.squeezeInto(block, 0, 168)
    for (let p: i32 = 0; p < 166 && n < toI32(out.length); p += 3) {
      const b0: u32 = toU32(block[p])
      const b1: u32 = toU32(block[p + 1])
      const b2: u32 = toU32(block[p + 2])
      const d1: u32 = b0 | ((b1 & 15) << 8)
      const d2: u32 = (b1 >> 4) | (b2 << 4)
      if (d1 < 3329) {
        out[n] = d1
        n++
      }
      if (d2 < 3329 && n < 256 && n < toI32(out.length)) {
        out[n] = d2
        n++
      }
    }
  }
}

/**
 * SamplePolyCBD with eta = 2 of PRF(sigma, nonce) = SHAKE256(sigma || nonce, 128)
 * into `f[o .. o + 256)` (FIPS 203 Algorithm 8, section 4.3): coefficient i is
 * the bit count of nibble i's low pair less its high pair. The PRF input and
 * output are wiped.
 */
const mlkemCbd = (sigma: u8[], nonce: i32, f: u32[], o: i32): void => {
  const input: u8[] = new Array<u8>(33)
  mlkemCopy(input, 0, sigma, 0, 32)
  input[32] = toU8(nonce)
  const bytes: u8[] = shake256(input, 128)
  if (o >= 0 && o <= toI32(f.length) - 256) {
    let q: i32 = o
    for (let b: i32 = 0; b < 128 && b < toI32(bytes.length); b++) {
      const byte: u32 = toU32(bytes[b])
      for (let h: u32 = 0; h < 2 && q >= 0 && q < toI32(f.length); h++) {
        const nib: u32 = (byte >> (4 * h)) & 15
        const x: u32 = (nib & 1) + ((nib >> 1) & 1)
        const y: u32 = ((nib >> 2) & 1) + ((nib >> 3) & 1)
        f[q] = mlkemCsub(x - y + 3329)
        q++
      }
    }
  }
  wipe(input)
  wipe(bytes)
}

/**
 * Compress_d(x) = round(2^d x / q) mod 2^d (FIPS 203 §4.2.1), for `x` in [0, q)
 * and `d` up to 10, by a Barrett quotient of (x << d) + (q - 1) / 2 with one
 * masked correction, so no division and no branch on `x`.
 */
const mlkemCompress = (x: u32, d: u32): u32 => {
  const v: u32 = (x << d) + 1664
  const t: u32 = toU32((toU64(v) * toU64(5039)) >> toU64(24))
  const r: u32 = v - t * 3329
  const below: u32 = toU32(0) - ((r - 3329) >> 31)
  return ctSelect(below, t, t + 1) & ((toU32(1) << d) - 1)
}

/** Decompress_d(y) = round(q y / 2^d) (FIPS 203 §4.2.1), for `y` in [0, 2^d). */
const mlkemDecompress = (y: u32, d: u32): u32 => (y * 3329 + (toU32(1) << (d - 1))) >> d

/**
 * ByteEncode_d of the 256 `d`-bit values at `f[fo ..]` into `out[oo ..]`,
 * 32 d bytes, least significant bit first (FIPS 203 Algorithm 5).
 */
const mlkemEncode = (f: u32[], fo: i32, d: u32, out: u8[], oo: i32): void => {
  if (fo < 0 || fo > toI32(f.length) - 256) {
    return
  }
  let acc: u32 = 0
  let bits: u32 = 0
  let p: i32 = oo
  let q: i32 = fo
  for (let i: i32 = 0; i < 256 && q >= 0 && q < toI32(f.length); i++) {
    acc = acc | (f[q] << bits)
    q++
    bits += d
    while (bits >= 8 && p >= 0 && p < toI32(out.length)) {
      out[p] = toU8(acc & 255)
      p++
      acc = acc >> 8
      bits -= 8
    }
  }
}

/**
 * ByteDecode_d of `in[io .. io + 32 d)` into the 256 `d`-bit values at
 * `f[fo ..]` (FIPS 203 Algorithm 6), without the reduction mod q that
 * Algorithm 6 makes for d = 12: the encapsulation key's modulus check needs
 * the raw values, and the decapsulation key's caller reduces them.
 */
const mlkemDecode = (input: u8[], io: i32, d: u32, f: u32[], fo: i32): void => {
  if (fo < 0 || fo > toI32(f.length) - 256) {
    return
  }
  let acc: u32 = 0
  let bits: u32 = 0
  let p: i32 = io
  const mask: u32 = (toU32(1) << d) - 1
  let q: i32 = fo
  for (let i: i32 = 0; i < 256 && q >= 0 && q < toI32(f.length); i++) {
    while (bits < d && p >= 0 && p < toI32(input.length)) {
      acc = acc | (toU32(input[p]) << bits)
      p++
      bits += 8
    }
    f[q] = acc & mask
    q++
    acc = acc >> d
    bits -= d
  }
}

/** Copies `src[so .. so + len)` to `dst[dOff ..]`, as far as both reach. */
const mlkemCopy = (dst: u8[], dOff: i32, src: u8[], so: i32, len: i32): void => {
  let d: i32 = dOff
  let s: i32 = so
  for (let i: i32 = 0; i < len && d >= 0 && d < toI32(dst.length) && s >= 0 && s < toI32(src.length); i++) {
    dst[d] = src[s]
    d++
    s++
  }
}

/**
 * Adds `e2` and the message `m` to `v`, a bit of `m` to a coefficient: 1665,
 * half of q rounded up, where the bit is set. By `ctSelect` and not `bit *
 * 1665`: the optimizer may turn that product into a choice between 0 and 1665,
 * and a profile may then turn the choice into a branch on the message (CT-25).
 */
const addMessage = (v: u32[], e2: u32[], m: u8[]): void => {
  let q: i32 = 0
  for (let b: i32 = 0; b < 32 && b < toI32(m.length); b++) {
    const byte: u32 = toU32(m[b])
    for (let c: u32 = 0; c < 8 && q < toI32(v.length) && q < toI32(e2.length); c++) {
      const bit: u32 = (byte >> c) & 1
      v[q] = mlkemAdd(mlkemAdd(v[q], e2[q]), ctSelect(toU32(0) - bit, 1665, 0))
      q++
    }
  }
}

/**
 * K-PKE.Encrypt(ek, m, r) into `ct[0 .. 1088)` (FIPS 203 Algorithm 14).
 * `ek` is 1184 bytes (from Decaps' dk it skips the modulus check: `mlkemMul`
 * reduces any 12-bit value), `m` the 32 bytes at the start of its array and
 * `r` the 32 bytes of `kr` at 32. Every noise and message polynomial is wiped.
 */
const mlkemEncrypt = (tables: MlkemTables, ek: u8[], m: u8[], kr: u8[], ct: u8[]): void => {
  const t: u32[] = new Array<u32>(768)
  for (let i: i32 = 0; i < 3; i++) {
    mlkemDecode(ek, i * 384, 12, t, i * 256)
  }
  const rk: u8[] = new Array<u8>(32)
  mlkemCopy(rk, 0, kr, 32, 32)
  const y: u32[] = new Array<u32>(768)
  const e1: u32[] = new Array<u32>(768)
  const e2: u32[] = new Array<u32>(256)
  for (let i: i32 = 0; i < 3; i++) {
    mlkemCbd(rk, i, y, i * 256)
  }
  for (let i: i32 = 0; i < 3; i++) {
    mlkemCbd(rk, 3 + i, e1, i * 256)
  }
  mlkemCbd(rk, 6, e2, 0)
  for (let i: u32 = 0; i < 3; i++) {
    mlkemNtt(tables, y, i * 256)
  }
  const rho: u8[] = new Array<u8>(32)
  mlkemCopy(rho, 0, ek, MLKEM_VEC_BYTES, 32)
  const a: u32[] = new Array<u32>(256)
  const u: u32[] = new Array<u32>(768)
  for (let i: i32 = 0; i < 3; i++) {
    for (let j: i32 = 0; j < 3; j++) {
      mlkemSampleNtt(rho, j, i, a) // A-hat transposed: entry (j, i)
      mlkemMulAcc(tables, u, i * 256, a, 0, y, j * 256)
    }
    mlkemInvNtt(tables, u, toU32(i) * 256)
    for (let c: i32 = i * 256; c < i * 256 + 256 && c < toI32(u.length) && c < toI32(e1.length); c++) {
      u[c] = mlkemAdd(u[c], e1[c])
    }
  }
  const v: u32[] = new Array<u32>(256)
  for (let j: i32 = 0; j < 3; j++) {
    mlkemMulAcc(tables, v, 0, t, j * 256, y, j * 256)
  }
  mlkemInvNtt(tables, v, 0)
  addMessage(v, e2, m)
  for (let i: i32 = 0; i < 768; i++) {
    u[i] = mlkemCompress(u[i], 10)
  }
  for (let i: i32 = 0; i < 3; i++) {
    mlkemEncode(u, i * 256, 10, ct, i * 320)
  }
  for (let c: i32 = 0; c < 256; c++) {
    v[c] = mlkemCompress(v[c], 4)
  }
  mlkemEncode(v, 0, 4, ct, MLKEM_C1_BYTES)
  wipe(rk)
  wipe(y)
  wipe(e1)
  wipe(e2)
  wipe(u)
  wipe(v)
}

/**
 * K-PKE.Decrypt(dk_pke, c) into `m[0 .. 32)` (FIPS 203 Algorithm 15): `dk` is
 * the 2400-byte decapsulation key, whose first 1152 bytes are ByteEncode12 of
 * s-hat, reduced mod q here as Algorithm 6 says. s-hat and w are wiped.
 */
const mlkemDecrypt = (tables: MlkemTables, dk: u8[], ct: u8[], m: u8[]): void => {
  const u: u32[] = new Array<u32>(768)
  for (let i: i32 = 0; i < 3; i++) {
    mlkemDecode(ct, i * 320, 10, u, i * 256)
  }
  for (let i: i32 = 0; i < 768; i++) {
    u[i] = mlkemDecompress(u[i], 10)
  }
  const s: u32[] = new Array<u32>(768)
  for (let i: i32 = 0; i < 3; i++) {
    mlkemDecode(dk, i * 384, 12, s, i * 256)
  }
  for (let i: i32 = 0; i < 768; i++) {
    s[i] = mlkemCsub(s[i])
  }
  const w: u32[] = new Array<u32>(256)
  for (let i: i32 = 0; i < 3; i++) {
    mlkemNtt(tables, u, toU32(i) * 256)
    mlkemMulAcc(tables, w, 0, s, i * 256, u, i * 256)
  }
  mlkemInvNtt(tables, w, 0)
  const vp: u32[] = new Array<u32>(256)
  mlkemDecode(ct, MLKEM_C1_BYTES, 4, vp, 0)
  for (let c: i32 = 0; c < 256; c++) {
    w[c] = mlkemCompress(mlkemSub(mlkemDecompress(vp[c], 4), w[c]), 1)
  }
  mlkemEncode(w, 0, 1, m, 0)
  wipe(s)
  wipe(w)
  wipe(u)
}

/**
 * ML-KEM.KeyGen_internal(d, z) (FIPS 203 Algorithms 13 and 16): the 2400-byte
 * decapsulation key, which holds the encapsulation key at bytes 1152 to 2336,
 * or `null` for a seed that is not 64 bytes. Every intermediate is wiped; the
 * caller wipes or wraps the answer.
 */
const mlkemKeyGen = (seed: u8[]): u8[] | null => {
  if (toI32(seed.length) !== MLKEM768_SEED_SIZE) {
    return null
  }
  const tables: MlkemTables = new MlkemTables()
  const g: u8[] = new Array<u8>(33)
  mlkemCopy(g, 0, seed, 0, 32)
  g[32] = 3 // k
  const rs: u8[] = sha3_512(g) // rho || sigma
  const sigma: u8[] = new Array<u8>(32)
  mlkemCopy(sigma, 0, rs, 32, 32)
  const s: u32[] = new Array<u32>(768)
  const e: u32[] = new Array<u32>(768)
  for (let i: i32 = 0; i < 3; i++) {
    mlkemCbd(sigma, i, s, i * 256)
  }
  for (let i: i32 = 0; i < 3; i++) {
    mlkemCbd(sigma, 3 + i, e, i * 256)
  }
  for (let i: u32 = 0; i < 3; i++) {
    mlkemNtt(tables, s, i * 256)
    mlkemNtt(tables, e, i * 256)
  }
  const dk: u8[] = new Array<u8>(MLKEM768_DK_SIZE)
  mlkemCopy(dk, MLKEM_VEC_BYTES + MLKEM_VEC_BYTES, rs, 0, 32) // ek = t-hat || rho
  const a: u32[] = new Array<u32>(256)
  const t: u32[] = new Array<u32>(256)
  for (let i: i32 = 0; i < 3; i++) {
    let q: i32 = i * 256
    for (let c: i32 = 0; c < 256 && q < toI32(e.length); c++) {
      t[c] = e[q]
      q++
    }
    for (let j: i32 = 0; j < 3; j++) {
      mlkemSampleNtt(rs, i, j, a)
      mlkemMulAcc(tables, t, 0, a, 0, s, j * 256)
    }
    mlkemEncode(t, 0, 12, dk, MLKEM_VEC_BYTES + i * 384)
    mlkemEncode(s, i * 256, 12, dk, i * 384)
  }
  const ek: u8[] = new Array<u8>(MLKEM768_EK_SIZE)
  mlkemCopy(ek, 0, dk, MLKEM_VEC_BYTES, MLKEM768_EK_SIZE)
  const h: u8[] = sha3_256(ek)
  mlkemCopy(dk, MLKEM_VEC_BYTES + MLKEM768_EK_SIZE, h, 0, 32)
  mlkemCopy(dk, MLKEM_VEC_BYTES + MLKEM768_EK_SIZE + 32, seed, 32, 32)
  wipe(g)
  wipe(rs)
  wipe(sigma)
  wipe(s)
  wipe(e)
  wipe(t)
  return dk
}

/** The encapsulation key of `seed`, for `expose`: the key is sliced from the wiped dk. */
const mlkemEncapsulationKeyExposed = (seed: u8[]): u8[] | null => {
  const dk: u8[] | null = mlkemKeyGen(seed)
  if (dk === null) {
    return null
  }
  const ek: u8[] = new Array<u8>(MLKEM768_EK_SIZE)
  mlkemCopy(ek, 0, dk, MLKEM_VEC_BYTES, MLKEM768_EK_SIZE)
  wipe(dk)
  return ek
}

/**
 * ML-KEM-768 key generation's encapsulation key (FIPS 203 Algorithm 16): the
 * 1184 bytes ByteEncode12(t-hat) || rho for the seed d || z, public.
 *
 * @param seed d || z, 64 bytes of fresh randomness (FIPS 203 §3.3).
 * @returns The encapsulation key, 1184 bytes, or `null` for a seed that is
 *   not 64 bytes.
 */
export const mlkem768EncapsulationKey = (seed: Secret<u8[]>): u8[] | null => {
  const entered: boolean = ditEnter()
  const ek: u8[] | null = expose(seed, mlkemEncapsulationKeyExposed)
  ditLeave(entered)
  return ek
}

/**
 * ML-KEM-768 key generation's decapsulation key (FIPS 203 Algorithm 16): the
 * 2400 bytes ByteEncode12(s-hat) || ek || H(ek) || z for the seed d || z, held
 * as the `Secret` it is. The same seed gives the encapsulation key that
 * `mlkem768EncapsulationKey` answers.
 *
 * @param seed d || z, 64 bytes of fresh randomness (FIPS 203 §3.3).
 * @returns The decapsulation key, 2400 bytes, or `null` for a seed that is not
 *   64 bytes.
 */
export const mlkem768DecapsulationKey = (seed: Secret<u8[]>): Secret<u8[]> | null => {
  const entered: boolean = ditEnter()
  const dk: u8[] | null = expose(seed, mlkemKeyGen)
  ditLeave(entered)
  if (dk === null) {
    return null
  }
  return secret(dk)
}

/**
 * ML-KEM.Encaps_internal(ek, m) (FIPS 203 Algorithm 17) into `ct` (1088 bytes)
 * and `key` (32 bytes), after the input checks of §7.2: answers false, writing
 * nothing, for an `ek` not 1184 bytes or holding a coefficient of q or more,
 * or an `m` not 32 bytes. (K, r) = G(m || H(ek)) is wiped but for `key`.
 */
const mlkemEncaps = (ek: u8[], m: u8[], ct: u8[], key: u8[]): boolean => {
  if (toI32(ek.length) !== MLKEM768_EK_SIZE || toI32(m.length) !== MLKEM768_SS_SIZE) {
    return false
  }
  const t: u32[] = new Array<u32>(256)
  for (let i: i32 = 0; i < 3; i++) {
    mlkemDecode(ek, i * 384, 12, t, 0)
    for (let c: i32 = 0; c < 256; c++) {
      if (t[c] >= 3329) {
        return false
      }
    }
  }
  const tables: MlkemTables = new MlkemTables()
  const g: u8[] = new Array<u8>(64)
  mlkemCopy(g, 0, m, 0, 32)
  mlkemCopy(g, 32, sha3_256(ek), 0, 32)
  const kr: u8[] = sha3_512(g) // K || r
  mlkemEncrypt(tables, ek, m, kr, ct)
  mlkemCopy(key, 0, kr, 0, 32)
  wipe(g)
  wipe(kr)
  return true
}

/** The ciphertext of `mlkemEncaps`, for `exposeWith`; the shared secret is wiped. */
const mlkemEncapsCiphertextExposed = (m: u8[], ek: u8[]): u8[] | null => {
  const ct: u8[] = new Array<u8>(MLKEM768_CT_SIZE)
  const key: u8[] = new Array<u8>(MLKEM768_SS_SIZE)
  const ok: boolean = mlkemEncaps(ek, m, ct, key)
  wipe(key)
  if (!ok) {
    return null
  }
  return ct
}

/** The shared secret of `mlkemEncaps`, for `exposeWith`, which the caller wraps at once. */
const mlkemEncapsSharedSecretExposed = (m: u8[], ek: u8[]): u8[] | null => {
  const ct: u8[] = new Array<u8>(MLKEM768_CT_SIZE)
  const key: u8[] = new Array<u8>(MLKEM768_SS_SIZE)
  if (!mlkemEncaps(ek, m, ct, key)) {
    return null
  }
  return key
}

/**
 * ML-KEM-768 encapsulation's ciphertext (FIPS 203 Algorithm 17): c of
 * ML-KEM.Encaps_internal(ek, m), which `mlkem768EncapsSharedSecret` pairs with
 * the shared secret for the same `ek` and `m`. Refuses, as §7.2 requires, an
 * encapsulation key whose encoded t-hat holds a value of q or more.
 *
 * @param ek The peer's encapsulation key, 1184 bytes.
 * @param m 32 bytes of fresh randomness (FIPS 203 §3.3), the same for both halves.
 * @returns The ciphertext, 1088 bytes, or `null` for an `ek` that is not 1184
 *   bytes or fails the modulus check, or an `m` that is not 32 bytes.
 */
export const mlkem768EncapsCiphertext = (ek: u8[], m: Secret<u8[]>): u8[] | null => {
  const entered: boolean = ditEnter()
  const ct: u8[] | null = exposeWith(m, ek, mlkemEncapsCiphertextExposed)
  ditLeave(entered)
  return ct
}

/**
 * ML-KEM-768 encapsulation's shared secret (FIPS 203 Algorithm 17): K of
 * ML-KEM.Encaps_internal(ek, m), held as the `Secret` it is; the ciphertext for
 * the same `ek` and `m` is `mlkem768EncapsCiphertext`'s.
 *
 * @param ek The peer's encapsulation key, 1184 bytes.
 * @param m 32 bytes of fresh randomness (FIPS 203 §3.3), the same for both halves.
 * @returns The shared secret, 32 bytes, or `null` for an `ek` that is not 1184
 *   bytes or fails the modulus check, or an `m` that is not 32 bytes.
 */
export const mlkem768EncapsSharedSecret = (ek: u8[], m: Secret<u8[]>): Secret<u8[]> | null => {
  const entered: boolean = ditEnter()
  const key: u8[] | null = exposeWith(m, ek, mlkemEncapsSharedSecretExposed)
  ditLeave(entered)
  if (key === null) {
    return null
  }
  return secret(key)
}

/** A plain copy of the held randomness, for `expose`, or an empty array when it is not 32 bytes; the caller wipes it. */
const mlkemHeldCopy = (held: u8[]): u8[] => {
  let size: i32 = 0
  if (toI32(held.length) === MLKEM768_SS_SIZE) {
    size = MLKEM768_SS_SIZE
  }
  const copy: u8[] = new Array<u8>(size)
  for (let k: i32 = 0; k < toI32(copy.length) && k < toI32(held.length); k++) {
    copy[k] = held[k]
  }
  return copy
}

/**
 * `mlkemEncaps` on `io` (ek, then m), writing K into the exposed key, for
 * `exposeWith` to run on the key's `Secret`.
 *
 * @returns The ciphertext, or `null` for an ek the modulus check refuses or a key that is not 32 bytes.
 */
const mlkemEncapsIntoHeld = (key: u8[], io: u8[]): u8[] | null => {
  const ek: u8[] = new Array<u8>(MLKEM768_EK_SIZE)
  const m: u8[] = new Array<u8>(MLKEM768_SS_SIZE)
  for (let k: i32 = 0; k < toI32(ek.length) && k < toI32(io.length); k++) {
    ek[k] = io[k]
  }
  let at: i32 = MLKEM768_EK_SIZE
  for (let k: i32 = 0; k < toI32(m.length) && at < toI32(io.length); k++) {
    m[k] = io[at]
    at++
  }
  const ct: u8[] = new Array<u8>(MLKEM768_CT_SIZE)
  const ok: boolean = toI32(key.length) === MLKEM768_SS_SIZE && mlkemEncaps(ek, m, ct, key)
  wipe(m)
  return ok ? ct : null
}

/**
 * ML-KEM-768 encapsulation in one pass (FIPS 203 Algorithm 17): writes the
 * ciphertext c of ML-KEM.Encaps_internal(ek, m) into `ct` and the shared
 * secret K into `key`, so a caller that needs both runs the encryption once
 * rather than through `mlkem768EncapsCiphertext` and
 * `mlkem768EncapsSharedSecret`. It allocates the ciphertext and copies of
 * `ek` and `m`, so it may not run inside a `using arena()` block. Refuses, as §7.2
 * requires, an encapsulation key whose encoded t-hat holds a value of q or
 * more.
 *
 * @param ek The peer's encapsulation key, 1184 bytes.
 * @param m 32 bytes of fresh randomness (FIPS 203 §3.3), borrowed and left as it was; the plain
 *   copies taken of it are wiped before this returns.
 * @param ct The buffer the ciphertext is written into, 1088 bytes.
 * @param key The 32-byte secret K is written into.
 * @returns `true` once both are written; `false`, with `key` unwritten, for an
 *   `ek` that is not 1184 bytes or fails the modulus check, an `m` or `key`
 *   that is not 32 bytes, or a `ct` that is not 1088 bytes.
 */
export const mlkem768EncapsInto = (ek: u8[], m: Secret<u8[]>, ct: u8[], key: Secret<u8[]>): boolean => {
  const entered: boolean = ditEnter()
  const out: boolean = encapsIntoBody(ek, m, ct, key)
  ditLeave(entered)
  return out
}

/** `mlkem768EncapsInto`, for it to run with data-independent timing on. */
const encapsIntoBody = (ek: u8[], m: Secret<u8[]>, ct: u8[], key: Secret<u8[]>): boolean => {
  const m32: u8[] = expose(m, mlkemHeldCopy)
  if (
    toI32(ek.length) !== MLKEM768_EK_SIZE ||
    toI32(ct.length) !== MLKEM768_CT_SIZE ||
    toI32(m32.length) !== MLKEM768_SS_SIZE
  ) {
    wipe(m32)
    return false
  }
  const io: u8[] = new Array<u8>(MLKEM768_EK_SIZE + MLKEM768_SS_SIZE)
  for (let k: i32 = 0; k < toI32(ek.length) && k < toI32(io.length); k++) {
    io[k] = ek[k]
  }
  let at: i32 = MLKEM768_EK_SIZE
  for (let k: i32 = 0; k < toI32(m32.length) && at < toI32(io.length); k++) {
    io[at] = m32[k]
    at++
  }
  wipe(m32)
  const c: u8[] | null = exposeWith(key, io, mlkemEncapsIntoHeld)
  wipe(io)
  if (c === null) {
    return false
  }
  const cv: u8[] = c
  for (let k: i32 = 0; k < toI32(cv.length) && k < toI32(ct.length); k++) {
    ct[k] = cv[k]
  }
  return true
}

/**
 * K' or K-bar into `out[0 .. 32)` (FIPS 203 Algorithm 18, lines 9 to 11): the
 * first 32 bytes of `kr` when `again` equals `ct` in all 1088 bytes, else
 * `kbar`. Every byte difference is ORed into one `u32` and each byte is chosen
 * by `ctSelect` on `ctEq` of it, so neither the compare nor the choice
 * branches on the outcome.
 */
const mlkemSelectKey = (out: u8[], kr: u8[], kbar: u8[], ct: u8[], again: u8[]): void => {
  let acc: u32 = 0
  for (let i: i32 = 0; i < 1088 && i < toI32(ct.length) && i < toI32(again.length); i++) {
    acc = acc | toU32(ct[i] ^ again[i])
  }
  const same: u32 = ctEq(acc, 0)
  for (
    let i: i32 = 0;
    i < 32 && i < toI32(out.length) && i < toI32(kr.length) && i < toI32(kbar.length);
    i++
  ) {
    out[i] = toU8(ctSelect(same, toU32(kr[i]), toU32(kbar[i])))
  }
}

/**
 * ML-KEM.Decaps_internal(dk, c) on the plain key, for `exposeWith` (FIPS 203
 * Algorithm 18, after the §7.3 checks). `mlkemSelectKey` compares the
 * re-encryption with `ct` and picks K' or K-bar without a branch on the
 * outcome. m', (K', r'), K-bar and the re-encryption are wiped.
 */
const mlkemDecapsExposed = (dk: u8[], ct: u8[]): u8[] | null => {
  if (toI32(dk.length) !== MLKEM768_DK_SIZE || toI32(ct.length) !== MLKEM768_CT_SIZE) {
    return null
  }
  const ek: u8[] = new Array<u8>(MLKEM768_EK_SIZE)
  mlkemCopy(ek, 0, dk, MLKEM_VEC_BYTES, MLKEM768_EK_SIZE)
  const h: u8[] = sha3_256(ek)
  let diff: u32 = 0
  let at: i32 = MLKEM_VEC_BYTES + MLKEM768_EK_SIZE // the stored H(ek)
  for (let i: i32 = 0; i < 32 && i < toI32(h.length) && at < toI32(dk.length); i++) {
    diff = diff | toU32(h[i] ^ dk[at])
    at++
  }
  if (diff !== 0) {
    return null
  }
  const tables: MlkemTables = new MlkemTables()
  const g: u8[] = new Array<u8>(64) // m' || h
  mlkemDecrypt(tables, dk, ct, g)
  mlkemCopy(g, 32, h, 0, 32)
  const kr: u8[] = sha3_512(g) // K' || r'
  const zc: u8[] = new Array<u8>(32 + MLKEM768_CT_SIZE)
  mlkemCopy(zc, 0, dk, MLKEM768_DK_SIZE - 32, 32)
  mlkemCopy(zc, 32, ct, 0, MLKEM768_CT_SIZE)
  const kbar: u8[] = shake256(zc, 32)
  const again: u8[] = new Array<u8>(MLKEM768_CT_SIZE)
  mlkemEncrypt(tables, ek, g, kr, again)
  const out: u8[] = new Array<u8>(32)
  mlkemSelectKey(out, kr, kbar, ct, again)
  wipe(g)
  wipe(kr)
  wipe(zc)
  wipe(kbar)
  wipe(again)
  return out
}

/**
 * ML-KEM-768 decapsulation (FIPS 203 Algorithm 18): the shared secret K' when
 * `ct` re-encrypts to itself under the key's m', and otherwise the implicit
 * rejection key J(z || c), 32 bytes either way and chosen without a branch,
 * held as the `Secret` it is. Refuses, as §7.3 requires, a key whose stored
 * H(ek) is not the hash of its embedded encapsulation key.
 *
 * @param dk The decapsulation key, 2400 bytes.
 * @param ct The ciphertext, 1088 bytes.
 * @returns The shared secret, 32 bytes, or `null` for a `dk` that is not 2400
 *   bytes or fails the hash check, or a `ct` that is not 1088 bytes.
 */
export const mlkem768Decaps = (dk: Secret<u8[]>, ct: u8[]): Secret<u8[]> | null => {
  const entered: boolean = ditEnter()
  const key: u8[] | null = exposeWith(dk, ct, mlkemDecapsExposed)
  ditLeave(entered)
  if (key === null) {
    return null
  }
  return secret(key)
}
