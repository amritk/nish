// `compressSmall` from `nish/compress/gzip` and `nish/compress/deflate`: the
// encoder for bodies of a few kilobytes.
//
// Run plainly, it checks the edges in the program itself: the room a member
// needs to the byte, each window it refuses with nothing written, an answer
// that depends on the input alone whatever the instance did before, inputs of
// more than one block, and the member's size against the other two encoders'.
//
// Run with `--emit`, it prints one `<name> <input hex> <member hex>` line per
// input, which tests/link/std_gzip_small/check.mjs inflates with Node's zlib.
import { equalBytes } from "nish/bytes"
import { Crc32 } from "nish/compress/checksum"
import { DEFLATE_ERR_WINDOW, DEFLATE_FAST, DEFLATE_NO_ROOM, Deflater, deflateBound } from "nish/compress/deflate"
import { GZIP_ERR_WINDOW, GzipCompressor, GzipDecompressor, GzipFixedCompressor } from "nish/compress/gzip"
import { Suite } from "nish/testing"
import { farOf, feed, hex, Lcg, noise, prop, put, run } from "../std_gzip_into/inputs"

/** The feed `n` times over with a different number before each copy. */
const feeds = (n: i32): u8[] => {
  const one: u8[] = noise(1, 1)
  const body: u8[] = feed()
  const out: u8[] = []
  const next = new Lcg(toI64(toI32(one[0])))
  for (let k: i32 = 0; k < n; k++) {
    put(out, `${next.next()}${next.next()}`)
    for (let i: i32 = 0; i < toI32(body.length); i++) {
      out.push(next.next() % 8 === 0 ? toU8(97 + next.next() % 26) : body[i])
    }
  }
  return out
}

/** `parts`, one after the other. */
const joined = (parts: u8[][]): u8[] => {
  const out: u8[] = []
  for (const part of parts) {
    for (const byte of part) {
      out.push(byte)
    }
  }
  return out
}

/**
 * Seeded input `k` for the codes rather than the search: symbols whose counts
 * follow the Fibonacci numbers, which ask for codes longer than the format
 * allows, over an alphabet with gaps between its symbols. Every fourth input
 * is copies from Fibonacci-weighted distances instead, which does the same to
 * the distance codes and leaves some inputs a single distance or none.
 */
const skewed = (k: i32): u8[] => {
  const next = new Lcg(toI64(k) * 104729 + 3)
  const symbols: i32 = 1 + next.next() % 22
  const gap: i32 = 1 + next.next() % 11
  const n: i32 = k % 5 === 0 ? 60000 : 200 + next.next() % 6000
  const upTo: i32[] = []
  let x: i32 = 1
  let y: i32 = 1
  let sum: i32 = 0
  for (let s: i32 = 0; s < symbols; s++) {
    sum += x
    upTo.push(sum)
    const z: i32 = x + y
    x = y
    y = z
  }
  const out: u8[] = []
  while (toI32(out.length) < n) {
    const at: i32 = next.next() % sum
    let s: i32 = 0
    while (s < symbols - 1 && upTo[s] <= at) {
      s++
    }
    if (k % 4 === 3) {
      const back: i32 = toI32(out.length) - (4 << (s % 14)) - s % 3
      for (let i: i32 = 0; i < 4 + s && back >= 0; i++) {
        out.push(out[back + i])
      }
      out.push(toU8(next.next() & 255))
    } else {
      out.push(toU8((s * gap) & 255))
    }
  }
  return out
}

/** `src` as one member from a new compressor. */
const member = (src: u8[]): u8[] => {
  const n: i32 = toI32(src.length)
  const dst: u8[] = new Array<u8>(deflateBound(n) + 18)
  const got: i32 = new GzipCompressor(DEFLATE_FAST).compressSmall(src, 0, n, dst, 0, toI32(dst.length))
  return got < 0 ? [] : dst.slice(0, got)
}

