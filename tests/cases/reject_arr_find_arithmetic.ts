// A `find` answers the maybe `Map.get` does, refused in the same place: arithmetic.
export const main = (): i32 => {
  const xs: i32[] = [1]
  xs.push(xs.find((x) => x > 0) + 1)
  return 0
}
