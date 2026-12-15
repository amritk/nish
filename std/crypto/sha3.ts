/**
 * `nish/crypto/sha3` — SHA3-256, SHA3-512, SHAKE128 and SHAKE256 as FIPS 202
 * defines them, in pure Nish.
 *
 * All four are one sponge (FIPS 202 §4) over the permutation Keccak-f[1600]
 * (Keccak-p[1600, 24], §3.3 and §3.4), and differ only in its rate and in
 * the domain bits their padding starts with (§6.1, §6.2). The hashes give a
 * fixed-length digest; the two extendable-output functions give as many
 * bytes as their caller asks for, which is what ML-KEM and ML-DSA draw their
 * matrices and noise from.
 *
 *     import { sha3_256, shake128, Shake128 } from "nish/crypto/sha3";
 *
 *     const digest: u8[] = sha3_256(message);
 *     const stream: u8[] = shake128(seed, 168);
 *
 *     const xof = new Shake128();
 *     xof.absorb(seed);
 *     xof.absorb(suffix);
 *     const block: u8[] = new Array<u8>(168);
 *     xof.squeezeInto(block, 0, 168);
 *     xof.squeezeInto(block, 0, 168); // the next 168 bytes of the same stream
 *
 * A squeeze in pieces gives the same bytes as one squeeze of their total
 * length: the output is one stream, read on from where the last call stopped.
 * A window outside the caller's array, or an `absorb` once squeezing has
 * begun, answers `false` and changes nothing, rather than panicking.
 *
 * The state is twenty-five `u64` lanes, whose arithmetic wraps by its type, so
 * the rotations are plain shifts with no masking and nothing imports
 * `nish:unsafe`. Nothing here branches or indexes on the message or the
 * state: the only branches are on lengths, positions and loop counters, which
 * a hash does not keep secret. Each read's index is proven in range by the
 * condition the loop or block it sits in runs under, so the permutation and
 * the block loads run with no bounds check.
 *
 * Every sponge is wiped when it is done with: a one-shot wipes its own before
 * it returns, and a stream's `reset` wipes it, with the volatile stores of
 * `nish:secret` that no optimizer may drop, so a secret a caller hashes (ML-KEM's
 * seed and shared secret) is not left in the state.
 *
 * Written from the specification, not ported from another implementation.
 */

import { wipe } from "nish:secret"

/** The length of a SHA3-256 digest in bytes (FIPS 202 §6.1, d = 256). */
export const SHA3_256_SIZE: i32 = 32

/** The length of a SHA3-512 digest in bytes (FIPS 202 §6.1, d = 512). */
export const SHA3_512_SIZE: i32 = 64

/** The rate of SHA3-256 and SHAKE256 in bytes: 1600 - 2 * 256 bits (§6.1, §6.2). */
const SHA3_RATE_256: i32 = 136

/** The rate of SHA3-512 in bytes: 1600 - 2 * 512 bits (§6.1). */
const SHA3_RATE_512: i32 = 72

/** The rate of SHAKE128 in bytes: 1600 - 2 * 128 bits (§6.2). */
const SHA3_RATE_128: i32 = 168

/**
 * The first padding byte of a SHA-3 hash: the suffix `01` of §6.1 and the
 * first 1 of pad10*1 (§5.1), bit-reversed into one byte as §B.2 lays it out.
 */
const SHA3_DOMAIN_HASH: i32 = 0x06

/**
 * The first padding byte of a SHAKE function: the suffix `1111` of §6.2 and
 * the first 1 of pad10*1, laid out as `SHA3_DOMAIN_HASH` is.
 */
const SHA3_DOMAIN_SHAKE: i32 = 0x1f

/**
 * RC[i_r] of FIPS 202 §3.2.5, the constant ι XORs into lane (0, 0) in round
 * `round`, as Algorithm 5's LFSR gives it. A constant outside 0 .. 23 is 0,
 * which no caller asks for. Bit 63 is written as a shift, which names the bit
 * where a 19-digit literal would hide it.
 */
