// A `find` answers the maybe `Map.get` does, refused in the same place: let.
export const main = (): i32 => {
  const xs: i32[] = [1]
  let i = xs.find((x) => x > 0)
  return 0
}
