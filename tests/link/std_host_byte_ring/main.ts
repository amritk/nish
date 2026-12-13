// `nish/host/ring`'s byte ring: an empty ring, records first in first out
// across the wrap of the slots and of the counts, an exact fit and the push
// refused after it, an empty record, a destination too short (the record
// stays queued), ranges outside the source, a ring too short to hold a
// record, and counts and a record length a page wrote out of protocol. The
// ring is module storage lent to the ring's `u8[]` parameters, as a wasm
// module holds it, with guard bytes after it that no call may touch.
import { byteRingFree, byteRingPeekLength, byteRingPush, byteRingShift } from "nish/host/ring"
import { Suite } from "nish/testing"

// Head, tail and 16 slots.
const RING = new Array<u8>(8 + 16)
const SRC = new Array<u8>(32)
const DST = new Array<u8>(32)
const SHORT = new Array<u8>(8 + 3)
const TINY = new Array<u8>(5)
// The header alone, one slot, and the four slots an empty record takes.
const BARE = new Array<u8>(8)
const ONE = new Array<u8>(8 + 1)
const FOUR = new Array<u8>(8 + 4)

/** Stores `count` at byte `at` of the header, least significant byte first. */
const setCount = (ring: u8[], at: i32, count: i32): void => {
  for (let i = 0; i < 4; i++) {
    const k = at + i
    if (k >= 0 && k < toI32(ring.length)) {
      ring[k] = toU8((count >> (8 * i)) & 255)
    }
  }
}

/** The count at byte `at` of the header. */
const count = (ring: u8[], at: i32): i32 => {
  let v: i32 = 0
  for (let i = 0; i < 4; i++) {
    const k = at + i
    if (k >= 0 && k < toI32(ring.length)) {
      v = v | (toI32(ring[k]) << (8 * i))
    }
  }
  return v
}

/** The sum of `n` bytes of `b` from `at`, to tell one record's bytes from another's. */
const sum = (b: u8[], at: i32, n: i32): i32 => {
  let s: i32 = 0
  for (let i = at; i < at + n && i >= 0 && i < toI32(b.length); i++) {
    s = s + toI32(b[i])
  }
  return s
}

/** `DST` filled with 255, so a byte a shift did not write shows. */
const clearDst = (): void => {
  for (let i = 0; i < toI32(DST.length); i++) {
    DST[i] = 255
  }
}

