// A gzip member header reaches `GzipReader` in whatever pieces the network
// cuts it into. The same bytes get the same answer whole, in two pieces cut
// anywhere and a byte at a time, for every set of optional fields, for input
// that ends anywhere and for the member after another; and each byte of the
// name and comment is looked at once, however many pieces they come in.
//
// The last is counted without a clock: once a byte has been taken, the test
// writes a zero, which would end the field, over it in the reader's own
// buffer. Only a reader that looks at the byte again can see it.
import { Crc32 } from "nish/compress/checksum"
import {
  GZIP_END,
  GZIP_ERR_HEADER,
  GZIP_NEED_INPUT,
  GzipDecompressor,
  GzipReader,
  gzipCompress,
} from "nish/compress/gzip"
import { Suite } from "nish/testing"

const PLAIN: string = "a body, a body, a body"

/** The fixed part of a member header, which `gzipCompress` writes with no optional field. */
const GZIP_HEADER_SIZE: i32 = 10

/** The reader's input buffer: a header must fit in it whole. */
const INPUT: i32 = 16384

const bytesOf = (s: string): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < toI32(s.length); i++) {
    out.push(toU8(s.charCodeAt(i)))
  }
  return out
}

const append = (to: u8[], from: u8[]): void => {
  for (const b of from) {
    to.push(b)
  }
}

/** A zero-terminated field of `n` bytes before the zero. */
const field = (n: i32): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i++) {
    out.push(toU8(97 + (i % 26)))
  }
  out.push(0)
  return out
}

/**
 * `PLAIN` as a member with the header fields `flags` names: an extra field
 * holding a zero and the magic number, a name of `name` bytes, a comment and a
 * header checksum that is off by `error`.
 */
const member = (flags: i32, name: i32, error: i32): u8[] => {
  const plain: u8[] = bytesOf(PLAIN)
  const packed: u8[] = new Array<u8>(256)
  const end: i32 = gzipCompress(plain, 0, toI32(plain.length), packed, 0, 6)
  const out: u8[] = packed.slice(0, GZIP_HEADER_SIZE)
  out[3] = toU8(flags)
  if ((flags & 4) !== 0) {
    append(out, [4, 0, 0, 31, 139, 7])
  }
  if ((flags & 8) !== 0) {
    append(out, field(name))
  }
  if ((flags & 16) !== 0) {
    append(out, field(5))
  }
  if ((flags & 2) !== 0) {
    const sum: i32 = (toI32(new Crc32().ofRange(out, 0, toI32(out.length)) & 0xffff) + error) & 0xffff
    append(out, [toU8(sum & 255), toU8(sum >> 8)])
  }
  append(out, packed.slice(GZIP_HEADER_SIZE, end))
  return out
}

/** Reads what the reader can give, adding it to `got`: `GZIP_NEED_INPUT` or how the body ended. */
const drain = (r: GzipReader, got: u8[]): i32 => {
  const into: u8[] = new Array<u8>(64)
  let n: i32 = r.read(into, 0, 64)
  while (n > 0) {
    for (let i: i32 = 0; i < n; i++) {
      got.push(into[i])
    }
    n = r.read(into, 0, 64)
  }
  return n
}

/** `src[0 .. end)` through `r`, `first` bytes and then `step` at a time: how it ended and what it held. */
const decoded = (r: GzipReader, src: u8[], end: i32, first: i32, step: i32): string => {
  r.start()
  const got: u8[] = []
  let at: i32 = 0
  let want: i32 = first
  while (at < end) {
    const n: i32 = r.feed(src, at, want < end - at ? want : end - at)
    const code: i32 = drain(r, got)
    if (code !== GZIP_NEED_INPUT) {
      return `${code} ${String.fromBytes(got, 0, toI32(got.length))}`
    }
    at += n
    want = step
  }
  r.endInput()
  const code: i32 = drain(r, got)
  return `${code} ${String.fromBytes(got, 0, toI32(got.length))}`
}

/**
 * Feeds `src` a byte at a time and, once each byte of `src[from .. to)` has
 * been read, writes a zero over it in the reader's buffer: how it ended and
 * what it held.
 */
