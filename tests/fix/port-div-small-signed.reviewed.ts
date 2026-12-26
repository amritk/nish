// NL8006's review at `i8` and `i16`: `toI8` and `toI16`, each the identity on
// its type.
const byte = (a: i8, b: i8): i8 => toI8(a / b)
const half = (a: i16, b: i16): i16 => toI16(a / b)

export const main = (): i32 => {
  console.log(`${byte(-100, 7)} ${half(-30000, 7)}`)
  return 0
}
