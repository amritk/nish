import { readCBytes, writeCBytes } from "nish:unsafe"

declare function calloc(count: u64, size: u64): CPtr | null
declare function free(p: CPtr): void

const throughC = (bytes: readonly u8[], n: i32): u8[] => {
  const p = calloc(16, 1)
  if (p === null || bytes.length > 16 || n > 16) {
    return []
  }
  writeCBytes(p, bytes)
  const back = n >= 0 ? readCBytes(p, n) : readCBytes(p, 16)
  free(p)
  return back
}

export const main = (): i32 => (throughC([1, 2, 3], 3).length === 3 ? 0 : 1)
