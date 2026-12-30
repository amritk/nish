// The module whose export hands `Pair`, and through it `Engine`, to a host.
import { Pair, stepOf } from "./engine"

export const useEngine = (p: Pair, n: i32): i32 => p.engine.step(n)

export const format = (n: i32): i32 => {
  const p: Pair = { engine: { step: (x: i32): i32 => x ^ 2 } }
  return useEngine(p, stepOf(n))
}
