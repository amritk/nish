// WP99 S6: a read of a C tagged union copies the member, so a copy made inside
// a `using arena()` block is freed with the block, and so is the member.
enum Tag {
  KEY = 1,
  TXT = 2,
}
declare class KeyInfo {
  code: i32
}
interface EvKey {
  readonly type: Tag.KEY
  key: KeyInfo
}
interface EvTxt {
  readonly type: Tag.TXT
  t: i64
}
declare class Event {
  type: i32
  data: EvKey | EvTxt
}
const member = (ev: Event): i32 => {
  let last = new KeyInfo()
  {
    using a = arena()
    const e = ev.data
    if (e.type === Tag.KEY) {
      last = e.key
    }
  }
  return last.code
}
const whole = (ev: Event): i32 => {
  let last = ev.data
  {
    using a = arena()
    last = ev.data
  }
  return last.type === Tag.TXT ? 1 : 0
}
export const main = (): i32 => member(new Event()) + whole(new Event())
