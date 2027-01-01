// WP99 S3: `readCBytes(p, n)` copies the `n` bytes at `p` into a new `u8[]`,
// and `writeCBytes(p, src)` copies an array's bytes to `p`. `ffi_bytes.c`
// holds `slab`, eight bytes C rewrites with `scramble`. Each copy is read
// after that write and after `churn` has filled the arena with other arrays,
// so a view of C's bytes, or a copy whose scope had been released, would print
// other values. The bytes hold a 0, which no `NUL` scan would pass. An empty
// array writes nothing, and a `NULL` with a count of 0 answers an empty one.
import { readCBytes, writeCBytes } from "nish:unsafe";

declare function slabPtr(): CPtr
declare function nullPtr(): CPtr
declare function scramble(): void
declare function slabSum(): i32
// Answers the address it is lent, moved on by two bytes.
declare function shifted(bytes: u8[], count: u64): CPtr

// The copy is made in a function whose scope ends at its return.
const copied = (n: i32): u8[] => readCBytes(slabPtr(), n)

const fill = (): u8[] => {
  const xs: u8[] = [99, 99, 99, 99, 99, 99, 99, 99]
  return xs
}

const churn = (): i32 => {
  let total = 0
  for (let i = 0; i < 64; i++) {
    total = total + fill().length
  }
  return total
}

const store = (bytes: readonly u8[]): void => {
  writeCBytes(slabPtr(), bytes)
}

const show = (label: string, xs: readonly u8[]): void => {
  let line = `${label}: ${xs.length} [`
  for (const x of xs) {
    line = `${line} ${x}`
  }
  console.log(`${line} ]`)
}

export const run = (): i32 => {
  store([1, 0, 255, 4, 5, 6, 7, 8])
  console.log(`C sums ${slabSum()}`)
  const kept = copied(8)
  const three = 3
  const head = readCBytes(slabPtr(), three)
  console.log(`churned ${churn()}`)
  scramble()
  show("kept", kept)
  show("head", head)
  show("fresh", copied(2))

  // The copy grows as any array does, and leaves C's bytes alone.
  head.push(77)
  head[0] = 9
  show("grown", head)

  store([])
  console.log(`C sums ${slabSum()}`)
  show("none", readCBytes(slabPtr(), 0))
  show("null", readCBytes(nullPtr(), 0))

  // `p` may point into `src`, whose buffer has room past its length here. The
  // copy is as if through a buffer in between, and `self` is read again after.
  const self: u8[] = [1, 2, 3, 4, 5, 6, 7, 8]
  self.pop()
  self.pop()
  const third = self[2]
  writeCBytes(shifted(self, toU64(self.length)), self)
  console.log(`${third} then ${self[2]}`)
  show("self", self)
  return 0
};
