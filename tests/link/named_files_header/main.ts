// The header of a build that names `main.ts` alone says nothing of `util.ts`:
// not its C struct, not a `_free` for its handle, and no refusal for generics
// with no instantiation. `c/probe.c` reuses the names, so a header that
// declared one would not compile there.
import { Lease, packetOf, sizeOf } from "./util"
import { probe } from "./sys"

export const plus = (n: i32): i32 => n + 1

export const main = (): i32 => {
  using lease = new Lease(4)
  console.log(sizeOf(packetOf(lease.depth())))
  console.log(probe(1))
  return 0
}
