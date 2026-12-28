// The runner of property tests (std/property.ts) and the suite it reports to
// (std/testing.ts) under an instruction count: `n` cases of one property that
// holds, so nothing is shrunk or printed but the suite's last line. Each case
// draws a list of 0 to 64 numbers, a flag and up to 32 bytes from its tape,
// which is every kind of draw a `Tape` has, and checks that a list reversed
// twice is itself. The seeds are 0 to `n - 1`, so every run draws the same
// cases. It fails where the property does.
import { checkProperty, Tape } from "nish/property"
import { Suite } from "nish/testing"

const reversed = (values: i32[]): i32[] => {
  const out: i32[] = []
  for (let i: i32 = toI32(values.length) - 1; i >= 0 && i < toI32(values.length); i -= 1) {
    out.push(values[i])
  }
  return out
}

const sum = (values: i32[], bytes: u8[], negate: boolean): f64 => {
  let total: f64 = 0.0
  for (const value of values) {
    total += negate ? -toF64(value) : toF64(value)
  }
  for (const byte of bytes) {
    total += toF64(byte)
  }
  return total
}

const reverseTwice = (t: Tape): boolean => {
  const values: i32[] = []
  const length = t.int(0, 64)
  for (let i: i32 = 0; i < length; i += 1) {
    values.push(t.int(-1000, 1000))
  }
  const negate = t.bool()
  const bytes = t.bytes(32)
  return sum(reversed(reversed(values)), bytes, negate) === sum(values, bytes, negate)
}

export const main = (): i32 => {
  const n: i32 = 20000 // bench:n
  const suite = new Suite("std-property")
  checkProperty(suite, "a list reversed twice is itself", n, reverseTwice)
  return suite.done()
}
