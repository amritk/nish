// `InflateReader` against streams the real tools wrote: every body comes back
// whole however it is cut up, every damaged one is refused with its own code,
// and every misuse is answered rather than a panic.
//
// The streams were made by gzip 1.12 and by Node's `zlib` (zlib 1.4) with the
// command above each, where `a.txt`, `b.txt` and `u.txt` hold `TEXT_A`,
// `TEXT_B` and `TEXT_U`, `a`, `b` and `u` are the same bytes, and `b.txt` was
// dated by `touch -d 2026-01-01T00:00Z b.txt`. Whatever the tools do not
// write (the optional header fields, a damaged byte) is built from these by
// the test that needs it.
import { Crc32 } from "nish/compress/checksum"
import {
  DEFLATE_ERR_BLOCK_TYPE,
  DEFLATE_ERR_DISTANCE,
  DEFLATE_ERR_HUFFMAN,
  DEFLATE_ERR_OUTPUT_LIMIT,
  DEFLATE_ERR_STORED_LENGTH,
  DEFLATE_ERR_SYMBOL,
  DEFLATE_ERR_TRAILING,
  DEFLATE_ERR_TRUNCATED,
} from "nish/compress/deflate"
import {
  GZIP_END,
  GZIP_ERR_CRC,
  GZIP_ERR_FINISHED,
  GZIP_ERR_HEADER,
  GZIP_ERR_SIZE,
  GZIP_ERR_WINDOW,
  GZIP_NEED_INPUT,
} from "nish/compress/gzip"
import { InflateReader } from "nish/compress/inflate-reader"
import { ZLIB_ERR_ADLER, ZLIB_ERR_DICTIONARY } from "nish/compress/zlib"
import { Suite } from "nish/testing"

const TEXT_A: string =
  "A body fed in pieces, a body fed whole, a body fed one byte at a time: every body comes back whole.\n"
const TEXT_B: string = "The second member. It repeats: the second member, the second member.\n"
const TEXT_U: string = "Quick zephyrs blow, vexing daft Jim: 0123456789 is unlike the zeros before it.\n"

/** `gzip -nc a.txt` */
const gzipPlain = (): u8[] => [
  31, 139, 8, 0, 0, 0, 0, 0, 0, 3, 115, 84, 72, 202, 79, 169, 84, 72, 75, 77,
  81, 200, 204, 83, 40, 200, 76, 77, 78, 45, 214, 81, 72, 68, 136, 150, 103, 228, 231, 164,
  162, 136, 228, 231, 165, 42, 36, 85, 150, 164, 42, 36, 150, 0, 133, 75, 50, 115, 83, 173,
  20, 82, 203, 82, 139, 42, 33, 74, 146, 243, 115, 83, 139, 21, 146, 18, 147, 179, 33, 122,
  245, 184, 0, 204, 179, 231, 113, 100, 0, 0, 0,
]

/** `gzip -Nc b.txt` */
const gzipNamed = (): u8[] => [
  31, 139, 8, 8, 0, 185, 85, 105, 0, 3, 98, 46, 116, 120, 116, 0, 11, 201, 72, 85,
  40, 78, 77, 206, 207, 75, 81, 200, 77, 205, 77, 74, 45, 210, 83, 240, 44, 81, 40, 74,
  45, 72, 77, 44, 41, 182, 82, 40, 65, 151, 214, 193, 20, 210, 227, 2, 0, 54, 12, 206,
  11, 69, 0, 0, 0,
]

/** `gzip -1nc a.txt` */
const gzipFast = (): u8[] => [
  31, 139, 8, 0, 0, 0, 0, 0, 4, 3, 115, 84, 72, 202, 79, 169, 84, 72, 75, 77,
  81, 200, 204, 83, 40, 200, 76, 77, 78, 45, 214, 81, 72, 68, 136, 150, 103, 228, 231, 164,
  162, 136, 228, 231, 165, 42, 36, 85, 150, 164, 42, 36, 150, 0, 21, 150, 100, 230, 166, 90,
  41, 164, 150, 165, 22, 85, 66, 52, 37, 231, 231, 166, 22, 43, 36, 37, 38, 103, 43, 128,
  245, 234, 113, 1, 0, 204, 179, 231, 113, 100, 0, 0, 0,
]

