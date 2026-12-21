// WP95 S1 pair: a numeric `enum` where wp95_enum_old.ts has a family of `i32`
// module constants, used in a `switch`, an `===` chain, a
// class field and an array. Both files print the same line;
// docs/wp95-adoption.md (S1) compares their code at --profile speed.
enum ShapeKind {
  Circle,
  Square,
  Triangle,
}

class Shape {
  kind: ShapeKind
  size: i32
  constructor(kind: ShapeKind, size: i32) {
    this.kind = kind
    this.size = size
  }
}

const sides = (k: ShapeKind): i32 => {
  switch (k) {
    case ShapeKind.Circle:
      return 0
    case ShapeKind.Square:
      return 4
    default:
      return 3
  }
}

const rank = (k: ShapeKind): i32 => {
  if (k === ShapeKind.Triangle) {
    return 1
  } else if (k === ShapeKind.Square) {
    return 2
  }
  return 3
}

export const main = (): i32 => {
  const kinds: ShapeKind[] = [ShapeKind.Circle, ShapeKind.Square, ShapeKind.Triangle]
  const shapes: Shape[] = [new Shape(ShapeKind.Square, 2), new Shape(ShapeKind.Triangle, 5)]
  let total: i32 = 0
  for (let k: i32 = 0; k < 2000; k++) {
    const s = shapes[k % 2]
    total += sides(kinds[k % 3]) + rank(s.kind) * s.size
  }
  console.log(`${total}`)
  return 0
}
