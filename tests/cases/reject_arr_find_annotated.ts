// A `find` answers the maybe `Map.get` does, refused in the same place: annotated.
export const main = (): i32 => {
  const xs: i32[] = [1]
  const j: i32 = xs.find((x) => x > 0)
  return j
}
