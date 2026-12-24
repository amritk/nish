// A private `Box` that shares its name with `./c`'s exported generic one.
class Box {
  size: i32 = 4
}

export const four = (): i32 => new Box().size
