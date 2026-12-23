/**
 * `nish/crypto/mldsa` — ML-DSA-65 signature verification, the module-lattice
 * signature of FIPS 204, in pure Nish over `nish/crypto/sha3`.
 *
 *     import { mldsa65Verify } from "nish/crypto/mldsa";
 *
 *     // pub: 1952 bytes, sig: 3309 bytes, ctx: at most 255 bytes, often none
 *     if (!mldsa65Verify(pub, msg, ctx, sig)) {
 *       return refuse("the signature is not valid")
 *     }
 *
 * This is pure ML-DSA (§5.2, Algorithm 3) and it only verifies: there is no
 * key generation, no signing, no HashML-DSA (Algorithm 5) and no entry point
 * for an external mu. A signer that used a context signs a different message
 * than one that used none, so `ctx` must be the bytes the signer used.
 *
 * Everything that is not a valid signature answers `false`, never a panic and
 * never an error to tell apart: a key that is not 1952 bytes, a signature that
 * is not 3309, a context over 255, a hint that is not in its one canonical
 * encoding (Algorithm 21), a coefficient of z at or over gamma1 - beta, and a
 * challenge that does not match. The canonical-hint checks are what make a
 * signature impossible to re-encode, and the bound on z is what makes one hard
 * to forge.
 *
 * Every input is public, so the module holds no `Secret`, wipes nothing itself
 * and branches on whatever it likes: it is not constant time and need not be.
 *
 * The message is absorbed where it stands, never copied.
 *
 * Written from FIPS 204, not ported from another implementation.
 */

import { Shake128, Shake256 } from "nish/crypto/sha3"

/** The length of an ML-DSA-65 public key in bytes (FIPS 204 §4, Table 2). */
export const MLDSA65_PUBLIC_KEY_SIZE: i32 = 1952

/** The length of an ML-DSA-65 signature in bytes (FIPS 204 §4, Table 2). */
export const MLDSA65_SIGNATURE_SIZE: i32 = 3309

/** The modulus q = 2^23 - 2^13 + 1. */
const MLDSA_Q: u32 = 8380417

/** The rows k of the matrix A. */
const MLDSA_K: i32 = 6

/** The columns l of the matrix A. */
const MLDSA_L: i32 = 5

/** The most hints a signature may hold, omega. */
const MLDSA_OMEGA: i32 = 55

/** beta = tau * eta, how far below gamma1 every coefficient of z must stay. */
const MLDSA_BETA: u32 = 196

/** gamma1 = 2^19, the range z is encoded in. */
const MLDSA_GAMMA1: u32 = 524288

/** gamma2 = (q - 1) / 32, half the width of one step of the high bits. */
const MLDSA_GAMMA2: u32 = 261888

/** 2 * gamma2, the width of one step of the high bits. */
const MLDSA_STEP: u32 = 523776

/** The bytes of the commitment hash c-tilde, the first of a signature. */
const MLDSA_C_BYTES: i32 = 48

/** Where the hint starts in a signature: c-tilde and 5 polynomials of 640 bytes. */
const MLDSA_HINT_AT: i32 = 3248

/*
 * Coefficients are `u32` in [0, q) throughout, and products of them `u64`. The
 * arithmetic is Montgomery's with R = 2^32: `reduce` divides by R as it
 * reduces, so the constant twiddle factors are stored times R, and the one
 * factor of 1/R that the pointwise products leave is taken out by the last
 * multiplication of the inverse NTT.
 *
 * Every index is proven in range by the compiler (`std/crypto` is panic-free):
 * a loop that walks an array tests that array's length in its condition, and
 * the NTT butterflies test both indexes. Those tests are on lengths fixed
 * below or checked on entry, so they always pass.
 */

/**
 * The twiddle factors of the NTT (FIPS 204 Appendix B): entry `i` is
 * 1753^BitRev8(i) * 2^32 mod q.
 */
