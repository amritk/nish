// NL2860: a `switch` over an enum or a union's tag, with no `default`, whose
// labels leave a member out is reported with the members it misses. A
// `default`, or labels for every member, quiets it.
enum Color {
  Red,
  Green,
  Blue,
  Gray,
}

enum Kind {
  Circle,
  Square,
}

interface Circle {
  readonly kind: Kind.Circle
  r: i32
}

interface Square {
  readonly kind: Kind.Square
  s: i32
}

type Shape = Circle | Square

const code = (c: Color): i32 => {
  switch (c) {
    case Color.Red:
      return 1
    case Color.Green:
      return 2
  }
  return 0
}

const size = (shape: Shape): i32 => {
  switch (shape.kind) {
    case Kind.Circle:
      return shape.r
  }
  return 0
}

const named = (c: Color): i32 => {
  switch (c) {
    case Color.Red:
      return 1
    default:
      return 0
  }
}

const every = (shape: Shape): i32 => {
  switch (shape.kind) {
    case Kind.Circle:
      return shape.r
    case Kind.Square:
      return shape.s
  }
}

export const main = (): void => {
  const square: Square = { kind: Kind.Square, s: 2 }
  console.log(`${code(Color.Blue)} ${size(square)} ${named(Color.Red)} ${every(square)}`)
}