/** `gzip -9nc a.txt` */
const gzipBest = (): u8[] => [
  31, 139, 8, 0, 0, 0, 0, 0, 2, 3, 115, 84, 72, 202, 79, 169, 84, 72, 75, 77,
  81, 200, 204, 83, 40, 200, 76, 77, 78, 45, 214, 81, 72, 68, 136, 150, 103, 228, 231, 164,
  162, 136, 228, 231, 165, 42, 36, 85, 150, 164, 42, 36, 150, 0, 133, 75, 50, 115, 83, 173,
  20, 82, 203, 82, 139, 42, 33, 74, 146, 243, 115, 83, 139, 21, 146, 18, 147, 179, 33, 122,
  245, 184, 0, 204, 179, 231, 113, 100, 0, 0, 0,
]

/** `(gzip -nc a.txt; gzip -Nc b.txt)` */
const gzipTwo = (): u8[] => [
  31, 139, 8, 0, 0, 0, 0, 0, 0, 3, 115, 84, 72, 202, 79, 169, 84, 72, 75, 77,
  81, 200, 204, 83, 40, 200, 76, 77, 78, 45, 214, 81, 72, 68, 136, 150, 103, 228, 231, 164,
  162, 136, 228, 231, 165, 42, 36, 85, 150, 164, 42, 36, 150, 0, 133, 75, 50, 115, 83, 173,
  20, 82, 203, 82, 139, 42, 33, 74, 146, 243, 115, 83, 139, 21, 146, 18, 147, 179, 33, 122,
  245, 184, 0, 204, 179, 231, 113, 100, 0, 0, 0, 31, 139, 8, 8, 0, 185, 85, 105, 0,
  3, 98, 46, 116, 120, 116, 0, 11, 201, 72, 85, 40, 78, 77, 206, 207, 75, 81, 200, 77,
  205, 77, 74, 45, 210, 83, 240, 44, 81, 40, 74, 45, 72, 77, 44, 41, 182, 82, 40, 65,
  151, 214, 193, 20, 210, 227, 2, 0, 54, 12, 206, 11, 69, 0, 0, 0,
]

/** `gzip -nc /dev/null` */
const gzipEmpty = (): u8[] => [
  31, 139, 8, 0, 0, 0, 0, 0, 0, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0,
]

/** `head -c 200000 /dev/zero | gzip -nc` */
const gzipZeros = (): u8[] => [
  31, 139, 8, 0, 0, 0, 0, 0, 0, 3, 237, 193, 49, 1, 0, 0, 0, 194, 160, 245,
  79, 109, 6, 127, 160, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 128, 215,
  0, 123, 88, 224, 92, 64, 13, 3, 0,
]

/** `(head -c 40000 /dev/zero; cat u.txt) | gzip -nc` */
const gzipSlid = (): u8[] => [
  31, 139, 8, 0, 0, 0, 0, 0, 0, 3, 237, 203, 183, 13, 194, 80, 20, 0, 64, 106,
  166, 120, 3, 32, 68, 78, 35, 208, 49, 2, 225, 131, 191, 8, 70, 182, 137, 211, 227, 134,
  45, 238, 250, 235, 116, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 128, 191, 205, 35, 239, 207, 241, 77, 247, 226, 83, 213, 177, 187, 148, 175, 94,
  60, 211, 59, 223, 78, 113, 216, 30, 155, 88, 231, 235, 42, 6, 195, 209, 120, 50, 157, 205,
  23, 203, 200, 117, 60, 110, 151, 124, 78, 209, 20, 169, 125, 85, 217, 174, 116, 44, 171, 20,
  185, 233, 119, 127, 46, 32, 40, 202, 143, 156, 0, 0,
]

/** `zlib.deflateSync(a)` */
const zlibBody = (): u8[] => [
  120, 156, 115, 84, 72, 202, 79, 169, 84, 72, 75, 77, 81, 200, 204, 83, 40, 200, 76, 77,
  78, 45, 214, 81, 72, 68, 136, 150, 103, 228, 231, 164, 162, 136, 228, 231, 165, 42, 36, 85,
  150, 164, 42, 36, 150, 40, 36, 42, 148, 100, 230, 166, 90, 41, 164, 150, 165, 22, 85, 66,
  148, 36, 231, 231, 166, 22, 43, 36, 37, 38, 103, 67, 244, 234, 113, 1, 0, 163, 241, 33,
  239,
]

