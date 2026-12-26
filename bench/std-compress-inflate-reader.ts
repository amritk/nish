// The streaming reader both HTTP clients decode through
// (std/compress/inflate-reader.ts) under an instruction count, with the
// checksum kernels pinned off (bench/run.mjs, PINNED_CHECKSUM): 64 KiB of
// generated text is compressed once as gzip, as zlib and as a bare DEFLATE
// stream, and `n` rounds each read all three back through one InflateReader
// fed 1500 bytes at a time, about what a packet holds. It reaches the member
// and zlib headers, the window slide and both checksums carried from piece to
// piece. It prints a sum over the lengths and bytes.
import { DEFLATE_DEFAULT, compressBound } from "nish/compress/deflate"
import { GZIP_END, GZIP_NEED_INPUT, GzipCompressor } from "nish/compress/gzip"
import { InflateReader } from "nish/compress/inflate-reader"
import { ZlibCompressor } from "nish/compress/zlib"

/** The bytes of text each body decodes to. */
const CORPUS_BYTES: i32 = 65536

/**
 * `n` bytes of text: words from a fixed list picked by a 32-bit LCG, with
 * spaces, commas and line breaks, so DEFLATE finds the short and long
 * matches prose gives it. The same seed and list in every std-compress
 * program, so all of them read the same corpus.
 */
const corpus = (n: i32): u8[] => {
  const words: string[] = [
    "the",
    "of",
    "and",
    "a",
    "to",
    "in",
    "is",
    "you",
    "that",
    "it",
    "he",
    "was",
    "for",
    "on",
    "are",
    "as",
    "with",
    "his",
    "they",
    "at",
    "be",
    "this",
    "have",
    "from",
    "or",
    "one",
    "had",
    "by",
    "word",
    "but",
    "not",
    "what",
    "compression",
    "stream",
    "window",
    "header",
    "trailer",
    "checksum",
    "block",
    "symbol",
  ]
  const out: u8[] = new Array<u8>(n)
  let x: u32 = toU32(20261123)
  let i: i32 = 0
  while (i < n) {
    x = x * toU32(1103515245) + toU32(12345)
    const w: string = words[toI32(x >>> 16) % words.length]
    for (let k: i32 = 0; k < w.length && i < n; k += 1) {
      out[i] = toU8(w.charCodeAt(k))
      i += 1
    }
    if (i < n) {
      const r: u32 = (x >>> 8) & 31
      let sep: i32 = 32
      if (r === 0) {
        sep = 10
      } else if (r === 1) {
        sep = 44
      }
      out[i] = toU8(sep)
      i += 1
    }
  }
  return out
}

/** The bytes `InflateReader.feed` is offered at a time. */
const FEED_PIECE: i32 = 1500

/** Reads the body begun on `reader` from `src[from .. end)` into `back`; the decoded length, or the code of a failure. */
const readAll = (reader: InflateReader, src: u8[], from: i32, end: i32, back: u8[]): i32 => {
  let fed: i32 = from
  let at: i32 = 0
  while (true) {
    const r: i32 = reader.read(back, at, toI32(back.length) - at)
    if (r > 0) {
      at += r
    } else if (r === GZIP_END) {
      return at
    } else if (r !== GZIP_NEED_INPUT) {
      return r
    } else if (fed === end) {
      reader.endInput()
    } else {
      const took: i32 = reader.feed(src, fed, FEED_PIECE < end - fed ? FEED_PIECE : end - fed)
      if (took < 0) {
        return took
      }
      fed += took
    }
  }
}

export const main = (): i32 => {
  const n: i32 = 3 // bench:n
  const src: u8[] = corpus(CORPUS_BYTES)
  const gzip: u8[] = new Array<u8>(compressBound(CORPUS_BYTES) * 2)
  const zlib: u8[] = new Array<u8>(compressBound(CORPUS_BYTES) * 2)
  const back: u8[] = new Array<u8>(CORPUS_BYTES + 1)
  const gzipEnd: i32 = new GzipCompressor(DEFLATE_DEFAULT).compress(src, 0, CORPUS_BYTES, gzip, 0)
  const zlibEnd: i32 = new ZlibCompressor(DEFLATE_DEFAULT).compress(src, 0, CORPUS_BYTES, zlib, 0)
  if (gzipEnd < 0 || zlibEnd < 0) {
    console.log(`compressing failed: ${gzipEnd} ${zlibEnd}`)
    return 1
  }
  const reader: InflateReader = new InflateReader(toI64(CORPUS_BYTES))
  let sum: i64 = toI64(gzipEnd) + toI64(zlibEnd)
  for (let round: i32 = 0; round < n; round++) {
    reader.startGzip()
    const asGzip: i32 = readAll(reader, gzip, 0, gzipEnd, back)
    sum += toI64(back[round * 4099])
    reader.startZlib()
    const asZlib: i32 = readAll(reader, zlib, 0, zlibEnd, back)
    sum += toI64(back[round * 4111])
    // The stream inside the zlib body, without its two bytes of header and
    // four of checksum, is the bare one some servers send.
    reader.startZlib()
    const bare: i32 = readAll(reader, zlib, 2, zlibEnd - 4, back)
    sum += toI64(back[round * 4127])
    if (asGzip !== CORPUS_BYTES || asZlib !== CORPUS_BYTES || bare !== CORPUS_BYTES) {
      console.log(`reading back failed: ${asGzip} ${asZlib} ${bare}`)
      return 1
    }
  }
  console.log(`${sum}`)
  return 0
}