const sha3RoundConstant = (round: i32): u64 => {
  switch (round) {
    case 0:
      return 0x1
    case 1:
      return 0x8082
    case 2:
      return (toU64(1) << 63) | 0x808a
    case 3:
      return (toU64(1) << 63) | 0x80008000
    case 4:
      return 0x808b
    case 5:
      return 0x80000001
    case 6:
      return (toU64(1) << 63) | 0x80008081
    case 7:
      return (toU64(1) << 63) | 0x8009
    case 8:
      return 0x8a
    case 9:
      return 0x88
    case 10:
      return 0x80008009
    case 11:
      return 0x8000000a
    case 12:
      return 0x8000808b
    case 13:
      return (toU64(1) << 63) | 0x8b
    case 14:
      return (toU64(1) << 63) | 0x8089
    case 15:
      return (toU64(1) << 63) | 0x8003
    case 16:
      return (toU64(1) << 63) | 0x8002
    case 17:
      return (toU64(1) << 63) | 0x80
    case 18:
      return 0x800a
    case 19:
      return (toU64(1) << 63) | 0x8000000a
    case 20:
      return (toU64(1) << 63) | 0x80008081
    case 21:
      return (toU64(1) << 63) | 0x8080
    case 22:
      return 0x80000001
    case 23:
      return (toU64(1) << 63) | 0x80008008
    default:
      return 0
  }
}

/**
 * Keccak-f[1600] of FIPS 202 §3.4, which is Keccak-p[1600, 24] (§3.3, Algorithm 7),
 * applied in place to the twenty-five lanes of `lanes`, lane (x, y) at index
 * x + 5y, each lane's bit z at bit z of its `u64` (§3.1.2, §B.1).
 *
 * The lanes are read into locals once, so the twenty-four rounds run in
 * registers, and the round body is written out: θ, then ρ and π together,
 * since π only renames the lane ρ rotated, then χ and ι. A function over the
 * array rather than a method, so that the one length test below proves every
 * index.
 */