/** `zlib.deflateSync(a, { dictionary: b })` */
const zlibDictionary = (): u8[] => [
  120, 187, 89, 35, 24, 61, 115, 84, 72, 202, 79, 169, 84, 72, 75, 77, 81, 200, 204, 83,
  40, 200, 76, 77, 78, 45, 214, 81, 72, 68, 136, 150, 103, 228, 231, 164, 162, 136, 228, 231,
  165, 42, 36, 85, 150, 164, 42, 36, 150, 40, 36, 42, 148, 100, 230, 166, 90, 41, 164, 150,
  165, 22, 85, 66, 148, 36, 231, 231, 166, 22, 43, 36, 37, 38, 103, 67, 244, 234, 113, 1,
  0, 163, 241, 33, 239,
]

/** `zlib.deflateSync(Buffer.concat([Buffer.alloc(250, 255), Buffer.alloc(100000)]))` */
const zlibHigh = (): u8[] => [
  120, 156, 237, 193, 1, 13, 0, 0, 12, 2, 160, 247, 47, 237, 107, 184, 9, 36, 171, 14,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 168, 245, 175, 255,
  249, 7,
]

/** `zlib.deflateRawSync(a)` */
const rawBody = (): u8[] => [
  115, 84, 72, 202, 79, 169, 84, 72, 75, 77, 81, 200, 204, 83, 40, 200, 76, 77, 78, 45,
  214, 81, 72, 68, 136, 150, 103, 228, 231, 164, 162, 136, 228, 231, 165, 42, 36, 85, 150, 164,
  42, 36, 150, 40, 36, 42, 148, 100, 230, 166, 90, 41, 164, 150, 165, 22, 85, 66, 148, 36,
  231, 231, 166, 22, 43, 36, 37, 38, 103, 67, 244, 234, 113, 1, 0,
]

/** `zlib.deflateRawSync("Now: " + u, { dictionary: u })` */
const rawReaching = (): u8[] => [
  243, 203, 47, 183, 82, 8, 164, 174, 153, 0,
]

/** What a whole read of one body came to. */
class Outcome {
  /** The code that ended it: `GZIP_END` or an error. */
  code: i32 = 0
  /** The decoded bytes handed out before that. */
  bytes: u8[] = []
}

const bytesOf = (text: string): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < text.length; i += 1) {
    out.push(toU8(text.charCodeAt(i)))
  }
  return out
}

const joined = (a: u8[], b: u8[]): u8[] => {
  const out: u8[] = []
  for (const x of a) {
    out.push(x)
  }
  for (const x of b) {
    out.push(x)
  }
  return out
}

const zeros = (n: i32): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i += 1) {
    out.push(0)
  }
  return out
}

/** The first `n` bytes of `src`. */
const cut = (src: u8[], n: i32): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i += 1) {
    out.push(src[i])
  }
  return out
}

/** `src` with the byte at `at` changed. */
const damaged = (src: u8[], at: i32): u8[] => {
  const out: u8[] = cut(src, toI32(src.length))
  out[at] = toU8(toI32(out[at]) ^ 0x55)
  return out
}

const same = (a: u8[], b: u8[]): boolean => {
  if (a.length !== b.length) {
    return false
  }
  for (let i: i32 = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) {
      return false
    }
  }
  return true
}

