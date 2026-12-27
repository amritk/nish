// The template called by its own name keeps the method's rule.
import { reduce } from "nish/array"

export const main = (): number => {
  const xs: string[] = ["a", "b"]
  const empty = ""
  console.log(reduce(xs, (out, x) => out + x, empty))
  return 0
}
