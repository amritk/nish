// A `find` answers the maybe `Map.get` does, refused in the same place: element.
export const main = (): i32 => {
  const xs: i32[] = [1]
  const a: i32[] = [0]
  a[0] = xs.find((x) => x > 0)
  return a[0]
}
