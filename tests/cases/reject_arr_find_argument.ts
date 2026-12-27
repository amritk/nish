// A `find` answers the maybe `Map.get` does, refused in the same place: argument.
const use = (x: i32): i32 => x
export const main = (): i32 => {
  const xs: i32[] = [1]
  return use(xs.find((x) => x > 0))
}
