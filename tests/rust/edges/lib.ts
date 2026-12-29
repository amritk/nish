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
  /** Leaves this line's pointer in `slot`. */
  fill(slot: Slot): void {
    const wire = this.wire
    if (wire !== null) {
      port_fill(slot.port, wire)
    }
  }
  /** An object that holds this line's pointer, as `slotOf`, `trySlotOf` and `rackOf` answer. */
  slot(): Slot {
    const slot = new Slot(this.id)
    this.fill(slot)
    return slot
  }
  /** Reads `mark`, which has no place for a pointer. */
  matches(mark: Mark): boolean {
    return mark.id === this.id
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

// What a call may leave a handle's pointer in: C writes `Port.peer`, and its
// value may be any handle that is live now.
declare class Port {
  peer: CPtr | null
  id: i32
}
declare function port_fill(port: Port, wire: Wire): void

/** An object with a place for a handle's pointer. */
export class Slot {
  readonly port: Port
  constructor(id: i32) {
    this.port = new Port()
    this.port.id = id
  }
  id(): i32 {
    return this.port.id
  }
  /** Beside a second one, which may have a pointer already. */
  adopt(other: Slot): void {
    this.port.peer = other.port.peer
  }
  /** Beside the handle itself. */
  hold(line: Line): void {
    line.fill(this)
  }
}
/** An object that reaches one. */
export class Rack {
  readonly slot: Slot
  constructor(slot: Slot) {
    this.slot = slot
  }
}
/** An object with no place for one, which any call may take. */
export class Mark {
  readonly id: i32
  constructor(id: i32) {
    this.id = id
  }
}
export const newSlot = (id: i32): Slot => new Slot(id)
export const newRack = (id: i32): Rack => new Rack(new Slot(id))
export const newMark = (id: i32): Mark => new Mark(id)
export const slotId = (slot: Slot): i32 => slot.id()
export const fillSlot = (line: Line, slot: Slot): void => line.fill(slot)
export const fillRack = (line: Line, rack: Rack): void => line.fill(rack.slot)
export const moveSlot = (to: Slot, from: Slot): void => to.adopt(from)
/** What it opens may hold what `slot` has. */
export const openSlot = (slot: Slot): Line => new Line(slot.id())
export const tryOpenSlot = (slot: Slot): Result<Line, string> => Ok(new Line(slot.id()))

export const slotOf = (line: Line): Slot => line.slot()
export const trySlotOf = (line: Line): Result<Slot, string> => Ok(line.slot())
export const maybeSlotOf = (line: Line): Slot | null => line.slot()
export const rackOf = (line: Line): Rack => new Rack(line.slot())
/** The object it is given, which is good for no longer than before. */
export const sameSlot = (slot: Slot): Slot => slot

/** Objects with a place in an array, in a `Result` and after one that names its own class. */
export class Tray {
  readonly slots: Slot[]
  constructor(slots: Slot[]) {
    this.slots = slots
  }
}
export class Offer {
  readonly slot: Result<Slot, string>
  constructor(slot: Result<Slot, string>) {
    this.slot = slot
  }
}
export class Chain {
  readonly next: Chain | null
  readonly slot: Slot
  constructor(next: Chain | null, slot: Slot) {
    this.next = next
    this.slot = slot
  }
}
/** One that names its own class and has no place. */
export class Tag {
  readonly next: Tag | null
  readonly id: i32
  constructor(next: Tag | null, id: i32) {
    this.next = next
    this.id = id
  }
}
export const newTray = (id: i32): Tray => new Tray([new Slot(id)])
export const newOffer = (id: i32): Offer => new Offer(Ok(new Slot(id)))
export const newChain = (id: i32): Chain => new Chain(null, new Slot(id))
export const newTag = (id: i32): Tag => new Tag(new Tag(null, id), id)
export const fillTray = (line: Line, tray: Tray): void => line.fill(tray.slots[0])
export const fillOffer = (line: Line, offer: Offer): void => {
  const slot = offer.slot
  if (slot.ok) {
    line.fill(slot.value)
  }
}
export const fillChain = (line: Line, chain: Chain): void => line.fill(chain.slot)
export const hasTag = (line: Line, tag: Tag): boolean => tag.id === line.id

/** A place in the error of a `Result`, in a struct of C's, and in the values of a `Map`. */
export class Fault {
  readonly slot: Result<i32, Slot>
  constructor(slot: Result<i32, Slot>) {
    this.slot = slot
  }
}
declare class Extent {
  /** As many as `depth` is aligned to would leave the struct one size with one side. */
  sides: Record<integer<0, 7>, u8>
  depth: i32
}
export class Crate {
  readonly extent: Extent
  constructor() {
    this.extent = new Extent()
  }
}
export class Shelf {
  readonly slots: Map<string, Slot>
  constructor() {
    this.slots = new Map<string, Slot>()
  }
}
/** A `Map` of numbers has none. */
export class Index {
  readonly ids: Map<string, i32>
  constructor() {
    this.ids = new Map<string, i32>()
  }
}
export const fillFault = (line: Line, fault: Fault): boolean => fault.slot.ok && line.id > 0
export const fillCrate = (line: Line, crate: Crate): i32 => line.id ^ crate.extent.depth
export const fillShelf = (line: Line, shelf: Shelf): i32 => line.id ^ shelf.slots.size
export const fillIndex = (line: Line, index: Index): i32 => line.id ^ index.ids.size

/**
 * An error with a place, which every `Error` can stand for: an interface shows
 * its own fields, and `findCause` answers the class again.
 */
export class Snag implements Error {
  readonly name: string = "Snag"
  readonly message: string = "snagged"
  readonly cause: Error | null = null
  readonly slot: Slot
  constructor(id: i32) {
    this.slot = new Slot(id)
  }
}
/** Leaves `line`'s pointer in the `Snag` that `e` is or wraps. */
const fillError = (line: Line, e: Error): void => {
  const snag: Snag | null = findCause(e)
  if (snag !== null) {
    line.fill(snag.slot)
  }
}
/** Where an `Error` can be in an object. */
export class Log {
  last: Error
  constructor(last: Error) {
    this.last = last
  }
}
export class Trace {
  last: Error | null = null
}
export class Batch {
  readonly all: Error[]
  constructor(all: Error[]) {
    this.all = all
  }
}
export class Attempt {
  readonly end: Result<i32, Error>
  constructor(end: Result<i32, Error>) {
    this.end = end
  }
}
export class Box<T> {
  readonly value: T
  constructor(value: T) {
    this.value = value
  }
}
export class Parcel {
  readonly box: Box<Error>
  constructor(box: Box<Error>) {
    this.box = box
  }
}
export class Diary {
  readonly logs: Map<string, Log>
  constructor(log: Log) {
    this.logs = new Map<string, Log>()
    this.logs.set("a", log)
  }
}
export const newError = (id: i32): Error => new Snag(id)
export const newLog = (id: i32): Log => new Log(new Snag(id))
export const newTrace = (): Trace => new Trace()
export const newBatch = (id: i32): Batch => new Batch([new Snag(id)])
export const newAttempt = (id: i32): Attempt => new Attempt(Err(newError(id)))
export const newBox = (id: i32): Box<Error> => new Box<Error>(new Snag(id))
export const newParcel = (id: i32): Parcel => new Parcel(new Box<Error>(new Snag(id)))
export const newDiary = (id: i32): Diary => new Diary(new Log(new Snag(id)))
export const noteError = (line: Line, e: Error): void => fillError(line, e)
export const noteMaybeError = (line: Line, e: Error | null): void => {
  if (e !== null) {
    fillError(line, e)
  }
}
export const noteLog = (line: Line, log: Log): void => fillError(line, log.last)
export const noteTrace = (line: Line, trace: Trace): void => {
  const snag = new Snag(line.id)
  fillError(line, snag)
  trace.last = snag
}
export const noteBatch = (line: Line, batch: Batch): void => fillError(line, batch.all[0])
export const noteAttempt = (line: Line, attempt: Attempt): void => {
  const end = attempt.end
  if (!end.ok) {
    fillError(line, end.error)
  }
}
export const noteBox = (line: Line, box: Box<Error>): void => fillError(line, box.value)
export const noteParcel = (line: Line, parcel: Parcel): void => fillError(line, parcel.box.value)
export const noteDiary = (line: Line, diary: Diary): void => {
  const log = diary.logs.get("a")
  if (log !== undefined) {
    fillError(line, log.last)
  }
}
/** An `Error` that holds `line`'s pointer, and the object another call would keep it in. */
export const errorOf = (line: Line): Error => {
  const snag = new Snag(line.id)
  fillError(line, snag)
  return snag
}
export const stash = (log: Log, e: Error): void => {
  log.last = e
}
/** An interface of the program's own is judged as `Error` is: this one has a class with a place. */
export interface Numbered {
  readonly id: i32
}
export class Jack implements Numbered {
  readonly id: i32
  readonly slot: Slot
  constructor(id: i32) {
    this.id = id
    this.slot = new Slot(id)
  }
}
/** No class of this one has, so a call may take it beside a handle. */
export interface Dated {
  readonly day: i32
}
export class Stamp implements Dated {
  readonly day: i32
  readonly next: Dated | null
  constructor(day: i32, next: Dated | null) {
    this.day = day
    this.next = next
  }
}
export const newJack = (id: i32): Numbered => new Jack(id)
export const newStamp = (day: i32): Dated => new Stamp(day, new Stamp(day, null))
export const hasNumber = (line: Line, item: Numbered): boolean => item.id === line.id
export const hasDay = (line: Line, item: Dated): boolean => item.day === line.id

/** C has no type for the elements, so not even `ffi` has this one. */
export const digits = (list: integer<0, 9>[]): i32 => list.length

/** It takes one of the members, and a Rust enum has them all. */
export const onlyHigh = (level: Level.High): i32 => level === Level.High ? 1 : 0
/** One with such a field, which safe code can only read. */
export interface Peak {
  level: Level.High
}
export const peak = (): Peak => ({ level: Level.High })

export const length = (text: string): i32 => text.length

/** Ends the process: `n` is a range Nish checks when it runs. */
export const boom = (n: i32): i32 => {
  if (n > 0) {
    panic("no")
  }
  return n
}
