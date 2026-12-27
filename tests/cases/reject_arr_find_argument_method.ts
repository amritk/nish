// A `find` answers the maybe `Map.get` does, refused in the same place: argument method.
class Box {
  use(x: i32): i32 {
    return x
  }
}
export const main = (): i32 => {
  const xs: i32[] = [1]
  return new Box().use(xs.find((x) => x > 0))
}
