// Module constants at `i8` and `i16` fold as the running operations answer: a
// float saturates, a wider integer keeps its low bits, and `~`, `>>`, `>>>`
// and `<<` stay in the 8 or 16 bits.
const FLOAT: f64 = 1000.0
const FAR: f64 = -100000.0
const WIDE: i32 = 40000
const BYTE_MAX: i8 = toI8(FLOAT)
const BYTE_MIN: i8 = toI8(-FLOAT)
const SHORT_MIN: i16 = toI16(FAR)
const SHORT_LOW: i16 = toI16(WIDE)
const BYTE_LOW: i8 = toI8(WIDE + 200)
const LOWEST: i8 = -127 - 1
const FLIPPED: i8 = ~LOWEST
const HALVED: i8 = LOWEST >> 1
const SHIFTED: i8 = LOWEST >>> 1
const RAISED: i16 = SHORT_LOW << 1
const TOTAL: i16 = SHORT_LOW + 1

export const main = (): i32 => {
  console.log(`${BYTE_MAX} ${BYTE_MIN} ${SHORT_MIN} ${SHORT_LOW} ${BYTE_LOW}`)
  console.log(`${LOWEST} ${FLIPPED} ${HALVED} ${SHIFTED} ${RAISED} ${TOTAL}`)
  return 0
}
