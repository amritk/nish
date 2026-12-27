// A `find` answers the maybe `Map.get` does, refused in the same place: narrowing leaks.
export const main = (): i32 => {
  const xs: i32[] = [1]
  const a = xs.find((x) => x > 0)
  if (a !== undefined) {
    console.log(`${a}`)
  }
  return a
}
