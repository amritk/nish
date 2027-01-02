// A header describes `quarter`, so its `Result` has the ABI a C host reads.
// `half` is not described: both modules must agree on that, or one returns by
// value what the other reads through a pointer.
import { half } from "./util"

export const quarter = (n: i32): Result<i32, i32> => {
  const first = half(n)
  return first.isOk() ? half(first.value) : first
}

const shown = (n: i32): string => {
  const r = quarter(n)
  return r.isOk() ? `ok ${r.value}` : `err ${r.error}`
}

export const main = (): i32 => {
  console.log(shown(12))
  console.log(shown(6))
  console.log(shown(5))
  return 0
}
