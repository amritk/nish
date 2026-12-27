// WP99 S15: a numeric enum in a parameter, a result, a field, an array and a
// `Result` arm of an export is a typedef in the C header, with its members as
// constants. `host.c` calls each export with them.
import { NISH_A as OtherA, Kind as Size, isLarge, isOther } from "./shapes"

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

// Names <stdint.h>, <stddef.h> and nish.h already have, so the header moves them.
enum SIZE {
  MIN,
  MAX = 7,
}
enum size_t {
  Small = 3,
}
enum NISH {
  H = 5,
}

// Declared in shapes.ts too, so its symbol there has a counter.
enum NISH_A {
  One = 1,
}
// Its constant would be nish.h's `nish_array`, and the next one's typedef is.
enum nish {
  str = 11,
}
enum nish_array {
  Text = 12,
}

export const biggest = (size: SIZE): boolean => size === SIZE.MAX

export const smallest = (size: size_t, nish: NISH): i32 => (size === size_t.Small && nish === NISH.H ? 1 : 0)

export const isMine = (mine: NISH_A): boolean => mine === NISH_A.One

export const isShapes = (other: OtherA): boolean => isOther(other)

export const runtimeNames = (a: nish, b: nish_array): i32 => (a === nish.str && b === nish_array.Text ? 1 : 0)

// Constants that join into words C23 and C++ keep for themselves.
enum thread {
  local = 3,
}
enum char8 {
  t = 4,
}

export const keywords = (a: thread, b: char8): boolean => a === thread.local && b === char8.t

// The parameter `K` has to move, and `K_` is taken.
enum K {
  A = 1,
}

export const beside = (K: K, other: K, K_: i32): boolean => K === other && K_ === 2

// No C prototype has a ranged element, but the header still defines the
// `Result`, which is the only thing that names this enum.
enum Color {
  Red,
  Green,
}

export const pick = (xs: integer<0, 9>[]): Result<Color, string> => (xs.length > 0 ? Ok(Color.Green) : Err("none"))

export const picked = (): boolean => {
  const color = pick([1])
  return color.ok && color.value === Color.Green
}
