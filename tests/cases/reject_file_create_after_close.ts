// A write after the handle's block is refused when compiled: `using` closed it
// there, and nothing checks the descriptor at run time.
import { FileWriter, fileCreate } from "nish:fs"
import { Builder, builder } from "nish:string"

const put = (file: FileWriter, out: Builder): Result<void, i32> => file.write(out)

const save = (path: string): Result<void, i32> => {
  const out = builder()
  {
    using file = fileCreate(path).orReturn()
    put(file, out).orReturn()
  }
  return put(file, out)
}

export const main = (): i32 => (save("build/test/never.txt").ok ? 0 : 1)