const sha3Permute = (lanes: u64[]): void => {
  if (toI32(lanes.length) >= 25) {
    let a0: u64 = lanes[0]
    let a1: u64 = lanes[1]
    let a2: u64 = lanes[2]
    let a3: u64 = lanes[3]
    let a4: u64 = lanes[4]
    let a5: u64 = lanes[5]
    let a6: u64 = lanes[6]
    let a7: u64 = lanes[7]
    let a8: u64 = lanes[8]
    let a9: u64 = lanes[9]
    let a10: u64 = lanes[10]
    let a11: u64 = lanes[11]
    let a12: u64 = lanes[12]
    let a13: u64 = lanes[13]
    let a14: u64 = lanes[14]
    let a15: u64 = lanes[15]
    let a16: u64 = lanes[16]
    let a17: u64 = lanes[17]
    let a18: u64 = lanes[18]
    let a19: u64 = lanes[19]
    let a20: u64 = lanes[20]
    let a21: u64 = lanes[21]
    let a22: u64 = lanes[22]
    let a23: u64 = lanes[23]
    let a24: u64 = lanes[24]
    for (let round: i32 = 0; round < 24; round += 1) {
      // θ (§3.2.1): each column's parity, folded into its two neighbours.
      const c0: u64 = a0 ^ a5 ^ a10 ^ a15 ^ a20
      const c1: u64 = a1 ^ a6 ^ a11 ^ a16 ^ a21
      const c2: u64 = a2 ^ a7 ^ a12 ^ a17 ^ a22
      const c3: u64 = a3 ^ a8 ^ a13 ^ a18 ^ a23
      const c4: u64 = a4 ^ a9 ^ a14 ^ a19 ^ a24
      const d0: u64 = c4 ^ ((c1 << 1) | (c1 >>> 63))
      const d1: u64 = c0 ^ ((c2 << 1) | (c2 >>> 63))
      const d2: u64 = c1 ^ ((c3 << 1) | (c3 >>> 63))
      const d3: u64 = c2 ^ ((c4 << 1) | (c4 >>> 63))
      const d4: u64 = c3 ^ ((c0 << 1) | (c0 >>> 63))
      // ρ and π (§3.2.2, §3.2.3): each lane rotated by its offset and moved
      // to (y, 2x + 3y), written straight into the plane χ reads.
      const b0: u64 = a0 ^ d0
      const t5: u64 = a5 ^ d0
      const b16: u64 = (t5 << 36) | (t5 >>> 28)
      const t10: u64 = a10 ^ d0
      const b7: u64 = (t10 << 3) | (t10 >>> 61)
      const t15: u64 = a15 ^ d0
      const b23: u64 = (t15 << 41) | (t15 >>> 23)
      const t20: u64 = a20 ^ d0
      const b14: u64 = (t20 << 18) | (t20 >>> 46)
      const t1: u64 = a1 ^ d1
      const b10: u64 = (t1 << 1) | (t1 >>> 63)
      const t6: u64 = a6 ^ d1
      const b1: u64 = (t6 << 44) | (t6 >>> 20)
      const t11: u64 = a11 ^ d1
      const b17: u64 = (t11 << 10) | (t11 >>> 54)
      const t16: u64 = a16 ^ d1
      const b8: u64 = (t16 << 45) | (t16 >>> 19)
      const t21: u64 = a21 ^ d1
      const b24: u64 = (t21 << 2) | (t21 >>> 62)
      const t2: u64 = a2 ^ d2
      const b20: u64 = (t2 << 62) | (t2 >>> 2)
      const t7: u64 = a7 ^ d2
      const b11: u64 = (t7 << 6) | (t7 >>> 58)
      const t12: u64 = a12 ^ d2
      const b2: u64 = (t12 << 43) | (t12 >>> 21)
      const t17: u64 = a17 ^ d2
      const b18: u64 = (t17 << 15) | (t17 >>> 49)
      const t22: u64 = a22 ^ d2
      const b9: u64 = (t22 << 61) | (t22 >>> 3)
      const t3: u64 = a3 ^ d3
      const b5: u64 = (t3 << 28) | (t3 >>> 36)
      const t8: u64 = a8 ^ d3
      const b21: u64 = (t8 << 55) | (t8 >>> 9)
      const t13: u64 = a13 ^ d3
      const b12: u64 = (t13 << 25) | (t13 >>> 39)
      const t18: u64 = a18 ^ d3
      const b3: u64 = (t18 << 21) | (t18 >>> 43)
      const t23: u64 = a23 ^ d3
      const b19: u64 = (t23 << 56) | (t23 >>> 8)
      const t4: u64 = a4 ^ d4
      const b15: u64 = (t4 << 27) | (t4 >>> 37)
      const t9: u64 = a9 ^ d4
      const b6: u64 = (t9 << 20) | (t9 >>> 44)
      const t14: u64 = a14 ^ d4
      const b22: u64 = (t14 << 39) | (t14 >>> 25)
      const t19: u64 = a19 ^ d4
      const b13: u64 = (t19 << 8) | (t19 >>> 56)
      const t24: u64 = a24 ^ d4
      const b4: u64 = (t24 << 14) | (t24 >>> 50)
      // χ (§3.2.4) on each row, and ι (§3.2.5) on lane (0, 0).
      a0 = b0 ^ (~b1 & b2) ^ sha3RoundConstant(round)
      a1 = b1 ^ (~b2 & b3)
      a2 = b2 ^ (~b3 & b4)
      a3 = b3 ^ (~b4 & b0)
      a4 = b4 ^ (~b0 & b1)
      a5 = b5 ^ (~b6 & b7)
      a6 = b6 ^ (~b7 & b8)
      a7 = b7 ^ (~b8 & b9)
      a8 = b8 ^ (~b9 & b5)
      a9 = b9 ^ (~b5 & b6)
      a10 = b10 ^ (~b11 & b12)
      a11 = b11 ^ (~b12 & b13)
      a12 = b12 ^ (~b13 & b14)
      a13 = b13 ^ (~b14 & b10)
      a14 = b14 ^ (~b10 & b11)
      a15 = b15 ^ (~b16 & b17)
      a16 = b16 ^ (~b17 & b18)
      a17 = b17 ^ (~b18 & b19)
      a18 = b18 ^ (~b19 & b15)
      a19 = b19 ^ (~b15 & b16)
      a20 = b20 ^ (~b21 & b22)
      a21 = b21 ^ (~b22 & b23)
      a22 = b22 ^ (~b23 & b24)
      a23 = b23 ^ (~b24 & b20)
      a24 = b24 ^ (~b20 & b21)
    }
    lanes[0] = a0
    lanes[1] = a1
    lanes[2] = a2
    lanes[3] = a3
    lanes[4] = a4
    lanes[5] = a5
    lanes[6] = a6
    lanes[7] = a7
    lanes[8] = a8
    lanes[9] = a9
    lanes[10] = a10
    lanes[11] = a11
    lanes[12] = a12
    lanes[13] = a13
    lanes[14] = a14
    lanes[15] = a15
    lanes[16] = a16
    lanes[17] = a17
    lanes[18] = a18
    lanes[19] = a19
    lanes[20] = a20
    lanes[21] = a21
    lanes[22] = a22
    lanes[23] = a23
    lanes[24] = a24
  }
}

