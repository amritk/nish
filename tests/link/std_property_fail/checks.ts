// `nish/property` with properties that fail on purpose, so expected.out pins
// what a failure prints and how far each one is reduced. The exit code is 1.
// `tests/link/std_property` holds the properties that pass, and says why the
// module is imported by its path.
import { Suite } from "nish/testing"
import { Tape, checkProperty } from "../../../std/property.ts"

/** State a property keeps outside its tape, which is what one must not do. */
class Runs {
  started: boolean = false
}

export const propertyFailChecks = (): i32 => {
  const t = new Suite("property-fail")

  // A length and that many values: both the length and the values go down.
  checkProperty(t, "few are over 50", 100, (tape: Tape): boolean => {
    const n: i32 = tape.int(0, 30)
    let over: i32 = 0
    for (let i: i32 = 0; i < n; i += 1) {
      if (tape.int(0, 100) > 50) {
        over += 1
      }
    }
    return over < 3
  })

  // The draw is above 2^31, where a halving that read it as signed would fail.
  checkProperty(
    t,
    "a wide range is under 1500000000",
    100,
    (tape: Tape): boolean => tape.int(-2147483648, 2147483647) < 1500000000
  )

  // Reduced towards lo, not towards 0.
  checkProperty(t, "below -50", 100, (tape: Tape): boolean => tape.int(-100, 100) < -50)

  checkProperty(t, "never true", 100, (tape: Tape): boolean => !tape.bool())

  checkProperty(t, "no byte is over 199", 100, (tape: Tape): boolean => {
    for (const b of tape.bytes(8)) {
      if (toI32(b) > 199) {
        return false
      }
    }
    return true
  })

  // Fails for every input, so nothing is left of the tape. The first still
  // reads a value, and a read past the end of a tape is the simplest one.
  checkProperty(t, "fails after a read", 100, (tape: Tape): boolean => tape.int(3, 9) < 0)
  checkProperty(t, "fails with no read", 100, (_tape: Tape): boolean => false)

  // Fails the first time it runs and never again, so its values are not why.
  const runs = new Runs()
  checkProperty(t, "reads more than its tape", 100, (tape: Tape): boolean => {
    const n: i32 = tape.int(1, 1)
    const again: boolean = runs.started
    runs.started = true
    return again && n === 1
  })

  t.eqBool(
    "a property asked for no cases fails",
    checkProperty(t, "no cases", 0, (_tape: Tape): boolean => true),
    false
  )
  return t.done()
}
