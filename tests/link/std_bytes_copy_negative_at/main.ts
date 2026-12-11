// `nish/bytes`'s `copyBytes` with a negative destination offset: the call
// panics before any byte of the destination is written. This fails if the
// contract's `at < 0` clause is dropped (std/bytes.ts): the two window clauses
// alone let this call through. No `--deny-panics` case can pin this clause,
// since a caller that proves a window has proved its count and offset
// non-negative too (`src/analysis/caller-contract.ts`). `std_bytes_copy_outside` is a
// source window past its end.
import { copyBytes } from "nish/bytes"

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet"): it panics when run.
  const hidden: i32[] = [-1]
  const src: u8[] = [toU8(1), toU8(2), toU8(3), toU8(4)]
  const dst: u8[] = [toU8(0), toU8(0), toU8(0), toU8(0)]
  copyBytes(dst, 0, src, 1, 3)
  console.log(`${dst[0]} ${dst[1]} ${dst[2]} ${dst[3]}`)
  copyBytes(dst, hidden[0], src, 0, 1)
  console.log(`${dst[0]} ${dst[1]} ${dst[2]} ${dst[3]}`)
  return 0
}
