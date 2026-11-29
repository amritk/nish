// `caller_contract_misuse` under `--deny-misuse` (`args`): the `misuse` site of
// a call into a caller contract spelled with `misuse` is refused at the call,
// and the diagnostic quotes the test the caller did not prove false.
import { misuse } from "nish:panic"

const sum = (xs: i32[], start: i32, end: i32): i32 => {
  if (start < 0 || end < start || end > toI32(xs.length)) {
    misuse("sum: the range is outside the array")
  }
  return end - start
}

const pick = (xs: i32[], end: i32): i32 => sum(xs, 1, end)

export const main = (): i32 => pick([1, 2, 3, 4], 9)
