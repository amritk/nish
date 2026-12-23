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
import { DEFLATE_ERR_WINDOW, DEFLATE_FAST, DEFLATE_NO_ROOM, Deflater, deflateBound } from "nish/compress/deflate"
import { GZIP_ERR_WINDOW, GzipCompressor, GzipDecompressor, GzipFixedCompressor } from "nish/compress/gzip"
import { Suite } from "nish/testing"

const HEX: string = "0123456789abcdef"

/** `b[0 .. n)` as lower-case hex. */
const hex = (b: u8[], n: i32): string => {
  const parts: string[] = []
  for (let i: i32 = 0; i < n && i < toI32(b.length); i++) {
    const v: i32 = toI32(b[i])
    parts.push(HEX.substring(v >> 4, (v >> 4) + 1))
    parts.push(HEX.substring(v & 15, (v & 15) + 1))
  }
  return parts.join("")
}

/** The generator: x' = (x * 1103515245 + 12345) mod 2^31, answering x' >> 16. */
class Lcg {
  x: i64

  constructor(seed: i64) {
    this.x = seed
  }

  next(): i32 {
    this.x = (this.x * 1103515245 + 12345) % 2147483648
    return toI32(this.x >> 16)
  }
}

/** The bytes of an ASCII string, appended to `out`. */
const put = (out: u8[], text: string): void => {
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    out.push(toU8(text.charCodeAt(i)))
  }
}

/** `n` bytes of seeded noise. */
const noise = (n: i32, seed: i64): u8[] => {
  const next = new Lcg(seed)
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i++) {
    out.push(toU8(next.next() & 255))
  }
  return out
}

/** `n` copies of the byte `b`. */
const run = (n: i32, b: i32): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i++) {
    out.push(toU8(b))
  }
  return out
}

/**
 * 258 noise bytes, zeros, then the same 258 bytes again `d` bytes after the
 * first: at `d` 32,768 the repeat is in the window, at 32,769 it is not.
 */
const farOf = (d: i32): u8[] => {
  const head: u8[] = noise(258, 5)
  const out: u8[] = []
  for (let i: i32 = 0; i < 258; i++) {
    out.push(head[i])
  }
  while (toI32(out.length) < d) {
    out.push(0)
  }
  for (let i: i32 = 0; i < 258; i++) {
    out.push(head[i])
  }
  return out
}

const ADJ: string = "quiet brave lucky swift calm bright eager gentle"
const NOUN: string = "river falcon maple comet harbor meadow ember willow"
const WORDS: string = "the a new post about today with and is my great day for code coffee just shipped this week love"

/** The space-separated words of `text`. */
const words = (text: string): string[] => {
  const out: string[] = []
  let from: i32 = 0
  while (from <= toI32(text.length)) {
    let space: i32 = text.indexOf(" ", from)
    if (space < 0) {
      space = toI32(text.length)
    }
    out.push(text.substring(from, space))
    from = space + 1
  }
  return out
}

/** Two decimal digits of `n`. */
const two = (n: i32): string => (n < 10 ? `0${n}` : `${n}`)

/** The seeded feed: a JSON array of 20 small posts, about 3.6 KB. */
const feed = (): u8[] => {
  const next = new Lcg(2026)
  const adj: string[] = words(ADJ)
  const noun: string[] = words(NOUN)
  const said: string[] = words(WORDS)
  const out: u8[] = []
  put(out, "[")
  for (let k: i32 = 0; k < 20; k++) {
    if (k > 0) {
      put(out, ",")
    }
    const author: string = `${adj[next.next() % 8]}_${noun[next.next() % 8]}_${100 + next.next() % 900}`
    const text: string[] = []
    for (let w: i32 = 0; w < 10; w++) {
      text.push(said[next.next() % 20])
    }
    const when: string = `2026-${two(1 + next.next() % 12)}-${two(1 + next.next() % 28)}T${two(next.next() % 24)}:${two(next.next() % 60)}:${two(next.next() % 60)}Z`
    put(
      out,
      `{"id":${100000 + next.next()},"author":"${author}","text":"${text.join(" ")}","created_at":"${when}","like_count":${next.next() % 10},"reply_count":${next.next() % 10},"reposted":${next.next() % 2 === 0 ? "true" : "false"},"lang":"en","source":"web"}`
    )
  }
  put(out, "]")
  return out
}