export const main = (): number => {
  const t = new Suite("byte ring")
  for (let i = 0; i < toI32(SRC.length); i++) {
    SRC[i] = toU8(i + 1)
  }

  t.eqI32("empty: the longest record is the slots less a length", byteRingFree(RING), 12)
  t.eqI32("empty: peek answers -1", byteRingPeekLength(RING), -1)
  t.eqI32("empty: shift answers -1", byteRingShift(RING, DST, 0), -1)
  t.eqI32("empty: shift leaves the head", count(RING, 0), 0)

  t.ok("push: five bytes", byteRingPush(RING, SRC, 0, 5))
  t.eqI32("push: the tail is past the length and the bytes", count(RING, 4), 9)
  t.eqI32("push: the length is stored least significant first", toI32(RING[8]), 5)
  t.eqI32("push: the bytes follow it", toI32(RING[12]), 1)
  t.eqI32("push: free falls by the record", byteRingFree(RING), 3)
  t.eqI32("push: peek gives the length", byteRingPeekLength(RING), 5)
  t.eqI32("push: peek leaves the head", count(RING, 0), 0)
  t.eqBool("full: a record one byte too long is refused", byteRingPush(RING, SRC, 0, 4), false)
  t.eqI32("full: the tail did not move", count(RING, 4), 9)
  t.ok("fit: a record of exactly the free bytes", byteRingPush(RING, SRC, 5, 3))
  t.eqI32("fit: nothing more fits", byteRingFree(RING), -1)
  t.eqBool("fit: an empty record is refused in a full ring", byteRingPush(RING, SRC, 0, 0), false)

  clearDst()
  t.eqI32("short dst: answers -2", byteRingShift(RING, DST, 28), -2)
  t.eqI32("short dst: the record stays queued", byteRingPeekLength(RING), 5)
  t.eqI32("short dst: nothing was written", toI32(DST[28]), 255)
  t.eqI32("short dst: a negative offset answers -2", byteRingShift(RING, DST, -1), -2)
  t.eqI32("order: first in", byteRingShift(RING, DST, 2), 5)
  t.eqI32("order: its bytes", sum(DST, 2, 5), 15)
  t.eqI32("order: the byte before is not written", toI32(DST[1]), 255)
  t.eqI32("order: the byte after is not written", toI32(DST[7]), 255)
  t.eqI32("order: second", byteRingShift(RING, DST, 0), 3)
  t.eqI32("order: its bytes", sum(DST, 0, 3), 21)
  t.eqI32("order: empty again", byteRingPeekLength(RING), -1)

  // Head and tail are at 16, the end of the slots: this record starts at slot
  // 0 again. The next one's length sits in slots 14 and 15 and 0 and 1, and
  // the one after, from slot 8, has its bytes on both sides of the end.
  t.ok("wrap: ten bytes from slot 0", byteRingPush(RING, SRC, 0, 10))
  t.eqI32("wrap: ten bytes back", byteRingShift(RING, DST, 0), 10)
  t.ok("wrap: a length across the end", byteRingPush(RING, SRC, 10, 6))
  t.eqI32("wrap: its first length byte is in slot 14", toI32(RING[8 + 14]), 6)
  t.eqI32("wrap: its first byte is in slot 2", toI32(RING[8 + 2]), 11)
  t.eqI32("wrap: peek reads the length across the end", byteRingPeekLength(RING), 6)
  clearDst()
  t.eqI32("wrap: six bytes back", byteRingShift(RING, DST, 0), 6)
  t.eqI32("wrap: its bytes", sum(DST, 0, 6), 81)
  t.ok("wrap: bytes across the end", byteRingPush(RING, SRC, 20, 8))
  t.eqI32("wrap: the fourth byte is in slot 15", toI32(RING[8 + 15]), 24)
  t.eqI32("wrap: the fifth is in slot 0", toI32(RING[8]), 25)
  clearDst()
  t.eqI32("wrap: eight bytes back", byteRingShift(RING, DST, 3), 8)
  t.eqI32("wrap: its bytes", sum(DST, 3, 8), 196)
  t.eqI32("wrap: the byte after is not written", toI32(DST[11]), 255)

  // The counts run modulo twice the capacity, 32: 20 and nine records of 11
  // slots is 119, which is 23.
  for (let i = 0; i < 9; i++) {
    byteRingPush(RING, SRC, i, 7)
    byteRingShift(RING, DST, 0)
  }
  t.eqI32("counts: the head stays below twice the capacity", count(RING, 0), 23)
  t.eqI32("counts: head and tail meet", count(RING, 4), 23)
  t.eqI32("counts: the last record's bytes", sum(DST, 0, 7), 84)

  t.ok("empty record: pushed", byteRingPush(RING, SRC, 0, 0))
  t.ok("empty record: one at the very end of the source", byteRingPush(RING, SRC, 32, 0))
  t.eqI32("empty record: peek answers 0, not -1", byteRingPeekLength(RING), 0)
  t.eqI32("empty record: shift answers 0 at the end of dst", byteRingShift(RING, DST, 32), 0)
  t.eqI32("empty record: the second", byteRingShift(RING, DST, 0), 0)
  t.eqI32("empty record: then empty", byteRingShift(RING, DST, 0), -1)

  t.eqBool("source: a negative length is refused", byteRingPush(RING, SRC, 0, -1), false)
  t.eqBool("source: a negative offset is refused", byteRingPush(RING, SRC, -1, 2), false)
  const slotsBefore = sum(RING, 8, 16)
  t.eqBool("source: a range past the end is refused", byteRingPush(RING, SRC, 30, 3), false)
  t.eqBool("source: an offset past the end is refused", byteRingPush(RING, SRC, 33, 0), false)
  t.eqBool("source: a length past an i32's sum is refused", byteRingPush(RING, SRC, 2, 2147483647), false)
  t.eqI32("source: none of them moved the tail", count(RING, 4), count(RING, 0))
  t.eqI32("source: none of them wrote a slot", sum(RING, 8, 16), slotsBefore)

  // A page that wrote the counts out of protocol: every read stays in the slots.
  setCount(RING, 0, 0)
  setCount(RING, 4, 0)
  t.ok("forged: a record to lose", byteRingPush(RING, SRC, 0, 4))
  // 2147483647 is 31 modulo twice the capacity: 31 bytes "waiting", held to the 16 slots.
  setCount(RING, 4, 2147483647)
  t.eqI32("forged tail: peek answers the record's length", byteRingPeekLength(RING), 4)
  t.eqI32("forged tail: a ring read as full has no room", byteRingFree(RING), -1)
  t.eqI32("forged tail: shift takes the record", byteRingShift(RING, DST, 0), 4)
  t.eqI32("forged tail: the head moved past it", count(RING, 0), 8)
  // -5 is 27 and -2147483648 is 0 modulo 32: five bytes wait from slot 11,
  // which is one record of one byte, at the last slot.
  setCount(RING, 0, -5)
  setCount(RING, 4, -2147483648)
  setCount(RING, 8 + 11, 1)
  RING[8 + 15] = 77
  t.eqI32("forged head: five bytes wait, so seven are free for a record", byteRingFree(RING), 7)
  t.eqI32("forged head: peek answers the record there", byteRingPeekLength(RING), 1)
  t.eqI32("forged head: shift takes it", byteRingShift(RING, DST, 0), 1)
  t.eqI32("forged head: its byte", toI32(DST[0]), 77)
  t.eqI32("forged head: the head is reduced once written", count(RING, 0), 0)
  t.ok("forged head: a push after", byteRingPush(RING, SRC, 0, 1))
  t.eqI32("forged head: the tail is reduced once written", count(RING, 4), 5)

  // Fewer than four bytes waiting cannot be a record.
  setCount(RING, 0, 0)
  setCount(RING, 4, 3)
  t.eqI32("corrupt size: peek answers -3", byteRingPeekLength(RING), -3)
  t.eqI32("corrupt size: peek changes nothing", count(RING, 0), 0)
  t.eqI32("corrupt size: shift answers -3", byteRingShift(RING, DST, 0), -3)
  t.eqI32("corrupt size: shift empties the ring", count(RING, 0), 3)
  t.eqI32("corrupt size: empty after", byteRingShift(RING, DST, 0), -1)

  // A length past what is waiting.
  setCount(RING, 0, 0)
  setCount(RING, 4, 0)
  byteRingPush(RING, SRC, 0, 4)
  RING[8] = 5
  clearDst()
  t.eqI32("corrupt length: peek answers -3", byteRingPeekLength(RING), -3)
  t.eqI32("corrupt length: shift answers -3", byteRingShift(RING, DST, 0), -3)
  t.eqI32("corrupt length: nothing was copied", toI32(DST[0]), 255)
  t.eqI32("corrupt length: the head meets the tail", count(RING, 0), 8)
  t.eqI32("corrupt length: the ring takes records again", byteRingFree(RING), 12)

  // A size past the 16 slots reads as 16 waiting, so a length of 14 is no record.
  setCount(RING, 0, 0)
  setCount(RING, 4, 20)
  RING[8] = 14
  RING[9] = 0
  RING[10] = 0
  RING[11] = 0
  t.eqI32("corrupt size past the slots: peek answers -3", byteRingPeekLength(RING), -3)
  t.eqI32("corrupt size past the slots: shift answers -3", byteRingShift(RING, DST, 0), -3)
  t.eqI32("corrupt size past the slots: emptied", byteRingPeekLength(RING), -1)

  // A length with its top bit set, which no `i32` holds.
  setCount(RING, 0, 0)
  setCount(RING, 4, 0)
  byteRingPush(RING, SRC, 0, 4)
  RING[11] = 128
  t.eqI32("corrupt top byte: peek answers -3", byteRingPeekLength(RING), -3)
  t.eqI32("corrupt top byte: shift answers -3", byteRingShift(RING, DST, 0), -3)
  t.eqI32("corrupt top byte: emptied", byteRingPeekLength(RING), -1)
  RING[11] = 0

  // A ring with fewer than four slots holds no record, and one shorter than
  // its header has no counts.
  t.eqI32("short: no record fits", byteRingFree(SHORT), -1)
  t.eqBool("short: an empty record is refused", byteRingPush(SHORT, SRC, 0, 0), false)
  t.eqI32("short: peek answers -1", byteRingPeekLength(SHORT), -1)
  t.eqI32("short: shift answers -1", byteRingShift(SHORT, DST, 0), -1)
  setCount(SHORT, 4, 2)
  t.eqI32("short: bytes waiting are not a record", byteRingShift(SHORT, DST, 0), -3)
  t.eqI32("tiny: no record fits", byteRingFree(TINY), -1)
  t.eqBool("tiny: a push is refused", byteRingPush(TINY, SRC, 0, 0), false)
  t.eqI32("tiny: peek answers -1", byteRingPeekLength(TINY), -1)
  t.eqI32("tiny: shift answers -1", byteRingShift(TINY, DST, 0), -1)
  t.eqI32("tiny: nothing was written", sum(TINY, 0, 5), 0)

  // Lengths 8, 9 and 12: no slot, one slot, and room for an empty record only.
  t.eqI32("bare: no record fits", byteRingFree(BARE), -1)
  t.eqBool("bare: an empty record is refused", byteRingPush(BARE, SRC, 0, 0), false)
  setCount(BARE, 4, 5)
  t.eqI32("bare: a forged tail is no bytes waiting, peek answers -1", byteRingPeekLength(BARE), -1)
  t.eqI32("bare: shift answers -1", byteRingShift(BARE, DST, 0), -1)
  t.eqI32("bare: the header is as the page left it", sum(BARE, 0, 8), 5)
  t.eqI32("one: no record fits", byteRingFree(ONE), -1)
  t.eqBool("one: an empty record is refused", byteRingPush(ONE, SRC, 0, 0), false)
  t.eqI32("one: peek answers -1", byteRingPeekLength(ONE), -1)
  setCount(ONE, 4, 1)
  t.eqI32("one: a byte waiting is not a record", byteRingPeekLength(ONE), -3)
  t.eqI32("one: shift answers -3", byteRingShift(ONE, DST, 0), -3)
  t.eqI32("one: and empties the ring", byteRingShift(ONE, DST, 0), -1)
  t.eqI32("one: the slot was not written", toI32(ONE[8]), 0)
  t.eqI32("four: an empty record fits", byteRingFree(FOUR), 0)
  t.eqBool("four: a one-byte record is refused", byteRingPush(FOUR, SRC, 0, 1), false)
  // Three rounds take the counts through their wrap at 8.
  for (let round = 0; round < 3; round++) {
    t.ok("four: an empty record is pushed", byteRingPush(FOUR, SRC, 0, 0))
    t.eqI32("four: then the ring is full", byteRingFree(FOUR), -1)
    t.eqBool("four: a second is refused", byteRingPush(FOUR, SRC, 0, 0), false)
    t.eqI32("four: peek answers 0", byteRingPeekLength(FOUR), 0)
    t.eqI32("four: shift answers 0", byteRingShift(FOUR, DST, 0), 0)
    t.eqI32("four: then empty", byteRingShift(FOUR, DST, 0), -1)
  }
  t.eqI32("four: the tail wrapped at twice the capacity", count(FOUR, 4), 4)
  t.eqI32("four: the head met it", count(FOUR, 0), 4)

  return t.done()
}
