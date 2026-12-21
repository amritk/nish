// The rotated accumulator loop at its edges (src/features/accumulate/emit.ts):
// entry runs a copy of the n < 2 test and leaves for the base with the
// incoming values, and the latch runs the original. Each print is one exit:
// a negative and the bases 0 and 1 leave from entry's guard, n = 2 from the
// latch after one step, and 1073741823 * fib(3) is MAX - 1 after two. MAX
// and MIN pass through the guard's base with an empty sum. With argument 0,
// 1073741824 * fib(3) passes MAX at the latch's base, and the program must
// panic with "attempt to add with overflow", exit 1 and print nothing, as
// its --no-elision build does (tests/run.js).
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
    console.log(`${fib(3, 1073741824)}`)
  }
  console.log(`${fib(-7, 1)} ${fib(0, MAX)} ${fib(1, MAX)} ${fib(1, -MAX - 1)}`)
  console.log(`${fib(2, MAX)} ${fib(2, -MAX - 1)} ${fib(3, 1073741823)} ${fib(3, -1073741824)}`)
  return 0
}
