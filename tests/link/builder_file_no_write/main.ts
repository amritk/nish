// `tests/cases/file_create_denied_builder.ts` as a closed program: under
// `--deny fs.write`, `nish:string` reaches no file of its own accord.
import { builder } from "nish:string"
import { greet } from "./greeting"

export const main = (): i32 => {
  const out = builder()
  greet(out)
  console.log(out.toString())
  return 0
}
