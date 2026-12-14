/**
 * `nish/host/ring` — a single-producer, single-consumer ring of `i32` words
 * over module storage, shared by a wasm module and the page that drives it
 * (`docs/wp50-wasm-host.md` §11).
 *
 * The ring is an `Int32Array` the program declares as module storage, so the
 * page reaches the same words through the `Layout` the loader hands it:
 *
 *     import { ringShift, ringSize } from "nish/host/ring";
 *
 *     const INPUT = new Int32Array(2 + 64); // head, tail, then 64 slots
 *
 *     export const tick = (): void => {
 *       while (ringSize(INPUT) > 0) {
 *         steer(ringShift(INPUT));
 *       }
 *     }
 *
 * Word 0 is the **head** and word 1 the **tail**, each a count of words taken
 * and put kept modulo twice the capacity (the length less two), so neither
 * overflows and `tail - head` (modulo the same) is the number waiting: 0 is
 * empty and the capacity is full. Slot `count % capacity` holds the word put
 * at that count. One side only advances the tail and the other only the head:
 * that is the whole protocol, and it needs no atomics because the page and the
 * module run on one thread and never at once. `nish/page`'s `ringOver` is the
 * page's half, over the same layout and arithmetic.
 *
 * A zero-filled ring (what module storage starts as) is empty. A ring whose
 * counts a buggy page wrote out of protocol is still never read out of
 * bounds: each count is reduced modulo twice the capacity before it is used,
 * and a size past the capacity reads as full, so `ringPush` refuses and
 * `ringShift` takes words until the counts agree again.
 *
 * The **byte ring** carries whole variable-length messages through one `u8[]`
 * of module storage (`byteRingPush`, `byteRingShift`, `byteRingPeekLength`,
 * `byteRingFree`). Bytes 0 to 3 are the head and bytes 4 to 7 the tail, each
 * little-endian and a count of bytes kept modulo twice the capacity (the
 * length less eight). A record is its length as four little-endian bytes and
 * then its bytes, and either part wraps at the end of the slots. The same
 * guarantee holds: counts are reduced before use, and a record length past
 * what is waiting reads as a corrupt ring, which the reader empties.
 * `nish/page`'s `byteRingOver` is the page's half.
 */
/**
 * The most slots a ring uses, 2^30 - 1: its counts run modulo twice the
 * capacity, and twice the capacity must fit an `i32`. Wasm memory cannot hold
 * a longer ring; a longer native one leaves the slots past that unused.
 */
type RingSlots = integer<0, 1073741823>

/** A count reduced modulo twice the capacity. */
type RingCount = integer<0, 2147483645>

/** The slot count of `ring`: its length less the head and tail, at most `RingSlots`' end. */
const ringSlots = (ring: Int32Array): RingSlots => {
  const length: i32 = toI32(ring.length)
  if (length <= 2) {
    return 0
  }
  if (length > 1073741825) {
    return 1073741823
  }
  const slots: i32 = length - 2
  return slots
}

/**
 * The number of slots, the ring's length less its header, at most 2^30 - 1.
 *
 * @param ring - the ring's storage: head, tail, then its slots
 * @returns the slot count, or 0 for a ring too short to have one
 */
export const ringCapacity = (ring: Int32Array): i32 => ringSlots(ring)

/** `count` brought into `[0, 2 * capacity)`, whatever a page wrote there. */
const ringCount = (count: i32, capacity: RingSlots): RingCount => {
  const span: i32 = capacity * 2
  // 0 for a ring with no slots. The second test is never true, the capacity
  // being at most 2^30 - 1, and is the bound on `span` the last test reads.
  if (span <= 0 || span > 2147483646) {
    return 0
  }
  let r: i32 = count % span
  if (r < 0) {
    r = r + span
  }
  // Never true: `%` leaves `r` above `-span` and the step above lifts a
  // negative one into `[0, span)`. A `%` by a variable gives the prover no
  // range, so the test restates it where the ranged return reads it.
  if (r < 0 || r >= span) {
    return 0
  }
  return r
}

