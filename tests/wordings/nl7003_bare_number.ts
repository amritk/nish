// NL7003: `number` is `i32` in this build, and the warning counts every one in the file.
class Point {
  x: number
  constructor(x: number) {
    this.x = x
  }
}
export const main = (): number => new Point(0).x
