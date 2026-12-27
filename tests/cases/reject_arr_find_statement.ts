// A `find` answers the maybe `Map.get` does, refused in the same place: statement.
export const main = (): i32 => {
  const xs: i32[] = [1]
  xs.find((x) => x > 0)
  return 0
}