/** The words waiting in `ring` of `capacity` slots: a size past it reads as full. */
const ringWaiting = (ring: Int32Array, capacity: RingSlots): RingSlots => {
  if (capacity === 0 || toI32(ring.length) < 2) {
    return 0
  }
  const tail: RingCount = ringCount(ring[1], capacity)
  const head: RingCount = ringCount(ring[0], capacity)
  const size: RingCount = ringCount(tail - head, capacity)
  if (size > capacity) {
    return capacity
  }
  return size
}

/**
 * The number of words put and not yet taken.
 *
 * @param ring - the ring's storage: head, tail, then its slots
 * @returns the words waiting, at most the capacity
 */
export const ringSize = (ring: Int32Array): i32 => ringWaiting(ring, ringSlots(ring))

/**
 * The number of words `ringPush` would still take.
 *
 * @param ring - the ring's storage: head, tail, then its slots
 * @returns the free slots
 */
export const ringFree = (ring: Int32Array): i32 => {
  const capacity: RingSlots = ringSlots(ring)
  const waiting: RingSlots = ringWaiting(ring, capacity)
  return capacity - waiting
}

/**
 * Puts `word` at the tail, or changes nothing when the ring is full.
 *
 * @param ring - the ring's storage: head, tail, then its slots
 * @param word - the word to put
 * @returns true when the word was put, false when the ring was full
 */
export const ringPush = (ring: Int32Array, word: i32): boolean => {
  const capacity: RingSlots = ringSlots(ring)
  if (capacity === 0 || ringWaiting(ring, capacity) >= capacity) {
    return false
  }
  if (toI32(ring.length) < 2) {
    return false
  }
  const length: i32 = toI32(ring.length)
  const tail: RingCount = ringCount(ring[1], capacity)
  // The tail is `base + at`: `base` is 0 or the capacity, `at` the slot.
  let base: i32 = 0
  let at: i32 = tail
  if (at >= capacity) {
    base = capacity
    at = at - capacity
  }
  // Never true: the tail is below twice the capacity, and the capacity is at
  // most the length less two. The prover reads neither through the calls, so
  // the test is what proves the store and the next count.
  if (at < 0 || at >= capacity || at >= length - 2) {
    return false
  }
  ring[2 + at] = word
  let next: i32 = at + 1
  if (next === capacity) {
    next = 0
    base = capacity - base
  }
  ring[1] = base + next
  return true
}

/**
 * Takes the word at the head. On an empty ring it answers 0 and changes
 * nothing, so a caller that cannot tell 0 from empty asks `ringSize` first.
 *
 * @param ring - the ring's storage: head, tail, then its slots
 * @returns the word taken, or 0 on an empty ring
 */
export const ringShift = (ring: Int32Array): i32 => {
  const capacity: RingSlots = ringSlots(ring)
  if (capacity === 0 || ringWaiting(ring, capacity) === 0) {
    return 0
  }
  if (toI32(ring.length) < 2) {
    return 0
  }
  const length: i32 = toI32(ring.length)
  const head: RingCount = ringCount(ring[0], capacity)
  // The head is `base + at`, as the tail is in `ringPush`.
  let base: i32 = 0
  let at: i32 = head
  if (at >= capacity) {
    base = capacity
    at = at - capacity
  }
  // Never true, for the reasons `ringPush` gives; the test proves the read.
  if (at < 0 || at >= capacity || at >= length - 2) {
    return 0
  }
  const word: i32 = ring[2 + at]
  let next: i32 = at + 1
  if (next === capacity) {
    next = 0
    base = capacity - base
  }
  ring[0] = base + next
  return word
}

/**
 * Empties the ring: the head catches up with the tail, and the slots keep their stale words.
 *
 * @param ring - the ring's storage: head, tail, then its slots
 */
export const ringClear = (ring: Int32Array): void => {
  if (toI32(ring.length) >= 2) {
    ring[0] = ring[1]
  }
}

