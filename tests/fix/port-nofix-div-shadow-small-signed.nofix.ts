// A parameter named `toI8` and one named `toI16` get the module no review edit
// for an `i8` or an `i16` quotient, even in a function that declares neither.
const scale = (toI8: i8, toI16: i16): i32 => toI32(toI8) + toI32(toI16)

const byte = (a: i8, b: i8): i8 => a / b
const half = (a: i16, b: i16): i16 => a / b

export const main = (): i32 => {
  console.log(`${byte(17, 4)} ${half(300, 7)} ${scale(2, 3)}`)
  return 0
}
