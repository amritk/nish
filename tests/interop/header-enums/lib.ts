// WP99 S15: a numeric enum in a parameter, a result, a field, an array and a
// `Result` arm of an export is a typedef in the C header, with its members as
// constants. `host.c` calls each export with them.
import { Kind as Size, isLarge } from "./shapes"

export enum Kind {
  Circle,
  Square = 4,
  Below = -2,
  Lowest = -2147483648,
}

// A string enum crosses in no signature (NL4019). A field of one is its
// member's place in the declaration, an `int32_t` with no typedef.
enum Role {
  Admin = "admin",
  Guest = "guest",
}

// A typedef the C keyword and a `Result`'s own member names would break.
export enum value {
  only = 7,
}

// Nothing exported names this one, so the header leaves it out: `host.c`
// declares the same constant itself.
enum Hidden {
  Inside,
}

export class Shape {
  kind: Kind
  role: Role
  size: i32

  constructor(kind: Kind, size: i32) {
    this.kind = kind
    this.role = Role.Guest
    this.size = size
  }
}

export const sides = (kind: Kind): i32 => {
  switch (kind) {
    case Kind.Circle:
      return 0
    case Kind.Square:
      return 4
    default:
      return -1
  }
}

export const flip = (kind: Kind): Kind => (kind === Kind.Circle ? Kind.Square : Kind.Circle)

export const makeShape = (kind: Kind, size: i32): Shape => new Shape(kind, size)

export const countSquares = (kinds: readonly Kind[]): i32 => {
  let n = 0
  for (const kind of kinds) {
    if (kind === Kind.Square) {
      n += 1
    }
  }
  return n
}

export const parseKind = (code: i32): Result<Kind, value> =>
  code === 4 ? Ok(Kind.Square) : Err(value.only)

// The parameter has the typedef's own name.
export const same = (value: value, other: value): boolean => value === other

export const onlySquare = (kind: Kind.Square): Kind => kind

export const isLargeSize = (size: Size): boolean => isLarge(size)

export const hiddenCode = (): i32 => {
  const hidden = Hidden.Inside
  return hidden === Hidden.Inside ? 1 : 0
}