/** The slot count of a byte ring: its length less the two counts, at most `RingSlots`' end. */
const byteRingSlots = (ring: u8[]): RingSlots => {
  const length: i32 = toI32(ring.length)
  if (length <= 8) {
    return 0
  }
  if (length > 1073741831) {
    return 1073741823
  }
  const slots: i32 = length - 8
  return slots
}

/**
 * The count at byte `at` of `ring` (0 for the head, 4 for the tail), brought
 * into `[0, 2 * capacity)`. Its four bytes are an `i32`, least significant
 * first, as a word of the `i32` ring is, so a count the page wrote with its
 * top bit set is reduced as `ringCount` reduces a negative one.
 */
const byteRingCount = (ring: u8[], at: integer<0, 4>, capacity: RingSlots): RingCount => {
  if (toI32(ring.length) < 8) {
    return 0
  }
  const count: i32 =
    toI32(ring[at]) | (toI32(ring[at + 1]) << 8) | (toI32(ring[at + 2]) << 16) | (toI32(ring[at + 3]) << 24)
  return ringCount(count, capacity)
}

/** Stores `count` at byte `at` of `ring` (0 for the head, 4 for the tail), least significant byte first. */
const byteRingSetCount = (ring: u8[], at: integer<0, 4>, count: RingCount): void => {
  if (toI32(ring.length) < 8) {
    return
  }
  ring[at] = toU8(count & 255)
  ring[at + 1] = toU8((count >> 8) & 255)
  ring[at + 2] = toU8((count >> 16) & 255)
  ring[at + 3] = toU8((count >> 24) & 255)
}

/** `count` moved on by `by` bytes, modulo twice the capacity, with no sum that could leave an `i32`. */
const byteRingAdvance = (count: RingCount, by: RingSlots, capacity: RingSlots): RingCount => {
  const span: i32 = capacity * 2
  const room: i32 = span - count
  // Never true for a reduced count, which is below `span`: the test is the
  // range the sums below read.
  if (room <= 0) {
    return 0
  }
  // The test is on the gap, so both answers are sums no step of which can
  // leave an `i32`: `by` is at most the capacity, so one step back by `span`
  // is enough.
  const gap: i32 = room - by
  if (gap <= 0) {
    return ringCount(0 - gap, capacity)
  }
  return ringCount(span - gap, capacity)
}

/**
 * `a + b`, or -1 where the sum is not an index. The callers' range tests keep
 * it inside an array, which the prover cannot read from a test on a
 * difference; -1 is an offset `byteRingCopy` refuses.
 */
const byteRingSum = (a: i32, b: i32): i32 => {
  const sum: i64 = toI64(a) + toI64(b)
  if (sum < 0 || sum > 2147483647) {
    return -1
  }
  return toI32(sum)
}

/**
 * Copies `n` bytes of `src` from `from` into `dst` from `to`, lowest first,
 * or copies nothing and answers false when either range leaves its array.
 * Each index is tested against its array as the walk goes, which the checked
 * ranges always pass: the tests are what the prover reads. It is the forward
 * walk of `nish/bytes`'s `tryCopyBytes`, kept here so a program with a ring
 * links no module it did not before.
 */
const byteRingCopy = (dst: u8[], to: i32, src: readonly u8[], from: i32, n: i32): boolean => {
  const dstLength: i32 = toI32(dst.length)
  const srcLength: i32 = toI32(src.length)
  if (n < 0 || to < 0 || from < 0 || to > dstLength - n || from > srcLength - n) {
    return false
  }
  let d: i32 = to
  let s: i32 = from
  let k: i32 = 0
  while (k < n && d >= 0 && d < dstLength && s >= 0 && s < srcLength) {
    dst[d] = src[s]
    d += 1
    s += 1
    k += 1
  }
  return true
}

/**
 * The slots a record of `n` bytes takes, its length included. The test is
 * never true for a record that fits a ring, whose capacity is below 2^30: it
 * is the range the sum reads.
 */
