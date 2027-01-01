interface Shape {
  x: i32
  y: i32
}

class Square implements Shape {
  x: i32
  y: i32
  side: i32

  constructor(x: i32, y: i32, side: i32) {
    this.x = x
    this.y = y
    this.side = side
  }

  area(): i32 {
    return this.side * this.side
  }
}

const originDistance = (s: Shape): i32 => s.x + s.y

const describe = (sq: Square): i32 => originDistance(sq) + sq.area()
