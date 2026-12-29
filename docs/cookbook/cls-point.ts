class Point {
  x: i32
  y: i32

  constructor(x: i32, y: i32) {
    this.x = x
    this.y = y
  }

  manhattan(): i32 {
    return this.x + this.y
  }
}

const origin = (): i32 => {
  const p = new Point(3, 4)
  p.x = 0
  return p.manhattan()
}