const byteRingRecord = (n: i32): RingSlots => {
  if (n < 0 || n > 1073741819) {
    return 0
  }
  const slots: i32 = n + 4
  if (slots < 0 || slots > 1073741823) {
    return 0
  }
  return slots
}

/** The bytes waiting in `ring` of `capacity` slots, record lengths included: a size past it reads as full. */
const byteRingWaiting = (ring: u8[], capacity: RingSlots): RingSlots => {
  if (capacity === 0) {
    return 0
  }
  const tail: RingCount = byteRingCount(ring, 4, capacity)
  const head: RingCount = byteRingCount(ring, 0, capacity)
  const size: RingCount = ringCount(tail - head, capacity)
  if (size > capacity) {
    return capacity
  }
  return size
}

/** The slot `count` names: the count less the capacity once it has passed it. */
const byteRingSlot = (count: RingCount, capacity: RingSlots): RingSlots => {
  let at: i32 = count
  if (at >= capacity) {
    at = at - capacity
  }
  // Never true for a reduced count, which is below twice the capacity: the
  // test is the range the callers' indexes read.
  if (at < 0 || at >= capacity) {
    return 0
  }
  return at
}

/**
 * The length of the record at the head of `ring`, whose `waiting` bytes of
 * `capacity` slots are not 0: its four slots from the head, least significant
 * first and wrapping at the end of the slots. It is -3 when what waits cannot
 * be a record, being shorter than a length or than the length it starts with.
 * Reading the length here, not in a helper of its own, keeps the functions a
 * lent ring passes through within the count the checker follows.
 */
const byteRingNext = (ring: u8[], waiting: RingSlots, capacity: RingSlots): i32 => {
  const length: i32 = toI32(ring.length)
  let n: i32 = 0
  let at: i32 = byteRingSlot(byteRingCount(ring, 0, capacity), capacity)
  for (let i: i32 = 0; i < 4; i++) {
    // Never true: a slot is below the capacity, which is at most the length
    // less 8, and the step below keeps `at` there.
    if (at < 0 || at >= capacity || at >= length - 8) {
      return -3
    }
    n = n | (toI32(ring[8 + at]) << (8 * i))
    at = at + 1
    if (at === capacity) {
      at = 0
    }
  }
  // A length whose top bit is set reads as negative: it is past any ring.
  if (n < 0 || n > waiting - 4) {
    return -3
  }
  return n
}

/**
 * The longest record `byteRingPush` would take now: the free bytes less the
 * four a record's length takes.
 *
 * @param ring - the ring's storage: head, tail, then its slots
 * @returns the longest record that fits, or -1 when not even an empty one does
 */
export const byteRingFree = (ring: u8[]): i32 => {
  const capacity: RingSlots = byteRingSlots(ring)
  const waiting: RingSlots = byteRingWaiting(ring, capacity)
  const free: i32 = capacity - waiting
  if (free < 4) {
    return -1
  }
  return free - 4
}

/**
 * Puts the `n` bytes of `src` from `at` at the tail as one record, or changes
 * nothing when the record does not fit or the range does not lie in `src`.
 *
 * @param ring - the ring's storage: head, tail, then its slots
 * @param src - the array the record's bytes are read from
 * @param at - where in `src` the record starts
 * @param n - the record's length in bytes; 0 puts an empty record
 * @returns true when the record was put, false when it was not
 */
