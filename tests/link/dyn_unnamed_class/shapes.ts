// `Shape` has two classes and `Tone` one, all private to this module, which
// hands them out as a `Dyn` in a return and in a callback's argument.
import { Dyn } from "nish:dyn"

export interface Shape {
  sides(): i32
}

class Square implements Shape {
  size: i32 = 1
  sides(): i32 {
    return 4
  }
}

class Hexagon implements Shape {
  name: string = "hexagon"
  sides(): i32 {
    return 6
  }
}

export const square = (): Dyn<Shape> => new Square()
export const hexagon = (): Dyn<Shape> => new Hexagon()

export const eachShape = (visit: (s: Dyn<Shape>) => void): void => {
  visit(new Square())
  visit(new Hexagon())
}

export interface Tone {
  pitch(): i32
}

class Bell implements Tone {
  hertz: i32 = 440
  pitch(): i32 {
    return this.hertz
  }
}

export const bell = (): Dyn<Tone> => new Bell()

export const eachTone = (visit: (t: Dyn<Tone>) => void): void => {
  visit(new Bell())
}
