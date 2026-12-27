import { make, sum } from "./lib"

export const main = (): i32 => {
  const p = make()
  p.y = 35
  console.log(p.x | p.y)
  console.log(sum(p))
  return 0
}
