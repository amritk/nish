// WP95 S1 pair: `map` and `filter` where wp95_map_filter_old.ts loops: the
// image of each element, over primitive and class elements (the old side
// presizes the second with `new Array(n)`), and the elements a test keeps. Both files print the same line; docs/wp95-adoption.md
// (S1) compares their code at --profile speed.
class Item {
  cost: i32
  constructor(cost: i32) {
    this.cost = cost
  }
}

const doubled = (xs: i32[]): i32[] => xs.map((x) => x * 2)

const costs = (items: Item[]): i32[] => items.map((it) => it.cost)

const cheap = (items: Item[]): Item[] => items.filter((it) => it.cost < 3)

const odd = (xs: i32[]): i32[] => xs.filter((x) => x % 2 !== 0)

export const main = (): i32 => {
  const xs: i32[] = [1, 2, 3, 4, 5, 6]
  const items: Item[] = [new Item(1), new Item(4), new Item(2), new Item(7)]
  let total: i32 = 0
  for (let k: i32 = 0; k < 2000; k++) {
    total += doubled(xs).length + costs(items)[3] + cheap(items).length + odd(xs).length
  }
  console.log(`${total}`)
  return 0
}
