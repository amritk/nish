// NL2712 carries a `review` edit in --json, never a `fix`: it renames the
// local `_name` at its declaration and at every store, and a shorthand pattern
// name as `name: _name`.
interface Point {
  x: i32
  y: i32
}

const point = (): Point => ({ x: 1, y: 2 })

export const main = (): void => {
  let count = 0
  count = 5
  const { x, y } = point()
  console.log(`${x}`)
}
