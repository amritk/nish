/**
 * `nish/compress/inflate-reader` — a gzip or zlib body decompressed as it
 * arrives, by a class that answers a code for every misuse and never panics.
 * A package that may not panic can use it on input it does not trust.
 *
 *     import { GZIP_END, GZIP_NEED_INPUT } from "nish/compress/gzip";
 *     import { InflateReader } from "nish/compress/inflate-reader";
 *
 *     const reader = new InflateReader(1 << 20); // at most 1 MiB decoded
 *     reader.startGzip(); // or startZlib(), for HTTP's `deflate`
 *     let n: i32 = reader.read(out, 0, 8192);
 *     while (n === GZIP_NEED_INPUT || n > 0) {
 *       if (n > 0) {
 *         // out[0 .. n) is decoded
 *       } else if (moreInput) {
 *         used += reader.feed(chunk, used, have - used); // takes what fits
 *       } else {
 *         reader.endInput();
 *       }
 *       n = reader.read(out, 0, 8192);
 *     }
 *     // GZIP_END, or a negative error code
 *
 * **One reader, both codings.** It holds a 16 KB input buffer, a 96 KB output
 * buffer and the decoder's tables, about 120 KB in all, built once and used
 * for every body it is started on. The gzip checksum's tables are added by the
 * first `startGzip`.
 *
 * **`GzipReader` or this.** `nish/compress/gzip`'s `GzipReader` reads gzip
 * alone, lends its input buffer, and panics on some misuse, a negative limit
 * and a `max` below 1 among them. This one reads zlib and bare DEFLATE too,
 * and answers `GZIP_ERR_WINDOW` or `GZIP_ERR_FINISHED` instead.
 *
 * The codes are those of `nish/compress/deflate`, `nish/compress/gzip` and
 * `nish/compress/zlib`; it adds none of its own.
 */
import { tryCopyBytes } from "nish/bytes"
import { Crc32, adler32Range } from "nish/compress/checksum"
import {
  DEFLATE_ERR_OUTPUT_LIMIT,
  DEFLATE_ERR_TRAILING,
  DEFLATE_ERR_TRUNCATED,
  DEFLATE_ERR_WINDOW,
  INFLATE_DONE,
  INFLATE_NEED_INPUT,
  INFLATE_NEED_OUTPUT,
  Inflater,
} from "nish/compress/deflate"
import {
  GZIP_END,
  GZIP_ERR_CRC,
  GZIP_ERR_FINISHED,
  GZIP_ERR_HEADER,
  GZIP_ERR_SIZE,
  GZIP_ERR_WINDOW,
  GZIP_NEED_INPUT,
  GzipHeaderScan,
  gzipReadHeader,
} from "nish/compress/gzip"
import { ZLIB_ERR_ADLER, ZLIB_ERR_HEADER, zlibCheckHeader } from "nish/compress/zlib"

/** Whether `buf[off .. off + len)` lies inside `buf`. */
const inside = (buf: u8[], off: i32, len: i32): boolean =>
  off >= 0 && len >= 0 && toI64(off) + toI64(len) <= toI64(buf.length)

/** The byte at `buf[at]`, or -1 when `at` is outside `buf`. */
const byteAt = (buf: u8[], at: i64): i32 => {
  if (at < 0 || at >= toI64(buf.length)) {
    return -1
  }
  const i: i32 = toI32(at)
  return i >= 0 && i < toI32(buf.length) ? toI32(buf[i]) : -1
}

/** The 32-bit number at `buf[at]`, least significant byte first when `little`; negative outside `buf`. */
const wordAt = (buf: u8[], at: i32, little: boolean): i64 => {
  let value: i64 = 0
  for (let i: i32 = 0; i < 4; i += 1) {
    const step: i64 = little ? 3 - toI64(i) : toI64(i)
    const byte: i32 = byteAt(buf, toI64(at) + step)
    if (byte < 0) {
      return toI64(-1)
    }
    value = (value << 8) | toI64(byte)
  }
  return value
}

