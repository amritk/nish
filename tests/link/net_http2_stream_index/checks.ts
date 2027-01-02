// `nish/net/http2-stream-index` beside the walk over every slot it replaced:
// the same seeded run of opens, closes and lookups on both, and the same
// answer after each. The identifiers come three ways: in the order a client
// opens them, at random, and all from one bucket, which is what a hostile
// client would send. The checks live here so that
// `tests/link/net_http2_stream_index_f64` runs every one again under
// `--number-mode f64`.
import { Http2StreamIndex } from "nish/net/http2-stream-index"

class Tally {
  passed: u32 = 0
  failed: u32 = 0

  check(ok: boolean, name: string): void {
    if (ok) {
      this.passed += 1
      console.log(`PASS  ${name}`)
    } else {
      this.failed += 1
      console.log(`FAIL  ${name}`)
    }
  }
}

/** A linear congruential generator, so that a run is the same everywhere. */
class Seeded {
  private state: u32

  constructor(seed: u32) {
    this.state = seed
  }

  /** A number from 0 up to, not including, `limit`. */
  below(limit: u32): u32 {
    this.state = this.state * 1664525 + 1013904223
    return limit !== 0 ? (this.state >> 8) % limit : 0
  }
}

/** Stream `n` of a run whose streams are `step` apart, the first of them 1. */
const streamOf = (n: u32, step: u32): i32 => toI32(n * step + 1)

/** The walk: a slot per stream, found by looking at each. */
const walk = (ids: i32[], id: i32): i32 => {
  for (let k: i32 = 0; k < toI32(ids.length); k++) {
    if (ids[k] === id) {
      return k
    }
  }
  return -1
}

/** The streams `ids` names are where the index says, and it knows no other up to `top`. */
const agree = (index: Http2StreamIndex, ids: i32[], step: u32, top: u32): boolean => {
  for (let n: u32 = 0; n < top; n++) {
    const id: i32 = streamOf(n, step)
    if (index.find(id) !== walk(ids, id)) {
      return false
    }
  }
  return true
}

/**
 * `turns` opens, closes and clears on an index of `width` slots and on the
 * walk. A `step` that is twice the buckets, or a multiple of it, puts every stream
 * in one of them.
 */
const run = (seed: u32, width: i32, step: u32, turns: u32): boolean => {
  const random: Seeded = new Seeded(seed)
  const index: Http2StreamIndex = new Http2StreamIndex(width)
  const ids: i32[] = []
  for (let k: i32 = 0; k < width; k++) {
    ids.push(0)
  }
  const names: u32 = toU32(width) * 2 + 2
  let open: u32 = 0
  for (let turn: u32 = 0; turn < turns; turn++) {
    const id: i32 = streamOf(random.below(names), step)
    const has: i32 = walk(ids, id)
    if (random.below(200) === 0) {
      index.clear()
      ids.fill(0)
      open = 0
    } else if (has >= 0 && has < toI32(ids.length)) {
      // The slot it is in, no slot, or any other: the stream goes, and nobody else.
      const how: u32 = random.below(3)
      let slot: i32 = has
      if (how === 1) {
        slot = -1
      } else if (how === 2) {
        slot = toI32(random.below(toU32(ids.length) + 2))
      }
      index.drop(id, slot)
      ids[has] = 0
      open -= 1
    } else {
      const at: i32 = index.take(id)
      if (open === toU32(ids.length)) {
        if (at !== -1) {
          return false
        }
      } else {
        // The slot is the index's to choose, as long as no stream is in it.
        if (at < 0 || at >= toI32(ids.length) || ids[at] !== 0) {
          return false
        }
        ids[at] = id
        open += 1
      }
    }
    if (turn % 100 === 0 && random.below(4) === 0) {
      ids.push(0)
      index.widen(toI32(ids.length))
    }
    if (!agree(index, ids, step, names)) {
      return false
    }
  }
  return true
}

