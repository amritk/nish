// `i8` and `i16` are signed integers of their own width. Their arithmetic is
// checked at that width (`llvm.sadd.with.overflow.i8`), as `i32`'s is, where
// `u8` and `u16` wrap by their type. Shifts, comparisons and conversions
// carry the sign: `>>` is `ashr`, `<` is `icmp slt`, widening is `sext`.
export const add = (a: i8, b: i8): i8 => a + b
export const mul = (a: i16, b: i16): i16 => a * b
export const quotient = (a: i8, b: i8): i8 => toI8(a / b)
export const shiftRight = (a: i16, n: i16): i16 => a >> n
export const below = (a: i8, b: i8): boolean => a < b
export const widen = (a: i8): i32 => toI32(a)
export const narrow = (a: i32): i8 => toI8(a)
export const saturate = (a: f64): i16 => toI16(a)

export const main = (): void => {
  console.log(add(100, 27))
  console.log(add(-100, -28))
  console.log(mul(-181, 181))
  console.log(quotient(-128, 3))
  console.log(shiftRight(-32768, 3))
  console.log(below(-1, 1))
  console.log(widen(-128))
  console.log(narrow(200))
  console.log(saturate(toF64(1000000)))
  console.log(saturate(toF64(-1000000)))
  let i: i8 = 126
  i++
  console.log(i)
  console.log(-i)
  console.log(`${i ^ -1} ${~i} ${i & 15} ${Math.min(i, -3)} ${Math.abs(add(-100, 1))}`)
}
