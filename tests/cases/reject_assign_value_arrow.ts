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

export const main = (): void => {
  const item: Item = { done: false, n: 0 }
  each((x) => (x.done = true), item)
  each((x) => x.n++, item)
  each((x) => {
    x.done = false
  }, item)
  console.log(`${step(item)} ${item.done}`)
}