/**
 * XORs the `rate` bytes at `src[at .. at + rate)` into the first `rate / 8`
 * lanes, each eight bytes little-endian (§B.1), the first half of one step of
 * Algorithm 8's absorbing loop. `rate` is a multiple of 8. The loop's
 * condition is what proves each index in range; every caller passes a whole
 * block inside `src`, so every lane of the rate is reached.
 */
const sha3XorBlock = (lanes: u64[], src: u8[], at: i32, rate: i32): void => {
  const n: i32 = toI32(src.length)
  const count: i32 = rate >> 3
  let p: i32 = at
  for (let j: i32 = 0; j < count && j < toI32(lanes.length) && p >= 0 && p < n - 7; j += 1) {
    lanes[j] =
      lanes[j] ^
      (toU64(src[p]) |
        (toU64(src[p + 1]) << 8) |
        (toU64(src[p + 2]) << 16) |
        (toU64(src[p + 3]) << 24) |
        (toU64(src[p + 4]) << 32) |
        (toU64(src[p + 5]) << 40) |
        (toU64(src[p + 6]) << 48) |
        (toU64(src[p + 7]) << 56))
    p += 8
  }
}

/**
 * The sponge of FIPS 202 §4 over Keccak-f[1600], with its rate and its
 * domain byte fixed when it is made. It absorbs until the first squeeze, which
 * pads; from then on it only squeezes.
 */
class Sha3Sponge {
  /** The twenty-five lanes of the state, lane (x, y) at index x + 5y. */
  lanes: u64[]
  /**
   * One block, sized for the widest rate (168 bytes) so that no rate can
   * outgrow it; only its first `rate` bytes are used. While absorbing, its
   * first `fill` bytes are input not yet XORed into the state; while
   * squeezing, it is the rate part of the state as bytes, and its first
   * `fill` bytes have been given out.
   */
  block: u8[]
  /** The rate r of §4 in bytes: 168, 136 or 72. */
  rate: i32
  /** The first padding byte: `SHA3_DOMAIN_HASH` or `SHA3_DOMAIN_SHAKE`. */
  domain: u8
  /** How many bytes of `block` are in use, at most `rate`. */
  fill: i32 = 0
  /** Whether the input is padded and the sponge is squeezing. */
  squeezing: boolean = false

  /**
   * An empty sponge: the all-zero state of Algorithm 8, step 5.
   *
   * @param rate The rate in bytes, a multiple of 8 below 200.
   * @param domain The first padding byte.
   */
  constructor(rate: i32, domain: i32) {
    this.lanes = new Array<u64>(25)
    this.block = new Array<u8>(SHA3_RATE_128)
    this.rate = rate
    this.domain = toU8(domain)
  }
}

/**
 * Absorbs `data[off .. off + len)` into a sponge that is still absorbing, or
 * absorbs nothing and returns false when that window lies outside `data`.
 * Each loop's own condition still bounds its indices; the window check is
 * what makes them hold.
 */
const sha3Absorb = (s: Sha3Sponge, data: u8[], off: i32, len: i32): boolean => {
  const size: i32 = toI32(data.length)
  if (off < 0 || len < 0 || off > size || len > size - off) {
    return false
  }
  const lanes: u64[] = s.lanes
  const block: u8[] = s.block
  const room: i32 = toI32(block.length)
  // The rate is one of three constants below 256; the mask lets the prover
  // see that bound, so `size - rate` and `rate - 1` cannot overflow.
  const rate: i32 = s.rate & 0xff
  let at: i32 = off
  let left: i32 = len
  let fill: i32 = s.fill
  // Top up a partly filled block first, so that the loop below only ever
  // starts at a block boundary.
  if (fill > 0) {
    while (left > 0 && fill >= 0 && fill < rate && fill < room && at >= 0 && at < size) {
      block[fill] = data[at]
      fill += 1
      at += 1
      left -= 1
    }
    if (fill < rate) {
      s.fill = fill
      return true
    }
    sha3XorBlock(lanes, block, 0, rate)
    sha3Permute(lanes)
  }
  // Whole blocks are XORed straight out of the caller's buffer, with no copy
  // through `block`.
  // The prover bounds each value on its own, not one against another: so
  // `left >= 0` is stated beside `left >= rate` for `left - rate` to fit, and
  // `next` is summed in i64, at most 2^31 + 255, and checked against `size`
  // before it becomes an offset.
  while (left >= 0 && left >= rate && at >= 0 && at < size) {
    const next: i64 = toI64(at) + toI64(rate)
    if (next > toI64(size)) {
      break
    }
    sha3XorBlock(lanes, data, at, rate)
    sha3Permute(lanes)
    at = toI32(next)
    left -= rate
  }
  fill = 0
  while (fill < left && fill < room && at >= 0 && at < size) {
    block[fill] = data[at]
    fill += 1
    at += 1
  }
  s.fill = fill
  return true
}

