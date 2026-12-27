// A function value has no `null` to answer "none" with, and no `Result` holds one.
type Step = (x: i32) => i32

const next = (x: i32): i32 => x + 1

export const main = (): i32 => {
  const steps: Step[] = [next]
  const step = steps.find((s) => s(1) === 2)
  return step === undefined ? 1 : 0
}
