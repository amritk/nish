// WP99 S16: what C and Rust read differently: widths, text that is not UTF-8,
// a value no enum member has, names that are Rust keywords or the generated
// file's own, and types with no safe form. host.rs holds the C side.

export enum Level {
  Low = -2,
  High = 7,
  /** The same number as `High`: one Rust variant, two names. */
  Top = 7,
}

export const sameLevel = (level: Level): Level => level
/** 0, which no member of `Level` is: what a fresh array holds. */
export const unsetLevel = (): Level => {
  const levels = new Array<Level>(1)
  return levels[0]
}
export const levelOf = (level: Level): i32 => (level === Level.Low ? -2 : 7)

/** Only a getter of `Shade` names it. */
export enum Tone {
  Dark = 1,
}
export interface Shade {
  tone: Tone
}
export const shade = (): Shade => ({ tone: Tone.Dark })

/** The first `n` bytes, which can end inside a character. */
export const cut = (text: string, n: i32): string => text.substring(0, n)

export const wide = (a: u64, b: u32, c: i64, d: u8, e: i16): u64 => a + toU64(b) + toU64(c) + toU64(d) + toU64(e)
export const lowest = (): i64 => -9223372036854775808
export const highest = (): u64 => 18446744073709551615
export const half32 = (x: f32): f32 => x / 2
export const digit = (n: integer<0, 9>): integer<0, 9> => n

export interface Settings {
  name: string
  on: boolean
  sizes: i32[]
  next: Settings | null
  level: Level
}
export const settings = (name: string): Settings => {
  const none: i32[] = []
  const next: Settings = { name: "next", on: false, sizes: none, next: null, level: Level.Low }
  return { name, on: true, sizes: [1, 2], next, level: Level.Top }
}

/** The callee's array grows and shrinks; the caller's slice does neither. */
export const grow = (items: i32[]): void => {
  items.push(4)
  items.push(5)
  items[0] = 9
}
export const shrink = (items: i32[]): void => {
  items[items.length - 1] = 6
  items.pop()
  items[0] = 8
}
export const maybeList = (n: i32): readonly i32[] | null => (n > 0 ? [n, n] : null)

export const flags = (n: i32): boolean[] => [n > 0]
export const words = (): string[] => ["a", "b"]
export const each = (step: (n: i32) => i32): i32 => step(2)

// Rust keywords, one a raw identifier cannot spell, and the file's own names.
export const type = (self: i32, match: i32, crate: i32): i32 => self + match + crate
export const crate = (n: i32): i32 => n
export const init = (n: i32): i32 => n + 1
export const reset = (n: i32): i32 => n + 2
export const glue = (ffi: i32, Self: i32): i32 => ffi - Self
/** `Text` is a tuple struct in the file, which no parameter can shadow. */
export const named = (Text: i32, result: i32): i32 => Text + result
export interface Text {
  size: i32
}
export const sized = (size: i32): Text => ({ size })

declare class Wire {}
declare function wire_open(id: i32): Wire | null
declare function wire_close(wire: Wire): void

/** A line that a call opens over another. */
export class Line {
  readonly id: i32
  readonly wire: Wire | null
  constructor(id: i32) {
    this.id = id
    this.wire = wire_open(id)
  }
  [Symbol.dispose](): void {
    const wire = this.wire
    if (wire !== null) {
      wire_close(wire)
    }
  }
}
export const openLine = (id: i32): Line => new Line(id)
/** Opened from `line`, so the bindings close it first. */
export const branch = (line: Line): Line => new Line(line.id + 1)

export const length = (text: string): i32 => text.length

/** Ends the process: `n` is a range Nish checks when it runs. */
export const boom = (n: i32): i32 => {
  if (n > 0) {
    panic("no")
  }
  return n
}
