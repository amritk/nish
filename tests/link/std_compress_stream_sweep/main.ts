// The streaming companion of link/std_compress_sweep. Truncates every stream
// of raw deflate, zlib and gzip (four payloads, levels 0, 1, 6 and 9: 48
// streams) at each length and flips bits through each one (every byte for a
// stream of up to 200 bytes, a third of the byte-and-mask pairs above that).
// Each input goes through the streaming decoders in chunks of 1 byte, 7 bytes
// and 16384 (the GzipReader's input buffer, so the whole stream at once): a
// raw stream through one Inflater's `inflate`, resumed with `more` until the
// last chunk; a gzip stream through one GzipReader, fed and read until it
// ends; and a zlib or gzip stream through one ZlibDecompressor or
// GzipDecompressor, reused for every input. Every decoder is built once, so
// each input also tests that `reset` and `start` forget the one before.
// The counts pin that no truncated stream is accepted, that no zlib or gzip
// stream decodes to other bytes, and that each streaming answer is the one
// the one-shot decoder gives the same input (`disagree`). The hash folds
// every return code in order, so a decoder that answers any input
// differently changes it. A raw stream carries no checksum, so a corrupted
// one may decode to other bytes: it is counted, not refused.
import {
  Inflater,
  INFLATE_DONE,
  INFLATE_NEED_INPUT,
  DEFLATE_ERR_TRAILING,
  deflateCompress,
  deflateDecompress,
  compressBound
} from "nish/compress/deflate"
import { ZlibDecompressor, zlibCompress, zlibDecompress } from "nish/compress/zlib"
import {
  GzipDecompressor,
  GzipReader,
  GZIP_NEED_INPUT,
  GZIP_END,
  gzipCompress,
  gzipDecompress
} from "nish/compress/gzip"

const payload = (kind: i32, n: i32): u8[] => {
  const p: u8[] = new Array<u8>(n)
  let s: i32 = 12345 + kind
  const text: string = "the quick brown fox jumps over the lazy dog; "
  for (let i: i32 = 0; i < n; i += 1) {
    s = (s * 1103 + 12345) % 65536
    if (kind === 0) {
      p[i] = toU8(text.charCodeAt(i % text.length))
    } else if (kind === 1) {
      p[i] = toU8((s >> 5) & 255)
    } else if (kind === 2) {
      p[i] = toU8((i / 300) & 3)
    } else {
      p[i] = i % 700 < 350 ? toU8((s >> 9) & 7) : p[i - 350]
    }
  }
  return p
}

const enc = (fmt: i32, src: u8[], level: i32, out: u8[]): i32 => {
  const n: i32 = toI32(src.length)
  if (fmt === 0) return deflateCompress(src, 0, n, out, 0, level)
  if (fmt === 1) return zlibCompress(src, 0, n, out, 0, level)
  return gzipCompress(src, 0, n, out, 0, level)
}
const oneShot = (fmt: i32, src: u8[], len: i32, out: u8[], limit: i32): i32 => {
  if (fmt === 0) return deflateDecompress(src, 0, len, out, 0, limit)
  if (fmt === 1) return zlibDecompress(src, 0, len, out, 0, limit)
  return gzipDecompress(src, 0, len, out, 0, limit)
}
const same = (a: u8[], b: u8[], n: i32): boolean => {
  if (n < 0 || n !== toI32(b.length)) return false
  for (let i: i32 = 0; i < n; i += 1) {
    if (a[i] !== b[i]) return false
  }
  return true
}
const min = (a: i32, b: i32): i32 => (a < b ? a : b)

const limit: i32 = 2400 * 2 + 64
// What a chunked decode answers when its decoder asks for input after the
// last chunk: no code a decoder answers, so the hash and `disagree` catch it.
const STALLED: i32 = -1000
const chunks: readonly i32[] = [1, 7, 16384]

// The decoders, each built once for every input, and the counts.
class Sweep {
  inflater: Inflater
  zlib: ZlibDecompressor
  gunzip: GzipDecompressor
  reader: GzipReader
  out: u8[]
  ref: u8[]
  src: u8[]
  fmt: i32 = 0
  truncating: boolean = false
  h: i32 = 0
  inputs: i32 = 0
  decodes: i32 = 0
  refused: i32 = 0
  exact: i32 = 0
  differs: i32 = 0
  wrong: i32 = 0
  truncAccepted: i32 = 0
  disagree: i32 = 0

  constructor() {
    this.inflater = new Inflater()
    this.zlib = new ZlibDecompressor()
    this.gunzip = new GzipDecompressor()
    this.reader = new GzipReader(toI64(limit))
    this.out = new Array<u8>(limit + 1)
    this.ref = new Array<u8>(limit + 1)
    this.src = []
  }

  // `src[0 .. len)` through the inflater in chunks of `chunk` bytes, `more`
  // set until the last; answers where the output ends, as
  // `deflateDecompress` does, or the code `inflate` stopped on.
  inflateChunked(src: u8[], len: i32, chunk: i32): i32 {
    const inf: Inflater = this.inflater
    inf.reset()
    let ip: i32 = 0
    let op: i32 = 0
    let end: i32 = 0
    while (true) {
      end = min(end + chunk, len)
      const r: i32 = inf.inflate(src, ip, end, end < len, this.out, op, limit, 0)
      ip = inf.inPos
      op = inf.outPos
      if (r === INFLATE_NEED_INPUT && end < len) continue
      if (r === INFLATE_NEED_INPUT) return STALLED
      if (r !== INFLATE_DONE) return r
      return ip === len ? op : DEFLATE_ERR_TRAILING
    }
  }

