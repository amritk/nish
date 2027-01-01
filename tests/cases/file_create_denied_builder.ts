// A program that only builds text is granted nothing by `nish:string`, though
// that module also holds the close and the writes of a `FileWriter`. This is the
// open build, in which every function of the module is emitted: `tests/link/`
// `builder_file_no_write` is the same program as a closed one.
import { builder } from "nish:string"

export const main = (): i32 => {
  const out = builder()
  out.append("no file")
  console.log(out.toString())
  return 0
}