/** Reads `src` through `reader`, at most `piece` bytes in and `max` bytes out at a time. */
const run = (reader: InflateReader, gzip: boolean, src: u8[], piece: i32, max: i32): Outcome => {
  const got = new Outcome()
  const out: u8[] = new Array<u8>(max)
  const len: i32 = toI32(src.length)
  let used: i32 = 0
  if (gzip) {
    reader.startGzip()
  } else {
    reader.startZlib()
  }
  while (true) {
    const n: i32 = reader.read(out, 0, max)
    if (n > 0) {
      for (let i: i32 = 0; i < n; i += 1) {
        got.bytes.push(out[i])
      }
    } else if (n === GZIP_NEED_INPUT && used < len) {
      const want: i32 = len - used < piece ? len - used : piece
      const took: i32 = reader.feed(src, used, want)
      if (took <= 0) {
        // Input asked for and then not taken: no caller could go on.
        got.code = -1000 + took
        return got
      }
      used += took
    } else if (n === GZIP_NEED_INPUT) {
      if (reader.room() === 0) {
        got.code = -2000
        return got
      }
      reader.endInput()
    } else {
      got.code = n
      return got
    }
  }
}

/** The code a body ends in when it is given whole, and that one byte at a time ends in the same; -3000 when not. */
const codeOf = (reader: InflateReader, gzip: boolean, src: u8[]): i32 => {
  const whole: i32 = run(reader, gzip, src, 1 << 20, 4096).code
  return run(reader, gzip, src, 1, 4096).code === whole ? whole : -3000
}

/** Checks that `src` decodes to `want` at every size of piece, all through the one reader. */
const roundTrip = (t: Suite, reader: InflateReader, what: string, gzip: boolean, src: u8[], want: u8[]): void => {
  const PIECES: i32[] = [1, 2, 3, 7, 64, 1500, 1 << 20]
  const MAXES: i32[] = [1, 5, 4096, 100000]
  let wrong: i32 = 0
  for (const piece of PIECES) {
    for (const max of MAXES) {
      const got: Outcome = run(reader, gzip, src, piece, max)
      if (got.code !== GZIP_END || !same(got.bytes, want)) {
        wrong += 1
      }
    }
  }
  t.eqI32(`${what}: sizes of piece that go wrong`, wrong, 0)
}

/** Whether a zlib body decodes to `want` when its first `first` bytes come alone and the rest at once. */
const splitAt = (reader: InflateReader, src: u8[], first: i32, want: u8[]): boolean => {
  const out: u8[] = new Array<u8>(100000)
  const got: u8[] = []
  const len: i32 = toI32(src.length)
  reader.startZlib()
  let used: i32 = reader.feed(src, 0, first)
  let n: i32 = reader.read(out, 0, 100000)
  while (n >= 0) {
    for (let i: i32 = 0; i < n; i += 1) {
      got.push(out[i])
    }
    if (n === GZIP_NEED_INPUT && used < len) {
      used += reader.feed(src, used, len - used)
    } else if (n === GZIP_NEED_INPUT) {
      reader.endInput()
    }
    n = reader.read(out, 0, 100000)
  }
  return n === GZIP_END && same(got, want)
}

/** How many cuts of `src` shorter than all of it end in another code than `DEFLATE_ERR_TRUNCATED`. */
const cutsNotTruncated = (reader: InflateReader, gzip: boolean, src: u8[]): i32 => {
  let wrong: i32 = 0
  for (let n: i32 = 0; n < toI32(src.length); n += 1) {
    if (codeOf(reader, gzip, cut(src, n)) !== DEFLATE_ERR_TRUNCATED) {
      wrong += 1
    }
  }
  return wrong
}

/**
 * `gzipPlain` with the optional header fields `flags` names, in the order
 * they are laid out: an extra field, a name and a comment of `text` zero
 * bytes' worth of letters, and the header's checksum, `off` from the true one.
 */
const withFields = (flags: i32, text: i32, off: i32): u8[] => {
  const plain: u8[] = gzipPlain()
  const out: u8[] = cut(plain, 10)
  out[3] = toU8(flags)
  if ((flags & 4) !== 0) {
    // Three bytes, a zero and gzip's own magic among them.
    out.push(3)
    out.push(0)
    out.push(0)
    out.push(0x1f)
    out.push(0x8b)
  }
  for (let field: i32 = 8; field <= 16; field += 8) {
    if ((flags & field) !== 0) {
      for (let i: i32 = 0; i < text; i += 1) {
        out.push(97)
      }
      out.push(0)
    }
  }
  if ((flags & 2) !== 0) {
    const sum: i32 = toI32(new Crc32().ofRange(out, 0, toI32(out.length)) & 0xffff) ^ off
    out.push(toU8(sum & 255))
    out.push(toU8(sum >> 8))
  }
  for (let i: i32 = 10; i < toI32(plain.length); i += 1) {
    out.push(plain[i])
  }
  return out
}

