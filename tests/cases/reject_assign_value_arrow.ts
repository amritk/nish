// An arrow's concise body is its value, so a store there is refused even where
// the parameter's type drops it: the rule needs no type.
interface Item {
  done: boolean
  n: i32
}

const each = (f: (x: Item) => void, item: Item): void => {
  f(item)
}

const step = (item: Item): i32 => item.n++

// Deeper in a concise body, the line above would be outside the arrow.
const twice = (item: Item): i32 => item.n++ * 2

const both = (item: Item): boolean => item.done && item.n++ > 0

export const main = (): void => {
  const item: Item = { done: false, n: 0 }
  each((x) => (x.done = true), item)
  each((x) => x.n++, item)
  each((x) => {
    x.done = false
  }, item)
  console.log(`${step(item)} ${item.done} ${twice(item)} ${both(item)}`)
}
