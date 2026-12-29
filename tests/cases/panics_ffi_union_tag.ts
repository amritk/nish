// WP99 S6: C writes the tag of its union, and may write a value the class lists
// no member for. Reading the union then stops the program with an `ffi-tag`
// panic, exit 1, rather than reading some other member's bytes. The read also
// allocates the copy, so it is an out-of-memory site too.
enum Tag {
  A = 1,
  B = 2,
}
interface IsA {
  readonly type: Tag.A
  a: i32
}
interface IsB {
  readonly type: Tag.B
  b: u8
}
declare class Event {
  type: i32
  data: IsA | IsB
}

const read = (e: Event): i32 => {
  const data = e.data
  return data.type === Tag.A ? data.a : 0
}

// A write names a member the class has, so it cannot panic.
export const write = (e: Event, d: IsA | IsB): void => {
  e.data = d
}

export const present = (e: Event): i32 => read(e)

export const absent = (e: Event): i32 => read(e)