const zetaTable = (): u32[] => [
  4193792, 25847, 5771523, 7861508, 237124, 7602457, 7504169, 466468, 1826347, 2353451, 8021166, 6288512,
  3119733, 5495562, 3111497, 2680103, 2725464, 1024112, 7300517, 3585928, 7830929, 7260833, 2619752, 6271868,
  6262231, 4520680, 6980856, 5102745, 1757237, 8360995, 4010497, 280005, 2706023, 95776, 3077325, 3530437,
  6718724, 4788269, 5842901, 3915439, 4519302, 5336701, 3574422, 5512770, 3539968, 8079950, 2348700, 7841118,
  6681150, 6736599, 3505694, 4558682, 3507263, 6239768, 6779997, 3699596, 811944, 531354, 954230, 3881043,
  3900724, 5823537, 2071892, 5582638, 4450022, 6851714, 4702672, 5339162, 6927966, 3475950, 2176455, 6795196,
  7122806, 1939314, 4296819, 7380215, 5190273, 5223087, 4747489, 126922, 3412210, 7396998, 2147896, 2715295,
  5412772, 4686924, 7969390, 5903370, 7709315, 7151892, 8357436, 7072248, 7998430, 1349076, 1852771, 6949987,
  5037034, 264944, 508951, 3097992, 44288, 7280319, 904516, 3958618, 4656075, 8371839, 1653064, 5130689,
  2389356, 8169440, 759969, 7063561, 189548, 4827145, 3159746, 6529015, 5971092, 8202977, 1315589, 1341330,
  1285669, 6795489, 7567685, 6940675, 5361315, 4499357, 4751448, 3839961, 2091667, 3407706, 2316500, 3817976,
  5037939, 2244091, 5933984, 4817955, 266997, 2434439, 7144689, 3513181, 4860065, 4621053, 7183191, 5187039,
  900702, 1859098, 909542, 819034, 495491, 6767243, 8337157, 7857917, 7725090, 5257975, 2031748, 3207046,
  4823422, 7855319, 7611795, 4784579, 342297, 286988, 5942594, 4108315, 3437287, 5038140, 1735879, 203044,
  2842341, 2691481, 5790267, 1265009, 4055324, 1247620, 2486353, 1595974, 4613401, 1250494, 2635921, 4832145,
  5386378, 1869119, 1903435, 7329447, 7047359, 1237275, 5062207, 6950192, 7929317, 1312455, 3306115, 6417775,
  7100756, 1917081, 5834105, 7005614, 1500165, 777191, 2235880, 3406031, 7838005, 5548557, 6709241, 6533464,
  5796124, 4656147, 594136, 4603424, 6366809, 2432395, 2454455, 8215696, 1957272, 3369112, 185531, 7173032,
  5196991, 162844, 1616392, 3014001, 810149, 1652634, 4686184, 6581310, 5341501, 3523897, 3866901, 269760,
  2213111, 7404533, 1717735, 472078, 7953734, 1723600, 6577327, 1910376, 6712985, 7276084, 8119771, 4546524,
  5441381, 6144432, 7959518, 6094090, 183443, 7403526, 1612842, 4834730, 7826001, 3919660, 8332111, 7018208,
  3937738, 1400424, 7534263, 1976782,
]

/** `r - q` when `r >= q`, else `r`, for `r` in [0, 2q). */
const csub = (r: u32): u32 => (r >= MLDSA_Q ? r - MLDSA_Q : r)

/**
 * `p / 2^32 mod q` for `p` in [0, 2^32 q), by Montgomery reduction:
 * 4236238847 is -1/q mod 2^32, so `p + m q` is a multiple of 2^32. `m` is
 * the low half of a product, which `u32` arithmetic gives by its type.
 */
const reduce = (p: u64): u32 => {
  const m: u32 = toU32(p & 0xffffffff) * 4236238847
  return csub(toU32((p + toU64(m) * toU64(MLDSA_Q)) >> 32))
}

/** `a * b / 2^32 mod q` for `a` in [0, q) and `b` in [0, 2q). */
const mul = (a: u32, b: u32): u32 => reduce(toU64(a) * toU64(b))

/** The NTT of the polynomial at `f[o .. o + 256)`, in place (FIPS 204 Algorithm 41). */
const ntt = (zetas: u32[], f: u32[], o: u32): void => {
  let i: u32 = 1
  for (let layer: u32 = 0; layer < 8; layer++) {
    const len: u32 = toU32(128) >> layer
    for (let start: u32 = 0; start < 256 && i < toU32(zetas.length); start += 2 * len) {
      const zeta: u32 = zetas[i]
      i++
      for (let j: u32 = start; j < start + len; j++) {
        const lo: u32 = o + j
        const hi: u32 = lo + len
        if (hi < toU32(f.length) && lo < toU32(f.length)) {
          const t: u32 = mul(zeta, f[hi])
          f[hi] = csub(f[lo] + MLDSA_Q - t)
          f[lo] = csub(f[lo] + t)
        }
      }
    }
  }
}

