// fib's sum with its leaves scaled by `k`: fib(n, k) is k times the n-th
// Fibonacci number, and its overflow check must panic where the recursion
// would, though the loop adds in another order and carries headroom, not the
// sum (src/features/accumulate/emit.ts). With no argument every sum stays in range,
// one of them exactly MAX and one exactly MIN, and the answers print
// (fb_s2_fib_overflow.out). With a case number the case runs first and must
// panic with "attempt to add with overflow", exit 1 and print nothing;
// tests/run.js runs each against the program built with --no-elision:
//   0  34 * 63161284 passes MAX at the outermost add only, which the loop
//      makes last, at the n = 1 leaf
//   1  34 * 65075263 passes MAX at the outermost add, and the loop's sum
//      passes it a step before the leaf, at 33 * k: only the borrow sees
//      that one, for wrapped, the leaf's add would bring the sum back in
//      range and print a wrong answer
//   2  the same below MIN, with k = -65075263
//   3  k = MAX: MAX + 0 fits at n = 2, and n = 3 adds MAX + MAX at its
//      deepest add, the first step of the loop
const MAX: i32 = 2147483647

const fib = (n: i32, k: i32): i32 => {
  if (n < 2) {
    return n * k
  }
  return fib(n - 1, k) + fib(n - 2, k)
}

export const main = (): i32 => {
  const pick: i32 = process.argv.length > 1 ? parseInt(process.argv[1]) : -1
  if (pick === 0) {
    console.log(`${fib(9, 63161284)}`)
  }
  if (pick === 1) {
    console.log(`${fib(9, 65075263)}`)
  }
  if (pick === 2) {
    console.log(`${fib(9, -65075263)}`)
  }
  if (pick === 3) {
    console.log(`${fib(3, MAX)}`)
  }
  // 21 * 102261126 is MAX - 1, 34 * -63161283 is MIN + 26, fib(2, MAX) is
  // MAX, and 1 * MIN + 0 * MIN is MIN.
  console.log(`${fib(8, 102261126)} ${fib(9, -63161283)} ${fib(2, MAX)} ${fib(2, -MAX - 1)}`)
  return 0
}
