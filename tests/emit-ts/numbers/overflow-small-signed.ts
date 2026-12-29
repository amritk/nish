// An i8 and an i16 operation that stays in range answers under Node as it does
// natively, and the i8 negation that leaves its type panics with the same
// message, exit 1, and nothing printed after it.
const add = (a: i16, b: i16): i16 => a + b
const less = (a: i8, b: i8): i8 => a - b
const times = (a: i8, b: i8): i8 => a * b
const flip = (a: i8): i8 => -a

export const main = (): i32 => {
  console.log(`${add(32766, 1)} ${less(-127, 1)} ${times(-64, 2)} ${flip(127)}`)
  console.log(flip(-128))
  console.log("unreachable")
  return 0
}