const lookedAtOnce = (r: GzipReader, src: u8[], from: i32, to: i32): string => {
  r.start()
  const got: u8[] = []
  for (let i: i32 = 0; i < toI32(src.length); i++) {
    r.feed(src, i, 1)
    const code: i32 = drain(r, got)
    if (code !== GZIP_NEED_INPUT) {
      return `${code} ${String.fromBytes(got, 0, toI32(got.length))}`
    }
    if (i >= from && i < to) {
      const buffer: u8[] = r.inputBuffer()
      const last: i32 = r.inputEnd() - 1
      if (last < 0) {
        return "the header ended early"
      }
      buffer[last] = 0
    }
  }
  r.endInput()
  const code: i32 = drain(r, got)
  return `${code} ${String.fromBytes(got, 0, toI32(got.length))}`
}

export const main = (): i32 => {
  const t = new Suite("gzip split headers")
  const r = new GzipReader(toI64(1000000))
  const twice: string = `${GZIP_END} ${PLAIN}${PLAIN}`

  // Bits 0 to 3 of `set` are the header checksum, extra field, name and comment.
  for (let set: i32 = 0; set < 16; set++) {
    const flags: i32 = set * 2
    const src: u8[] = member(flags, 9, 0)
    append(src, member(flags, 9, 0))
    const n: i32 = toI32(src.length)
    t.eqStr(`flags ${flags}: two members read whole`, decoded(r, src, n, n, n), twice)
    let cut: i32 = 0
    let split: i32 = 0
    for (let end: i32 = 0; end <= n; end++) {
      if (decoded(r, src, end, 1, 1) !== decoded(r, src, end, n, n)) {
        cut++
      }
      if (decoded(r, src, n, end, n) !== twice) {
        split++
      }
    }
    t.eqI32(`flags ${flags}: input that ends anywhere is answered alike a byte at a time`, cut, 0)
    t.eqI32(`flags ${flags}: two pieces cut anywhere are read as one`, split, 0)
    if ((flags & 2) !== 0) {
      const wrong: u8[] = member(flags, 9, 1)
      const m: i32 = toI32(wrong.length)
      t.eqStr(`flags ${flags}: a wrong header checksum is refused whole`, decoded(r, wrong, m, m, m), `${GZIP_ERR_HEADER} `)
      t.eqStr(`flags ${flags}: and a byte at a time`, decoded(r, wrong, m, 1, 1), `${GZIP_ERR_HEADER} `)
    }
  }

  // The name and comment alone, since a header checksum reads every byte once more.
  const once: string = `${GZIP_END} ${PLAIN}`
  const both: u8[] = member(28, 40, 0)
  t.eqStr("each byte of a name and comment is looked at once", lookedAtOnce(r, both, 16, 62), once)
  const after: u8[] = member(8, 3, 0)
  const lead: i32 = toI32(after.length)
  append(after, member(28, 40, 0))
  t.eqStr("and in the member after another", lookedAtOnce(r, after, lead + 16, lead + 62), twice)

  // A body dropped inside its name leaves nothing for the next.
  r.start()
  r.feed(both, 0, 30)
  drain(r, [])
  t.eqStr("a new body begins at its own header", decoded(r, both, toI32(both.length), 1, 1), once)

  const fits: u8[] = member(8, INPUT - 11, 0)
  const over: u8[] = member(8, INPUT - 10, 0)
  const m: i32 = toI32(fits.length)
  t.eqStr("a header that just fits the input buffer is read whole", decoded(r, fits, m, m, m), once)
  t.eqStr("and a byte at a time", decoded(r, fits, m, 1, 1), once)
  t.eqStr("one byte longer is refused whole", decoded(r, over, m + 1, m + 1, m + 1), `${GZIP_ERR_HEADER} `)
  t.eqStr("and a byte at a time", decoded(r, over, m + 1, 1, 1), `${GZIP_ERR_HEADER} `)

  const back: u8[] = new Array<u8>(64)
  const pair: u8[] = member(24, 9, 0)
  append(pair, member(30, 9, 0))
  t.eqI32(
    "GzipDecompressor reads each member's own fields",
    new GzipDecompressor().decompress(pair, 0, toI32(pair.length), back, 0, 64),
    2 * toI32(PLAIN.length)
  )
  return t.done()
}
