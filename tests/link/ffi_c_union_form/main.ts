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
// `number` is as wide as `--number-mode` says, spelled here or behind a name.
interface TakesNumber {
  readonly type: Tag.B
  count: number
}
type Count = number
interface TakesCount {
  readonly type: Tag.B
  count: Count
}
declare class Counted {
  type: i32
  data: IsA | TakesNumber
}
declare class CountedToo {
  type: i32
  data: IsA | TakesCount
}
class IsClass {
  readonly type: Tag.B = Tag.B
  b: i32 = 0
}
interface TakesNone {
  readonly type: Tag.B
}
interface IsLoop {
  readonly type: Tag.B
  again: Loop
}
declare class Loop {
  type: i32
  data: IsA | IsLoop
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

// An enum with a value below zero, which an unsigned tag cannot hold.
enum Signed {
  LOW = -1,
  HIGH = 1,
}
interface IsLow {
  readonly type: Signed.LOW
  a: i32
}
interface IsHigh {
  readonly type: Signed.HIGH
  b: i32
}
declare class Below {
  type: u32
  data: IsLow | IsHigh
}

// A second name for the tag's bytes, beside a union one member of which holds
// a pointer: writing the name would change what the pointer is read from.
declare class Ptr {
  at: CPtr | null
}
interface IsPtr {
  readonly type: Tag.B
  held: Ptr
}
declare class Alias {
  type: CAt<i32, 0>
  alias: CAt<i32, 0>
  data: CAt<IsA | IsPtr, 8>
}
// Neither member holds one, so here the second name is allowed.
declare class Plain {
  type: CAt<i32, 0>
  alias: CAt<i32, 0>
  data: CAt<IsA | IsB, 8>
}

export const main = (): i32 => 0