  // `src[0 .. len)` through the reader, fed `chunk` bytes at a time and read
  // into `out` until it ends; answers how many bytes it read, or its error.
  readChunked(src: u8[], len: i32, chunk: i32): i32 {
    const rd: GzipReader = this.reader
    rd.start()
    let pos: i32 = 0
    let ended: boolean = false
    let op: i32 = 0
    while (true) {
      let took: i32 = 0
      if (pos < len) took = rd.feed(src, pos, min(chunk, len - pos))
      if (took < 0) return took
      pos += took
      if (pos === len && !ended) {
        rd.endInput()
        ended = true
      }
      const r: i32 = rd.read(this.out, op, toI32(this.out.length) - op)
      if (r > 0) op += r
      else if (r === GZIP_END) return op
      else if (r !== GZIP_NEED_INPUT) return r
      // Asking for input it was not given, or after the last of it, is a stall.
      else if (ended || took === 0) return STALLED
    }
  }

  // One decode's answer: folded into the hash, compared with the one-shot
  // answer `want` and its bytes in `ref`, and counted.
  tally(r: i32, want: i32): void {
    this.decodes += 1
    this.h = (this.h * 31 + r + 100) % 1000003
    let agrees: boolean = r === want
    for (let i: i32 = 0; agrees && i < r; i += 1) agrees = this.out[i] === this.ref[i]
    if (!agrees) this.disagree += 1
    if (r < 0) this.refused += 1
    else if (this.truncating) this.truncAccepted += 1
    else if (same(this.out, this.src, r)) this.exact += 1
    else if (this.fmt === 0) this.differs += 1
    else this.wrong += 1
  }

  // Every streaming decoder that takes the format over `z[0 .. len)`.
  sweep(z: u8[], len: i32): void {
    this.inputs += 1
    const fmt: i32 = this.fmt
    const want: i32 = oneShot(fmt, z, len, this.ref, limit)
    for (let c: i32 = 0; c < 3; c += 1) {
      if (fmt === 0) this.tally(this.inflateChunked(z, len, chunks[c]), want)
      if (fmt === 2) this.tally(this.readChunked(z, len, chunks[c]), want)
    }
    if (fmt === 1) this.tally(this.zlib.decompress(z, 0, len, this.out, 0, limit), want)
    if (fmt === 2) this.tally(this.gunzip.decompress(z, 0, len, this.out, 0, limit), want)
  }
}

const sizes: readonly i32[] = [700, 400, 2400, 1400]
const levels: readonly i32[] = [0, 1, 6, 9]
const masks: readonly i32[] = [1, 16, 128, 255]

// Sweeps the three formats and prints their counts.
const run = (): void => {
  const s: Sweep = new Sweep()
  let streams: i32 = 0
  for (let fmt: i32 = 0; fmt < 3; fmt += 1) {
    s.fmt = fmt
    const i0: i32 = s.inputs
    const c0: i32 = s.decodes
    const r0: i32 = s.refused
    const e0: i32 = s.exact
    const d0: i32 = s.differs
    const w0: i32 = s.wrong
    const t0: i32 = s.truncAccepted
    const g0: i32 = s.disagree
    for (let k: i32 = 0; k < 4; k += 1) {
      const src: u8[] = payload(k, sizes[k])
      s.src = src
      const n: i32 = toI32(src.length)
      for (let li: i32 = 0; li < 4; li += 1) {
        const z: u8[] = new Array<u8>(compressBound(n) + 32)
        const zl: i32 = enc(fmt, src, levels[li], z)
        streams += 1
        s.truncating = false
        const e1: i32 = s.exact
        s.sweep(z, zl)
        if (s.exact - e1 !== (fmt === 0 ? 3 : fmt === 1 ? 1 : 4)) {
          console.log(`round trip failed fmt ${fmt} kind ${k} level ${levels[li]}`)
        }
        s.truncating = true
        for (let t: i32 = 0; t < zl; t += 1) s.sweep(z, t)
        s.truncating = false
        for (let i: i32 = 0; i < zl; i += 1) {
          for (let m: i32 = 0; m < 4; m += 1) {
            if ((i * 4 + m) % 3 !== 0 && zl > 200) continue
            const c: u8[] = new Array<u8>(zl)
            for (let j: i32 = 0; j < zl; j += 1) c[j] = z[j]
            c[i] = toU8(toI32(c[i]) ^ masks[m])
            s.sweep(c, zl)
          }
        }
      }
    }
    console.log(
      `fmt ${fmt}: inputs ${s.inputs - i0} decodes ${s.decodes - c0} refused ${s.refused - r0} exact ${s.exact - e0} raw-differs ${s.differs - d0} wrong ${s.wrong - w0} truncated-accepted ${s.truncAccepted - t0} disagree ${s.disagree - g0}`
    )
  }
  console.log(
    `streams ${streams} inputs ${s.inputs} decodes ${s.decodes} refused ${s.refused} exact ${s.exact} raw-differs ${s.differs} wrong ${s.wrong} truncated-accepted ${s.truncAccepted} disagree ${s.disagree} hash ${s.h}`
  )
}
run()
