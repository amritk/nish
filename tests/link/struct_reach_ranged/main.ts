// A module owes a layout to every struct its imports reach, and a ranged
// integer reaches none: its low bound is a number, never a type, so
// `Unrelated` is not declared here.
import { settings } from "./shapes"

export const main = (): i32 => {
  const made = settings()
  console.log(`${made.from13},${made.from32}`)
  return 0
}
