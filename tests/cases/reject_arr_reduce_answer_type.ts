// A callback that answers another type than the accumulator's.
interface Item {
  readonly price: f64
}

export const main = (): number => {
  const items: Item[] = [{ price: 1.5 }]
  console.log(`${items.reduce((last, item) => item.price, 0)}`)
  return 0
}
