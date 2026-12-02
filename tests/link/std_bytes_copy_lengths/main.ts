// `copyBytes` for every count from 0 to 64, against a byte-at-a-time
// reference. Natively a count up to 32 is copied with overlapping load/store
// pairs and a longer one with `llvm.memmove`, so the counts cross every pair
// width (1-3, 4-7, 8-16, 17-32) and the switch to the memmove. Each count is
// copied between two arrays and within one array at shifts down and up, both
// apart and overlapping: a pair loads every byte before it stores one, which
// is what keeps an overlapping copy `copyWithin`'s. The whole array is
// compared after each copy, so a store outside `dst[at..at+count)` fails it
// too. `expected.once` pins that the short path and the memmove are both in
// `copyBytes`.
import { copyBytes } from "nish/bytes"

const SIZE: i32 = 200
const BASE: i32 = 80
const MAX_COUNT: i32 = 64

/** The shifts a copy within one array moves its bytes by, down and up. */
const SHIFTS: readonly i32[] = [-40, -33, -17, -16, -9, -8, -5, -4, -3, -1, 0, 1, 3, 4, 5, 8, 9, 16, 17, 33, 40]

/** An array of `SIZE` bytes, each a different value from its neighbours, seeded by `seed`. */
const pattern = (seed: i32): u8[] => {
  const out: u8[] = new Array<u8>(SIZE)
  for (let i = 0; i < out.length; i++) {
    out[i] = toU8((i * 7 + seed) & 255)
  }
  return out
}

/** `copyBytes`'s answer, one byte at a time: the source bytes are read before any is written. */
const reference = (dst: u8[], at: i32, src: readonly u8[], from: i32, count: i32): void => {
  const held: u8[] = []
  for (let i = 0; i < count; i++) {
    const s = from + i
    if (s >= 0 && s < src.length) {
      held.push(src[s])
    }
  }
  for (let i = 0; i < held.length; i++) {
    const d = at + i
    if (d >= 0 && d < dst.length) {
      dst[d] = held[i]
    }
  }
}

/** Whether `got` is `want`, byte for byte. */
const same = (got: readonly u8[], want: readonly u8[]): boolean => {
  if (got.length !== want.length) {
    return false
  }
  for (let i = 0; i < got.length && i < want.length; i++) {
    if (got[i] !== want[i]) {
      return false
    }
  }
  return true
}

export const main = (): i32 => {
  let copies: i32 = 0
  let wrong: i32 = 0
  for (let count = 0; count <= MAX_COUNT; count++) {
    // Between two arrays, at different offsets in each.
    const src = pattern(11)
    const dst = pattern(5)
    const want = pattern(5)
    copyBytes(dst, BASE + 3, src, BASE - 7, count)
    reference(want, BASE + 3, src, BASE - 7, count)
    copies += 1
    if (!same(dst, want)) {
      console.log(`two arrays, count ${count}: wrong`)
      wrong += 1
    }
    // Within one array: a negative shift copies down (forward), a positive one up (backward).
    for (const shift of SHIFTS) {
      const one = pattern(3)
      const model = pattern(3)
      copyBytes(one, BASE + shift, one, BASE, count)
      reference(model, BASE + shift, model, BASE, count)
      copies += 1
      if (!same(one, model)) {
        console.log(`one array, count ${count}, shift ${shift}: wrong`)
        wrong += 1
      }
    }
  }
  console.log(`${copies} copies, ${wrong} wrong`)
  return wrong === 0 ? 0 : 1
}