/** The CRC-32 of `compressSmall`'s members for the first `n` seeded inputs, one after the other. */
const smallSum = (skew: boolean, n: i32): i64 => {
  const table = new Crc32()
  let sum: u32 = 0
  for (let k: i32 = 0; k < n; k++) {
    const m: u8[] = member(skew ? skewed(k) : prop(k))
    sum = table.update(sum, m, 0, toI32(m.length))
  }
  return toI64(sum)
}

/** The CRC-32 of `level`'s members for the 60 skewed inputs, one after the other. */
const levelSum = (level: i32): i64 => {
  const table = new Crc32()
  let sum: u32 = 0
  const gz = new GzipCompressor(level)
  const out: u8[] = new Array<u8>(deflateBound(70000) + 18)
  for (let k: i32 = 0; k < 60; k++) {
    const src: u8[] = skewed(k)
    sum = table.update(sum, out, 0, gz.compress(src, 0, toI32(src.length), out, 0))
  }
  return toI64(sum)
}

/** Prints `<name> <input hex> <member hex>`. */
const emit = (name: string, src: u8[]): void => {
  const m: u8[] = member(src)
  console.log(`${name} ${hex(src, toI32(src.length))} ${hex(m, toI32(m.length))}`)
}

const emitAll = (): void => {
  emit("empty", [])
  emit("one", [toU8(65)])
  emit("eight", run(8, 65))
  emit("nine", run(9, 65))
  emit("a70k", run(70000, 97))
  emit("noise64k", noise(65536, 9))
  emit("d32768", farOf(32768))
  emit("d32769", farOf(32769))
  emit("feed", feed())
  emit("feeds", feeds(80))
  for (let k: i32 = 0; k < 300; k++) {
    emit(`prop${k}`, prop(k))
  }
  for (let k: i32 = 0; k < 60; k++) {
    emit(`skewed${k}`, skewed(k))
  }
}

/** Whether every byte of `a[from .. to)` is `b`. */
const all = (a: u8[], from: i32, to: i32, b: i32): boolean => {
  for (let i: i32 = from; i < to && i < toI32(a.length); i++) {
    if (toI32(a[i]) !== b) {
      return false
    }
  }
  return true
}

