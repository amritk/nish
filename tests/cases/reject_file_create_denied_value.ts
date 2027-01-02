// `fileCreate` held in a local opens a file when the local is called, so the
// call is the same reach as one that names it.
import { fileCreate } from "nish:fs"

const touch = (path: string): Result<void, i32> => {
  const open = fileCreate
  using _file = open(path).orReturn()
  return Ok()
}

export const main = (): i32 => (touch("build/denied.txt").ok ? 0 : 1)