/**
 * Absorbs all of `data` into a sponge that is still absorbing. An array of
 * up to 2^31 - 1 bytes goes through `sha3Absorb`. A longer one (possible
 * under `--number-mode f64`, where `toI32` of its length would saturate and
 * leave a prefix) is walked with a `number` offset instead, a byte at a time
 * through `block`, so it is absorbed whole.
 */
const sha3AbsorbWhole = (s: Sha3Sponge, data: u8[]): void => {
  const n: number = data.length
  if (n <= 2147483647) {
    // The window is the whole array, so it always lies inside it.
    const from: i32 = 0
    sha3Absorb(s, data, from, toI32(n))
    return
  }
  const lanes: u64[] = s.lanes
  const block: u8[] = s.block
  const room: i32 = toI32(block.length)
  // The rate is one of three constants below 256; the mask lets the prover
  // see that bound, so `size - rate` and `rate - 1` cannot overflow.
  const rate: i32 = s.rate & 0xff
  let fill: i32 = s.fill
  let off: number = 0
  while (true) {
    while (fill >= 0 && fill < rate && fill < room && off >= 0 && off < n) {
      block[fill] = data[off]
      fill += 1
      off += 1
    }
    if (fill < rate) {
      s.fill = fill
      return
    }
    sha3XorBlock(lanes, block, 0, rate)
    sha3Permute(lanes)
    fill = 0
  }
}

/**
 * Writes the rate part of the state into `block` as bytes, each lane
 * little-endian (§B.1): Trunc_r(S) of Algorithm 8, step 10, before it is
 * given out.
 */
const sha3Extract = (s: Sha3Sponge): void => {
  const lanes: u64[] = s.lanes
  const block: u8[] = s.block
  const room: i32 = toI32(block.length)
  const count: i32 = s.rate >> 3
  let p: i32 = 0
  for (let j: i32 = 0; j < count && j < toI32(lanes.length) && p >= 0 && p < room - 7; j += 1) {
    const lane: u64 = lanes[j]
    block[p] = toU8(lane)
    block[p + 1] = toU8(lane >>> 8)
    block[p + 2] = toU8(lane >>> 16)
    block[p + 3] = toU8(lane >>> 24)
    block[p + 4] = toU8(lane >>> 32)
    block[p + 5] = toU8(lane >>> 40)
    block[p + 6] = toU8(lane >>> 48)
    block[p + 7] = toU8(lane >>> 56)
    p += 8
  }
}

/**
 * Ends absorbing: pads the pending input with the domain bits and pad10*1
 * (§5.1, §B.2), so that the domain byte lands at `fill` and 0x80 at the
 * block's last byte (the same byte, 0x86 or 0x9f, when one byte is left),
 * absorbs that last block and readies the first output block. Does nothing
 * once squeezing.
 */
const sha3Finish = (s: Sha3Sponge): void => {
  if (s.squeezing) {
    return
  }
  s.squeezing = true
  const block: u8[] = s.block
  const room: i32 = toI32(block.length)
  // The rate is one of three constants below 256; the mask lets the prover
  // see that bound, so `size - rate` and `rate - 1` cannot overflow.
  const rate: i32 = s.rate & 0xff
  const fill: i32 = s.fill
  // `block` past `fill` holds the last block's bytes or the zeros of a fresh
  // sponge, so every zero is written rather than assumed.
  for (let i: i32 = fill; i >= 0 && i < rate && i < room; i += 1) {
    block[i] = 0
  }
  if (fill >= 0 && fill < room) {
    block[fill] = s.domain
  }
  const last: i32 = rate - 1
  if (last >= 0 && last < room) {
    block[last] = block[last] | 0x80
  }
  sha3XorBlock(s.lanes, block, 0, rate)
  sha3Permute(s.lanes)
  sha3Extract(s)
  s.fill = 0
}

