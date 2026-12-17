// The lane-wise byte search of std/bytes.ts under an instruction count: `n`
// rounds over 64 KiB of generated NDJSON-shaped lines that each find every
// newline with indexOfByte, every comma inside each line, and once a byte the
// text never holds across the whole buffer. It reaches the sixteen-byte lane
// loop, the first-match lane and the scalar tail, so a change to any of them
// shows here as a count that holds or falls. It prints a sum of the indices
// it found.
import { indexOfByte } from "nish/bytes"

/** The bytes of text each round searches. */
const TEXT_BYTES: i32 = 65536

/**
 * `n` bytes of lines like `{"id":12,"tag":"abc","v":[1,2,3]}`, of 20 to 140
 * bytes each, picked by a 32-bit LCG and ended by "\n".
 */
const text = (n: i32): u8[] => {
  const out: u8[] = new Array<u8>(n)
  let x: u32 = toU32(20261216)
  let i: i32 = 0
  while (i < n) {
    x = x * toU32(1103515245) + toU32(12345)
    const fields: i32 = 1 + toI32((x >>> 16) % toU32(12))
    let f: i32 = 0
    while (f < fields && i < n) {
      x = x * toU32(1103515245) + toU32(12345)
      const width: i32 = 3 + toI32((x >>> 16) % toU32(9))
      let k: i32 = 0
      while (k < width && i < n) {
        out[i] = toU8(97 + ((k * 7 + f) % 26))
        i += 1
        k += 1
      }
      if (i < n) {
        out[i] = 44
        i += 1
      }
      f += 1
    }
    if (i < n) {
      out[i] = 10
      i += 1
    }
  }
  return out
}

export const main = (): i32 => {
  const n: i32 = 400 // bench:n
  const buf: u8[] = text(TEXT_BYTES)
  const len: i32 = buf.length
  let sum: i64 = 0
  for (let round: i32 = 0; round < n; round++) {
    let at: i32 = 0
    while (at < len) {
      const nl: i32 = indexOfByte(buf, 10, at, len)
      const end: i32 = nl < 0 ? len : nl
      let c: i32 = indexOfByte(buf, 44, at, end)
      while (c >= 0) {
        sum += toI64(c - at)
        c = indexOfByte(buf, 44, c + 1, end)
      }
      sum += toI64(end)
      at = end + 1
    }
    sum += toI64(indexOfByte(buf, 0, round % 16, len))
  }
  console.log(`${sum}`)
  return 0
}
