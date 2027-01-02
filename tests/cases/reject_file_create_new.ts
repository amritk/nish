// A write handle made from a number would write to, and close, a descriptor the
// program never opened.
import { FileWriter } from "nish:fs"
import { builder } from "nish:string"

const forge = (fd: i32, text: string): Result<void, i32> => {
  using file = new FileWriter(fd)
  const out = builder()
  out.append(text)
  return file.write(out)
}

export const main = (): i32 => (forge(1, "forged\n").ok ? 0 : 1)
