// The other module of tests/rust/edges/lib.ts, and the only one that declares
// an error with a place. lib.ts sees an `Error` alone.

import { Slot } from "./lib"

/**
 * An error with a place, which every `Error` can stand for: an interface shows
 * its own fields, and `findCause` answers the class again.
 */
class Snag implements Error {
  readonly name: string = "Snag"
  readonly message: string = "snagged"
  readonly cause: Error | null = null
  readonly slot: Slot
  constructor(id: i32) {
    this.slot = new Slot(id)
  }
}
export const snagged = (id: i32): Error => new Snag(id)
/** The slot of the `Snag` that `e` is or wraps. */
export const slotIn = (e: Error): Slot | null => {
  const snag: Snag | null = findCause(e)
  return snag === null ? null : snag.slot
}
