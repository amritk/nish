// An import of a removed `…Result` name from `nish:fs` is refused by name,
// and the message names the call that replaces it and its answer.
import { fileOpen, fileOpenResult } from "nish:fs"

export const main = (): i32 => {
  console.log(fileOpen("x").isOk() ? "a" : "b")
  return 0
}
