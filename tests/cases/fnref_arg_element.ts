// WP51 #3362: an array element holding a function reference, passed for a
// function parameter, is read once at the call, as JavaScript reads it: the
// index `next(b)` runs once although `twice` calls `f` twice, and an element
// of a nested array is passed the same way. The slot holds the arrays' set,
// `{inc, dbl, neg}`.
type F = (x: i32) => i32

const inc = (x: i32): i32 => x + 1
const dbl = (x: i32): i32 => x * 2
const neg = (x: i32): i32 => 0 - x

class Box {
  n: i32 = 0
}

const next = (b: Box): i32 => {
  b.n = b.n + 1
  return 0
}

const twice = (f: (x: i32) => i32, x: i32): i32 => f(f(x))

export const main = (): void => {
  const ops: F[] = [inc, dbl]
  const b = new Box()
  console.log(`${twice(ops[next(b)], 1)} ${b.n}`)
  const grid: F[][] = [[inc], [dbl, neg]]
  console.log(`${twice(grid[1][1], 6)} ${twice(grid[1][0], 6)}`)
}
