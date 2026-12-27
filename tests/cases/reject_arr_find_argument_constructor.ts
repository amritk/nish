// A `find` answers the maybe `Map.get` does, refused in the same place: argument constructor.
class Box {
  v: i32
  constructor(v: i32) {
    this.v = v
  }
}
export const main = (): i32 => {
  const xs: i32[] = [1]
  return new Box(xs.find((x) => x > 0)).v
}
