// `tests/cases/file_create_denied_builder.ts` as a closed program: under
// `--deny fs.write`, `nish:string` reaches no file of its own accord.
import { builder } from "nish:string"

export const main = (): i32 => {
  const out = builder()
  out.append("no file")
  console.log(out.toString())
  return 0
}
