// Not named on the command line.
type Step = (n: i32) => i32

const inc = (n: i32): i32 => n ^ 1

export interface Engine {
  step: Step
}

export interface Pair {
  engine: Engine
}

/** A dead end for a host: it takes and gives numbers only. */
export const stepOf = (n: i32): i32 => inc(n)
