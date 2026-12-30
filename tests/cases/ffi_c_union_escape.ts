// WP99 S6: how long the copy a read of a C tagged union makes is kept. The
// read allocates the member and the object that points at it, so a function or
// a loop pass may free both only when nothing of either leaves it. Every
// `nish_arena_` line below is one answer to that.
enum Tag {
  KEY = 1,
  TXT = 2,
}
declare class KeyInfo {
  code: i32
  row: i32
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
interface NumShort {
  readonly type: Tag.KEY
  n: i32
}
interface NumLong {
  readonly type: Tag.TXT
  t: i64
}
declare class Reading {
  type: i32
  data: NumShort | NumLong
}
declare class Held {
  value: CPtr | null
}
interface PtrHeld {
  readonly type: Tag.KEY
  at: Held
}
interface PtrNone {
  readonly type: Tag.TXT
  t: i64
}
declare class Handle {
  type: i32
  data: PtrHeld | PtrNone
}
class Link {
  code: i32
  next: Link | null

  constructor(code: i32, next: Link | null) {
    this.code = code
    this.next = next
  }
}

declare function ev_key(e: Event, code: i32): void
declare function handle_set(h: Handle, turn: i32): void

// Only numbers leave, the tag among them, once whole and once narrowed.
const total = (ev: Event): i32 => {
  const e = ev.data
  if (e.type === Tag.KEY) {
    const known: Tag = e.type
    return e.key.code + e.key.row + (known === Tag.KEY ? 1 : 0)
  }
  return 0
}

// A tag held by itself is a number too, not the copy it came from.
const narrowed = (ev: Event): i32 => {
  const e = ev.data
  if (e.type === Tag.KEY) {
    const kept = e.type
    const known: Tag = kept
    return known === Tag.KEY ? e.key.code : 0
  }
  return 0
}

// A number read out of the copy picks a string that is not part of it.
const named = (ev: Event, names: string[]): string => {
  const e = ev.data
  return e.type === Tag.KEY ? names[e.key.code] : "none"
}

// The member leaves, so its caller must find it there.
const keyOf = (ev: Event): KeyInfo | null => {
  const e = ev.data
  return e.type === Tag.KEY ? e.key : null
}

// A closure reads the copy after this function has returned.
const later = (ev: Event): (() => i32) => {
  const e = ev.data
  return () => (e.type === Tag.KEY ? e.key.code : 0)
}

// The last pass's copy is read after the loop.
const lastRead = (ev: Event, passes: i32): i32 => {
  let last = ev.data
  for (let i: i32 = 0; i < passes; i++) {
    ev_key(ev, i)
    last = ev.data
  }
  return last.type === Tag.KEY ? last.key.code : 0
}

// So is the last pass's copy of a union that holds only numbers.
const lastOf = (r: Reading, passes: i32): i32 => {
  let last = r.data
  for (let i: i32 = 0; i < passes; i++) {
    last = r.data
  }
  return last.type === Tag.KEY ? last.n : 0
}

// So is the last pass's member.
const lastKey = (ev: Event, passes: i32): i32 => {
  let last = new KeyInfo()
  for (let i: i32 = 0; i < passes; i++) {
    ev_key(ev, i)
    const e = ev.data
    if (e.type === Tag.KEY) {
      last = e.key
    }
  }
  return last.code
}

// A pass that keeps only an object older than itself frees its copy.
const walk = (ev: Event, head: Link): i32 => {
  let at = head
  let keys: i32 = 0
  for (let i: i32 = 0; i < 3; i++) {
    const next = at.next
    if (next !== null && ev.data.type === Tag.KEY) {
      at = next
      keys = keys + next.code
    }
  }
  return keys + at.code
}

// A C pointer read out of the copy is a number too, so each pass frees its copy.
const held = (h: Handle, passes: i32): i32 => {
  let set: i32 = 0
  for (let i: i32 = 0; i < passes; i++) {
    handle_set(h, i)
    const d = h.data
    if (d.type === Tag.KEY && d.at.value !== null) {
      set = set + 1
    }
  }
  return set
}

const put = (r: Reading, d: NumShort | NumLong): void => {
  r.data = d
}

export const run = (): i32 => {
  const ev = new Event()
  ev_key(ev, 2)
  console.log(`total ${total(ev)}, named ${named(ev, ["zero", "one", "two"])}`)
  const key = keyOf(ev)
  const read = later(ev)
  ev_key(ev, 1)
  console.log(`kept ${key === null ? 0 : key.code}, later ${read()}`)
  console.log(`last ${lastRead(ev, 5)}, last key ${lastKey(ev, 7)}`)
  const r = new Reading()
  const short: NumShort = { type: Tag.KEY, n: 9 }
  put(r, short)
  console.log(`narrowed ${narrowed(ev)}, last of ${lastOf(r, 3)}`)
  console.log(`held ${held(new Handle(), 5)}`)
  console.log(`walked ${walk(ev, new Link(1, new Link(2, new Link(3, null))))}`)
  return 0
}