/** XORs the four bytes of `word`, low byte first, into `buf[off .. end)`, or as much of it as they reach. */
const mixWord = (buf: u8[], off: i32, end: i32, word: u32): void => {
  let w: u32 = word
  for (let p: i32 = off; w !== 0 && p >= 0 && p < end && p < toI32(buf.length); p += 1) {
    buf[p] = toU8(toU32(buf[p]) ^ (w & 255))
    w = w >>> 8
  }
}

/**
 * The CRC-32 `sum` carried over `buf[off .. end)`. `Crc32.update` does the
 * same and panics on a bad window, which no caller in a program that also
 * holds `GzipReader` can prove away, so this uses `ofRange`, which always
 * starts afresh. A running CRC enters a checksum only by its first four
 * bytes, so it is mixed into them and out again; a shorter range leaves the
 * bytes of it that were not reached. A range outside `buf`, which `inflate`
 * never writes, answers a sum the trailer cannot be relied on to match.
 */
const carryCrc = (crc: Crc32, sum: u32, buf: u8[], off: i32, end: i32): u32 => {
  mixWord(buf, off, end, sum)
  const fresh: u32 = toU32(crc.ofRange(buf, off, end))
  mixWord(buf, off, end, sum)
  const len: i64 = toI64(end) - toI64(off)
  return len >= 0 && len < 4 ? fresh ^ (sum >>> toU32(len * 8)) : fresh
}

/**
 * The Adler-32 `sum` carried over `buf[off .. end)`, from the range's own
 * Adler-32 for the reason `carryCrc` gives. Its two halves are sums
 * modulo 65521, so the running ones are added in, the low half once for each
 * byte; the low half of a fresh one starts at 1, which is taken off.
 */
const carryAdler = (sum: u32, buf: u8[], off: i32, end: i32): u32 => {
  const fresh: u32 = toU32(adler32Range(buf, off, end))
  const len: u32 = toU32(toI64(end) - toI64(off)) % 65521
  const before: u32 = ((sum & 0xffff) + 65520) % 65521
  const low: u32 = (before + (fresh & 0xffff)) % 65521
  const high: u32 = ((sum >>> 16) + (fresh >>> 16) + ((len * before) % 65521)) % 65521
  return (high << 16) | low
}

/**
 * Decompresses a gzip or zlib body fed in pieces, in constant memory. Begin a
 * body with `startGzip` or `startZlib`; then `feed` it input, `read` the
 * decoded bytes, and call `endInput` once the input is over. `read` answers
 * `GZIP_NEED_INPUT` when it wants more and `GZIP_END` when the body is whole.
 *
 * A gzip body is one or more members, each with its own header, window,
 * CRC-32 and length, all of them checked. A member header longer than the
 * 16 KB input buffer is `GZIP_ERR_HEADER`. A zlib body is one stream and its
 * Adler-32.
 *
 * Every misuse is answered with a code and leaves the reader as it was; no
 * method panics. A decoding failure is final: `read` and `feed` answer it
 * until the next `startGzip` or `startZlib`. Not shared between threads.
 *
 *     const reader = new InflateReader(1 << 20);
 *     reader.startZlib();
 *     reader.feed(body, 0, len); // len fits the 16 KB buffer
 *     reader.endInput();
 *     const n: i32 = reader.read(out, 0, 100); // bytes, GZIP_END or an error
 */
export class InflateReader {
  // Declared widest first, so no byte of it is padding.
  private readonly inflater: Inflater
  /** How far the gzip member header being read has been looked at. */
  private readonly scan: GzipHeaderScan
  /** Input not yet decoded, from `inStart` to `inEnd`. */
  private readonly input: u8[]
  /** The decoded window: history, then unread output from `readPos` to `writePos`. */
  private readonly output: u8[]
  /** The gzip checksum's tables, built on the first gzip body. */
  private crc: Crc32 | null = null
  /** The most decoded bytes `read` hands out in all, and how many of them are left. */
  private readonly limit: i64
  private left: i64
  private inStart: i32 = 0
  private inEnd: i32 = 0
  private readPos: i32 = 0
  private writePos: i32 = 0
  /** The earliest byte of `output` a match may copy: a gzip member may not reach into the one before. */
  private histStart: i32 = 0
  /** 0: a header next; 1: inside the stream; 2: the trailer; 3: done; < 0: the code of a failure, or no body begun. */
  private phase: i32 = GZIP_ERR_FINISHED
  /** The running checksum of the stream's output: a gzip member's CRC-32 or a zlib stream's Adler-32. */
  private sum: u32 = 1
  /** A gzip member's decoded length mod 2^32, as its trailer states it. */
  private size: u32 = 0
  /** Whether more input may come. */
  private more: boolean = false
  /** Whether the body is gzip rather than zlib, and whether a member of it has ended. */
  private gzip: boolean = false
  private member: boolean = false
  /** Whether a body begun by `startZlib` opened with a zlib header, so a trailer follows the stream. */
  private zlib: boolean = false

