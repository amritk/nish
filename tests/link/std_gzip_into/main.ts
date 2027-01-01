// `gzipInto` from `nish/compress/gzip`: one gzip member written into the
// caller's array with no allocation per call.
//
// Run plainly, it checks the edges in the program itself: a member that fits
// at its exact size and one byte short of it, every `dst` length around the
// member with the bytes before `dstOff` left as they were, each window
// `GZIP_ERR_WINDOW` refuses with nothing written, the same bytes on a second
// call and after the empty calls that reset the table's base, and the same
// bytes as `GzipFixedCompressor`.
//
// Run with `--emit`, it prints one `<name> <input hex> <member hex>` line per
// input (the edges of the 32 KB window and of the 258-byte match, a feed of
// small JSON objects, and seeded inputs of every shape), which
// tests/link/std_gzip_into/check.mjs gunzips with Node's zlib and Python's
// gzip and compares with the input.
import { DEFLATE_NO_ROOM } from "nish/compress/deflate"
import { GZIP_ERR_WINDOW, GzipFixedCompressor, gzipFixedBound, gzipInto } from "nish/compress/gzip"
import { Suite } from "nish/testing"
import { farOf, feed, hex, noise, prop, run } from "./inputs"

/** 1,000 noise bytes, then a repeat of their first `m` bytes. */
const matchOf = (m: i32): u8[] => {
  const out: u8[] = noise(1000, 3)
  for (let i: i32 = 0; i < m; i++) {
    out.push(out[i])
  }
  return out
}

