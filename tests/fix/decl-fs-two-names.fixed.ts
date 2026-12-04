// Two names from a missing `fs` are one NL3015, because a statement whose
// specifier does not resolve is reported once however many names it imports
// (#434). Its one edit rewrites the specifier once, in one round.
import { readFileSync, writeFileSync } from 'nish:fs'
export const main = (): number => {
  if (writeFileSync("out.txt", "x").isErr()) {
    return 1
  }
  return readFileSync("out.txt").unwrapOr("").length
}