/**
 * The inverse NTT of the 256 coefficients of `f`, in place, times 2^32 (FIPS
 * 204 Algorithm 42): the closing factor 41978 is 2^64 / 256 mod q, of which
 * `mul` takes one 2^32 and the pointwise products already took the other.
 */
const invNtt = (zetas: u32[], f: u32[]): void => {
  let i: u32 = 255
  for (let layer: u32 = 0; layer < 8; layer++) {
    const len: u32 = toU32(1) << layer
    for (let start: u32 = 0; start < 256 && i < toU32(zetas.length); start += 2 * len) {
      const zeta: u32 = zetas[i]
      i--
      for (let lo: u32 = start; lo < start + len; lo++) {
        const hi: u32 = lo + len
        if (hi < toU32(f.length) && lo < toU32(f.length)) {
          const t: u32 = f[lo]
          f[lo] = csub(t + f[hi])
          // Algorithm 42 multiplies t - f[hi] by -zeta: the same as this.
          f[hi] = mul(zeta, f[hi] + MLDSA_Q - t)
        }
      }
    }
  }
  for (let j: i32 = 0; j < toI32(f.length); j++) {
    f[j] = mul(f[j], 41978)
  }
}

/**
 * The entry of A-hat at `row` and `column`, into `out` (FIPS 204 Algorithms 14,
 * 30 and 32): SHAKE128 of rho || column || row, read a 168-byte block at a
 * time, three bytes to a candidate, keeping each 23-bit value below q.
 */
const expandA = (xof: Shake128, block: u8[], rho: u8[], row: i32, column: i32, out: u32[]): void => {
  xof.reset()
  xof.absorb(rho)
  xof.absorb([toU8(column), toU8(row)])
  let n: i32 = 0
  while (n < toI32(out.length)) {
    xof.squeezeInto(block, 0, 168)
    for (let p: i32 = 0; p < toI32(block.length) - 2 && n < toI32(out.length); p += 3) {
      const v: u32 = toU32(block[p]) | (toU32(block[p + 1]) << 8) | ((toU32(block[p + 2]) & 127) << 16)
      if (v < MLDSA_Q) {
        out[n] = v
        n++
      }
    }
  }
}

/**
 * SampleInBall (FIPS 204 Algorithm 29): the challenge polynomial of the hash
 * `cTilde`, 49 coefficients of 1 or -1 and the rest 0. The positions are the
 * bytes of the stream after the first 8, which are the signs; one above the
 * slot being filled is skipped.
 */
const sampleInBall = (xof: Shake256, cTilde: u8[]): u32[] => {
  const c: u32[] = new Array<u32>(256)
  const bytes: u8[] = new Array<u8>(8)
  xof.reset()
  xof.absorb(cTilde)
  xof.squeezeInto(bytes, 0, 8)
  let signs: u64 = 0
  let shift: u64 = 0
  for (const byte of bytes) {
    signs |= toU64(byte) << shift
    shift += 8
  }
  let i: u32 = 207
  while (i < 256) {
    xof.squeezeInto(bytes, 0, 8)
    for (const byte of bytes) {
      const j: u32 = toU32(byte)
      if (j <= i && i < toU32(c.length) && j < toU32(c.length)) {
        c[i] = c[j]
        c[j] = (signs & 1) === 1 ? MLDSA_Q - 1 : 1
        signs >>= 1
        i++
      }
    }
  }
  return c
}

/**
 * HintBitUnpack (FIPS 204 Algorithm 21): sets the flag in `hints`, zeros on
 * entry, of each coefficient of the 6 rows that has a hint. Answers `false`
 * when the 61 bytes at the end of `sig` are not the one encoding their hint
 * has. The last 6 are where each row's positions end: a limit is checked
 * before it bounds an index.
 */