/**
 * A gzip member around `rawReaching`, whose match copies from before the
 * member's own first byte. Its trailer is the true one for what a reader
 * that let the match reach the member before would decode, so nothing but
 * the distance is wrong with it.
 */
const reachingMember = (): u8[] => {
  const out: u8[] = joined(cut(gzipPlain(), 10), rawReaching())
  const text: u8[] = joined(bytesOf("Now: "), bytesOf(TEXT_U))
  const sum: i64 = new Crc32().ofRange(text, 0, toI32(text.length))
  for (let i: i32 = 0; i < 4; i += 1) {
    out.push(toU8(toI32((sum >> toI64(i * 8)) & 255)))
  }
  out.push(toU8(text.length))
  out.push(0)
  out.push(0)
  out.push(0)
  return out
}

const roundTrips = (t: Suite, reader: InflateReader): void => {
  const a: u8[] = bytesOf(TEXT_A)
  const b: u8[] = bytesOf(TEXT_B)
  const none: u8[] = []
  roundTrip(t, reader, "gzip -n", true, gzipPlain(), a)
  roundTrip(t, reader, "gzip -N, a name and a date", true, gzipNamed(), b)
  roundTrip(t, reader, "gzip -1", true, gzipFast(), a)
  roundTrip(t, reader, "gzip -9", true, gzipBest(), a)
  roundTrip(t, reader, "gzip, two members", true, gzipTwo(), joined(a, b))
  roundTrip(t, reader, "gzip, an empty file", true, gzipEmpty(), none)
  roundTrip(t, reader, "gzip, empty members around one", true, joined(joined(gzipEmpty(), gzipPlain()), gzipEmpty()), a)
  roundTrip(t, reader, "gzip, more than the window", true, gzipZeros(), zeros(200000))
  roundTrip(
    t,
    reader,
    "gzip, a member after more than the window",
    true,
    joined(gzipSlid(), gzipSlid()),
    joined(joined(zeros(40000), bytesOf(TEXT_U)), joined(zeros(40000), bytesOf(TEXT_U)))
  )
  roundTrip(t, reader, "zlib", false, zlibBody(), a)
  roundTrip(t, reader, "bare DEFLATE", false, rawBody(), a)
  let wrong: i32 = 0
  for (let flags: i32 = 0; flags < 32; flags += 1) {
    // Bit 0 says the data is probably text, and changes nothing.
    const got: Outcome = run(reader, true, withFields(flags, 5, 0), 1, 64)
    if (got.code !== GZIP_END || !same(got.bytes, a)) {
      wrong += 1
    }
  }
  t.eqI32("gzip: sets of optional header fields that go wrong", wrong, 0)
  // Ten bytes, the name and its zero fill the 16,384-byte buffer exactly.
  roundTrip(t, reader, "gzip, a header as long as the buffer", true, withFields(8, 16373, 0), a)
  // Each header after the first starts from nothing, whatever the last one held.
  roundTrip(t, reader, "gzip, a name and then none", true, joined(gzipNamed(), gzipPlain()), joined(b, a))
  // The second header fills the rest of the buffer and more, but would fit one of its own.
  const long: u8[] = joined(gzipPlain(), withFields(8, 16373, 0))
  roundTrip(t, reader, "gzip, a long header after a member", true, long, joined(a, a))
  // Up to 98,304 bytes are decoded at once onto a running sum, whose product with their count passes 2^32.
  const high: u8[] = zlibHigh()
  const bytes: u8[] = zeros(100250)
  for (let i: i32 = 0; i < 250; i += 1) {
    bytes[i] = 255
  }
  wrong = 0
  for (let first: i32 = 1; first < toI32(high.length); first += 1) {
    wrong += splitAt(reader, high, first, bytes) ? 0 : 1
  }
  t.eqI32("zlib, a long run after a high sum: places to cut it that go wrong", wrong, 0)
}

