// A `find` answers the maybe `Map.get` does, refused in the same place: let annotated.
export const main = (): i32 => {
  const xs: i32[] = [1]
  let g: i32 | undefined = xs.find((x) => x > 0)
  return 0
}
