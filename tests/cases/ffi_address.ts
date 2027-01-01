// WP99 S25: `declare const x: CAddress` is the address of a C array global.
// The name reads as the address of the symbol, a `CPtr` that is never null,
// and nothing is loaded from `x` for it: `readCString` and `readCBytes` read
// the elements, and C's writes between two reads show in the second.
import { readCBytes, readCString } from "nish:unsafe";

declare const version: CAddress
declare const table: CAddress
declare const line: CAddress

declare function setLine(first: u8): void
declare function sumOf(xs: CPtr, n: i32): i32
declare function sameAsTable(p: CPtr | null): boolean

const addressOfTable = (): boolean => sameAsTable(table)

export const run = (): i32 => {
  console.log(`version ${readCString(version)}`)
  console.log(`sum ${sumOf(table, 4)}, table ${addressOfTable()}, line ${sameAsTable(line)}`)
  const before = readCBytes(line, 3)
  setLine(90)
  const after = readCBytes(line, 3)
  console.log(`line ${before[0]} then ${after[0]}, ${after[1]} ${after[2]}`)
  const at: CPtr = version
  console.log(`held ${readCString(at)}`)
  return 0
}
