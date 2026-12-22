// The side bench/std-bytes-equal-compare.ts compares against: the same
// keyword match and word ordering over the same 64 KiB of words, through
// cmpLoop below, a byte-at-a-time loop this bench wrote with the range tests
// equalBytes and compareBytes make (its 0 stands in for equalBytes' true).
// It prints the same line.

/** Whether both windows lie inside their arrays, as std/bytes tests them. */
const inside = (a: u8[], aFrom: i32, b: readonly u8[], bFrom: i32, count: i32): boolean =>
  count >= 0 && aFrom >= 0 && bFrom >= 0 && aFrom <= a.length - count && bFrom <= b.length - count

/** Orders the two windows a byte at a time; 2 for a range outside. */
const cmpLoop = (a: u8[], aFrom: i32, b: readonly u8[], bFrom: i32, count: i32): i32 => {
  if (!inside(a, aFrom, b, bFrom, count)) {
    return 2
  }
  for (let i: i32 = 0; i < count; i++) {
    const x: u8 = a[aFrom + i]
    const y: u8 = b[bFrom + i]
    if (x !== y) {
      return x < y ? -1 : 1
    }
  }
  return 0
}

/** The bytes of text each round searches. */
const TEXT_BYTES: i32 = 65536

/** Eight keywords, packed end to end. */
const KEYWORDS: readonly u8[] = [
  108,
  101,
  116, // let
  99,
  111,
  110,
  115,
  116, // const
  102,
  117,
  110,
  99,
  116,
  105,
  111,
  110, // function
  114,
  101,
  116,
  117,
  114,
  110, // return
  105,
  110,
  116,
  101,
  114,
  102,
  97,
  99,
  101, // interface
  105,
  109,
  112,
  108,
  101,
  109,
  101,
  110,
  116,
  115, // implements
  101,
  120,
  116,
  101,
  110,
  100,
  115, // extends
  97,
  98,
  115,
  116,
  114,
  97,
  99,
  116,
  95,
  99,
  108,
  97,
  115,
  115,
  95,
  109,
  101,
  116,
  104,
  111,
  100, // abstract_class_method
]

/** Where each keyword starts in KEYWORDS, and one past the last. */
const STARTS: readonly i32[] = [0, 3, 8, 16, 22, 31, 41, 48, 69]

/**
 * `n` bytes of words separated by one space: a keyword one time in four, and
 * otherwise 2 to 24 lowercase letters picked by a 32-bit LCG.
 */
const text = (n: i32): u8[] => {
  const out: u8[] = new Array<u8>(n)
  let x: u32 = toU32(20261221)
  let i: i32 = 0
  while (i < n) {
    x = x * toU32(1103515245) + toU32(12345)
    const pick: i32 = toI32((x >>> 16) % toU32(32))
    if (pick < 8) {
      let k: i32 = STARTS[pick]
      const end: i32 = STARTS[pick + 1]
      while (k < end && i < n) {
        out[i] = KEYWORDS[k]
        i += 1
        k += 1
      }
    } else {
      const width: i32 = 2 + toI32((x >>> 8) % toU32(23))
      let k: i32 = 0
      while (k < width && i < n) {
        out[i] = toU8(97 + ((k * 7 + pick) % 26))
        i += 1
        k += 1
      }
    }
    if (i < n) {
      out[i] = 32
      i += 1
    }
  }
  return out
}

export const main = (): i32 => {
  const n: i32 = 200 // bench:n
  const buf: u8[] = text(TEXT_BYTES)
  const len: i32 = buf.length
  let found: i64 = 0
  let orders: i64 = 0
  for (let round: i32 = 0; round < n; round++) {
    let at: i32 = 0
    let prev: i32 = 0
    let prevLen: i32 = 0
    while (at < len) {
      let end: i32 = at
      while (end < len && buf[end] !== 32) {
        end += 1
      }
      const width: i32 = end - at
      for (let k: i32 = 0; k < 8; k++) {
        const from: i32 = STARTS[k]
        if (STARTS[k + 1] - from === width && cmpLoop(buf, at, KEYWORDS, from, width) === 0) {
          found += 1
          break
        }
      }
      const shorter: i32 = width < prevLen ? width : prevLen
      const order: i32 = cmpLoop(buf, at, buf, prev, shorter)
      if (order !== 2) {
        orders += toI64(order)
      }
      prev = at
      prevLen = width
      at = end + 1
    }
  }
  console.log(`${found} ${orders}`)
  return 0
}
