// A `find` answers the maybe `Map.get` does, refused in the same place: it is no default of another `??`.
export const main = (): i32 => {
  const xs: i32[] = [1]
  return xs.find((x) => x > 0) ?? xs.find((x) => x > 0) ?? 0
}
