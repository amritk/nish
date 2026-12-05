// A window outside its array is `GZIP_ERR_WINDOW` from every gzip entry
// point that takes one, with nothing read or written: each bad window below
// would read or write out of bounds if its test were gone. Every clause of
// the test is reached (a negative offset, a negative length, an offset past
// the end, a length past the end and a length large enough that `off + len`
// overflows an `i32`), and the same object then answers a good call as if
// the bad one had not been made.
import {
  GZIP_END,
  GZIP_ERR_WINDOW,
  GZIP_NEED_INPUT,
  GzipCompressor,
  GzipDecompressor,
  GzipFixedCompressor,
  GzipReader,
  GzipWriter,
  gzipFixedBound,
} from "nish/compress/gzip"
import { Suite } from "nish/testing"

/** `n` bytes of text-like data. */
const sample = (n: i32): u8[] => {
  const out: u8[] = new Array<u8>(n)
  for (let i: i32 = 0; i < n; i++) {
    out[i] = toU8(97 + (i % 7))
  }
  return out
}

export const main = (): i32 => {
  const t = new Suite("gzip windows")
  // The (off, len) pairs outside a 64-byte array, one per clause of the test.
  const OFFS: i32[] = [-1, 0, 65, 1, 8]
  const LENS: i32[] = [1, -1, 0, 64, 2147483647]
  const WHAT: string[] = ["a negative offset", "a negative length", "an offset past the end", "a length past the end", "an overflowing end"]
  const n: i32 = 64
  const src: u8[] = sample(n)
  const out: u8[] = new Array<u8>(1024)
  const back: u8[] = new Array<u8>(n)

  const gz = new GzipCompressor(6)
  const fixed = new GzipFixedCompressor()
  for (let i: i32 = 0; i < 5; i++) {
    t.eqI32(`compress: ${WHAT[i]} in src`, gz.compress(src, OFFS[i], LENS[i], out, 0), GZIP_ERR_WINDOW)
    t.eqI32(`fixed: ${WHAT[i]} in src`, fixed.compress(src, OFFS[i], LENS[i], out, 0, 1024), GZIP_ERR_WINDOW)
  }
  t.eqI32("compress: a start past out", gz.compress(src, 0, n, out, 1025), GZIP_ERR_WINDOW)
  t.eqI32("compress: a negative start in out", gz.compress(src, 0, n, out, -1), GZIP_ERR_WINDOW)
  t.eqI32("fixed: room past out", fixed.compress(src, 0, n, out, 1, 1024), GZIP_ERR_WINDOW)
  t.eqI32("fixed: negative room", fixed.compress(src, 0, n, out, 0, -1), GZIP_ERR_WINDOW)

  const end: i32 = gz.compress(src, 0, n, out, 0)
  t.ok("compress: a good window after the refusals", end > 0)
  t.ok("fixed: a good window after the refusals", fixed.compress(src, 0, n, new Array<u8>(gzipFixedBound(n)), 0, gzipFixedBound(n)) > 0)

  const gunzip = new GzipDecompressor()
  const stream: u8[] = new Array<u8>(end)
  for (let i: i32 = 0; i < end; i++) {
    stream[i] = out[i]
  }
  t.eqI32("decompress: an overflowing end in src", gunzip.decompress(stream, 8, 2147483647, back, 0, n), GZIP_ERR_WINDOW)
  t.eqI32("decompress: a negative offset in src", gunzip.decompress(stream, -1, end, back, 0, n), GZIP_ERR_WINDOW)
  t.eqI32("decompress: a length past src", gunzip.decompress(stream, 0, end + 1, back, 0, n), GZIP_ERR_WINDOW)
  t.eqI32("decompress: a start past out", gunzip.decompress(stream, 0, end, back, n + 1, n), GZIP_ERR_WINDOW)
  t.eqI32("decompress: a good window after the refusals", gunzip.decompress(stream, 0, end, back, 0, n), n)

  const w = new GzipWriter(6)
  const wout: u8[] = new Array<u8>(w.bound(n))
  t.eqI32("writer: write with a length past src", w.write(src, 1, n, wout, 0), GZIP_ERR_WINDOW)
  t.eqI32("writer: write with a start past out", w.write(src, 0, n, wout, toI32(wout.length) + 1), GZIP_ERR_WINDOW)
  t.eqI32("writer: flush with a negative start", w.flush(wout, -1), GZIP_ERR_WINDOW)
  t.eqI32("writer: finish with a start past out", w.finish(wout, toI32(wout.length) + 1), GZIP_ERR_WINDOW)
  const wrote: i32 = w.write(src, 0, n, wout, 0)
  t.ok("writer: a good write after the refusals", wrote > 0)
  const tail: u8[] = new Array<u8>(w.bound(0))
  const fin: i32 = w.finish(tail, 0)
  t.ok("writer: finish after the refusals", fin > 0)
  const body: u8[] = new Array<u8>(wrote + fin)
  for (let i: i32 = 0; i < wrote; i++) {
    body[i] = wout[i]
  }
  for (let i: i32 = 0; i < fin; i++) {
    body[wrote + i] = tail[i]
  }
  t.eqI32("writer: the body decodes whole", new GzipDecompressor().decompress(body, 0, wrote + fin, back, 0, n), n)

  const r = new GzipReader(toI64(n))
  const into: u8[] = new Array<u8>(16)
  for (let i: i32 = 0; i < 5; i++) {
    t.eqI32(`reader: feed with ${WHAT[i]}`, r.feed(src, OFFS[i], LENS[i]), GZIP_ERR_WINDOW)
  }
  t.eqI32("reader: read with a negative start", r.read(into, -1, 1), GZIP_ERR_WINDOW)
  t.eqI32("reader: read with max past out", r.read(into, 1, 16), GZIP_ERR_WINDOW)
  t.eqI32("reader: read with an overflowing end", r.read(into, 8, 2147483647), GZIP_ERR_WINDOW)
  t.eqI32("reader: nothing was taken, so it needs input", r.read(into, 0, 16), GZIP_NEED_INPUT)
  t.eqI32("reader: feed takes the whole stream", r.feed(stream, 0, end), end)
  r.endInput()
  let got: i32 = 0
  let last: i32 = 0
  let same: boolean = true
  while (true) {
    last = r.read(into, 0, 16)
    if (last <= 0) {
      break
    }
    for (let i: i32 = 0; i < last; i++) {
      if (got + i >= n || into[i] !== src[got + i]) {
        same = false
      }
    }
    got += last
  }
  t.eqI32("reader: the stream ends", last, GZIP_END)
  t.ok("reader: every byte comes back", same && got === n)
  return t.done()
}
