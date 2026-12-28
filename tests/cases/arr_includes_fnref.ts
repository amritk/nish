// A search finds a top-level function by its tag, whichever arrow stands
// beside it: `includes` compares as `indexOf` does.
type F = (x: i32) => i32

const plus2 = (x: i32): i32 => x + 2
const plus3 = (x: i32): i32 => x + 3

export const main = (): void => {
  const fs: F[] = []
  fs.push((x) => x * 3)
  fs.push(plus2)
  console.log(`${fs.includes(plus2)} ${fs.includes(plus3)}`)
}
