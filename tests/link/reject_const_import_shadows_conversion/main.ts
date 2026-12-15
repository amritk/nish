// A function imported under a conversion's name shadows the builtin, so a
// module constant's `toU64(5)` is a call to `conv`, which a constant's
// initialiser may not make: folding it as the builtin would give 5, where the
// same call in a function body answers 6.
import { conv as toU64 } from "./conv";

const X: u64 = toU64(5)

export const main = (): number => {
  console.log(`${X}`)
  return 0
}
