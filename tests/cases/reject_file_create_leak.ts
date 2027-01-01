// A write handle that no `using` holds would leave its descriptor open.
import { fileCreate } from "nish:fs"

export const main = (): i32 => {
  const file = fileCreate("build/test/never.txt").expect("open")
  return 0
}
