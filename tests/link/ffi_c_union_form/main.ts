// WP99 S6: what a C tagged union may be. Its members are interfaces of two
// fields, the tag and a value C has inline, and the class around it holds the
// tag in a field of its own.
enum Tag {
  A = 1,
  B = 2,
  BIG = 300,
}
interface IsA {
  readonly type: Tag.A
  a: i32
}
interface IsB {
  readonly type: Tag.B
  b: f64
}
interface IsBig {
  readonly type: Tag.BIG
  big: i32
}
declare class Named {
  name: CPtr
}
interface IsNamed {
  readonly type: Tag.B
  named: Named
}

// A member C has no bytes for, one of three fields, and one that is a class.
interface TakesText {
  readonly type: Tag.B
  text: string
}
interface TakesTwo {
  readonly type: Tag.B
  one: i32
  two: i32
}
class IsClass {
  readonly type: Tag.B = Tag.B
  b: i32 = 0
}
interface TakesNone {
  readonly type: Tag.B
}
interface TakesOptional {
  readonly type: Tag.B
  b?: Named
}
declare class Text {
  type: i32
  data: IsA | TakesText
}
declare class Two {
  type: i32
  data: IsA | TakesTwo
}
declare class Classed {
  type: i32
  data: IsA | IsClass
}
declare class None {
  type: i32
  data: IsA | TakesNone
}
declare class Optional {
  type: i32
  data: IsA | TakesOptional
}
declare class Maybe {
  type: i32
  data: IsA | IsB | null
}

// The tag: none, one of another name, too narrow, a bitfield, and an array.
declare class Untagged {
  data: IsA | IsB
}
declare class Other {
  kind: i32
  data: IsA | IsB
}
declare class Narrow {
  type: u8
  data: IsA | IsBig
}
declare class Bits {
  type: CBits<u32, 4>
  data: IsA | IsB
}
declare class Many {
  type: Record<integer<0, 1>, i32>
  data: IsA | IsB
}
declare class Real {
  type: f32
  data: IsA | IsB
}
declare class Shared {
  type: i32
  one: IsA | IsB
  two: IsA | IsB
}
declare class Over {
  type: CAt<i32, 0>
  data: CAt<IsA | IsB, 0>
}

// A member that holds a pointer is not read out of another one's bytes.
declare class Event {
  type: i32
  data: IsA | IsNamed
}
const forge = (e: Event): void => {
  e.type = 2
}
const bump = (e: Event): void => {
  e.type += 1
}
const spread = (e: Event): void => {
  const copy = { ...e }
}

export const main = (): i32 => 0
