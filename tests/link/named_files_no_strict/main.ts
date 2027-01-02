// `--no-strict-exports` offers a host every export of the program, named file
// or not, under its own name.
import { Counter, twice } from "./util"

export const quad = (n: f64): f64 => twice(twice(n))

export const main = (): i32 => {
  const counter = new Counter(1)
  console.log(quad(3))
  console.log(counter.add(quad(1)))
  return 0
}
