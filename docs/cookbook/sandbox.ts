import { readFileSync } from "nish:fs"

export const main = (): i32 => {
  console.log(readFileSync("/etc/hostname").unwrapOr("").length > 0)
  return 0
}
