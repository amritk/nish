// WP95 S1 pair: the loops `map` and `filter` replace (wp95_map_filter_new.ts):
// a loop that pushes each element's image, over primitive and class elements,
// one into a result presized with `new Array(n)`, and a loop that pushes the
// elements a test keeps. Both files print the same line; docs/wp95-adoption.md
// (S1) compares their code at --profile speed.
class Item {
  cost: i32
  constructor(cost: i32) {
    this.cost = cost
  }
}

const doubled = (xs: i32[]): i32[] => {
  const out: i32[] = []
  for (const x of xs) {
    out.push(x * 2)
  }
  return out
}

const costs = (items: Item[]): i32[] => {
  const out: i32[] = new Array<i32>(items.length)
  out.fill(0)
  for (let i = 0; i < items.length; i++) {
    out[i] = items[i].cost
  }
  return out
}

const cheap = (items: Item[]): Item[] => {
  const out: Item[] = []
  for (const it of items) {
    if (it.cost < 3) {
      out.push(it)
    }
  }
  return out
}

const odd = (xs: i32[]): i32[] => {
  const out: i32[] = []
  for (const x of xs) {
    if (x % 2 !== 0) {
      out.push(x)
    }
  }
  return out
}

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
