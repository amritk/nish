// `grow` on a union of classes: no variant is the zero a new slot would
// hold, so `grow<Shape>` is refused as `new Array<Shape>(n)` is (WP65 S2).
import { grow } from "nish/array"

enum Kind {
  Circle,
  Square,
}

class Circle {
  readonly kind: Kind.Circle = Kind.Circle
  r: i32 = 1
}

class Square {
  readonly kind: Kind.Square = Kind.Square
  side: i32 = 2
}

type Shape = Circle | Square

export const main = (): void => {
  const ss: Shape[] = [new Circle()]
  grow(ss, 2)
  console.log(ss.length)
}
