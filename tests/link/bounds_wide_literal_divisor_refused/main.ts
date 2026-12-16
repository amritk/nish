// The refused twin of `bounds_wide_literal_divisor`: `-60000000000` for its
// `60000000000`. `provesDivisor` takes a literal only when it is at least
// one, so a negative divisor is judged as any other and, with no range or
// guard to read, stays a panic site `--deny-panics` (`args`) refuses. A rule
// that took any nonzero literal would build this case.
const minutes = (nanos: i64): i64 => nanos / -60000000000

export const main = (): i32 => (minutes(120000000000) < 0 ? 0 : 1)
