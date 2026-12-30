// WP99 S6: C writes the tag of its union, and may write a value the class lists
// no member for. Reading the union then stops the program with an `ffi-tag`
// panic, exit 1, rather than reading some other member's bytes. The read also
// allocates the copy, so it is an out-of-memory site too. A write names a member the
// class has, so it cannot panic.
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

declare function event_fill(e: Event, tag: i32): void
declare function event_sum(e: Event): i32

const read = (e: Event): i32 => {
  const data = e.data
  return data.type === Tag.A ? data.a : 0
}

const put = (e: Event, d: IsA | IsB): void => {
  e.data = d
}

// C fills the event with the tag it is given, and the class is not exported.
export const readTagged = (tag: i32): i32 => {
  const e = new Event()
  event_fill(e, tag)
  return read(e)
}

export const writeOne = (a: i32): i32 => {
  const e = new Event()
  const d: IsA = { type: Tag.A, a }
  put(e, d)
  return event_sum(e)
}