const refusals = (t: Suite, reader: InflateReader): void => {
  t.eqI32("gzip: cuts not told as truncated", cutsNotTruncated(reader, true, gzipNamed()), 0)
  t.eqI32("gzip with every field: cuts not told as truncated", cutsNotTruncated(reader, true, withFields(30, 5, 0)), 0)
  t.eqI32("zlib: cuts not told as truncated", cutsNotTruncated(reader, false, zlibBody()), 0)
  t.eqI32("bare DEFLATE: cuts not told as truncated", cutsNotTruncated(reader, false, rawBody()), 0)
  const first: i32 = toI32(gzipPlain().length)
  t.eqI32("two members cut between them are one", codeOf(reader, true, cut(gzipTwo(), first)), GZIP_END)
  t.eqI32("two members cut in the second", codeOf(reader, true, cut(gzipTwo(), first + 1)), DEFLATE_ERR_TRUNCATED)

  let wrong: i32 = 0
  const plain: u8[] = gzipPlain()
  for (let at: i32 = 0; at < 4; at += 1) {
    wrong += codeOf(reader, true, damaged(plain, first - 8 + at)) === GZIP_ERR_CRC ? 0 : 1
    wrong += codeOf(reader, true, damaged(plain, first - 4 + at)) === GZIP_ERR_SIZE ? 0 : 1
  }
  t.eqI32("gzip: damaged trailer bytes let through", wrong, 0)
  const body: u8[] = zlibBody()
  wrong = 0
  for (let at: i32 = 1; at <= 4; at += 1) {
    wrong += codeOf(reader, false, damaged(body, toI32(body.length) - at)) === ZLIB_ERR_ADLER ? 0 : 1
  }
  t.eqI32("zlib: damaged trailer bytes let through", wrong, 0)
  t.eqI32("the second member's damage is found", codeOf(reader, true, damaged(gzipTwo(), toI32(gzipTwo().length) - 8)), GZIP_ERR_CRC)

  t.eqI32("gzip: a damaged first byte", codeOf(reader, true, damaged(plain, 0)), GZIP_ERR_HEADER)
  t.eqI32("gzip: a method that is not DEFLATE", codeOf(reader, true, damaged(plain, 2)), GZIP_ERR_HEADER)
  t.eqI32("gzip: a reserved flag", codeOf(reader, true, withFields(32, 0, 0)), GZIP_ERR_HEADER)
  t.eqI32("gzip: a wrong header checksum", codeOf(reader, true, withFields(26, 5, 1)), GZIP_ERR_HEADER)
  t.eqI32("gzip: a header a byte longer than the buffer", codeOf(reader, true, withFields(8, 16374, 0)), GZIP_ERR_HEADER)
  t.eqI32("gzip: a zlib body is not one", codeOf(reader, true, body), GZIP_ERR_HEADER)
  t.eqI32("gzip: bytes after the last member", codeOf(reader, true, joined(plain, bytesOf("more"))), GZIP_ERR_HEADER)
  t.eqI32("zlib: a byte after the trailer", codeOf(reader, false, joined(body, zeros(1))), DEFLATE_ERR_TRAILING)
  t.eqI32("bare DEFLATE: a byte after the stream", codeOf(reader, false, joined(rawBody(), zeros(1))), DEFLATE_ERR_TRAILING)
  t.eqI32("zlib: a preset dictionary", codeOf(reader, false, zlibDictionary()), ZLIB_ERR_DICTIONARY)

  const reaching: u8[] = reachingMember()
  t.eqI32("a match into the member before", codeOf(reader, true, joined(joined(gzipSlid(), gzipEmpty()), reaching)), DEFLATE_ERR_DISTANCE)
  const small: u8[] = joined(gzipPlain(), reaching)
  t.eqI32("a match into a member still in the window", codeOf(reader, true, small), DEFLATE_ERR_DISTANCE)

  // Bare streams too short for a tool to write, one for each thing DEFLATE
  // itself can get wrong.
  const blockType: u8[] = [0x07, 0]
  const storedLength: u8[] = [0x01, 5, 0, 0, 0]
  const huffman: u8[] = [0x05, 0, 0x92, 0, 0, 0, 0, 0]
  const symbol: u8[] = [0x1b, 0x03, 0, 0]
  const distance: u8[] = [0x03, 0x02, 0, 0]
  t.eqI32("a reserved block type", codeOf(reader, false, blockType), DEFLATE_ERR_BLOCK_TYPE)
  t.eqI32("a stored length that does not match", codeOf(reader, false, storedLength), DEFLATE_ERR_STORED_LENGTH)
  t.eqI32("code lengths that are no code", codeOf(reader, false, huffman), DEFLATE_ERR_HUFFMAN)
  t.eqI32("a length code that is not used", codeOf(reader, false, symbol), DEFLATE_ERR_SYMBOL)
  t.eqI32("a match before the first byte", codeOf(reader, false, distance), DEFLATE_ERR_DISTANCE)
}

