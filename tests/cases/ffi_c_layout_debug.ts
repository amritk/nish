// WP99 S6: what a debugger is told of a C struct: a bitfield by its bits, and a
// tagged union as C's, whose members all start at its first byte. A member that
// is itself a struct is described whole, in place.
enum Kind {
  Key = 1,
  Move = 2
}

declare class KeyInfo {
  code: i16
  held: CBits<u8, 1>
  repeat: CBits<u8, 4>
}

interface EventKey {
  readonly type: Kind.Key
  key: KeyInfo
}

interface EventMove {
  readonly type: Kind.Move
  dx: f64
}

declare class Event {
  type: i32
  data: EventKey | EventMove
}

export const kindOf = (kind: i32): i32 => {
  const e = new Event()
  e.type = kind
  const key = new KeyInfo()
  key.repeat = 3
  return key.repeat === 3 ? e.type : 0
}
