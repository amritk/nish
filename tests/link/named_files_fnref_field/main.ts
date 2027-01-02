// The program of `fnref_host_export_hint_field` with no second file named: the
// export that hands `Engine`'s field to a caller is `format.ts`'s, which no host
// is offered, so the field may hold a function.
import { format } from "./format"

export const run = (n: i32): i32 => format(n)

export const main = (): i32 => {
  console.log(run(4))
  return 0
}
