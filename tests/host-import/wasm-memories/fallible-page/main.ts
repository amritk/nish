// `string | null` and `Result<string, E>` answered through the guarded loader,
// which a program with storage or a host module gets: fallible.ts is the plain
// loader's program and covers each `E`. Here `E` can be a host handle, a host
// import runs inside the call, and a panic leaves the module dead.
import { say, Shape, shapeOf } from "./host"

export const CALLS = new Int32Array(1)

export const describe = (n: i32): Result<string, Shape> => {
  CALLS[0] = n
  if (n < 0) {
    return Err(shapeOf(n))
  }
  say(`describing ${n}`)
  return Ok(`shape ${n} é\u{1D11E}`)
}

export const label = (n: i32): string | null => (n < 0 ? null : n === 0 ? "" : `n=${n}`)

export const strict = (n: i32): Result<string, string> => {
  if (n > 9) {
    panic("too many")
  }
  return n < 0 ? Err(`bad ${n}`) : Ok(`good ${n}`)
}
