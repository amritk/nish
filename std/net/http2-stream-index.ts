/**
 * From an HTTP/2 stream identifier to the slot that holds its state, without
 * a walk over every slot. `Http2Connection` finds a frame's stream with it
 * and `HttpServer` finds a stream's request.
 *
 * It is a hash table with chains, in arrays as long as the table is wide and
 * never longer. A peer picks its stream identifiers, so it can pick ones that
 * share a bucket. A lookup follows a chain for `H2_INDEX_HOPS` entries and
 * then walks the slots in order, so no choice of identifiers costs more than
 * that walk and those few entries.
 */

/** No slot: an empty bucket, the end of a chain, or an answer for a stream that is not here. */
const NO_SLOT: i32 = -1

/** The most slots an index holds, the most streams an `Http2Config` may allow. */
const H2_INDEX_MAX: i32 = 65536

/**
 * How much of a chain a lookup follows. A client that opens its streams one
 * after another has chains of one; past a few entries, each a load that waits
 * for the last, the walk over the slots is the faster way.
 */
const H2_INDEX_HOPS: i32 = 4

/**
 * `count` zeros, allocated at once up to 65,535: an array that grows by `push`
 * leaves its shorter blocks behind, and every connection keeps an index.
 */
const indexRow = (count: i32): i32[] => {
  const head: i32 = count < 65535 ? count : 65535
  const row: i32[] = new Array<i32>(toU16(head))
  for (let at: i32 = head; at < count; at++) {
    row.push(0)
  }
  return row
}

/** The open streams of one connection, by identifier. */
export class Http2StreamIndex {
  /** The first slot of each bucket's chain; a power of two long, at least as many as there are slots. */
  private heads: i32[] = []
  /** Per slot, the next one: of its bucket's chain while it is taken, of the free slots while it is not. */
  private next: i32[] = []
  /** Per taken slot, the one before it on its chain, or -1 for the first. */
  private before: i32[] = []
  /** Per slot, its stream, or 0 while it is free. */
  private ids: i32[] = []
  private firstFree: i32 = NO_SLOT

  /**
   * An index of `width` free slots.
   *
   * @param width how many streams it holds at once; below 1 it holds none, and past 65536 it holds 65536
   */
  constructor(width: i32) {
    this.widen(width)
  }

  /**
   * The slot of stream `id`.
   *
   * @param id the stream identifier
   * @returns its slot, from 0, or -1 when the index does not hold it
   */
  find(id: i32): i32 {
    const { next, ids } = this
    let at: i32 = this.head(id)
    for (let hop: i32 = 0; hop < H2_INDEX_HOPS; hop++) {
      if (at < 0 || at >= toI32(next.length) || at >= toI32(ids.length)) {
        return NO_SLOT
      }
      if (ids[at] === id) {
        return at
      }
      at = next[at]
    }
    return at >= 0 ? toI32(ids.indexOf(id)) : NO_SLOT
  }

  /**
   * Gives stream `id` a free slot, the last one freed.
   *
   * @param id the stream identifier, one the index does not hold
   * @returns its slot, from 0, or -1, taking nothing, when none is free or `id` is 0 or less
   */
  take(id: i32): i32 {
    const { next, firstFree } = this
    if (firstFree < 0 || firstFree >= toI32(next.length)) {
      return NO_SLOT
    }
    const after: i32 = next[firstFree]
    if (!this.place(firstFree, id)) {
      return NO_SLOT
    }
    this.firstFree = after
    return firstFree
  }

  /**
   * Frees the slot of stream `id`; nothing when the index does not hold it.
   *
   * The caller names the slot, so that closing a stream does not look it up
   * again, which in a long bucket is a walk over every slot. A `slot` that does
   * not hold `id` is never freed: the stream is then looked up like any other.
   *
   * @param id the stream identifier
   * @param slot the slot `take` or `find` answered for it, or -1 when it is not known
   */
  drop(id: i32, slot: i32): void {
    const { heads, next, before, ids } = this
    // A free slot holds 0, so an `id` of 0 would match one.
    const named: boolean = id > 0 && slot >= 0 && slot < toI32(ids.length) && ids[slot] === id
    const at: i32 = named ? slot : this.find(id)
    if (at < 0 || at >= toI32(next.length) || at >= toI32(before.length) || at >= toI32(ids.length)) {
      return
    }
    const ahead: i32 = before[at]
    const after: i32 = next[at]
    const bucket: i32 = this.bucket(id)
    if (ahead >= 0 && ahead < toI32(next.length)) {
      next[ahead] = after
    } else if (bucket >= 0 && bucket < toI32(heads.length)) {
      heads[bucket] = after
    }
    if (after >= 0 && after < toI32(before.length)) {
      before[after] = ahead
    }
    ids[at] = 0
    next[at] = this.firstFree
    this.firstFree = at
  }

  /** Frees every slot. */
  clear(): void {
    this.ids.fill(0)
    this.link()
  }

  /**
   * Makes the index at least `width` slots wide. A stream it holds keeps its slot.
   *
   * @param width how many streams it is to hold; past 65536 it holds 65536
   */
  widen(width: i32): void {
    const slots: i32 = width < H2_INDEX_MAX ? width : H2_INDEX_MAX
    const held: i32[] = this.ids
    if (slots > toI32(held.length)) {
      const ids: i32[] = indexRow(slots)
      for (let at: i32 = 0; at < toI32(held.length) && at < toI32(ids.length); at++) {
        ids[at] = held[at]
      }
      let buckets: i32 = 1
      while (buckets < slots) {
        buckets <<= 1
      }
      this.ids = ids
      this.next = indexRow(slots)
      this.before = indexRow(slots)
      this.heads = indexRow(buckets)
    }
    this.link()
  }

  /**
   * The bucket of stream `id`, -1 while the index has none. A client's
   * identifiers are odd and rise, so the bit below the lowest is the first
   * that tells two apart, and streams opened one after another share no
   * bucket until they have filled them all.
   */
  private bucket(id: i32): i32 {
    return id > 0 ? (id >> 1) & (toI32(this.heads.length) - 1) : NO_SLOT
  }

  /** The first slot of the chain stream `id` would be on, or -1. */
  private head(id: i32): i32 {
    const heads: i32[] = this.heads
    const bucket: i32 = this.bucket(id)
    return bucket >= 0 && bucket < toI32(heads.length) ? heads[bucket] : NO_SLOT
  }

  /** Puts stream `id` in slot `at`, first on its bucket's chain; false, changing nothing, when it has no bucket. */
  private place(at: i32, id: i32): boolean {
    const { heads, next, before, ids } = this
    const bucket: i32 = this.bucket(id)
    if (bucket < 0 || bucket >= toI32(heads.length)) {
      return false
    }
    if (at < 0 || at >= toI32(next.length) || at >= toI32(before.length) || at >= toI32(ids.length)) {
      return false
    }
    const after: i32 = heads[bucket]
    if (after >= 0 && after < toI32(before.length)) {
      before[after] = at
    }
    ids[at] = id
    next[at] = after
    before[at] = NO_SLOT
    heads[bucket] = at
    return true
  }

  /** Lays the chains and the free slots out again from `ids`, the lowest free slot first. */
  private link(): void {
    const { next, ids } = this
    this.heads.fill(NO_SLOT)
    this.firstFree = NO_SLOT
    for (let at: i32 = toI32(ids.length) - 1; at >= 0; at--) {
      if (at < toI32(ids.length) && !this.place(at, ids[at]) && at < toI32(next.length)) {
        next[at] = this.firstFree
        this.firstFree = at
      }
    }
  }
}
