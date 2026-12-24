// WP95 S1 pair: a family of `i32` module constants, the spelling a numeric
// `enum` replaces (wp95_enum_new.ts), used in a `switch`, an `===` chain, a
// class field and an array. Both files print the same line;
// docs/wp95-adoption.md (S1) compares their code at --profile speed.
const SHAPE_CIRCLE: i32 = 0
const SHAPE_SQUARE: i32 = 1
const SHAPE_TRIANGLE: i32 = 2

class Shape {
  kind: i32
  size: i32
  constructor(kind: i32, size: i32) {
    this.kind = kind
    this.size = size
  }
}

const sides = (k: i32): i32 => {
  switch (k) {
    case SHAPE_CIRCLE:
      return 0
    case SHAPE_SQUARE:
      return 4
    default:
      return 3
  }
}

const rank = (k: i32): i32 => {
  if (k === SHAPE_TRIANGLE) {
    return 1
  } else if (k === SHAPE_SQUARE) {
    return 2
  }
  return 3
}

export const main = (): i32 => {
  const kinds: i32[] = [SHAPE_CIRCLE, SHAPE_SQUARE, SHAPE_TRIANGLE]
  const shapes: Shape[] = [new Shape(SHAPE_SQUARE, 2), new Shape(SHAPE_TRIANGLE, 5)]
  let total: i32 = 0
  for (let k: i32 = 0; k < 2000; k++) {
    const s = shapes[k % 2]
    total += sides(kinds[k % 3]) + rank(s.kind) * s.size
  }
  console.log(`${total}`)
  return 0
}
