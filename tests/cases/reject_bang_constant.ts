// A module constant's initialiser is folded, not checked, and no constant
// reads a class's field, so a `!` there is always refused.
const A: i32 = 5
const B: i32 = A!

export const main = (): void => {
  console.log(B)
}
