// The classes the entry hands out, and an export here that reaches one as well.
type Step = (n: i32) => i32

export interface Engine {
  step: Step
}

export interface Pair {
  engine: Engine
}

export const helper = (e: Engine, n: i32): i32 => e.step(n)
