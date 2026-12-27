// Private, so it is `%struct.shapes$.Map` and leaves the global `Map` alone.
class Map {
  width: i32 = 2

  size(): i32 {
    return this.width * 3
  }
}

export const area = (): i32 => new Map().size()
