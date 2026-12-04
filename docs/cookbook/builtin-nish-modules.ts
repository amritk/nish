import { readFileSync, writeFileSync } from "nish:fs"
import { argv } from "nish:process"
import { write } from "nish:io"

export const main = (): number => {
  if (writeFileSync("build/cookbook/out.txt", `${argv.length}\n`).isErr()) {
    return 1
  }
  write(readFileSync("build/cookbook/out.txt").unwrapOr(""))
  return 0
}
