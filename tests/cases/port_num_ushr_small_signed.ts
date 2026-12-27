// WP33 NL8008 at i8 and i16: `>>>` shifts the 8 or 16 bits here, where
// TypeScript shifts the 32 that the sign fills. So a count that clears the
// sign bit is reported too: -1 >>> 1 is 127 at i8 and 2147483647 there.
export const main = (): i32 => {
  const byte: i8 = toI8(-1)
  const half: i16 = toI16(-2)
  const same: i8 = byte >>> 0
  const less: i8 = byte >>> 1
  let y: i16 = half
  y >>>= 4
  console.log(`${same} ${less} ${y}`)
  return 0
}
