// A `find` answers the maybe `Map.get` does, refused in the same place: const read.
export const main = (): i32 => {
  const xs: i32[] = [1]
  const a = xs.find((x) => x > 0)
  return a
}
