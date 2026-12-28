// `nish/property` with properties that hold: each draw stays in its range and
// reaches both ends of it, over the seeds a program checks by default. What a
// failure prints is `tests/link/std_property_fail`, and the environment
// variables are the `std_property` section of `tests/run.js`.
//
// The module is imported by its path so that the last release compiles this
// program too, and the two compilers' output can be compared.
import { Suite } from "nish/testing"
import { Tape, checkProperty } from "../../../std/property.ts"

/** Whether a draw has answered each end of its range: a generator stuck on one value would keep every property below true. */
class Reached {
  low: boolean = false
  high: boolean = false
}

export const propertyHoldsChecks = (): i32 => {
  const t = new Suite("property")

  const small = new Reached()
  checkProperty(t, "int stays from lo to hi", 200, (tape: Tape): boolean => {
    const n: i32 = tape.int(-3, 3)
    small.low = small.low || n === -3
    small.high = small.high || n === 3
    return n >= -3 && n <= 3
  })
  t.ok("int answers lo", small.low)
  t.ok("int answers hi", small.high)

  const wide = new Reached()
  checkProperty(t, "int takes the whole i32 range", 200, (tape: Tape): boolean => {
    const n: i32 = tape.int(-2147483648, 2147483647)
    wide.low = wide.low || n < -1000000000
    wide.high = wide.high || n > 1000000000
    return true
  })
  t.ok("the low quarter of the range is drawn", wide.low)
  t.ok("the high quarter of the range is drawn", wide.high)

  checkProperty(
    t,
    "int answers lo when hi is not above it",
    20,
    (tape: Tape): boolean =>
      tape.int(5, 5) === 5 &&
      tape.int(7, -7) === 7 &&
      tape.int(2147483647, -2147483648) === 2147483647 &&
      tape.int(-2147483648, -2147483648) === -2147483648
  )

  const either = new Reached()
  checkProperty(t, "bool draws", 50, (tape: Tape): boolean => {
    if (tape.bool()) {
      either.high = true
    } else {
      either.low = true
    }
    return true
  })
  t.ok("bool answers true", either.high)
  t.ok("bool answers false", either.low)

  const lengths = new Reached()
  const values = new Reached()
  checkProperty(t, "bytes holds up to max", 200, (tape: Tape): boolean => {
    const bytes = tape.bytes(4)
    const length: i32 = toI32(bytes.length)
    lengths.low = lengths.low || length === 0
    lengths.high = lengths.high || length === 4
    for (const b of bytes) {
      values.low = values.low || toI32(b) < 16
      values.high = values.high || toI32(b) >= 240
    }
    return length <= 4
  })
  t.ok("bytes answers none", lengths.low)
  t.ok("bytes answers max", lengths.high)
  t.ok("a low byte is drawn", values.low)
  t.ok("a high byte is drawn", values.high)

  checkProperty(
    t,
    "bytes answers none for a max of 0 or below",
    20,
    (tape: Tape): boolean =>
      toI32(tape.bytes(0).length) === 0 && toI32(tape.bytes(-1).length) === 0
  )

  t.ok(
    "checkProperty answers true when it held",
    checkProperty(t, "holds", 1, (tape: Tape): boolean => tape.int(0, 9) < 10)
  )
  return t.done()
}