/** Seeded input `k`: noise, a small alphabet, byte runs, or copies from up to 40,000 back. */
const prop = (k: i32): u8[] => {
  const next = new Lcg(toI64(k) * 7919 + 17)
  const n: i32 = next.next() % 8 === 0 ? next.next() % 70001 : next.next() % 4097
  const kind: i32 = next.next() % 4
  const out: u8[] = []
  let d: i32 = 1
  let b: i32 = 0
  for (let i: i32 = 0; i < n; i++) {
    if (kind === 0) {
      out.push(toU8(next.next() & 255))
    } else if (kind === 1) {
      out.push(toU8(97 + next.next() % 4))
    } else if (kind === 2) {
      if (next.next() % 32 === 0) {
        b = next.next() & 255
      }
      out.push(toU8(b))
    } else {
      if (i % 64 === 0) {
        d = 1 + next.next() % 40000
      }
      const back: i32 = i - d
      out.push(back >= 0 && back < toI32(out.length) && next.next() % 16 !== 0 ? out[back] : toU8(next.next() & 255))
    }
  }
  return out
}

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

/** `src` as one member from a new compressor. */
const member = (src: u8[]): u8[] => {
  const n: i32 = toI32(src.length)
  const dst: u8[] = new Array<u8>(deflateBound(n) + 18)
  const got: i32 = new GzipCompressor(DEFLATE_FAST).compressSmall(src, 0, n, dst, 0, toI32(dst.length))
  return got < 0 ? [] : dst.slice(0, got)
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
}

/** Whether `a[0 .. n)` and `b[0 .. n)` hold the same bytes. */
const same = (a: u8[], b: u8[], n: i32): boolean => {
  if (toI32(a.length) < n || toI32(b.length) < n) {
    return false
  }
  for (let i: i32 = 0; i < n; i++) {
    if (a[i] !== b[i]) {
      return false
    }
  }
  return true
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
  t.ok("nor its bytes", same(out, first, n))

  // Room.
  const dst: u8[] = new Array<u8>(n + 14)
  dst.fill(toU8(0xa5))
  t.eqI32("exactly the room it needs, 7 bytes in", gz.compressSmall(body, 0, len, dst, 7, n), n + 7)
  t.ok("the member lies there", same(dst.slice(7, n + 7), first, n))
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
  t.ok("by a byte", same(dst, first, n))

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
  t.ok("the same stream", same(dst, first.slice(10, n - 8), n - 18))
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
  t.ok("in any byte", same(out, first, n))

  // One instance through both of its searches, which share a table laid out
  // differently for each: every answer is a new instance's.
  const back: u8[] = new Array<u8>(70001)
  const gunzip = new GzipDecompressor()
  const other: u8[] = new Array<u8>(deflateBound(70001) + 18)
  let mixed: boolean = true
  let whole: boolean = true
  for (let k: i32 = 0; k < 60; k++) {
    const src: u8[] = prop(k)
    const m: i32 = toI32(src.length)
    const want: u8[] = member(src)
    const e: i32 = gz.compressSmall(src, 0, m, out, 0, toI32(out.length))
    if (e !== toI32(want.length) || !same(out, want, e)) {
      mixed = false
    }
    if (gunzip.decompress(out, 0, e, back, 0, 70001) !== m || !same(back, src, m)) {
      whole = false
    }
    const l: i32 = gz.compress(src, 0, m, out, 0)
    const f: i32 = new GzipCompressor(DEFLATE_FAST).compress(src, 0, m, other, 0)
    if (l !== f || !same(out, other, l)) {
      mixed = false
    }
  }
  t.ok("60 seeded inputs, compress and compressSmall in turn, are a new compressor's bytes", mixed)
  t.ok("and gunzip to the input", whole)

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
  t.ok("is the same member", same(out, first, n))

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
  t.ok("are the same member", same(out, want, m))
  return t.done()
}

export const main = (): number => {
  if (process.argv.length > 1 && process.argv[1] === "--emit") {
    emitAll()
    return 0
  }
  return suite()
}
