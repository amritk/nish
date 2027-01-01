import { Point as To } from "./shapes"

export const moved = (p: To, y: i32): To => {
  p.y = y
  return p
}
