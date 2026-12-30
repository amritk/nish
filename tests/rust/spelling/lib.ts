// WP99 S16: names Rust cannot take as they are. `_` names nothing, a `$` is a
// letter in Nish alone, and a parameter may not have the name of a member of its
// own enum. A letter past ASCII stays.

import { openCord } from "./cord"

declare class Wire {}
declare function wire_open(id: i32): Wire | null
declare function wire_close(wire: Wire): void

/** `cord.ts` has a class of this name too, so each symbol carries its module's. */
class Line {
  readonly wire: Wire | null
  constructor() {
    this.wire = wire_open(1)
  }
  [Symbol.dispose](): void {
    const wire = this.wire
    if (wire !== null) {
      wire_close(wire)
    }
  }
}
export const openWire = (): Line => new Line()
export const useCord = (): void => {
  using cord = openCord()
}

export class _ {
  readonly _: i32
  readonly é: i32
  readonly $a: i32
  readonly $b: i32
  constructor() {
    this._ = 1
    this.é = 2
    this.$a = 3
    this.$b = 4
  }
}
export const blank = (): _ => new _()

export enum Clé {
  _ = 1,
  É = 2,
  $a = 3,
}
export const pick = (_: Clé, $a: i32, $b: i32): Clé => ($a < $b ? _ : Clé.$a)

/** No class here that an `Error` can stand for has a place, so a call may take two. */
export class Blot implements Error {
  readonly name: string = "Blot"
  readonly message: string
  readonly cause: Error | null
  constructor(message: string, cause: Error | null) {
    this.message = message
    this.cause = cause
  }
}
export const newBlot = (message: string): Error => new Blot(message, new Blot("ink", null))
export const sameMessage = (a: Error, b: Error): boolean => a.message === b.message
