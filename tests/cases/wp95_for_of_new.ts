// WP95 S1 pair: for-of over the arrays wp95_for_of_old.ts walks by index:
// `number[]`, `u8[]`, a class array and a string array, one with `break` and
// one with `continue`. Both
// files print the same line; docs/wp95-adoption.md (S1) compares their code at
// --profile speed.
class Item {
  cost: i32
  constructor(cost: i32) {
    this.cost = cost
  }
}

const sumNumbers = (xs: number[]): number => {
  let s = 0
  for (const x of xs) {
    s += x
  }
  return s
}

const sumBytesTo = (xs: u8[], stop: u8): i32 => {
  let s: i32 = 0
  for (const b of xs) {
    if (b === stop) {
      break
    }
    s += toI32(b)
  }
  return s
}

const costOfOdd = (items: Item[]): i32 => {
  let s: i32 = 0
  for (const it of items) {
    if (it.cost % 2 === 0) {
      continue
    }
    s += it.cost
  }
  return s
}

const totalLength = (words: string[]): i32 => {
  let s: i32 = 0
  for (const w of words) {
    s += w.length
  }
  return s
}

export const main = (): i32 => {
  const nums: number[] = [15, 25, 3, 4]
  const bytes: u8[] = [3, 4, 5, 0, 9]
  const items: Item[] = [new Item(1), new Item(2), new Item(3), new Item(5)]
  const words: string[] = ["a", "bc", "def"]
  let f = 0
  let total: i32 = 0
  for (let k: i32 = 0; k < 2000; k++) {
    f += sumNumbers(nums)
    total += sumBytesTo(bytes, 0) + costOfOdd(items) + totalLength(words)
  }
  console.log(`${f} ${total}`)
  return 0
}