/**
 * Writes the next `length` bytes of the sponge's output at
 * `out[at .. at + length)`, padding first if the sponge is still absorbing,
 * and permuting each time a block is used up (Algorithm 8, steps 8 to 10).
 * A window outside `out` writes nothing, leaves the sponge as it was and
 * returns false.
 */
const sha3Squeeze = (s: Sha3Sponge, out: u8[], at: i32, length: i32): boolean => {
  const size: i32 = toI32(out.length)
  if (at < 0 || length < 0 || at > size || length > size - at) {
    return false
  }
  sha3Finish(s)
  const block: u8[] = s.block
  const room: i32 = toI32(block.length)
  // The rate is one of three constants below 256; the mask lets the prover
  // see that bound, so `size - rate` and `rate - 1` cannot overflow.
  const rate: i32 = s.rate & 0xff
  let fill: i32 = s.fill
  let q: i32 = at
  let left: i32 = length
  while (left > 0 && q >= 0 && q < size) {
    if (fill >= rate) {
      sha3Permute(s.lanes)
      sha3Extract(s)
      fill = 0
    }
    while (left > 0 && fill >= 0 && fill < rate && fill < room && q >= 0 && q < size) {
      out[q] = block[fill]
      fill += 1
      q += 1
      left -= 1
    }
  }
  s.fill = fill
  return true
}

/**
 * Puts a sponge back to empty, absorbing again: every lane and block byte set
 * to zero by `wipe`, whose volatile stores no optimizer may drop, so the state
 * a secret passed through is wiped, not only cleared.
 */
const sha3Clear = (s: Sha3Sponge): void => {
  wipe(s.lanes)
  wipe(s.block)
  s.fill = 0
  s.squeezing = false
}

/**
 * The one-shot body of every export: absorbs `message` whole, squeezes
 * `length` bytes and wipes the sponge before it returns them.
 */
const sha3OneShot = (rate: i32, domain: i32, message: u8[], length: i32): u8[] => {
  if (length < 0) {
    return []
  }
  const sponge: Sha3Sponge = new Sha3Sponge(rate, domain)
  sha3AbsorbWhole(sponge, message)
  const out: u8[] = new Array<u8>(length)
  const from: i32 = 0
  sha3Squeeze(sponge, out, from, length)
  sha3Clear(sponge)
  return out
}

/**
 * The SHA3-256 digest of all of `message` (FIPS 202 §6.1), as a fresh
 * 32-byte array.
 *
 * An array longer than 2^31 - 1 bytes (possible under `--number-mode f64`)
 * is hashed whole, never cut to a prefix.
 *
 * @param message The whole message; it is read, not changed.
 * @returns A fresh 32-byte digest.
 */
// biome-ignore lint/style/useNamingConvention: FIPS 202's own name, SHA3-256
export const sha3_256 = (message: u8[]): u8[] =>
  sha3OneShot(SHA3_RATE_256, SHA3_DOMAIN_HASH, message, SHA3_256_SIZE)

/**
 * The SHA3-512 digest of all of `message` (FIPS 202 §6.1), as a fresh
 * 64-byte array.
 *
 * An array longer than 2^31 - 1 bytes (possible under `--number-mode f64`)
 * is hashed whole, never cut to a prefix.
 *
 * @param message The whole message; it is read, not changed.
 * @returns A fresh 64-byte digest.
 */
// biome-ignore lint/style/useNamingConvention: FIPS 202's own name, SHA3-512
export const sha3_512 = (message: u8[]): u8[] =>
  sha3OneShot(SHA3_RATE_512, SHA3_DOMAIN_HASH, message, SHA3_512_SIZE)

/**
 * The first `length` bytes of SHAKE128 of all of `message` (FIPS 202 §6.2),
 * in a fresh array. A longer `length` extends a shorter one's output: the
 * first `n` bytes never depend on how many follow.
 *
 * @param message The whole message; it is read, not changed.
 * @param length How many output bytes to give; a negative one gives none.
 * @returns A fresh array of `length` bytes, or an empty one for a negative `length`.
 */
export const shake128 = (message: u8[], length: i32): u8[] =>
  sha3OneShot(SHA3_RATE_128, SHA3_DOMAIN_SHAKE, message, length)

