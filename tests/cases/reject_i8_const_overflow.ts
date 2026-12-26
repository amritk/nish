// A constant whose `i8` arithmetic leaves the type is refused, as an `i32`'s
// is: the `add` it stands for would panic.
const MAX: i8 = 127
const OVER: i8 = MAX + 1

export const main = (): i32 => {
  console.log(OVER)
  return 0
}