export const byteRingPush = (ring: u8[], src: readonly u8[], at: i32, n: i32): boolean => {
  const capacity: RingSlots = byteRingSlots(ring)
  const length: i32 = toI32(ring.length)
  if (n < 0 || at < 0 || at > toI32(src.length) - n) {
    return false
  }
  const free: i32 = capacity - byteRingWaiting(ring, capacity)
  // `free < 4` refuses nothing the second test would not, `n` being at least
  // 0: it is the range that test's subtraction reads.
  if (free < 4 || n > free - 4) {
    return false
  }
  const tail: RingCount = byteRingCount(ring, 4, capacity)
  let slot: i32 = byteRingSlot(tail, capacity)
  for (let i: i32 = 0; i < 4; i++) {
    // Never true: a slot is below the capacity, which is at most the length
    // less 8, and the step below keeps it there.
    if (slot < 0 || slot >= capacity || slot >= length - 8) {
      return false
    }
    ring[8 + slot] = toU8((n >> (8 * i)) & 255)
    slot = slot + 1
    if (slot === capacity) {
      slot = 0
    }
  }
  // The bytes up to the end of the slots, then the rest from slot 0.
  const start: RingSlots = byteRingSlot(byteRingAdvance(tail, 4, capacity), capacity)
  let first: i32 = capacity - start
  // Never true, a slot being below the capacity: it is the range `n - first` reads.
  if (first < 0) {
    return false
  }
  if (first > n) {
    first = n
  }
  // Neither copy is refused: both ranges lie in `src` by the test on entry
  // and in the slots by the room found above. The tail moves only after
  // them, so a refusal would leave the ring as it was to its reader.
  if (
    !byteRingCopy(ring, 8 + start, src, at, first) ||
    !byteRingCopy(ring, 8, src, byteRingSum(at, first), n - first)
  ) {
    return false
  }
  byteRingSetCount(ring, 4, byteRingAdvance(tail, byteRingRecord(n), capacity))
  return true
}

/**
 * The length of the record `byteRingShift` would take next. It changes
 * nothing, a corrupt ring included: `byteRingShift` is what empties one.
 *
 * @param ring - the ring's storage: head, tail, then its slots
 * @returns the next record's length, -1 when the ring is empty, or -3 when
 *   what waits is not a record
 */
export const byteRingPeekLength = (ring: u8[]): i32 => {
  const capacity: RingSlots = byteRingSlots(ring)
  const waiting: RingSlots = byteRingWaiting(ring, capacity)
  if (waiting === 0) {
    return -1
  }
  return byteRingNext(ring, waiting, capacity)
}

/**
 * Takes the record at the head into `dst` from `at`. A record `dst` cannot
 * hold from there stays queued. Where the other side wrote a length past what
 * is waiting the ring is corrupt: it is emptied, and nothing is copied.
 *
 * @param ring - the ring's storage: head, tail, then its slots
 * @param dst - the array the record's bytes are copied into
 * @param at - where in `dst` the first byte goes
 * @returns the record's length in bytes, -1 when the ring is empty, -2 when
 *   `dst` from `at` is too short for the record, or -3 when the ring was
 *   corrupt
 */
export const byteRingShift = (ring: u8[], dst: u8[], at: i32): i32 => {
  const capacity: RingSlots = byteRingSlots(ring)
  const waiting: RingSlots = byteRingWaiting(ring, capacity)
  if (waiting === 0) {
    return -1
  }
  const head: RingCount = byteRingCount(ring, 0, capacity)
  const n: i32 = byteRingNext(ring, waiting, capacity)
  if (n < 0 || n > capacity - 4) {
    // The head catches up with the tail, as `ringClear` has it.
    byteRingSetCount(ring, 0, byteRingCount(ring, 4, capacity))
    return -3
  }
  if (at < 0 || at > toI32(dst.length) - n) {
    return -2
  }
  // The record's bytes start four slots on from its length.
  const from: RingSlots = byteRingSlot(byteRingAdvance(head, 4, capacity), capacity)
  let first: i32 = capacity - from
  // Never true, a slot being below the capacity: it is the range `n - first` reads.
  if (first < 0) {
    return -3
  }
  if (first > n) {
    first = n
  }
  // Neither copy is refused, for the reasons `byteRingPush` gives; the head
  // moves only after them.
  if (
    !byteRingCopy(dst, at, ring, 8 + from, first) ||
    !byteRingCopy(dst, byteRingSum(at, first), ring, 8, n - first)
  ) {
    return -3
  }
  byteRingSetCount(ring, 0, byteRingAdvance(head, byteRingRecord(n), capacity))
  return n
}
