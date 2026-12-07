// A function this module declares under a conversion's name shadows the
// builtin, so a module constant's `toU64(5)` calls it, and a constant's
// initialiser may make no call but a conversion: folding it as the builtin
// would give 5, where the same call in a function body answers 6.
const toU64 = (x: i32): u64 => (x === 5 ? 6 : 0)

const X: u64 = toU64(5)

export const main = (): void => {
  console.log(`${X}`)
}
