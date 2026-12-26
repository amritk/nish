// Module storage is lent to a function whose body calls `reduce` or `find` on
// it: both only read, so nothing the function answers aliases the storage.
const totals = new Int32Array(4)

const sum = (xs: Int32Array): i32 => xs.reduce((acc, x) => acc + x, 0)

const firstAbove = (xs: Int32Array, floor: i32): i32 => xs.find((x) => x > floor) ?? -1

export const main = (): i32 => {
  totals[1] = 4
  totals[3] = 9
  console.log(`${sum(totals)}`)
  console.log(`${firstAbove(totals, 4)}`)
  console.log(`${firstAbove(totals, 9)}`)
  return 0
}
