import { Point as From } from "./shapes"

export const start = (x: i32): From => {
  const p = new From()
  p.x = x
  return p
}

export const total = (p: From): i32 => p.sum()
