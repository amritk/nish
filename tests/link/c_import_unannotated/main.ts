// WP99 S12: the two ways to hand an array to a library whose header says
// nothing about memory. `vendor/tally.h` is the library's own, so `tally_sum`
// takes a `CPtr`: `copied` fills memory from the library's allocator, and
// `lent` passes the array itself through `near_sum`, a C function of this
// package whose header carries the annotation.
import { near_sum } from "c:near"
import { tally_alloc, tally_free, tally_sum } from "c:tally"
import { writeCBytes } from "nish:unsafe"
import { show } from "./show"

const copied = (data: readonly u8[]): u32 => {
  const room = tally_alloc(toU64(data.length))
  if (room === null) return 0
  writeCBytes(room, data)
  const sum = tally_sum(room, toU64(data.length))
  tally_free(room)
  return sum
}

const lent = (data: readonly u8[]): u32 => near_sum(data, toU64(data.length))

export const main = (): i32 => {
  const data: u8[] = [100, 200, 250, 50]
  show(copied(data))
  show(lent(data))
  return 0
}