/** `src` as one member, in an array of exactly `gzipFixedBound` bytes; -1 length on failure. */
const member = (src: u8[]): u8[] => {
  const n: i32 = toI32(src.length)
  const dst: u8[] = new Array<u8>(gzipFixedBound(n))
  const got: i32 = gzipInto(src, 0, n, dst, 0)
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
  emit("three", [toU8(1), toU8(2), toU8(3)])
  emit("a64k", run(65536, 97))
  emit("noise64k", noise(65536, 9))
  emit("m258", matchOf(258))
  emit("m259", matchOf(259))
  emit("d32768", farOf(32768))
  emit("d32769", farOf(32769))
  emit("feed", feed())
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

/** Whether every byte of `a[0 .. n)` is `b`. */
const all = (a: u8[], n: i32, b: i32): boolean => {
  for (let i: i32 = 0; i < n && i < toI32(a.length); i++) {
    if (toI32(a[i]) !== b) {
      return false
    }
  }
  return true
}

const suite = (): i32 => {
  const t = new Suite("gzip-into")

  const big: u8[] = noise(65536, 9)
  const roomy: u8[] = new Array<u8>(gzipFixedBound(65536))
  t.ok("noise64k fits in gzipFixedBound bytes", gzipInto(big, 0, 65536, roomy, 0) > 65536)
  const half: u8[] = new Array<u8>(gzipFixedBound(65536) >> 1)
  t.eqI32("noise64k in half the bound is DEFLATE_NO_ROOM", gzipInto(big, 0, 65536, half, 0), DEFLATE_NO_ROOM)

  const body: u8[] = feed()
  const len: i32 = toI32(body.length)
  const first: u8[] = member(body)
  const n: i32 = toI32(first.length)
  t.ok("the feed compresses", n > 18 && n < len)
  const exact: u8[] = new Array<u8>(n)
  t.eqI32("the feed into exactly its member's size", gzipInto(body, 0, len, exact, 0), n)
  t.ok("the same bytes on a second call", same(exact, first, n))
  const short: u8[] = new Array<u8>(n - 1)
  t.eqI32("the feed one byte short is DEFLATE_NO_ROOM", gzipInto(body, 0, len, short, 0), DEFLATE_NO_ROOM)

  const fixed = new GzipFixedCompressor()
  const viaClass: u8[] = new Array<u8>(gzipFixedBound(len))
  const end: i32 = fixed.compress(body, 0, len, viaClass, 0, toI32(viaClass.length))
  t.ok("the same bytes as GzipFixedCompressor on the feed", end === n && same(viaClass, first, n))
  let agree: boolean = true
  for (let k: i32 = 0; k < 40; k++) {
    const src: u8[] = prop(k)
    const m: u8[] = member(src)
    const out: u8[] = new Array<u8>(gzipFixedBound(toI32(src.length)))
    const e: i32 = fixed.compress(src, 0, toI32(src.length), out, 0, toI32(out.length))
    if (e !== toI32(m.length) || !same(out, m, e)) {
      agree = false
    }
  }
  t.ok("the same bytes as GzipFixedCompressor on 40 seeded inputs", agree)

  // The feed twice in one array, a byte apart: a call on the first copy
  // fills the table, and the second, alone at its offset, matches nothing
  // before it. Its old entries sit `len + 1` keys back plus the window gap.
  const twice: u8[] = new Array<u8>(len * 2 + 1)
  for (let i: i32 = 0; i < len; i++) {
    twice[i] = body[i]
    twice[len + 1 + i] = body[i]
  }
  const lead: u8[] = new Array<u8>(gzipFixedBound(len))
  gzipInto(twice, 0, len, lead, 0)
  const tail: u8[] = new Array<u8>(n)
  t.ok(
    "the second copy at its offset is the feed's member, after a call on the first",
    gzipInto(twice, len + 1, len, tail, 0) === n && same(tail, first, n),
  )

  // Each call moves the table's base by its length and a window and one, so
  // 65,537 empty calls carry it past 2^31 - 1 from wherever the calls above
  // left it: the table is cleared and the base starts again at 0.
  const empty: u8[] = new Array<u8>(gzipFixedBound(0))
  let emptyOk: boolean = true
  for (let i: i32 = 0; i < 65537; i++) {
    if (gzipInto(body, 0, 0, empty, 0) !== 20) {
      emptyOk = false
    }
  }
  const wrapped: u8[] = new Array<u8>(n)
  t.ok(
    "the feed's member after 65,537 empty calls carry the base past 2^31 - 1",
    emptyOk && gzipInto(body, 0, len, wrapped, 0) === n && same(wrapped, first, n),
  )

  // Every dst length from 0 to n + 8, the member at 7: it fits exactly when
  // 7 + n bytes are there, and the 7 bytes before it are never touched.
  let sweep: boolean = true
  for (let size: i32 = 0; size <= n + 8; size++) {
    const dst: u8[] = new Array<u8>(size)
    dst.fill(toU8(0xa5))
    const at: i32 = size < 7 ? size : 7
    const got: i32 = gzipInto(body, 0, len, dst, at)
    const want: i32 = size - at >= n ? n : DEFLATE_NO_ROOM
    if (got !== want || !all(dst, at, 0xa5)) {
      sweep = false
    }
    if (got === n && !same(dst.slice(at, at + n), first, n)) {
      sweep = false
    }
  }
  t.ok("every dst length around the member: fits exactly from n, bytes before dstOff untouched", sweep)

  // Each window guard, with nothing written.
  const dst: u8[] = new Array<u8>(4096)
  dst.fill(toU8(0x5a))
  t.eqI32("srcOff < 0", gzipInto(body, -1, 10, dst, 0), GZIP_ERR_WINDOW)
  t.eqI32("srcLen < 0", gzipInto(body, 0, -1, dst, 0), GZIP_ERR_WINDOW)
  t.eqI32("srcOff past src", gzipInto(body, len + 1, 0, dst, 0), GZIP_ERR_WINDOW)
  t.eqI32("srcLen past src", gzipInto(body, 1, len, dst, 0), GZIP_ERR_WINDOW)
  t.eqI32("dstOff < 0", gzipInto(body, 0, len, dst, -1), GZIP_ERR_WINDOW)
  t.eqI32("dstOff past dst", gzipInto(body, 0, len, dst, 4097), GZIP_ERR_WINDOW)
  t.ok("the refused windows wrote nothing", all(dst, 4096, 0x5a))
  t.eqI32("dstOff at dst's end is DEFLATE_NO_ROOM", gzipInto(body, 0, len, dst, 4096), DEFLATE_NO_ROOM)
  t.ok("a window inside src", gzipInto(body, 10, 100, dst, 0) > 0)
  return t.done()
}

export const main = (): number => {
  if (process.argv.length > 1 && process.argv[1] === "--emit") {
    emitAll()
    return 0
  }
  return suite()
}