  /**
   * A reader that refuses more than `limit` decoded bytes in each body. It
   * takes nothing until `startGzip` or `startZlib` begins one.
   *
   * @param limit The most decoded bytes one body may have, over all its
   *   members; past it, `read` answers `DEFLATE_ERR_OUTPUT_LIMIT`. A
   *   negative `limit` is read as 0, which allows only an empty body.
   */
  constructor(limit: i64) {
    this.inflater = new Inflater()
    this.scan = new GzipHeaderScan()
    this.input = new Array<u8>(16384)
    // The 32 KB window and 64 KB of output to hand out after it.
    this.output = new Array<u8>(98304)
    this.limit = limit < 0 ? toI64(0) : limit
    this.left = this.limit
  }

  /**
   * Begins a gzip body of one or more members, dropping any input and output
   * left over from the last body and any failure it ended in.
   */
  startGzip(): void {
    if (this.crc === null) {
      this.crc = new Crc32()
    }
    this.begin(true)
  }

  /**
   * Begins a zlib body, dropping what is left of the last one as `startGzip`
   * does. HTTP's `deflate` coding is this format, but some servers send the
   * DEFLATE stream bare, so a body that does not open with a zlib header is
   * read as one, with no checksum after it. The two cannot be confused: read
   * as a bare stream, a zlib header opens a stored block whose padding bits
   * are not zero, which no encoder writes.
   */
  startZlib(): void {
    this.begin(false)
  }

  /** Begins a new body, gzip or zlib. */
  private begin(gzip: boolean): void {
    this.inflater.reset()
    this.scan.reset()
    this.left = this.limit
    this.inStart = 0
    this.inEnd = 0
    this.readPos = 0
    this.writePos = 0
    this.histStart = 0
    this.phase = 0
    this.sum = 1
    this.size = 0
    this.more = true
    this.gzip = gzip
    this.member = false
    this.zlib = false
  }

  /**
   * How many input bytes `feed` can take now.
   *
   * @returns A count of bytes, positive whenever `read` has just answered
   *   `GZIP_NEED_INPUT`; 0 when the buffer is full of input not yet decoded,
   *   and whenever no input can be taken: before a body is begun, after
   *   `endInput` and after a decoding failure.
   */
  room(): i32 {
    if (this.phase < 0 || !this.more) {
      return 0
    }
    if (this.inStart > 0) {
      // The undecoded input moves to the front of its buffer.
      const n: i32 = toI32(toI64(this.inEnd) - toI64(this.inStart))
      if (!tryCopyBytes(this.input, 0, this.input, this.inStart, n)) {
        return 0
      }
      this.inStart = 0
      this.inEnd = n
    }
    return toI32(toI64(this.input.length) - toI64(this.inEnd))
  }

  /**
   * Takes as much of `src[off .. off + len)` as fits and answers how much.
   *
   * @param src The array that holds the next input; its bytes are copied, so
   *   the caller may reuse it once `feed` returns.
   * @param off Where in `src` the input starts.
   * @param len How many bytes of input are offered.
   * @returns How many bytes were taken, from 0 to `len`: the caller offers
   *   the rest again after `read` has used some input up. Or a negative code,
   *   with nothing taken: `GZIP_ERR_WINDOW` when the window is outside `src`,
   *   whatever state the reader is in; the failure's code after a decoding
   *   failure; `GZIP_ERR_FINISHED` before a body is begun and after
   *   `endInput`.
   */
  feed(src: u8[], off: i32, len: i32): i32 {
    if (!inside(src, off, len)) {
      return GZIP_ERR_WINDOW
    }
    if (this.phase < 0) {
      return this.phase
    }
    if (!this.more) {
      return GZIP_ERR_FINISHED
    }
    const room: i32 = this.room()
    const take: i32 = len < room ? len : room
    if (!tryCopyBytes(this.input, this.inEnd, src, off, take)) {
      return GZIP_ERR_WINDOW
    }
    this.inEnd = toI32(toI64(this.inEnd) + toI64(take))
    return take
  }

