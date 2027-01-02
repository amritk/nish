// A header opens the build to a C host, which sees the exports of the files the
// command names: `quad` keeps its name, and `util.ts`'s exports are hidden
// symbols no C name can spell.
import { Counter, twice } from "./util"

export const quad = (n: f64): f64 => twice(twice(n))

export const main = (): i32 => {
  const counter = new Counter(1)
  console.log(quad(3))
  console.log(counter.add(quad(1)))
  return 0
}