const limits = (t: Suite): void => {
  const a: i64 = toI64(TEXT_A.length)
  const both: i64 = a + toI64(TEXT_B.length)
  const exact = new InflateReader(a)
  t.eqI32("a gzip body as long as the limit", codeOf(exact, true, gzipPlain()), GZIP_END)
  t.eqI32("a zlib body as long as the limit", codeOf(exact, false, zlibBody()), GZIP_END)
  t.eqI32("a bare body as long as the limit", codeOf(exact, false, rawBody()), GZIP_END)
  const short = new InflateReader(a - 1)
  t.eqI32("a gzip body one byte past the limit", codeOf(short, true, gzipPlain()), DEFLATE_ERR_OUTPUT_LIMIT)
  t.eqI32("a zlib body one byte past the limit", codeOf(short, false, zlibBody()), DEFLATE_ERR_OUTPUT_LIMIT)
  t.eqI32("a bare body one byte past the limit", codeOf(short, false, rawBody()), DEFLATE_ERR_OUTPUT_LIMIT)
  t.eqI32("two members as long as the limit", codeOf(new InflateReader(both), true, gzipTwo()), GZIP_END)
  t.eqI32("two members one byte past the limit", codeOf(new InflateReader(both - 1), true, gzipTwo()), DEFLATE_ERR_OUTPUT_LIMIT)
  t.eqI32("200,000 zeros as long as the limit", codeOf(new InflateReader(200000), true, gzipZeros()), GZIP_END)
  const bomb: Outcome = run(new InflateReader(199999), true, gzipZeros(), 1 << 20, 4096)
  t.eqI32("200,000 zeros one byte past the limit", bomb.code, DEFLATE_ERR_OUTPUT_LIMIT)
  t.ok("no more than the limit was handed out", bomb.bytes.length <= 199999)
  const negative = new InflateReader(-1)
  t.eqI32("a negative limit allows an empty body", codeOf(negative, true, gzipEmpty()), GZIP_END)
  t.eqI32("a negative limit allows nothing more", codeOf(negative, true, gzipPlain()), DEFLATE_ERR_OUTPUT_LIMIT)
}

/** How many of the calls with a window outside its array are answered with anything but `GZIP_ERR_WINDOW`. */
const badWindows = (reader: InflateReader): i32 => {
  const OFFS: i32[] = [-1, 0, 65, 1, 8]
  const LENS: i32[] = [1, -1, 0, 64, 2147483647]
  const bytes: u8[] = zeros(64)
  let wrong: i32 = 0
  for (let i: i32 = 0; i < 5; i += 1) {
    wrong += reader.feed(bytes, OFFS[i], LENS[i]) === GZIP_ERR_WINDOW ? 0 : 1
    wrong += reader.read(bytes, OFFS[i], LENS[i]) === GZIP_ERR_WINDOW ? 0 : 1
  }
  // A `max` of 0 is refused even where the window is good.
  wrong += reader.read(bytes, 0, 0) === GZIP_ERR_WINDOW ? 0 : 1
  return wrong
}

