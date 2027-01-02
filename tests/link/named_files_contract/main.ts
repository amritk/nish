// `positive`'s only caller proves its guard, so the guard is a contract and the
// program builds without `--allow-panics`.
import { positive } from "./helper"

export const main = (): i32 => {
  const n = parseInt("1")
  if (n < 0) {
    return 1
  }
  console.log(positive(n))
  return 0
}
