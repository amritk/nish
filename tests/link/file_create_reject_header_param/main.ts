// A parameter is refused as a result is: the host has no `FileWriter` to pass.
import { FileWriter } from "nish:fs"
import { builder } from "nish:string"

export const note = (log: FileWriter, line: string): boolean => {
  const out = builder()
  out.append(line)
  return log.write(out).ok
}

export const main = (): i32 => 0
