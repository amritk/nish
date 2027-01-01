// A literal typed as a write handle would own a descriptor the program never
// opened, as `new` would.
import { FileWriter } from "nish:fs"

const forge = (fd: i32): FileWriter => ({ fd })

export const main = (): i32 => {
  using _file = forge(1)
  return 0
}
