// Every type that crosses from a store class to the page, in two classes that
// share one `Rt`: the store_class section drives it through its loader
// (kinds.drive.mjs). `Shelf` also has each member the page does not see.
import { ListSignal, Ref, Rt, Signal, signal, Store } from "nish/signals"

type Percent = integer<0, 100>

class Reading {
  readonly at: f64
  readonly count: u32
  readonly total: i64
  readonly label: string
  readonly ok: boolean
  readonly fill: Percent
  private readonly hidden: i32
  constructor(at: f64, count: u32, total: i64, label: string, ok: boolean) {
    this.at = at
    this.count = count
    this.total = total
    this.label = label
    this.ok = ok
    this.fill = count > 100 ? 100 : 7
    this.hidden = 1
  }
  weight(): i32 {
    return this.hidden
  }
}

const isHigh = (level: Signal<f64>): boolean => level.get() > 10.0
const doubled = (level: Signal<f64>): f64 => level.get() * 2.0
const nameCount = (names: ListSignal<string>): i32 => names.length()

/** One signal of each scalar, a list of strings and a list of a wider class. */
export class Shelf {
  readonly level: Signal<f64>
  readonly on: Signal<boolean>
  readonly name: Signal<string>
  readonly small: Signal<i32>
  readonly wide: Signal<i64>
  readonly wideUnsigned: Signal<u64>
  readonly unsigned: Signal<u32>
  readonly high: Ref<boolean>
  readonly double: Ref<f64>
  readonly names: ListSignal<string>
  readonly nameCount: Ref<i32>
  readonly readings: ListSignal<Reading>
  private readonly secret: Signal<i32>
  protected readonly guarded: Signal<i32>
  private calls: i32

  constructor(rt: Rt, levels: Store<Signal<f64>>, lists: Store<ListSignal<string>>) {
    this.level = signal(rt, toF64(0))
    this.on = signal(rt, false)
    this.name = signal(rt, "")
    this.small = signal(rt, toI32(0))
    this.wide = signal(rt, toI64(0))
    this.wideUnsigned = signal(rt, toU64(0))
    this.unsigned = signal(rt, toU32(0))
    this.high = levels.computedBool(this.level, isHigh)
    this.double = levels.computedF64(this.level, doubled)
    this.names = new ListSignal<string>(rt)
    this.nameCount = lists.computedI32(this.names, nameCount)
    this.readings = new ListSignal<Reading>(rt)
    this.secret = signal(rt, toI32(0))
    this.guarded = signal(rt, toI32(0))
    this.calls = 0
  }

  setLevel(level: f64): void {
    this.level.set(level)
  }
  setOn(on: boolean): boolean {
    this.on.set(on)
    return !on
  }
  setName(name: string): string {
    this.name.set(name)
    return `<${name}>`
  }
  setWide(wide: i64, unsigned: u64, small: u32): i64 {
    this.wide.set(wide)
    this.wideUnsigned.set(unsigned)
    this.unsigned.set(small)
    return wide
  }
  setSmall(small: i32): void {
    this.small.set(small)
  }
  addName(name: string): void {
    this.names.push(name)
  }
  addReading(at: f64, count: u32, total: i64, label: string, ok: boolean): void {
    this.readings.push(new Reading(at, count, total, label, ok))
  }
  /** Writes two signals of the page's and two the page cannot see. */
  both(): void {
    this.on.set(!this.on.get())
    this.small.set(7)
    this.secret.set(7)
    this.guarded.set(7)
    this.touch()
  }
  private touch(): void {
    const calls = this.calls
    if (calls < 1000000) this.calls = calls + 1
  }
}

/** A second class: its own handles, and signal numbers that follow `Shelf`'s. */
export class Counter {
  readonly count: Signal<i32>
  constructor(rt: Rt) {
    this.count = signal(rt, toI32(0))
  }
  /** The count, held to 100. */
  percent(): Percent {
    const now = this.count.get()
    return now >= 0 && now <= 100 ? now : 100
  }
  add(by: i32): i32 {
    const now = this.count.get()
    if (by > 0 && by < 1000 && now >= 0 && now < 1000000) this.count.set(now + by)
    return this.count.get()
  }
}

/** An ordinary export beside them: the bridge adds to the loader, not replaces. */
export const answer = (): i32 => 42