  /**
   * Says that no input follows what has been given, so a body that stops
   * short is an error rather than a wait.
   */
  endInput(): void {
    this.more = false
  }

  /**
   * Copies up to `max` decoded bytes into `out` from `at`, decoding more of
   * the input when none are ready.
   *
   * @param out The caller's array the decoded bytes are copied into.
   * @param at Where in `out` they start.
   * @param max The most bytes to copy, at least 1; `out[at .. at + max)`
   *   must lie inside `out`.
   * @returns A count, not a position: the bytes are `out[at .. at + result)`.
   *   Or `GZIP_NEED_INPUT` (0) when it needs more input first; `GZIP_END`
   *   once the body has ended, which it answers only after `endInput`, since
   *   more input would be another member or bytes that do not belong; or a
   *   negative code. `GZIP_ERR_WINDOW`, for a window outside `out` or a `max`
   *   below 1, decodes nothing, and the call may be made again.
   *   `GZIP_ERR_FINISHED` says that no body has been begun. Any other, a
   *   `DEFLATE_ERR_*`, `GZIP_ERR_*` or `ZLIB_ERR_*`, is final.
   */
  read(out: u8[], at: i32, max: i32): i32 {
    if (max < 1 || !inside(out, at, max)) {
      return GZIP_ERR_WINDOW
    }
    if (this.phase >= 0 && this.readPos === this.writePos) {
      const code: i32 = this.advance()
      if (code < 0) {
        this.phase = code
      }
    }
    if (this.phase < 0) {
      return this.phase
    }
    const ready: i32 = toI32(toI64(this.writePos) - toI64(this.readPos))
    if (ready === 0) {
      return this.phase === 3 && !this.more ? GZIP_END : GZIP_NEED_INPUT
    }
    const take: i32 = ready < max ? ready : max
    if (!tryCopyBytes(out, at, this.output, this.readPos, take)) {
      return GZIP_ERR_WINDOW
    }
    this.readPos = toI32(toI64(this.readPos) + toI64(take))
    return take
  }

  /** Decodes as far as the input and the output buffer allow; answers 0 or a negative code. */
  private advance(): i32 {
    while (true) {
      const avail: i64 = toI64(this.inEnd) - toI64(this.inStart)
      if (this.phase === 0) {
        if (this.readPos !== this.writePos) {
          // The next member would slide this output away before it is read.
          return 0
        }
        if (avail === 0 && !this.more && this.member) {
          this.phase = 3
          return 0
        }
        const code: i32 = this.gzip ? this.gzipHeader() : this.zlibHeader()
        if (code !== INFLATE_DONE) {
          return code
        }
        this.phase = 1
      } else if (this.phase === 1) {
        const code: i32 = this.gzip ? this.gzipStream() : this.zlibStream()
        if (code !== INFLATE_DONE) {
          return code
        }
        this.phase = this.gzip || this.zlib ? 2 : 3
      } else if (this.phase === 2) {
        if (avail < (this.gzip ? 8 : 4)) {
          return this.more ? 0 : DEFLATE_ERR_TRUNCATED
        }
        if (wordAt(this.input, this.inStart, this.gzip) !== toI64(this.sum)) {
          return this.gzip ? GZIP_ERR_CRC : ZLIB_ERR_ADLER
        }
        this.inStart = toI32(toI64(this.inStart) + 4)
        this.phase = 3
        if (this.gzip) {
          if (wordAt(this.input, this.inStart, true) !== toI64(this.size)) {
            return GZIP_ERR_SIZE
          }
          this.inStart = toI32(toI64(this.inStart) + 4)
          this.member = true
          this.phase = 0
        }
      } else {
        return avail > 0 ? DEFLATE_ERR_TRAILING : 0
      }
    }
  }

