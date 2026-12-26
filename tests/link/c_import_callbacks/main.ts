// WP99 S25: `visits.ts` is generated from `c/visits.h` with no override (the
// module's `Regenerate:` line), so nothing here is declared by hand: a
// qsort-shaped comparison, a `_Nullable` callback given a function and then
// `null`, and two C arrays read through their addresses.
import { readCBytes, readCString } from "nish:unsafe"
import { visits_each, visits_sort, visits_version, visits_weights } from "./visits"

/** The `int` in `bytes`: every weight fits in its first, least significant byte. */
const intAt = (bytes: readonly u8[]): i32 => (bytes.length === 0 ? 0 : toI32(bytes[0]))

function ascending(a: CPtr | null, b: CPtr | null): i32 {
  if (a === null || b === null) {
    return 0
  }
  return intAt(readCBytes(a, 4)) - intAt(readCBytes(b, 4))
}

function show(ctx: CPtr | null, weight: i32): i32 {
  console.log(`${ctx === null ? "no context" : "context"} ${weight}`)
  return weight
}

export const main = (): i32 => {
  console.log(readCString(visits_version))
  console.log(`sum ${visits_each(show, null)}`)
  visits_sort(visits_weights, toU64(3), toU64(4), ascending)
  console.log(`sum ${visits_each(show, visits_weights)}`)
  console.log(`none ${visits_each(null, null)}`)
  return 0
}