const readHints = (sig: u8[], hints: u8[]): boolean => {
  let index: i32 = 0
  for (let row: i32 = 0; row < MLDSA_K; row++) {
    const at: i32 = MLDSA_HINT_AT + MLDSA_OMEGA + row
    const limit: i32 = at < toI32(sig.length) ? toI32(sig[at]) : 0
    if (limit < index || limit > MLDSA_OMEGA) {
      return false
    }
    let last: i32 = -1
    while (index >= 0 && index < limit && MLDSA_HINT_AT + index < toI32(sig.length)) {
      const position: i32 = toI32(sig[MLDSA_HINT_AT + index])
      if (position <= last) {
        return false
      }
      last = position
      const flag: i32 = 256 * row + position
      if (flag < toI32(hints.length)) {
        hints[flag] = 1
      }
      index++
    }
  }
  while (index >= 0 && index < MLDSA_OMEGA && MLDSA_HINT_AT + index < toI32(sig.length)) {
    if (sig[MLDSA_HINT_AT + index] !== 0) {
      return false
    }
    index++
  }
  return true
}

/**
 * Unpacks the 5 polynomials of z, 20 bits a coefficient (FIPS 204 Algorithm
 * 19), into `z`, or answers `false` when one has an absolute value of
 * gamma1 - beta or more. A coefficient is gamma1 less the bits, here mod q.
 */
const readZ = (sig: u8[], z: u32[]): boolean => {
  let p: i32 = MLDSA_C_BYTES
  for (let i: i32 = 0; i < toI32(z.length) - 1 && p < toI32(sig.length) - 4; i += 2) {
    const mid: u32 = toU32(sig[p + 2])
    const a: u32 = toU32(sig[p]) | (toU32(sig[p + 1]) << 8) | ((mid & 15) << 16)
    const b: u32 = (mid >> 4) | (toU32(sig[p + 3]) << 4) | (toU32(sig[p + 4]) << 12)
    if (zTooLarge(a) || zTooLarge(b)) {
      return false
    }
    z[i] = csub(MLDSA_Q + MLDSA_GAMMA1 - a)
    z[i + 1] = csub(MLDSA_Q + MLDSA_GAMMA1 - b)
    p += 5
  }
  return true
}

/** Whether gamma1 - `bits`, `bits` in [0, 2 gamma1), is gamma1 - beta or more from 0. */
const zTooLarge = (bits: u32): boolean => bits <= MLDSA_BETA || bits >= 2 * MLDSA_GAMMA1 - MLDSA_BETA

/**
 * Row `row` of t1 times 2^13, unpacked from 10 bits a coefficient (FIPS 204
 * Algorithm 18), into `out`. 1023 * 2^13 is q - 1, so each is below q.
 */
const readT1 = (pub: u8[], row: i32, out: u32[]): void => {
  let p: i32 = 320 * row + 32
  for (let i: i32 = 0; i < toI32(out.length) - 3 && p >= 0 && p < toI32(pub.length) - 4; i += 4) {
    const b1: u32 = toU32(pub[p + 1])
    const b2: u32 = toU32(pub[p + 2])
    const b3: u32 = toU32(pub[p + 3])
    out[i] = (toU32(pub[p]) | ((b1 & 3) << 8)) << 13
    out[i + 1] = ((b1 >> 2) | ((b2 & 15) << 6)) << 13
    out[i + 2] = ((b2 >> 4) | ((b3 & 63) << 4)) << 13
    out[i + 3] = ((b3 >> 6) | (toU32(pub[p + 4]) << 2)) << 13
    p += 5
  }
}

/**
 * UseHint (FIPS 204 Algorithm 40): the high bits of `r`, in [0, 16), moved one
 * step towards the side of its low bits when `hint` is set. `r1` is Decompose's
 * (Algorithm 36), which folds the 17th step, the values of `r` from
 * q - gamma2 up, into step 0. The low bits there are at most 0, so the hint
 * moves them down whether they are read before the fold or after it.
 */
const useHint = (hint: u8, r: u32): u32 => {
  const r1: u32 = (r + MLDSA_GAMMA2 - 1) / MLDSA_STEP
  if (hint === 0) {
    return r1 & 15
  }
  return (r > r1 * MLDSA_STEP ? r1 + 1 : r1 + 15) & 15
}

