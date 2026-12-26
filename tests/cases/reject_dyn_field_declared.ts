// WP60 S2: a field the interface declares is not read through `Dyn<Shape>` either: only its methods are.
import { Dyn } from "nish:dyn"
interface Shape { sides: i32; area(): i32 }
class Square implements Shape {
  sides: i32 = 4
  side: i32 = 2
  area(): i32 { return this.side * this.side }
}
export const test = (): number => {
  const s: Dyn<Shape> = new Square()
  return s.sides
}
