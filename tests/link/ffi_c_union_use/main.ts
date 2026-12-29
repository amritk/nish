// WP99 S6: what a program may not do with a C tagged union. A member that holds a pointer is not read out of another one's bytes.
enum Tag {
  A = 1,
  B = 2,
}
interface IsA {
  readonly type: Tag.A
  a: i32
}
declare class Named {
  name: CPtr
}
interface IsNamed {
  readonly type: Tag.B
  named: Named
}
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
