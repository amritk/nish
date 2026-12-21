// WP95 S1 pair: the linear searches `some` and `findIndex` replace
// (wp95_search_new.ts): a loop that returns `true` at the first match, and one
// that returns the match's index, each leaving early. Both files print the
// same line; docs/wp95-adoption.md (S1) compares their code at --profile speed.
class Item {
  cost: i32
  constructor(cost: i32) {
    this.cost = cost
  }
}

const anyOver = (xs: i32[], limit: i32): boolean => {
  for (const x of xs) {
    if (x > limit) {
      return true
    }
  }
  return false
}

const firstCostly = (items: Item[], limit: i32): i32 => {
  for (let i = 0; i < items.length; i++) {
    if (items[i].cost > limit) {
      return i
    }
  }
  return -1
}

export const main = (): i32 => {
  const xs: i32[] = [1, 9, 2, 8, 3, 7]
  const items: Item[] = [new Item(1), new Item(4), new Item(2), new Item(7)]
  let total: i32 = 0
  for (let k: i32 = 0; k < 2000; k++) {
    const limit = k % 10
    total += (anyOver(xs, limit) ? 1 : 0) + firstCostly(items, limit)
  }
  console.log(`${total}`)
  return 0
}
