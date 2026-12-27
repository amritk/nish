// A `find` answers the maybe `Map.get` does, refused in the same place: compare.
export const main = (): i32 => {
  const xs: i32[] = [1]
  return xs.find((x) => x > 0) === 1 ? 1 : 0
}
