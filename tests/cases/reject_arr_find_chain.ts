// WP105 S1: `find` at the end of a `?.` chain would leave one `??` to default
// two kinds of missing, a `null` holder and no match, as `get` there would. The
// message names the method that ends the chain, through parentheses too.
interface Holder {
  xs: i32[]
}

interface Index {
  m: Map<i32, i32>
}

const first = (h: Holder | null): i32 => h?.xs.find((x) => x === 2) ?? -1

const look = (h: Index | null): i32 => (h?.m.get(1)) ?? 0

export const main = (): i32 => {
  const xs: i32[] = [1, 2]
  return first({ xs }) + look(null)
}
