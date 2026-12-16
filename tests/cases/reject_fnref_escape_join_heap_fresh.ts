// WP93 S1: the NL2736 skip covers only a field or element read. A fresh `new`
// argument to a mixed set is still refused: the keeping member would move it
// to the arena on every call.
class Point {
  x: i32
  constructor(x: i32) {
    this.x = x
  }
}

class Box {
  last: Point | null = null
}

const readX = (p: Point, b: Box): i32 => p.x

const keepIt = (p: Point, b: Box): i32 => {
  b.last = p
  return p.x
}

export const main = (): i32 => {
  const uses = [readX, keepIt]
  const b = new Box()
  let total = 0
  for (let i = 0; i < 4; i++) {
    total = total + uses[i % 2](new Point(i), b)
  }
  return total
}
