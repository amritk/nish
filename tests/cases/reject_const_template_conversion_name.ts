// A generic function under a conversion's name shadows the builtin too, so
// a module constant may not call it: the builtin would give 5, the template
// answers 7.
const toU32 = <T>(x: T): u32 => 7

const X: u32 = toU32(5)

export const main = (): void => {
  console.log(`${X}`)
}