const suite = (): i32 => {
  const t = new Suite("gzip-small")
  const gz = new GzipCompressor(DEFLATE_FAST)
  const body: u8[] = feed()
  const len: i32 = toI32(body.length)
  const first: u8[] = member(body)
  const n: i32 = toI32(first.length)
  const out: u8[] = new Array<u8>(deflateBound(400000) + 18)

  // The size is the encoder's whole search in one number: the two candidates,
  // the wait for a longer match and the codes each move it.
  t.eqI32("the feed's member, in bytes", n, 1134)
  t.eqI32("80 feeds' member, in bytes", toI32(member(feeds(80)).length), 134500)
  const fixed: i32 = new GzipFixedCompressor().compress(body, 0, len, out, 0, toI32(out.length))
  t.ok("the feed: a fifth smaller than under the fixed codes", n * 5 < fixed * 4)
  t.eqI32("the level does not change it", new GzipCompressor(9).compressSmall(body, 0, len, out, 0, n), n)
  t.ok("nor its bytes", equalBytes(out, 0, first, 0, n))

  // Every byte of every answer. The pins are what the encoders have always
  // written, so a change that is only meant to make them faster moves none.
  t.eqI64("300 seeded inputs, small, as a CRC-32", smallSum(false, 300), 2784852917)
  t.eqI64("60 skewed inputs, small, as a CRC-32", smallSum(true, 60), 853409780)
  t.eqI64("60 skewed inputs at level 1, as a CRC-32", levelSum(DEFLATE_FAST), 4082832332)
  t.eqI64("60 skewed inputs at level 6, as a CRC-32", levelSum(6), 1306210729)
  t.eqI64("60 skewed inputs at level 9, as a CRC-32", levelSum(9), 2676260630)

  // Room.
  const dst: u8[] = new Array<u8>(n + 14)
  dst.fill(toU8(0xa5))
  t.eqI32("exactly the room it needs, 7 bytes in", gz.compressSmall(body, 0, len, dst, 7, n), n + 7)
  t.ok("the member lies there", equalBytes(dst.slice(7, n + 7), 0, first, 0, n))
  t.ok("the bytes around it are untouched", all(dst, 0, 7, 0xa5) && all(dst, n + 7, n + 14, 0xa5))
  let short: boolean = true
  for (let room: i32 = 0; room < n; room++) {
    dst.fill(toU8(0xa5))
    if (gz.compressSmall(body, 0, len, dst, 7, room) !== DEFLATE_NO_ROOM || !all(dst, 0, 7, 0xa5) || !all(dst, 7 + room, n + 14, 0xa5)) {
      short = false
    }
  }
  t.ok("any less is DEFLATE_NO_ROOM, with nothing written outside the room", short)
  t.eqI32("and the next call is not affected", gz.compressSmall(body, 0, len, dst, 0, n), n)
  t.ok("by a byte", equalBytes(dst, 0, first, 0, n))

  // The windows.
  dst.fill(toU8(0x5a))
  const size: i32 = n + 14
  t.eqI32("off < 0", gz.compressSmall(body, -1, 10, dst, 0, size), GZIP_ERR_WINDOW)
  t.eqI32("len < 0", gz.compressSmall(body, 0, -1, dst, 0, size), GZIP_ERR_WINDOW)
  t.eqI32("off past src", gz.compressSmall(body, len + 1, 0, dst, 0, size), GZIP_ERR_WINDOW)
  t.eqI32("len past src", gz.compressSmall(body, 1, len, dst, 0, size), GZIP_ERR_WINDOW)
  t.eqI32("at < 0", gz.compressSmall(body, 0, len, dst, -1, 10), GZIP_ERR_WINDOW)
  t.eqI32("room < 0", gz.compressSmall(body, 0, len, dst, 0, -1), GZIP_ERR_WINDOW)
  t.eqI32("room past out", gz.compressSmall(body, 0, len, dst, 1, size), GZIP_ERR_WINDOW)
  const raw = new Deflater(DEFLATE_FAST)
  t.eqI32("Deflater: off < 0", raw.compressSmall(body, -1, 10, dst, 0, size), DEFLATE_ERR_WINDOW)
  t.eqI32("Deflater: len past src", raw.compressSmall(body, 1, len, dst, 0, size), DEFLATE_ERR_WINDOW)
  t.eqI32("Deflater: room past out", raw.compressSmall(body, 0, len, dst, 1, size), DEFLATE_ERR_WINDOW)
  t.ok("the refused windows wrote nothing", all(dst, 0, size, 0x5a))
  t.eqI32("Deflater: the member less its framing", raw.compressSmall(body, 0, len, dst, 0, n - 18), n - 18)
  t.ok("the same stream", equalBytes(dst, 0, first.slice(10, n - 8), 0, n - 18))
  t.eqI32("Deflater: a byte less is DEFLATE_NO_ROOM", raw.compressSmall(body, 0, len, dst, 0, n - 19), DEFLATE_NO_ROOM)

  // The feed twice in one array: the second copy, alone at its offset, must
  // not match the first, which the tables still hold.
  const twice: u8[] = new Array<u8>(len * 2)
  for (let i: i32 = 0; i < len; i++) {
    twice[i] = body[i]
    twice[len + i] = body[i]
  }
  gz.compressSmall(twice, 0, len, out, 0, 100000)
  t.eqI32("a window's member does not reach before it", gz.compressSmall(twice, len, len, out, 0, 100000), n)
  t.ok("in any byte", equalBytes(out, 0, first, 0, n))

  // One instance through both of its searches, which share tables laid out
  // differently for each: every answer is a new instance's. Level 1 has its
  // own search; the others walk hash chains, level 9 the longest.
  const back: u8[] = new Array<u8>(70001)
  const gunzip = new GzipDecompressor()
  const other: u8[] = new Array<u8>(deflateBound(70001) + 18)
  const levels: i32[] = [DEFLATE_FAST, 4, 6, 9]
  const text: u8[] = noise(1000, 7)
  const tail: u8[] = noise(100, 9)
  const a: u8[] = joined([noise(1000, 8), text, tail])
  const b: u8[] = joined([text, text, tail, text.slice(950, 1000), tail])
  for (const level of levels) {
    const one = new GzipCompressor(level)
    let mixed: boolean = true
    let whole: boolean = true
    for (let k: i32 = 0; k < 60; k++) {
      const src: u8[] = prop(k)
      const m: i32 = toI32(src.length)
      const want: u8[] = member(src)
      const e: i32 = one.compressSmall(src, 0, m, out, 0, toI32(out.length))
      if (e !== toI32(want.length) || !equalBytes(out, 0, want, 0, e)) {
        mixed = false
      }
      if (gunzip.decompress(out, 0, e, back, 0, 70001) !== m || !equalBytes(back, 0, src, 0, m)) {
        whole = false
      }
      const l: i32 = one.compress(src, 0, m, out, 0)
      const f: i32 = new GzipCompressor(level).compress(src, 0, m, other, 0)
      if (l !== f || !equalBytes(out, 0, other, 0, l)) {
        mixed = false
      }
    }
    t.ok(`level ${level}: 60 seeded inputs, compress and compressSmall in turn, are a new compressor's bytes`, mixed)
    t.ok(`level ${level}: and gunzip to the input`, whole)
    // `a` enters every position of its `text` in the tables. `b` holds the same
    // bytes at the same place as one long match, whose middle a new instance
    // never enters, so for `b`'s last 150 bytes it finds the 50 in the first
    // `text`. An entry left from `a` would give it all 150 in the second.
    let left: boolean = true
    for (let k: i32 = 0; k < 4; k++) {
      const m: i32 = toI32(a.length)
      const n: i32 = toI32(b.length)
      const room: i32 = toI32(out.length)
      const e: i32 = k < 2 ? one.compressSmall(a, 0, m, out, 0, room) : one.compress(a, 0, m, out, 0)
      const fresh = new GzipCompressor(level)
      const small: boolean = k % 2 === 0
      const l: i32 = small ? one.compressSmall(b, 0, n, out, 0, room) : one.compress(b, 0, n, out, 0)
      const f: i32 = small
        ? fresh.compressSmall(b, 0, n, other, 0, toI32(other.length))
        : fresh.compress(b, 0, n, other, 0)
      if (e < 0 || l < 0 || l !== f || !equalBytes(out, 0, other, 0, l)) {
        left = false
      }
    }
    t.ok(`level ${level}: no match comes from the input before`, left)
  }

  // An empty call moves the tables' base by a window and one, so 40,000 of
  // them carry it past the 2^30 at which the tables are cleared.
  let empties: boolean = true
  for (let i: i32 = 0; i < 40000; i++) {
    if (gz.compressSmall(body, 0, 0, out, 0, 20) !== 20) {
      empties = false
    }
  }
  t.ok("40,000 empty inputs are 20 bytes each", empties)
  t.eqI32("the feed after them", gz.compressSmall(body, 0, len, out, 0, n), n)
  t.ok("is the same member", equalBytes(out, 0, first, 0, n))

  // One byte, then 32,765 empty calls, leave a new compressor's base at 2^30
  // exactly, the last value that does not clear the tables. The next input is
  // more than one block, all of it past that base.
  const edge = new GzipCompressor(DEFLATE_FAST)
  edge.compressSmall(body, 0, 1, out, 0, 100)
  for (let i: i32 = 0; i < 32765; i++) {
    edge.compressSmall(body, 0, 0, out, 0, 20)
  }
  const long: u8[] = feeds(80)
  const want: u8[] = member(long)
  const m: i32 = toI32(want.length)
  t.eqI32("80 feeds with the base at 2^30", edge.compressSmall(long, 0, toI32(long.length), out, 0, m), m)
  t.ok("are the same member", equalBytes(out, 0, want, 0, m))
  return t.done()
}

export const main = (): number => {
  if (process.argv.length > 1 && process.argv[1] === "--emit") {
    emitAll()
    return 0
  }
  return suite()
}
