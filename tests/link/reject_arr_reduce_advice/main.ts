// WP105 S1: which refusals of a `reduce` carry the advice to pass a typed first
// value, and which do not. `expected.json` holds every message whole, so advice
// added where it would mislead fails here, which a `.err` fragment cannot see.
import { reduce } from "nish/array"

interface Row {
  w: f32
  n: i64
  d: f64
  u: u32
}

const half = (x: i32): f64 => toF64(x)

const addByte = (a: i32, x: u8): u8 => x

const addWrong = (a: f64, x: i32): f64 => a

export const main = (): i32 => {
  const w: f32 = 1
  const n: i64 = 1
  const u: u32 = 1
  const zero: f64 = 0
  const rows: Row[] = [{ w, n, d: zero, u }]
  const xs: i32[] = [1]
  const bytes: u8[] = [1]
  const reals: f64[] = [1]
  const start = "b"
  // The callback sums in a wider type than the start value's: advice.
  const inF32 = rows.reduce((s, r) => s + r.w, 0)
  const inI64 = rows.reduce((s, r) => s + r.n, 0)
  const inParens = rows.reduce(((s, r) => s + r.d), 0)
  // Neither operand is the accumulator, or the sum would wrap: none.
  const neither = rows.reduce((s, r) => r.d + r.n, 0)
  const unsigned = rows.reduce((s, r) => s + r.u, 0)
  // No fold at all: none.
  const mapped = xs.map((x): i32 => x + zero)
  const some = xs.some(half)
  // A named callback whose answer is no type to fold in, or already the accumulator's: none.
  const narrow = bytes.reduce(addByte, 0)
  const element = reals.reduce(addWrong, zero)
  // A start value already refused is not refused again for its type.
  const unknown = xs.reduce((a, x) => a + x, missing)
  const direct = reduce(xs, (a, x) => a + x, missing)
  const nested = xs.reduce((a, x) => a + x, 1 + missing)
  const looked = xs.reduce((a, x) => a + x, xs[missing])
  // The three-parameter form refuses the same accumulators.
  const text = xs.reduce((s, x, i) => s, start)
  return 0
}