/**
 * The first `length` bytes of SHAKE256 of all of `message` (FIPS 202 §6.2),
 * in a fresh array. A longer `length` extends a shorter one's output: the
 * first `n` bytes never depend on how many follow.
 *
 * @param message The whole message; it is read, not changed.
 * @param length How many output bytes to give; a negative one gives none.
 * @returns A fresh array of `length` bytes, or an empty one for a negative `length`.
 */
export const shake256 = (message: u8[], length: i32): u8[] =>
  sha3OneShot(SHA3_RATE_256, SHA3_DOMAIN_SHAKE, message, length)

/**
 * SHAKE128 (FIPS 202 §6.2) as a stream: `absorb` the message in as many
 * parts as it arrives in, then `squeezeInto` as many output bytes as wanted,
 * in as many calls as wanted. The output is one stream, so squeezing 10 bytes
 * and then 20 gives the same 30 bytes as squeezing 30 at once.
 */
export class Shake128 {
  /** The sponge, rate 168 bytes. */
  private sponge: Sha3Sponge

  /** An empty SHAKE128 stream, absorbing. */
  constructor() {
    this.sponge = new Sha3Sponge(SHA3_RATE_128, SHA3_DOMAIN_SHAKE)
  }

  /**
   * Absorbs all of `data` as the next part of the message. Once squeezing
   * has begun the message is padded and closed, so this answers `false` and
   * absorbs nothing; `reset` starts a new message.
   *
   * @param data The next part of the message; it is read, not kept.
   * @returns `true` once `data` is absorbed; `false`, absorbing nothing, once squeezing has begun.
   */
  absorb(data: u8[]): boolean {
    if (this.sponge.squeezing) {
      return false
    }
    sha3AbsorbWhole(this.sponge, data)
    return true
  }

  /**
   * Writes the next `length` bytes of the output stream at
   * `out[at .. at + length)`. The first call ends the message. A window
   * outside `out` answers `false`, writes nothing and leaves the stream where
   * it was, rather than writing the part that fits.
   *
   * @param out The caller's array the output is written into.
   * @param at Where the output starts in `out`.
   * @param length How many bytes to write; 0 writes none.
   * @returns `true` once the bytes are written; `false`, with `out` and the stream untouched, when the window lies outside `out`.
   */
  squeezeInto(out: u8[], at: i32, length: i32): boolean {
    return sha3Squeeze(this.sponge, out, at, length)
  }

  /**
   * Starts a new, empty message: the state is wiped with volatile stores, and
   * the stream absorbs again.
   */
  reset(): void {
    sha3Clear(this.sponge)
  }
}

/**
 * SHAKE256 (FIPS 202 §6.2) as a stream: `absorb` the message in as many
 * parts as it arrives in, then `squeezeInto` as many output bytes as wanted,
 * in as many calls as wanted. The output is one stream, so squeezing 10 bytes
 * and then 20 gives the same 30 bytes as squeezing 30 at once.
 */
export class Shake256 {
  /** The sponge, rate 136 bytes. */
  private sponge: Sha3Sponge

  /** An empty SHAKE256 stream, absorbing. */
  constructor() {
    this.sponge = new Sha3Sponge(SHA3_RATE_256, SHA3_DOMAIN_SHAKE)
  }

  /**
   * Absorbs all of `data` as the next part of the message. Once squeezing
   * has begun the message is padded and closed, so this answers `false` and
   * absorbs nothing; `reset` starts a new message.
   *
   * @param data The next part of the message; it is read, not kept.
   * @returns `true` once `data` is absorbed; `false`, absorbing nothing, once squeezing has begun.
   */
  absorb(data: u8[]): boolean {
    if (this.sponge.squeezing) {
      return false
    }
    sha3AbsorbWhole(this.sponge, data)
    return true
  }

  /**
   * Writes the next `length` bytes of the output stream at
   * `out[at .. at + length)`. The first call ends the message. A window
   * outside `out` answers `false`, writes nothing and leaves the stream where
   * it was, rather than writing the part that fits.
   *
   * @param out The caller's array the output is written into.
   * @param at Where the output starts in `out`.
   * @param length How many bytes to write; 0 writes none.
   * @returns `true` once the bytes are written; `false`, with `out` and the stream untouched, when the window lies outside `out`.
   */
  squeezeInto(out: u8[], at: i32, length: i32): boolean {
    return sha3Squeeze(this.sponge, out, at, length)
  }

  /**
   * Starts a new, empty message: the state is wiped with volatile stores, and
   * the stream absorbs again.
   */
  reset(): void {
    sha3Clear(this.sponge)
  }
}
