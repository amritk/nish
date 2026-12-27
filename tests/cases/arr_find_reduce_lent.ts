// Module storage is lent to a function whose body calls `reduce` or `find` on
// it: both only read, so nothing the function answers aliases the storage. A
// borrower declared after `main` is judged by the method as written, one before
// it by the template call the checker rewrote it to.
const totals = new Int32Array(4)

const sum = (xs: Int32Array): i32 => xs.reduce((acc, x) => acc + x, 0)

const firstAbove = (xs: Int32Array, floor: i32): i32 => xs.find((x) => x > floor) ?? -1

export const main = (): i32 => {
  totals[1] = 4
  totals[3] = 9
  console.log(`${sum(totals)}`)
  console.log(`${firstAbove(totals, 4)}`)
  console.log(`${firstAbove(totals, 9)}`)
  console.log(`${sumLater(totals)}`)
  console.log(`${firstAboveLater(totals, 3)}`)
  return 0
}

const sumLater = (xs: Int32Array): i32 => xs.reduce((acc, x) => acc + x, 0)

const firstAboveLater = (xs: Int32Array, floor: i32): i32 => xs.find((x) => x > floor) ?? -1
