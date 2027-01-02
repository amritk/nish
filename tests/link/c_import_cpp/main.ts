// WP99 S12: an entry whose `lang` is "c++". The build writes the shim beside
// the module, compiles it and links it with the package's own C++.
import { area, side } from "c:shapes"
import { show } from "./show"

const shown = (answer: Result<i32, string>): string => (answer.isErr() ? answer.error : `${answer.value}`)

export const main = (): i32 => {
  show(shown(area(6, 2)))
  show(shown(side(9)))
  show(shown(side(-1)))
  return 0
}