  /** Takes a gzip member's header off the input: `INFLATE_DONE`, 0 when it is not all there yet, or a negative code. */
  private gzipHeader(): i32 {
    const crc: Crc32 | null = this.crc
    const next: i32 =
      crc === null ? GZIP_ERR_HEADER : gzipReadHeader(crc, this.input, this.inStart, this.inEnd, this.scan)
    if (next === DEFLATE_ERR_TRUNCATED && this.more) {
      // A header that fills the whole buffer can never be read.
      return this.inStart === 0 && toI64(this.inEnd) >= toI64(this.input.length) ? GZIP_ERR_HEADER : 0
    }
    if (next < 0) {
      return next
    }
    this.inStart = next
    this.scan.reset()
    this.inflater.reset()
    this.histStart = this.writePos
    this.sum = 0
    this.size = 0
    return INFLATE_DONE
  }

  /** Takes a zlib header off the input, or leaves a bare stream as it is; answers as `gzipHeader` does. */
  private zlibHeader(): i32 {
    if (this.inEnd < 2 && this.more) {
      return 0
    }
    // A body's first bytes are the buffer's: nothing has been taken from it.
    // Past `inEnd` it may still hold an earlier body's, so the count is asked.
    const code: i32 =
      this.inEnd < 2 ? ZLIB_ERR_HEADER : zlibCheckHeader(byteAt(this.input, 0), byteAt(this.input, 1))
    if (code === ZLIB_ERR_HEADER) {
      return INFLATE_DONE
    }
    if (code < 0) {
      return code
    }
    this.zlib = true
    this.inStart = 2
    return INFLATE_DONE
  }

  /** Decodes more of a gzip member, carrying its CRC-32 and length; answers as `decode` does. */
  private gzipStream(): i32 {
    const code: i32 = this.decode()
    const crc: Crc32 | null = this.crc
    if (code >= 0 && crc !== null) {
      this.sum = carryCrc(crc, this.sum, this.output, this.readPos, this.writePos)
      this.size = this.size + toU32(toI64(this.writePos) - toI64(this.readPos))
    }
    return code
  }

  /** Decodes more of a zlib or bare stream, carrying the Adler-32 of the first; answers as `decode` does. */
  private zlibStream(): i32 {
    const code: i32 = this.decode()
    if (code >= 0 && this.zlib) {
      this.sum = carryAdler(this.sum, this.output, this.readPos, this.writePos)
    }
    return code
  }

  /**
   * Decodes more of the stream into `output[readPos .. writePos)`, which is
   * empty before it: `INFLATE_DONE` at its end, 0 when it can go no further,
   * or a negative code. It has two callers so that it stays a function of its
   * own: inlined, the decode loop shares its registers with all of `read`.
   */
  private decode(): i32 {
    let from: i32 = this.writePos
    if (from > 32768) {
      // Everything decoded has been read, so only the window is kept.
      const shift: i32 = toI32(toI64(from) - 32768)
      if (!tryCopyBytes(this.output, 0, this.output, shift, toI32(32768))) {
        return DEFLATE_ERR_WINDOW
      }
      this.readPos = 32768
      this.writePos = 32768
      this.histStart = this.histStart > shift ? toI32(toI64(this.histStart) - toI64(shift)) : 0
      from = 32768
    }
    const inf: Inflater = this.inflater
    const code: i32 = inf.inflate(
      this.input,
      this.inStart,
      this.inEnd,
      this.more,
      this.output,
      from,
      toI32(this.output.length),
      this.histStart
    )
    this.inStart = inf.inPos
    this.writePos = inf.outPos
    // `left` never goes below 0 and `inflate` never moves `outPos` back; the
    // first two tests say so to the prover.
    const made: i64 = toI64(inf.outPos) - toI64(from)
    const left: i64 = this.left
    if (left < 0 || made < 0 || made > left) {
      return DEFLATE_ERR_OUTPUT_LIMIT
    }
    this.left = left - made
    return code === INFLATE_NEED_INPUT || code === INFLATE_NEED_OUTPUT ? 0 : code
  }
}
