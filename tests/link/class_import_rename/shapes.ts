export class Point {
  x: i32
  y: i32

  constructor(x: i32, y: i32) {
    this.x = x
    this.y = y
  }

  shift(by: i32): void {
    this.y += by
  }
}
