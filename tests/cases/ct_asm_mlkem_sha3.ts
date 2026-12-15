// PQ S3: `nish/crypto/sha3`'s Keccak core under the assembly check in
// tests/run.js (SHA3-2 in docs/security/crypto-sha3.md). ML-KEM passes its seed
// and its shared secret through SHA3 and SHAKE, so the permutation and the
// absorb step read secret lanes and bytes. The round body is straight-line; the
// loops branch on public counters and lengths only, which `loops` allows, and
// the round constant is chosen by the public round number.
//
// A golden case compiles to one module and so cannot import the library, so
// every function below but the last is a copy of the one of the same name in
// std/crypto/sha3.ts, comments aside; tests/run.js compares each copy with the
// module's text, so an edit to one and not the other fails there.
// `sha3XorBlockBranching` is the absorb the module does not write: it skips a
// zero byte, so it branches on the message, and the check must refuse it.
// ct-check: sha3Permute secret=contents loops
// ct-check: sha3XorBlock secret=contents loops
// ct-check: sha3XorBlockBranching secret=contents loops expect=branch

export const sha3RoundConstant = (round: i32): u64 => {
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

export const sha3Permute = (lanes: u64[]): void => {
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

export const sha3XorBlock = (lanes: u64[], src: u8[], at: i32, rate: i32): void => {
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

export const sha3XorBlockBranching = (lanes: u64[], src: u8[], at: i32, rate: i32): void => {
  const n: i32 = toI32(src.length)
  const count: i32 = rate >> 3
  let p: i32 = at
  for (let j: i32 = 0; j < count && j < toI32(lanes.length) && p >= 0 && p < n - 7; j += 1) {
    if (src[p] !== 0) {
      lanes[j] = lanes[j] ^ toU64(src[p])
    }
    p += 8
  }
}
