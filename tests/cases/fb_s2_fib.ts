// bench/fib.ts as the suite builds it: `fib(n - 2)` is the accumulator
// loop's back edge and `fib(n - 1)` stays a call (src/features/accumulate/emit.ts).
// The loop carries the sum's headroom below MAX and tests each step's
// borrow in its header, ahead of the n < 2 test, so a sum that stays in
// range never leaves the loop for the checked replay in rec.call.
const fib = (n: number): number => {
  if (n < 2) {
    return n
  }
  return fib(n - 1) + fib(n - 2)
}

export const main = (): number => {
  console.log(`${fib(0)} ${fib(1)} ${fib(2)} ${fib(3)} ${fib(10)} ${fib(30)}`)
  return 0
}
