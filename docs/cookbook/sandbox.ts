import { readFileSync } from "nish:fs"

export const main = (): number => {
  console.log(readFileSync("/etc/hostname").unwrapOr("").length > 0)
  return 0
}
