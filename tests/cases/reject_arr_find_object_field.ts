// A `find` answers the maybe `Map.get` does, refused in the same place: object field.
interface Pair {
  v: i32
}
export const main = (): i32 => {
  const xs: i32[] = [1]
  const p: Pair = { v: xs.find((x) => x > 0) }
  return p.v
}
