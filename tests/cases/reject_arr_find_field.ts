// A `find` answers the maybe `Map.get` does, refused in the same place: field.
class Box {
  v: i32 = 0
}
export const main = (): i32 => {
  const xs: i32[] = [1]
  const b = new Box()
  b.v = xs.find((x) => x > 0)
  return b.v
}
