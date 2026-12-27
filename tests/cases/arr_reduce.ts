// `reduce`: a sum, a maximum, a count over records, a boolean fold, the
// index parameter, a named callback and an empty array, which answers the
// first value. A bare literal takes the element type over `f64`, `i32` and
// `i64`; a typed first value keeps its own.
interface Item {
  readonly price: f64
  readonly quantity: i32
}

const add = (total: i32, x: i32): i32 => total + x

export const main = (): number => {
  const xs: i32[] = [3, 1, 4, 1, 5]
  console.log(`${xs.reduce((sum, x) => sum + x, 0)}`)
  console.log(`${xs.reduce((best, x) => (x > best ? x : best), -1)}`)
  console.log(`${xs.reduce(add, 100)}`)
  console.log(`${xs.reduce((sum, x, i) => sum + x * i, 0)}`)
  console.log(`${xs.reduce((all, x) => all && x > 0, true)}`)

  const high: f64 = 1.5
  const low: f64 = 0.25
  const items: Item[] = [
    { price: high, quantity: 2 },
    { price: low, quantity: 4 },
  ]
  console.log(`${items.reduce((n, item) => n + item.quantity, 0)}`)
  const zero: f64 = 0
  console.log(`${items.reduce((sum, item) => sum + item.price, zero)}`)

  const fs: f64[] = [0.5, 0.25]
  console.log(`${fs.reduce((sum, x) => sum + x, 0)}`)
  const ls: i64[] = [4000000000, 5]
  console.log(`${ls.reduce((sum, x) => sum + x, 0)}`)

  const none: i32[] = []
  console.log(`${none.reduce((sum, x) => sum + x, 7)}`)
  return 0
}
