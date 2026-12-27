// The start value of `reduce` takes the element type when it is a literal, in
// parentheses or not, and is the answer over an empty array.
const total = (xs: f64[]): f64 => xs.reduce((sum, x) => sum + x, (0))

const wide = (xs: i64[]): i64 => xs.reduce((sum, x) => (x > sum ? x : sum), ((0)))

const generic = <T>(xs: T[]): string => `${xs.reduce((a, x) => (a > 0 ? a : x), (0))}`

export const main = (): i32 => {
  const parts: f64[] = [1.5, 2.25]
  const none: f64[] = []
  const big: i64[] = [5000000000, 7]
  console.log(`${total(parts)} ${total(none)}`)
  console.log(`${wide(big)}`)
  console.log(`${generic(parts)} ${generic(none)}`)
  return 0
}