/**
 * Whether `sig` is a valid pure ML-DSA-65 signature of `msg` under the public
 * key `pub` and the context `ctx` (FIPS 204 Algorithm 3).
 *
 * @param pub The public key, 1952 bytes; any other length answers `false`.
 * @param msg The whole message, of any length; it is read in place, not copied.
 * @param ctx The context the signer used, at most 255 bytes, empty for none; a longer one answers `false`.
 * @param sig The signature, 3309 bytes; any other length answers `false`.
 * @returns `true` for a valid signature; `false` for anything else, malformed input included.
 */
export const mldsa65Verify = (pub: u8[], msg: u8[], ctx: u8[], sig: u8[]): boolean => {
  if (toI32(pub.length) !== MLDSA65_PUBLIC_KEY_SIZE || toI32(sig.length) !== MLDSA65_SIGNATURE_SIZE) {
    return false
  }
  if (ctx.length > 255) {
    return false
  }
  const hints: u8[] = new Array<u8>(1536)
  const z: u32[] = new Array<u32>(1280)
  if (!readHints(sig, hints) || !readZ(sig, z)) {
    return false
  }
  const cTilde: u8[] = new Array<u8>(48)
  for (let i: i32 = 0; i < toI32(cTilde.length) && i < toI32(sig.length); i++) {
    cTilde[i] = sig[i]
  }
  const zetas: u32[] = zetaTable()
  const hash: Shake256 = new Shake256()
  const c: u32[] = sampleInBall(hash, cTilde)
  ntt(zetas, c, 0)
  for (let s: i32 = 0; s < MLDSA_L; s++) {
    ntt(zetas, z, toU32(256 * s))
  }

  // mu = H(H(pub) || 0 || |ctx| || ctx || msg).
  const mu: u8[] = new Array<u8>(64)
  hash.reset()
  hash.absorb(pub)
  hash.squeezeInto(mu, 0, 64)
  hash.reset()
  hash.absorb(mu)
  hash.absorb([0, toU8(toI32(ctx.length))])
  hash.absorb(ctx)
  hash.absorb(msg)
  hash.squeezeInto(mu, 0, 64)

  // The commitment hash H(mu || w1'), absorbed a row at a time.
  hash.reset()
  hash.absorb(mu)
  const xof: Shake128 = new Shake128()
  const block: u8[] = new Array<u8>(168)
  const rho: u8[] = new Array<u8>(32)
  for (let i: i32 = 0; i < toI32(rho.length) && i < toI32(pub.length); i++) {
    rho[i] = pub[i]
  }
  const a: u32[] = new Array<u32>(256)
  const w: u32[] = new Array<u32>(256)
  const packed: u8[] = new Array<u8>(128)
  const sums: u64[] = new Array<u64>(256)
  for (let r: i32 = 0; r < MLDSA_K; r++) {
    readT1(pub, r, w)
    ntt(zetas, w, 0)
    // Six products below q^2 a coefficient stay under 2^49, so one reduction
    // at the end serves them all.
    for (let j: i32 = 0; j < toI32(sums.length) && j < toI32(c.length) && j < toI32(w.length); j++) {
      sums[j] = toU64(MLDSA_Q - c[j]) * toU64(w[j])
    }
    for (let s: i32 = 0; s < MLDSA_L; s++) {
      expandA(xof, block, rho, r, s, a)
      let at: u32 = toU32(256 * s)
      for (let j: i32 = 0; j < toI32(sums.length) && j < toI32(a.length) && at < toU32(z.length); j++) {
        sums[j] = sums[j] + toU64(a[j]) * toU64(z[at])
        at++
      }
    }
    for (let j: i32 = 0; j < toI32(sums.length) && j < toI32(w.length); j++) {
      w[j] = reduce(sums[j])
    }
    invNtt(zetas, w)
    let at: u32 = toU32(256 * r)
    for (let j: i32 = 0; j < toI32(w.length) && at < toU32(hints.length); j++) {
      w[j] = useHint(hints[at], w[j])
      at++
    }
    let j: i32 = 0
    for (let b: i32 = 0; b < toI32(packed.length) && j < toI32(w.length) - 1; b++) {
      packed[b] = toU8(w[j] | (w[j + 1] << 4))
      j += 2
    }
    hash.absorb(packed)
  }
  const expected: u8[] = new Array<u8>(48)
  hash.squeezeInto(expected, 0, 48)
  for (let i: i32 = 0; i < toI32(expected.length) && i < toI32(cTilde.length); i++) {
    if (expected[i] !== cTilde[i]) {
      return false
    }
  }
  return true
}
