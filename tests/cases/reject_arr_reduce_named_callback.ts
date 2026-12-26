// The same mismatch for a callback that is a declared function.
interface Item {
  readonly price: f64
}

const addPrice = (sum: f64, item: Item): f64 => sum + item.price

export const main = (): number => {
  const items: Item[] = [{ price: 1.5 }]
  console.log(`${items.reduce(addPrice, 0)}`)
  return 0
}