const misuse = (t: Suite): void => {
  const plain: u8[] = gzipPlain()
  const len: i32 = toI32(plain.length)
  const out: u8[] = zeros(200)
  const reader = new InflateReader(1000)
  t.eqI32("before a body: bad windows let through", badWindows(reader), 0)
  t.eqI32("before a body: read", reader.read(out, 0, 200), GZIP_ERR_FINISHED)
  t.eqI32("before a body: feed", reader.feed(plain, 0, len), GZIP_ERR_FINISHED)
  t.eqI32("before a body: room", reader.room(), 0)
  reader.endInput()
  t.eqI32("before a body: read after endInput", reader.read(out, 0, 200), GZIP_ERR_FINISHED)

  reader.startGzip()
  t.eqI32("before input: bad windows let through", badWindows(reader), 0)
  t.eqI32("before input: read", reader.read(out, 0, 200), GZIP_NEED_INPUT)
  t.eqI32("before input: room", reader.room(), 16384)
  t.eqI32("feed of no bytes", reader.feed(plain, len, 0), 0)
  t.eqI32("feed of half the body", reader.feed(plain, 0, 50), 50)
  t.eqI32("room after half the body", reader.room(), 16334)
  t.eqI32("a read of three bytes", reader.read(out, 1, 3), 3)
  t.ok("which land where they were asked for", out[0] === 0 && out[1] === 65 && out[2] === 32 && out[3] === 98 && out[4] === 0)
  t.eqI32("mid-body: bad windows let through", badWindows(reader), 0)
  t.eqI32("feed of the rest", reader.feed(plain, 50, len - 50), len - 50)
  reader.endInput()
  t.eqI32("after endInput: feed", reader.feed(plain, 0, len), GZIP_ERR_FINISHED)
  t.eqI32("after endInput: room", reader.room(), 0)
  let total: i32 = 3
  let n: i32 = reader.read(out, 0, 7)
  while (n > 0) {
    total += n
    n = reader.read(out, 0, 7)
  }
  t.eqI32("the body ends", n, GZIP_END)
  t.eqI32("with nothing lost to the misuse", total, toI32(TEXT_A.length))
  t.eqI32("after the end: read", reader.read(out, 0, 7), GZIP_END)
  t.eqI32("after the end: bad windows let through", badWindows(reader), 0)

  // A full buffer takes nothing, and says so rather than failing.
  const big: u8[] = zeros(20000)
  reader.startGzip()
  t.eqI32("feed takes what fits", reader.feed(big, 0, 20000), 16384)
  t.eqI32("a full buffer takes nothing", reader.feed(big, 16384, 3616), 0)
  t.eqI32("a full buffer has no room", reader.room(), 0)
  t.eqI32("zeros are not gzip", reader.read(out, 0, 200), GZIP_ERR_HEADER)
  t.eqI32("after a failure: read", reader.read(out, 0, 200), GZIP_ERR_HEADER)
  t.eqI32("after a failure: feed", reader.feed(plain, 0, len), GZIP_ERR_HEADER)
  t.eqI32("after a failure: room", reader.room(), 0)
  t.eqI32("after a failure: bad windows let through", badWindows(reader), 0)
  reader.startGzip()
  reader.feed(big, 0, 20)
  t.eqI32("a short failure", reader.read(out, 0, 200), GZIP_ERR_HEADER)
  t.eqI32("after a short failure: room", reader.room(), 0)
  reader.endInput()
  t.eqI32("after a failure: feed after endInput", reader.feed(plain, 0, len), GZIP_ERR_HEADER)
  t.eqI32("a new body after a failure", codeOf(reader, true, plain), GZIP_END)

  // A body begun over one that was only partly read keeps none of it.
  reader.startGzip()
  reader.feed(plain, 0, len)
  reader.read(out, 0, 5)
  const again: Outcome = run(reader, false, zlibBody(), 1, 64)
  t.ok("a new body over one half read", again.code === GZIP_END && same(again.bytes, bytesOf(TEXT_A)))

  // The buffer still holds the zlib body's second byte; the new body has one.
  const one: u8[] = cut(zlibBody(), 1)
  run(reader, false, zlibBody(), 1 << 20, 64)
  t.eqI32("a one-byte body is not read past its end", run(reader, false, one, 1, 64).code, DEFLATE_ERR_TRUNCATED)
}

export const main = (): i32 => {
  const t = new Suite("inflate reader")
  // One reader for every body, as an HTTP client keeps one.
  const reader = new InflateReader(1048576)
  roundTrips(t, reader)
  refusals(t, reader)
  limits(t)
  misuse(t)
  return t.done()
}
