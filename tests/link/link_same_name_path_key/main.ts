// The root grants a nested package its C source by the path of its directory
// under `node_modules`.
import { sum } from "pkg_app"

export const main = (): i32 => {
  console.log(sum(6, 7))
  return 0
}
