// WP95 S1 pair: destructuring in the two places wp95_destructure_old.ts loads
// one `const` at a time: an object's fields, renamed and not, and an array's
// indices 0..3 with one skipped. A pattern takes no default (NL2774), so
// neither side has one. Both files print the same line; docs/wp95-adoption.md
// (S1) compares their code at --profile speed.
class Point {
  x: i32
  y: i32
  z: i32
  constructor(x: i32, y: i32, z: i32) {
    this.x = x
    this.y = y
    this.z = z
  }
}

const fields = (p: Point): i32 => {
  const { x, y, z: depth } = p
  return x * 100 + y * 10 + depth
}

const indices = (xs: i32[]): i32 => {
  const [a, b, , d] = xs
  return a + b * 2 + d * 4
}

export const main = (): i32 => {
  const ps: Point[] = [new Point(1, 2, 3), new Point(4, 5, 6)]
  const xs: i32[] = [7, 8, 9, 10, 11]
  let total: i32 = 0
  for (let k: i32 = 0; k < 2000; k++) {
    total += fields(ps[k % 2]) + indices(xs)
  }
  console.log(`${total}`)
  return 0
}
