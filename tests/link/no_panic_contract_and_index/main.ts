// Both calls sit behind the comparison their callee opens with. That is all
// `need` may panic at, so its call is accepted; `needAt` also indexes, so its
// call is still refused (NL2458), for the index.
import { need, needAt } from "pkg_need"

export const main = (): i32 => {
  const xs: i32[] = [4, 5]
  const n = parseInt("1")
  if (n < 0) {
    return 1
  }
  console.log(need(n))
  return needAt(n, xs, n)
}
