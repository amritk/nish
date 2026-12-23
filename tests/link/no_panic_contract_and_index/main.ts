// Every call sits behind the comparison its callee opens with. That is all
// `need` may panic at, so its call is accepted. Two are still refused (NL2458):
// `needAt` also indexes, and `needValue` is passed as a value in its own
// module, so its check is no caller contract.
import { need, needAt, needValue } from "pkg_need"

export const main = (): i32 => {
  const xs: i32[] = [4, 5]
  const n = parseInt("1")
  if (n < 0) {
    return 1
  }
  console.log(need(n))
  console.log(needValue(n))
  return needAt(n, xs, n)
}
