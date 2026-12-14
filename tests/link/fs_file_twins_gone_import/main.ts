// An import of a removed file twin from `nish:fs` is refused by name, and
// the message names the form that replaces it.
import { readBytesSync, writeFileBytesSync } from "nish:fs"

export const main = (): i32 => {
  console.log(readBytesSync("x").isOk() ? "a" : "b")
  return 0
}
