// A module owes a layout to every struct its imports reach, and a function
// reference reaches its parameters and its result: `Point` is never named here,
// and its fields are read all the same.
import { mover } from "./shapes"

export const main = (): i32 => {
  const place = mover().place
  const point = place(4)
  console.log(`${point.x},${point.y}`)
  return 0
}
