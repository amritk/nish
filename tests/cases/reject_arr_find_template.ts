// A `find` answers the maybe `Map.get` does, refused in the same place: template.
export const main = (): i32 => {
  const xs: i32[] = [1]
  console.log(`${xs.find((x) => x > 0)}`)
  return 0
}
