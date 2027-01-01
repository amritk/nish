// A `scope()` task that makes a builder, one call down.
import { builder } from "nish:string"
import { scope } from "nish/threads"

const width = (x: i32): i32 => {
  const b = builder()
  b.append("abc")
  return b.length > x ? 1 : 0
}

const task = (x: i32): i32 => width(x)

export const main = (): i32 => {
  const out: i32[] = [0]
  {
    using s = scope()
    s.spawn(task, 2, out, 0)
  }
  return out[0]
}
