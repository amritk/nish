// A `Dyn<I>` handed to another task points into the spawner's arena: refused.
import { Dyn } from "nish:dyn"
import { spawn } from "nish:async"

interface Shape {
  area(): i32
}

class Square implements Shape {
  side: i32
  constructor(side: i32) {
    this.side = side
  }
  area(): i32 {
    return this.side
  }
}

class Dot implements Shape {
  area(): i32 {
    return 1
  }
}

const work = async (s: Dyn<Shape>): Promise<void> => {
  console.log(s.area())
}

const run = async (k: i32): Promise<void> => {
  const s: Dyn<Shape> = k > 1 ? new Square(k) : new Dot()
  spawn(work(s))
}

export const test = (): number => 0
