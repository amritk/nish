// The elements are functions: each is handed to the callback, which calls it.
type Step = (x: i32) => i32

const next = (x: i32): i32 => x + 1
const double = (x: i32): i32 => x * 2

export const main = (): i32 => {
  const steps: Step[] = [next, double, next]
  console.log(`${steps.reduce((acc, step) => step(acc), 3)}`)
  return 0
}
