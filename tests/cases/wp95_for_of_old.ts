// WP95 S1 pair: the index loops for-of replaces (wp95_for_of_new.ts), each
// reading `xs[i]` and nothing else of `i`: over `number[]`, `u8[]`, a class
// array and a string array, one with `break` and one with `continue`. Both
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
  for (let i = 0; i < xs.length; i++) {
    s += xs[i]
  }
  return s
}

const sumBytesTo = (xs: u8[], stop: u8): i32 => {
  let s: i32 = 0
  for (let i = 0; i < xs.length; i++) {
    const b = xs[i]
    if (b === stop) {
      break
    }
    s += toI32(b)
  }
  return s
}

const costOfOdd = (items: Item[]): i32 => {
  let s: i32 = 0
  for (let i = 0; i < items.length; i++) {
    const it = items[i]
    if (it.cost % 2 === 0) {
      continue
    }
    s += it.cost
  }
  return s
}

const totalLength = (words: string[]): i32 => {
  let s: i32 = 0
  for (let i = 0; i < words.length; i++) {
    s += words[i].length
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