const edges = (t: Tally): void => {
  const index: Http2StreamIndex = new Http2StreamIndex(2)
  t.check(index.find(1) === -1, "an empty index holds no stream")
  t.check(index.find(0) === -1 && index.find(-1) === -1 && index.find(-2147483648) === -1, "and none of 0 or less")
  t.check(index.take(0) === -1 && index.take(-5) === -1, "a stream of 0 or less takes no slot")
  t.check(index.take(1) === 0 && index.take(2147483647) === 1, "the first streams take the first slots, the largest identifier too")
  t.check(index.take(3) === -1 && index.find(3) === -1, "a full index refuses the next stream")
  t.check(index.find(1) === 0 && index.find(2147483647) === 1, "and keeps those it holds")
  index.drop(5, -1)
  index.drop(0, -1)
  index.drop(-1, -1)
  t.check(index.find(1) === 0 && index.take(3) === -1, "closing a stream it does not hold frees nothing")
  index.drop(1, 0)
  index.drop(1, 0)
  t.check(index.take(3) === 0 && index.take(5) === -1, "closing one twice frees one slot")
  index.widen(3)
  t.check(index.find(3) === 0 && index.find(2147483647) === 1, "a wider index leaves its streams in their slots")
  t.check(index.take(5) === 2 && index.take(7) === -1, "and has one more")
  index.widen(1)
  t.check(index.find(5) === 2 && index.take(7) === -1, "it does not get narrower")
  index.clear()
  t.check(index.find(3) === -1 && index.find(5) === -1, "a cleared index holds no stream")
  t.check(index.take(9) === 0 && index.take(11) === 1 && index.take(13) === 2, "and gives its slots out again from the first")
  const none: Http2StreamIndex = new Http2StreamIndex(0)
  none.drop(1, 0)
  t.check(none.find(1) === -1 && none.take(1) === -1, "an index of no slots holds nothing")
  none.widen(-4)
  t.check(none.take(1) === -1, "nor does one of fewer")
}

const slots = (t: Tally): void => {
  const index: Http2StreamIndex = new Http2StreamIndex(4)
  index.take(1)
  index.take(3)
  index.take(5)
  index.drop(7, 1)
  t.check(index.find(3) === 1, "a stream it does not hold, named with the slot of one it does, frees nothing")
  index.drop(0, 3)
  index.drop(0, 1)
  t.check(index.find(3) === 1 && index.take(7) === 3 && index.take(9) === -1, "nor does an identifier of 0 with a free slot")
  index.drop(3, 0)
  t.check(index.find(1) === 0 && index.find(3) === -1, "a stream named with another's slot is closed, and the other is not")
  index.drop(1, 4)
  index.drop(5, -2147483648)
  index.drop(7, 2147483647)
  t.check(index.find(1) === -1 && index.find(5) === -1 && index.find(7) === -1, "as is one named with a slot past the last, or below 0")
  let taken: i32 = 0
  for (let id: i32 = 11; id < 21; id += 2) {
    if (index.take(id) >= 0) {
      taken++
    }
  }
  t.check(taken === 4, "and every slot is free again, once")
}

const atMost = (t: Tally): void => {
  const index: Http2StreamIndex = new Http2StreamIndex(2147483647)
  let taken: i32 = 0
  for (let n: i32 = 0; n < 65537; n++) {
    if (index.take(n * 2 + 1) >= 0) {
      taken++
    }
  }
  t.check(taken === 65536, "no index is wider than 65536, whatever width it is asked for")
}

/** Runs every check and answers the exit status. */
export const indexChecks = (): i32 => {
  const t: Tally = new Tally()
  edges(t)
  slots(t)
  atMost(t)
  t.check(run(1, 1, 2, 2000), "one slot: as the walk")
  t.check(run(2, 8, 2, 4000), "eight, identifiers in a client's order: as the walk")
  t.check(run(3, 100, 2, 4000), "a hundred: as the walk")
  t.check(run(4, 100, 6, 4000), "a hundred, with identifiers left out: as the walk")
  t.check(run(5, 8, 65536, 4000), "eight, every stream in one bucket: as the walk")
  t.check(run(6, 100, 65536, 4000), "a hundred, every stream in one bucket: as the walk")
  console.log(`http2 stream index: ${t.passed} passed, ${t.failed} failed, 0 skipped`)
  return t.failed === 0 ? 0 : 1
}
