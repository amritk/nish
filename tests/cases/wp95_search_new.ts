// WP95 S1 pair: `some` and `findIndex` where wp95_search_old.ts searches with
// a loop: whether any element matches, and the first match's index, each
// leaving at the first match. Both files print the
// same line; docs/wp95-adoption.md (S1) compares their code at --profile speed.
class Item {
  cost: i32
  constructor(cost: i32) {
    this.cost = cost
  }
}

const anyOver = (xs: i32[], limit: i32): boolean => xs.some((x) => x > limit)

const firstCostly = (items: Item[], limit: i32): i32 => items.findIndex((it) => it.cost > limit)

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
