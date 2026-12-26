// A bare `0` over an array of records has the number mode's type, however the
// callback sums, and the message names the first value that fixes it.
interface Item {
  readonly price: f64
}

export const main = (): number => {
  const paid: f64 = 2
  const items: Item[] = [{ price: paid }]
  console.log(`${items.reduce((sum, item) => sum + item.price, 0)}`)
  return 0
}
