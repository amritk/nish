// A callback that answers another type than the accumulator's.
interface Item {
  readonly price: f64
}

export const main = (): number => {
  const paid: f64 = 2
  const items: Item[] = [{ price: paid }]
  console.log(`${items.reduce((last, item) => item.price, 0)}`)
  return 0
}
