/**
 * `nish/net/url` — the request target's path and query, split and
 * percent-decoded in place, and its query string read as key/value pairs; the
 * percent-encoders and the form body writer that produce them; and whole URLs,
 * parsed into their parts and references resolved against them.
 *
 * A handler that routes on a path or reads `?name=…` from a query otherwise
 * writes its own byte scan, and each such scan decides differently what `%zz`,
 * `%00`, `+` or a hundred thousand `&` mean. This module decides once:
 *
 *     import { UrlQuery, UrlQueryLimits, URL_DECODE_FORM, URL_QUERY_PAIR, percentDecode, urlQueryFind, urlQueryStart } from "nish/net/url";
 *
 *     const q: i32 = urlQueryStart(target, 0, len)    // -1: no `?`, so no query
 *     if (q >= 0) {
 *       const query: UrlQuery = new UrlQuery(new UrlQueryLimits())
 *       query.reset(target, q + 1, len - q - 1)
 *       if (urlQueryFind(query, "name") === URL_QUERY_PAIR) {
 *         const n: i32 = percentDecode(target, query.valueStart, query.valueLength, out, 0, URL_DECODE_FORM)
 *         if (n >= 0) {
 *           // out[0, n) is the value
 *         } // else n is a URL_DECODE_ERR_* code: a peer's `%zz`, never read out
 *       }   // else no such key, or URL_QUERY_ERR_PAIRS past the cap
 *     }
 *
 * **The byte API allocates nothing.** `urlQueryStart`, `percentDecode`,
 * `UrlPathSegments` and `UrlQuery` read a window `bytes[off, off + len)` and
 * answer offsets into it, or write into the caller's array; `reset` reuses an
 * iterator, so a server that holds one per connection allocates nothing per
 * request. No byte outside the window is read. A window outside its array, or
 * an `at` outside `out`, is a bug in the caller and panics; nothing a peer
 * sends does. `tryPercentDecode` and the two encoders answer
 * `URL_DECODE_ERR_WINDOW` for both instead.
 *
 * **Decoding is strict unless asked otherwise.** With no flags,
 * `percentDecode` refuses a `%` not followed by two hex digits
 * (`URL_DECODE_ERR_ESCAPE`) and `%00` (`URL_DECODE_ERR_NUL`), and copies `+`
 * as it stands. `URL_DECODE_FORM` reads `+` as a space, as
 * `application/x-www-form-urlencoded` does; `URL_DECODE_LENIENT` copies a
 * malformed escape as it stands, as the WHATWG URL Standard's percent-decode
 * and `URLSearchParams` do; `URL_DECODE_ALLOW_NUL` decodes `%00` to a 0 byte.
 * For valid UTF-8, `URLSearchParams` is `URL_DECODE_FORM | URL_DECODE_LENIENT |
 * URL_DECODE_ALLOW_NUL`; it replaces an invalid sequence with U+FFFD.
 *
 * **Decoded bytes are bytes.** The byte API does not check that what it
 * decodes is UTF-8, where `decodeURIComponent` throws on `%FF`: a path segment
 * or a value may be binary, and whatever reads it as text checks it.
 * `urlDecode` and `urlQueryGet`, which answer a string, refuse anything that is
 * not valid UTF-8.
 *
 * **A path is split before it is decoded.** `UrlPathSegments` splits on the
 * raw `/` only, and `percentDecodePathSegment` decodes one segment, so `%2F`
 * is a 0x2F byte inside its segment and never starts a new one: `/a%2Fb/c` is
 * the two segments `a/b` and `c`. `+` is literal in a path.
 *
 * **A query yields at most `UrlQueryLimits.maxPairs` pairs** (100 by default),
 * and past it `next()` answers `URL_QUERY_ERR_PAIRS` and stays spent. Empty
 * pairs (`a&&b`, a leading or trailing `&`) are skipped and not counted, as
 * `URLSearchParams` skips them.
 *
 * **A fragment is not part of a request target** (RFC 9112 §3.2), so the byte
 * API never looks for a `#`: in a target that holds one, it is a byte of the
 * path or of the last value.
 *
 * **Text is encoded before it is joined into a URL.** `percentEncode` writes
 * a window as the WHATWG URL Standard does, a byte outside the chosen set as
 * `%XX` in upper-case hex: `URL_ENCODE_COMPONENT` for a query key or value,
 * `URL_ENCODE_PATH_SEGMENT` for one segment of a path, `URL_ENCODE_FORM` for
 * `application/x-www-form-urlencoded`. `percentEncodedLength` says how much
 * room it needs. Both count bytes and neither allocates. `FormWriter` builds a
 * whole form body, or a query string, from name/value strings:
 *
 *     import { FormWriter } from "nish/net/url";
 *
 *     const form: FormWriter = new FormWriter()
 *     form.add("q", "salt & pepper")
 *     form.add("page", "2")
 *     const body: u8[] = form.finish()  // q=salt+%26+pepper&page=2
 *
 * **A whole URL is parsed strictly, and nothing in it is decoded.** A client
 * that is handed `http://…` by a user, a redirect or a link needs its host and
 * port before it connects, and the place each reference points to:
 *
 *     import { Url, urlOrigin, urlParse, urlResolve, urlSerialize } from "nish/net/url";
 *
 *     const base: Url | null = urlParse("https://example.com/a/b?q")
 *     if (base !== null) {
 *       const next: Url | null = urlResolve(base, "../c#top")  // https://example.com/c#top
 *       // next.host, next.port (-1: the default), urlOrigin(next) === "https://example.com:443"
 *     }
 *
 * `urlParse` and `urlResolve` follow RFC 3986 (§3 for the parts, §5.2 to
 * resolve, dot segments removed) and refuse, with null, what two readers could
 * take for different hosts: a byte outside printable ASCII, a backslash, a
 * malformed `%`, a second `@`, a percent-encoded or otherwise non-unreserved
 * host byte, a host that looks numeric but is not a strict dotted-decimal IPv4
 * address (`127.1`, `0x7f.0.0.1`, `2130706433`), an IPv6 zone or IPvFuture
 * literal, and a port past 65535. The scheme and host are lower-cased; every
 * other part is kept as written, still percent-encoded.
 *
 * The record of what this module refuses and why is `docs/security/url.md`.
 */

/** `+` is a space, as `application/x-www-form-urlencoded` writes one. */
export const URL_DECODE_FORM: i32 = 1
/** A `%` not followed by two hex digits is copied as it stands rather than refused (WHATWG percent-decode). */
export const URL_DECODE_LENIENT: i32 = 2
/** `%00` decodes to a 0 byte rather than being refused. */
export const URL_DECODE_ALLOW_NUL: i32 = 4

/** A `%` not followed by two hex digits: `%zz`, or `%4` or `%` at the end of the window. */
export const URL_DECODE_ERR_ESCAPE: i32 = -1
/** `%00` without `URL_DECODE_ALLOW_NUL`. */
export const URL_DECODE_ERR_NUL: i32 = -2
/** `out` has no room for the next byte; nothing is written at or past `out.length`, and by an encoder nothing at all. */
export const URL_DECODE_ERR_SPACE: i32 = -3
/** `tryPercentDecode` and the encoders: the window lies outside `src`, or `at` outside `out`; nothing is written. */
export const URL_DECODE_ERR_WINDOW: i32 = -4

/**
 * Encode for a query key or value, as `encodeURIComponent` does: every byte
 * but `A`–`Z`, `a`–`z`, `0`–`9` and `- _ . ! ~ * ' ( )`. The three set numbers
 * lie outside every sum of `URL_DECODE_*` flags, so a flag passed as a set is
 * refused rather than read as another set.
 */
export const URL_ENCODE_COMPONENT: i32 = 8
/**
 * Encode for one path segment: the WHATWG path percent-encode set, and `/` and
 * `%`, so the segment can neither end early nor be read as already encoded. A
 * `\` and the segments `.` and `..` are left as they are, as that set leaves
 * them; the WHATWG parser reads all three as path structure, so text from a
 * stranger is checked for them first.
 */
export const URL_ENCODE_PATH_SEGMENT: i32 = 16
/**
 * Encode for `application/x-www-form-urlencoded`, as `URLSearchParams` does: a
 * space is `+`, and every other byte but `A`–`Z`, `a`–`z`, `0`–`9` and
 * `* - . _` is escaped.
 */
export const URL_ENCODE_FORM: i32 = 32

/** `percentEncode` and `percentEncodedLength`: `set` is not one of the `URL_ENCODE_*` sets; nothing is written. */
export const URL_ENCODE_ERR_SET: i32 = -6

/** `next()` found a pair; the iterator's windows bound it. */
export const URL_QUERY_PAIR: i32 = 1
/** The window holds no more pairs; every later `next()` answers the same. */
export const URL_QUERY_END: i32 = 0
/** The query holds more than `maxPairs` pairs; sticky in `failed`. */
export const URL_QUERY_ERR_PAIRS: i32 = -4

/** The default for `UrlQueryLimits.maxPairs`. */
export const URL_DEFAULT_MAX_PAIRS: i32 = 100

const URL_SPACE: i32 = 32
const URL_PERCENT: i32 = 37
const URL_AMPERSAND: i32 = 38
const URL_PLUS: i32 = 43
const URL_SLASH: i32 = 47
const URL_EQUALS: i32 = 61
const URL_QUESTION: i32 = 63

/**
 * `off + len` when `bytes[off, off + len)` lies inside `bytes`, else -1. Each
 * step subtracts a non-negative value from one that is no larger than
 * `bytes.length`, so the bounds prover sees no sum that can overflow.
 */
const urlWindowEnd = (bytes: readonly u8[], off: i32, len: i32): i32 => {
  if (off < 0 || len < 0) {
    return -1
  }
  const size: i32 = toI32(bytes.length)
  const room: i32 = size - off
  if (room < 0) {
    return -1
  }
  const gap: i32 = room - len
  return gap < 0 ? -1 : size - gap
}

/** Panics unless `bytes[off, off + len)` lies inside `bytes`, and answers the window's end, `off + len`. */
const urlCheckWindow = (bytes: u8[], off: i32, len: i32, who: string): i32 => {
  const end: i32 = urlWindowEnd(bytes, off, len)
  if (end < 0) {
    panic(who + ": the window is outside the array")
  }
  return end
}

/** The value of one hex digit, either case, or -1. */
const urlHexValue = (b: i32): i32 => {
  if (b >= 48 && b <= 57) {
    return b - 48
  }
  if (b >= 65 && b <= 70) {
    return b - 55
  }
  if (b >= 97 && b <= 102) {
    return b - 87
  }
  return -1
}

/** The byte the escape at `bytes[i]` (a `%`) stands for, or -1 when two hex digits do not follow it before `end`. */
const urlEscapeAt = (bytes: u8[], i: i32, end: i32): i32 => {
  // Callers pass `0 <= i < end <= bytes.length`, so `i + 3 > end` is the
  // only test that can fail; the others are spelled out for the bounds proof.
  const n: i32 = toI32(bytes.length)
  if (i < 0 || i >= n - 2 || i + 2 >= end) {
    return -1
  }
  const hi: i32 = urlHexValue(toI32(bytes[i + 1]))
  const lo: i32 = urlHexValue(toI32(bytes[i + 2]))
  if (hi < 0 || lo < 0) {
    return -1
  }
  return (hi << 4) | lo
}

/** `urlDecodeRun`'s answer for an `at` outside `out`, kept apart from a bad window so each panic names its argument. */
const URL_DECODE_AT_OUTSIDE: i32 = -5

/** Panics on a bad window or `at`, as the decoders that are not `tryPercentDecode` do, and answers `result` otherwise. */
const urlDecodeChecked = (result: i32, who: string): i32 => {
  if (result === URL_DECODE_ERR_WINDOW || result === URL_DECODE_AT_OUTSIDE) {
    panic(
      who + (result === URL_DECODE_AT_OUTSIDE ? ": at is outside out" : ": the window is outside the array")
    )
  }
  return result
}

/**
 * `percentDecode`'s loop, shared with `percentDecodeErrorAt` so the two agree
 * on where an error is: with `wantPos` it answers the input offset of the
 * error, or -1 when there is none, rather than the count or the code.
 */
const urlDecodeRun = (
  src: u8[],
  off: i32,
  len: i32,
  out: u8[],
  at: i32,
  flags: i32,
  wantPos: boolean
): i32 => {
  const n: i32 = toI32(src.length)
  const size: i32 = toI32(out.length)
  const end: i32 = urlWindowEnd(src, off, len)
  if (end < 0) {
    return URL_DECODE_ERR_WINDOW
  }
  if (at < 0 || at > size) {
    return URL_DECODE_AT_OUTSIDE
  }
  const form: boolean = (flags & URL_DECODE_FORM) !== 0
  const lenient: boolean = (flags & URL_DECODE_LENIENT) !== 0
  const allowNul: boolean = (flags & URL_DECODE_ALLOW_NUL) !== 0
  let i: i32 = off
  let w: i32 = at
  while (i >= 0 && i < end && i < n) {
    let b: i32 = toI32(src[i])
    let escaped: boolean = false
    if (b === URL_PERCENT) {
      const e: i32 = urlEscapeAt(src, i, end)
      if (e >= 0) {
        if (e === 0 && !allowNul) {
          return wantPos ? i : URL_DECODE_ERR_NUL
        }
        b = e
        escaped = true
      } else if (!lenient) {
        return wantPos ? i : URL_DECODE_ERR_ESCAPE
      }
    } else if (form && b === URL_PLUS) {
      b = URL_SPACE
    }
    if (w >= size) {
      return wantPos ? i : URL_DECODE_ERR_SPACE
    }
    out[w] = toU8(b)
    w += 1
    // An escape is taken only when its two digits lie inside `src`, so
    // `i < n - 2` always holds for one; the test is what proves the step
    // cannot overflow.
    i = escaped && i < n - 2 ? i + 3 : i + 1
  }
  // `w` starts at `at` and only grows, so the difference cannot wrap.
  return wantPos ? -1 : w - at
}

/** `urlQueryStart` of `bytes[off, end)`, for a caller that built the window from `bytes.length` and so has nothing to check. */
const urlQueryScan = (bytes: u8[], off: i32, end: i32): i32 => {
  const n: i32 = toI32(bytes.length)
  let i: i32 = off
  while (i >= 0 && i < end && i < n) {
    if (toI32(bytes[i]) === URL_QUESTION) {
      return i
    }
    i += 1
  }
  return -1
}

/**
 * The index of the first `?` in `bytes[off, off + len)`, or -1 when there is
 * none. The path is `[off, q)` and the query `(q, off + len)`; nothing is
 * copied. A `#` is not looked for: a request target holds no fragment.
 *
 * @param bytes The array holding the request target.
 * @param off Where the target starts in `bytes`.
 * @param len The target's length in bytes; a window outside `bytes` panics.
 * @returns The index in `bytes` of the `?`, or -1 when the target has no query.
 */
export const urlQueryStart = (bytes: u8[], off: i32, len: i32): i32 =>
  urlQueryScan(bytes, off, urlCheckWindow(bytes, off, len, "urlQueryStart"))

/**
 * Percent-decodes `src[off, off + len)` into `out` from `out[at]` on, and
 * answers the number of bytes written, or a negative `URL_DECODE_ERR_*` code;
 * `flags` is a sum of `URL_DECODE_*` (0 is strict: malformed escapes and `%00`
 * refused, `+` kept). Decoding never makes the input longer, so `len` bytes
 * of room always suffice; with less, `URL_DECODE_ERR_SPACE` is answered before
 * any write at or past `out.length`. On an error the bytes before it have been
 * written. What is decoded is not checked as UTF-8.
 *
 * @param src The array holding the encoded text.
 * @param off Where the encoded text starts in `src`.
 * @param len The encoded text's length in bytes; a window outside `src` panics.
 * @param out The array the decoded bytes are written into.
 * @param at The index in `out` the first decoded byte goes to; one below 0 or above `out.length` panics.
 * @param flags `URL_DECODE_FORM`, `URL_DECODE_LENIENT` and `URL_DECODE_ALLOW_NUL`, summed, or 0 for strict.
 * @returns How many bytes were written from `out[at]` on, or `URL_DECODE_ERR_ESCAPE`, `URL_DECODE_ERR_NUL` or `URL_DECODE_ERR_SPACE`.
 */
export const percentDecode = (src: u8[], off: i32, len: i32, out: u8[], at: i32, flags: i32): i32 =>
  urlDecodeChecked(urlDecodeRun(src, off, len, out, at, flags, false), "percentDecode")

/**
 * `percentDecode` that answers `URL_DECODE_ERR_WINDOW`, writing nothing,
 * where `percentDecode` panics: a window outside `src` or an `at` outside
 * `out`. A caller a strict module reaches uses this one.
 *
 * @param src The array holding the encoded text.
 * @param off Where the encoded text starts in `src`.
 * @param len The encoded text's length in bytes.
 * @param out The array the decoded bytes are written into.
 * @param at The index in `out` the first decoded byte goes to.
 * @param flags `URL_DECODE_FORM`, `URL_DECODE_LENIENT` and `URL_DECODE_ALLOW_NUL`, summed, or 0 for strict.
 * @returns How many bytes were written from `out[at]` on, or a negative `URL_DECODE_ERR_*` code, `URL_DECODE_ERR_WINDOW` included.
 */
export const tryPercentDecode = (src: u8[], off: i32, len: i32, out: u8[], at: i32, flags: i32): i32 => {
  const result: i32 = urlDecodeRun(src, off, len, out, at, flags, false)
  return result === URL_DECODE_AT_OUTSIDE ? URL_DECODE_ERR_WINDOW : result
}

/**
 * The offset in `src` of the byte `percentDecode` with the same arguments
 * fails at — the `%` of a malformed escape or of `%00`, or the first byte
 * `out` has no room for — or -1 when it does not fail. It writes what
 * `percentDecode` would have written before the error.
 *
 * @param src The array holding the encoded text.
 * @param off Where the encoded text starts in `src`.
 * @param len The encoded text's length in bytes; a window outside `src` panics.
 * @param out The array the decoded bytes are written into, as `percentDecode` writes them.
 * @param at The index in `out` the first decoded byte goes to; one below 0 or above `out.length` panics.
 * @param flags The `URL_DECODE_*` sum `percentDecode` was given.
 * @returns The index in `src` decoding stops at, or -1 when all of it decodes.
 */
export const percentDecodeErrorAt = (src: u8[], off: i32, len: i32, out: u8[], at: i32, flags: i32): i32 =>
  urlDecodeChecked(urlDecodeRun(src, off, len, out, at, flags, true), "percentDecodeErrorAt")

/**
 * `percentDecode` for one path segment: `+` is literal whatever `flags` say,
 * and `%2F` is a 0x2F byte in the segment. Split the path with
 * `UrlPathSegments` first, then decode each segment.
 *
 * @param src The array holding the path.
 * @param off Where the segment starts in `src`, as `UrlPathSegments` gives it.
 * @param len The segment's length in bytes; a window outside `src` panics.
 * @param out The array the decoded bytes are written into.
 * @param at The index in `out` the first decoded byte goes to; one below 0 or above `out.length` panics.
 * @param flags A `URL_DECODE_*` sum; `URL_DECODE_FORM` in it is ignored.
 * @returns How many bytes were written from `out[at]` on, or a negative `URL_DECODE_ERR_*` code, as `percentDecode` answers.
 */
export const percentDecodePathSegment = (
  src: u8[],
  off: i32,
  len: i32,
  out: u8[],
  at: i32,
  flags: i32
): i32 =>
  urlDecodeChecked(
    urlDecodeRun(src, off, len, out, at, (flags | URL_DECODE_FORM) ^ URL_DECODE_FORM, false),
    "percentDecodePathSegment"
  )

/**
 * The segments of a path, split on the raw `/`. A leading `/` starts the
 * path rather than an empty segment, so `/a//b/` is `a`, ``, `b`, ``, `/` is
 * one empty segment and an empty window has none. Each segment's raw bytes
 * are `bytes[start, start + length)`; decode one with
 * `percentDecodePathSegment`.
 */
export class UrlPathSegments {
  /** The array the path is read from, as `reset` was given it. */
  bytes: u8[]
  /** The current segment's first byte. */
  start: i32 = 0
  /** The current segment's length in raw bytes. */
  length: i32 = 0
  private pos: i32 = 0
  private end: i32 = 0
  private done: boolean = true

  /** An iterator over nothing until `reset`. */
  constructor() {
    this.bytes = new Array<u8>(0)
  }

  /**
   * Starts over on the path `bytes[off, off + len)`; panics when the window is outside the array.
   * @param bytes The array that holds the path.
   * @param off Where the path starts in `bytes`.
   * @param len How many bytes the path takes.
   */
  reset(bytes: u8[], off: i32, len: i32): void {
    const end: i32 = urlCheckWindow(bytes, off, len, "UrlPathSegments")
    this.bytes = bytes
    this.pos = off
    this.end = end
    this.start = off
    this.length = 0
    this.done = len === 0
    // With `len > 0` the window check puts `off` inside `bytes`; the bounds
    // are spelled out for the proof.
    if (len > 0 && off >= 0 && off < end && off < toI32(bytes.length) && toI32(bytes[off]) === URL_SLASH) {
      this.pos = off + 1
    }
  }

  /**
   * Moves to the next segment, whose bytes `start` and `length` then name.
   * @returns True for a segment, false when the path has no more.
   */
  next(): boolean {
    if (this.done) {
      return false
    }
    const bytes: u8[] = this.bytes
    const pos: i32 = this.pos
    const end: i32 = this.end
    let j: i32 = pos
    const n: i32 = toI32(bytes.length)
    while (j >= 0 && j < end && j < n && toI32(bytes[j]) !== URL_SLASH) {
      j += 1
    }
    this.start = pos
    // `j` starts at `pos` and only grows, so the length is `j - pos` or 0.
    this.length = j > pos && pos >= 0 ? j - pos : 0
    if (j < end) {
      this.pos = j + 1
    } else {
      this.done = true
    }
    return true
  }
}

/**
 * What a `UrlQuery` refuses to yield. The iterator copies the number when it
 * is made; a negative cap is read as zero, so every query with a pair fails.
 */
export class UrlQueryLimits {
  /** The most pairs one query yields, `URL_DEFAULT_MAX_PAIRS` (a field starts at a literal); past it `next()` answers `URL_QUERY_ERR_PAIRS` and stays spent. */
  maxPairs: i32 = 100
}

/**
 * The pairs of a query string, one per `next()`, in order. The window is the
 * query without its `?`. `&` separates pairs and the first `=` in a pair ends
 * its key: `a&b=&c=d=e` is `a` with no value, `b` with an empty one and `c`
 * with `d=e`. A key's raw bytes are `bytes[keyStart, keyStart + keyLength)`
 * and a value's `bytes[valueStart, valueStart + valueLength)`; decode them
 * with `percentDecode` and `URL_DECODE_FORM`.
 */
export class UrlQuery {
  /** @internal Read by `urlQueryFind`. */
  bytes: u8[]
  /** Where the current pair's key starts in `bytes`. */
  keyStart: i32 = 0
  /** The current pair's key length in raw bytes. */
  keyLength: i32 = 0
  /** Where the current pair's value starts in `bytes`. */
  valueStart: i32 = 0
  /** The current pair's value length in raw bytes, 0 when it has none. */
  valueLength: i32 = 0
  /** 0, or the `URL_QUERY_ERR_*` code every later `next()` answers. */
  failed: i32 = 0
  private maxPairs: i32
  private pos: i32 = 0
  private end: i32 = 0
  private count: i32 = 0
  /** False for a pair written without `=` (`a`), true for `a=` with `valueLength` 0. */
  hasValue: boolean = false

  /**
   * An iterator over nothing until `reset`, with the cap in `limits`.
   * @param limits The most pairs one query yields.
   */
  constructor(limits: UrlQueryLimits) {
    this.bytes = new Array<u8>(0)
    this.maxPairs = limits.maxPairs < 0 ? 0 : limits.maxPairs
  }

  /**
   * Starts over on the query `bytes[off, off + len)`, clearing `failed`; panics when the window is outside the array.
   * @param bytes The array that holds the query.
   * @param off Where the query starts in `bytes`, past its `?`.
   * @param len How many bytes the query takes.
   */
  reset(bytes: u8[], off: i32, len: i32): void {
    this.over(bytes, off, urlCheckWindow(bytes, off, len, "UrlQuery"))
  }

  /**
   * @internal `reset` on `bytes[off, end)`, for `urlQueryGet`, which builds the window from `bytes.length` and so has nothing to check.
   * @param bytes The array that holds the query.
   * @param off Where the query starts in `bytes`, past its `?`.
   * @param end Where the query ends in `bytes`.
   */
  over(bytes: u8[], off: i32, end: i32): void {
    this.bytes = bytes
    this.pos = off
    this.end = end
    this.count = 0
    this.failed = 0
    this.keyStart = off
    this.keyLength = 0
    this.valueStart = off
    this.valueLength = 0
    this.hasValue = false
  }

  /**
   * Moves to the next pair, setting the key and value windows.
   * @returns `URL_QUERY_PAIR` for a pair, `URL_QUERY_END` when the query has no more, or `failed`.
   */
  next(): i32 {
    if (this.failed !== 0) {
      return this.failed
    }
    const bytes: u8[] = this.bytes
    const end: i32 = this.end
    let i: i32 = this.pos
    const n: i32 = toI32(bytes.length)
    while (i >= 0 && i < end && i < n && toI32(bytes[i]) === URL_AMPERSAND) {
      i += 1
    }
    this.pos = i
    if (i >= end) {
      return URL_QUERY_END
    }
    const start: i32 = i
    const count: i32 = this.count
    const maxPairs: i32 = this.maxPairs
    if (count >= maxPairs) {
      this.failed = URL_QUERY_ERR_PAIRS
      return this.failed
    }
    let eq: i32 = -1
    while (i >= 0 && i < end && i < n) {
      const b: i32 = toI32(bytes[i])
      if (b === URL_AMPERSAND) {
        break
      }
      if (b === URL_EQUALS && eq < 0) {
        eq = i
      }
      i += 1
    }
    // `start <= eq < i` when `eq` was found, as the loop only moves `i` on,
    // so each length is the difference its test checks, never the 0.
    this.keyStart = start
    if (eq < 0) {
      this.keyLength = i > start && start >= 0 ? i - start : 0
      this.valueStart = i
      this.valueLength = 0
      this.hasValue = false
    } else {
      const valueStart: i32 = eq < i ? eq + 1 : i
      this.keyLength = eq > start && start >= 0 ? eq - start : 0
      this.valueStart = valueStart
      this.valueLength = i > valueStart && valueStart >= 0 ? i - valueStart : 0
      this.hasValue = true
    }
    this.pos = i
    this.count = count + 1
    return URL_QUERY_PAIR
  }
}

/**
 * Whether `bytes[off, off + len)`, decoded strictly in form mode, is `name`'s
 * bytes. Nothing is written: a malformed escape or `%00` in the key matches
 * no name, and so does a window outside `bytes`. Its one caller,
 * `urlQueryFind`, passes the window `UrlQuery.next` has just set inside
 * `bytes`, so that refusal is only for a caller that edits the public fields.
 */
const urlKeyEquals = (bytes: u8[], off: i32, len: i32, name: string): boolean => {
  const n: i32 = toI32(name.length)
  const size: i32 = toI32(bytes.length)
  const end: i32 = urlWindowEnd(bytes, off, len)
  if (end < 0) {
    return false
  }
  let i: i32 = off
  let o: i32 = 0
  while (i >= 0 && i < end && i < size) {
    let b: i32 = toI32(bytes[i])
    let escaped: boolean = false
    if (b === URL_PERCENT) {
      b = urlEscapeAt(bytes, i, end)
      if (b <= 0) {
        return false
      }
      escaped = true
    } else if (b === URL_PLUS) {
      b = URL_SPACE
    }
    if (o >= n || b !== toI32(name.charCodeAt(o))) {
      return false
    }
    o += 1
    // An escape is taken only when its two digits lie inside `bytes`, so
    // `i < size - 2` always holds for one; the test is what proves the step
    // cannot overflow.
    i = escaped && i < size - 2 ? i + 3 : i + 1
  }
  return o === n
}

/**
 * Moves `q` on to the first of its remaining pairs whose key, decoded in form
 * mode, equals `name`, and answers `URL_QUERY_PAIR` with `q`'s windows on it;
 * or `URL_QUERY_END`, or the error `next()` answered. Nothing is allocated.
 * `?na%6De=x` holds the key `name`; a key with a malformed escape or `%00`
 * matches nothing. Call it again for the next pair with the same key.
 * `name` is ASCII: natively it is compared with the key's bytes, under Node
 * with its UTF-16 code units, so a non-ASCII name answers differently.
 *
 * @param q The query iterator, moved on past the pair found; its windows bound that pair.
 * @param name The key to look for, as it reads decoded.
 * @returns `URL_QUERY_PAIR` when a pair with the key was found, `URL_QUERY_END` when none is left, or the negative `URL_QUERY_ERR_*` code `next()` answered.
 */
export const urlQueryFind = (q: UrlQuery, name: string): i32 => {
  let k: i32 = q.next()
  while (k === URL_QUERY_PAIR) {
    if (urlKeyEquals(q.bytes, q.keyStart, q.keyLength, name)) {
      return k
    }
    k = q.next()
  }
  return k
}

/** Whether `buf[off, off + len)` is well-formed UTF-8 (RFC 3629: no overlong form, no surrogate, nothing past U+10FFFF, nothing cut short). */
const urlIsUtf8 = (buf: u8[], off: i32, len: i32): boolean => {
  const end: i32 = off + len
  let i: i32 = off
  const n: i32 = toI32(buf.length)
  while (i >= 0 && i < end && i < n) {
    const b: i32 = toI32(buf[i])
    if (b < 0x80) {
      i += 1
      continue
    }
    let need: i32 = 0
    let lo: i32 = 0x80
    let hi: i32 = 0xbf
    if (b >= 0xc2 && b <= 0xdf) {
      need = 1
    } else if (b === 0xe0) {
      need = 2
      lo = 0xa0
    } else if (b === 0xed) {
      need = 2
      hi = 0x9f
    } else if (b >= 0xe1 && b <= 0xef) {
      need = 2
    } else if (b === 0xf0) {
      need = 3
      lo = 0x90
    } else if (b === 0xf4) {
      need = 3
      hi = 0x8f
    } else if (b >= 0xf1 && b <= 0xf3) {
      need = 3
    } else {
      return false
    }
    if (end - i - 1 < need || i >= n - 1) {
      return false
    }
    const second: i32 = toI32(buf[i + 1])
    if (second < lo || second > hi) {
      return false
    }
    // The test on `end` above already keeps the sequence inside `buf`; each
    // byte's own guard is spelled out for the bounds proof, and the step
    // past the sequence is taken under the guard that proves it fits.
    if (need === 1) {
      i = i + 2
      continue
    }
    if (i >= n - 2) {
      return false
    }
    const third: i32 = toI32(buf[i + 2])
    if (third < 0x80 || third > 0xbf) {
      return false
    }
    if (need === 2) {
      i = i + 3
      continue
    }
    if (i >= n - 3) {
      return false
    }
    const fourth: i32 = toI32(buf[i + 3])
    if (fourth < 0x80 || fourth > 0xbf) {
      return false
    }
    i = i + 4
  }
  return true
}

/** `s`'s bytes, or null when it holds a code unit past 0xFF (only possible under Node, where a string is UTF-16). */
const urlBytesOf = (s: string): u8[] | null => {
  const n: i32 = toI32(s.length)
  const bytes: u8[] = new Array<u8>(n)
  let i: i32 = 0
  while (i < n && i < toI32(bytes.length)) {
    const c: i32 = toI32(s.charCodeAt(i))
    if (c > 0xff) {
      return null
    }
    bytes[i] = toU8(c)
    i += 1
  }
  return bytes
}

/** `percentDecode` of `src[off, off + len)` as a new string, or null on an error or when the result is not UTF-8. */
const urlDecodeString = (src: u8[], off: i32, len: i32, flags: i32): string | null => {
  // Both callers, `urlDecode` and `urlQueryGet`, cut the window from
  // `src.length`, so this never answers; it is what proves `len` an array
  // length, and a window outside `src` is text nobody can decode.
  if (off < 0 || len < 0 || len > toI32(src.length) - off) {
    return null
  }
  // `len` bytes of room; decoding never makes the text longer.
  const out: u8[] = new Array<u8>(len)
  const n: i32 = tryPercentDecode(src, off, len, out, 0, flags)
  // A count is at most `out.length`, which `tryPercentDecode` never writes
  // past; the last test is spelled out for the proof.
  if (n < 0 || !urlIsUtf8(out, 0, n) || n > toI32(out.length)) {
    return null
  }
  return String.fromBytes(out, 0, n)
}

/**
 * `s` percent-decoded with `flags`, or null when `percentDecode` refuses it
 * or what it decodes to is not valid UTF-8, which is where
 * `decodeURIComponent` throws. `s` is expected to be ASCII, as a URL on the
 * wire is. It allocates its answer.
 *
 * @param s The encoded text; a code unit past 0xFF (possible only under Node) answers null.
 * @param flags `URL_DECODE_FORM`, `URL_DECODE_LENIENT` and `URL_DECODE_ALLOW_NUL`, summed, or 0 for strict.
 * @returns The decoded text, or null for a refused escape or `%00`, or text that is not UTF-8.
 */
export const urlDecode = (s: string, flags: i32): string | null => {
  const bytes: u8[] | null = urlBytesOf(s)
  if (bytes === null) {
    return null
  }
  return urlDecodeString(bytes, 0, toI32(bytes.length), flags)
}

/**
 * The first value for `name` in the query of the request target `target`,
 * form-decoded strictly: `""` for a key written without `=`, as
 * `URLSearchParams.get` answers, and null when the target has no query, the
 * key is absent, the value is malformed or not UTF-8, or the key comes after
 * `URL_DEFAULT_MAX_PAIRS` pairs. It allocates its answer.
 *
 * @param target A request target such as `/search?q=nish`; everything after its first `?` is the query.
 * @param name The key to look for, as it reads decoded; ASCII, as `urlQueryFind` asks.
 * @returns The first decoded value for `name`, `""` when it has no `=`, or null in the cases above.
 */
export const urlQueryGet = (target: string, name: string): string | null => {
  const bytes: u8[] | null = urlBytesOf(target)
  if (bytes === null) {
    return null
  }
  const len: i32 = toI32(bytes.length)
  const q: i32 = urlQueryScan(bytes, 0, len)
  // `urlQueryScan` answers -1 or an index below `len`; the upper bound is
  // spelled out for the proof of the window below.
  if (q < 0 || q >= len) {
    return null
  }
  const query: UrlQuery = new UrlQuery(new UrlQueryLimits())
  // `q < len = bytes.length`, so `[q + 1, len)` lies inside `bytes`.
  query.over(bytes, q + 1, len)
  if (urlQueryFind(query, name) !== URL_QUERY_PAIR) {
    return null
  }
  if (!query.hasValue) {
    return ""
  }
  return urlDecodeString(bytes, query.valueStart, query.valueLength, URL_DECODE_FORM)
}

const URL_HASH: i32 = 35
const URL_DOT: i32 = 46
const URL_COLON: i32 = 58
const URL_AT: i32 = 64
const URL_OPEN_BRACKET: i32 = 91
const URL_CLOSE_BRACKET: i32 = 93
const URL_BACKSLASH: i32 = 92

/**
 * A URL split into its parts (RFC 3986 §3). Each part is held as it was
 * written, still percent-encoded, except that `scheme` and `host` are
 * lower-cased. `urlParse` and `urlResolve` make one; `urlSerialize` writes one
 * back.
 */
export class Url {
  /** Lower-cased, without its `:`: `http`. */
  scheme: string = ""
  /** The userinfo before its first `:`, as written; empty when there is none. */
  username: string = ""
  /** The userinfo after its first `:`, as written; empty when there is none. */
  password: string = ""
  /** A lower-cased reg-name, a dotted IPv4 address, or an IPv6 address without its brackets. */
  host: string = ""
  /** With its dot segments removed; empty, or starting with `/` when there is an authority. */
  path: string = ""
  /** Without its `?`, or null when there is no `?`. */
  query: string | null = null
  /** Without its `#`, or null when there is no `#`. */
  fragment: string | null = null
  /** 0 to 65535, or -1 when the URL names none; `urlOrigin` supplies the scheme's default. */
  port: i32 = -1
  /** True when the URL has a `//` authority; `mailto:a@b` has none and `file:///x` has an empty one. */
  hasAuthority: boolean = false
}

/**
 * `bytes[a, b)` as a string with A to Z lower-cased, or null when the window
 * starts below 0 or ends past `bytes`, which no caller's does: each cuts it
 * from `bytes.length`. A window the other way round is empty.
 */
const urlLowerString = (bytes: u8[], a: i32, b: i32): string | null => {
  const n: i32 = toI32(bytes.length)
  if (a < 0 || b > n) {
    return null
  }
  if (b <= a) {
    return ""
  }
  // `0 <= a < b <= n`, so the difference fits and is above 0; the prover
  // reads that only from the clamp, which is never taken.
  let width: i32 = b - a
  if (width < 0) {
    width = 0
  }
  const out: u8[] = new Array<u8>(width)
  let j: i32 = 0
  let i: i32 = a
  while (j < toI32(out.length) && i >= 0 && i < n) {
    const c: i32 = toI32(bytes[i])
    // `c | 32` is `c + 32` for A to Z, whose bit 5 is clear.
    out[j] = c >= 65 && c <= 90 ? toU8(c | 32) : toU8(c)
    j += 1
    i += 1
  }
  return String.fromBytes(out, 0, toI32(out.length))
}

/**
 * `bytes[a, b)` as a string, or null when the window is not inside `bytes`,
 * which no caller's is: each cuts it with `urlFind`, which answers inside the
 * window it was given. The test is what proves the read.
 */
const urlSlice = (bytes: u8[], a: i32, b: i32): string | null => {
  if (a < 0 || b < a || b > toI32(bytes.length)) {
    return null
  }
  return String.fromBytes(bytes, a, b)
}

/** The first `c` in `bytes[a, b)`, or `b`. */
const urlFind = (bytes: u8[], a: i32, b: i32, c: i32): i32 => {
  let i: i32 = a
  while (i >= 0 && i < b && i < toI32(bytes.length) && toI32(bytes[i]) !== c) {
    i += 1
  }
  return i
}

const urlIsAlpha = (c: i32): boolean => (c >= 65 && c <= 90) || (c >= 97 && c <= 122)

const urlIsDigit = (c: i32): boolean => c >= 48 && c <= 57

/** RFC 3986's unreserved set: what a host may hold. */
const urlIsUnreserved = (c: i32): boolean =>
  urlIsAlpha(c) || urlIsDigit(c) || c === 45 || c === URL_DOT || c === 95 || c === 126

/**
 * True when `bytes[a, b)` is a dotted-decimal IPv4 address exactly as RFC
 * 3986 §3.2.2 writes one: four parts of one to three digits, each at most 255,
 * with no leading zero.
 */
const urlIsIpv4 = (bytes: u8[], a: i32, b: i32): boolean => {
  let parts: i32 = 0
  let i: i32 = a
  while (parts < 4) {
    // A part that starts before the array has no digits; saying so first
    // keeps `i - start` below in range.
    if (i < 0) {
      return false
    }
    const start: i32 = i
    let value: i32 = 0
    // Three digits make at most 999, so `value <= 999` never stops the loop
    // before `i - start < 4` does; it bounds the sum for the proof.
    while (
      i >= 0 &&
      i < b &&
      i < toI32(bytes.length) &&
      i - start < 4 &&
      value >= 0 &&
      value <= 999 &&
      urlIsDigit(toI32(bytes[i]))
    ) {
      value = value * 10 + toI32(bytes[i]) - 48
      i += 1
    }
    const digits: i32 = i - start
    if (
      digits === 0 ||
      digits > 3 ||
      value > 255 ||
      (digits > 1 && start >= 0 && start < toI32(bytes.length) && toI32(bytes[start]) === 48)
    ) {
      return false
    }
    parts += 1
    if (parts < 4) {
      if (i < 0 || i >= b || i >= toI32(bytes.length) || toI32(bytes[i]) !== URL_DOT) {
        return false
      }
      i += 1
    }
  }
  return i === b
}

/**
 * True when `bytes[a, b)` is an IPv6 address as RFC 4291 §2.2 writes one:
 * eight groups of one to four hex digits, or fewer with one `::` standing for
 * the rest, the last two optionally a dotted IPv4 address. A zone (`%25eth0`)
 * and an IPvFuture literal (`v1.x`) are not.
 */
const urlIsIpv6 = (bytes: u8[], a: i32, b: i32): boolean => {
  let groups: i32 = 0
  let elided: boolean = false
  let i: i32 = a
  const n: i32 = toI32(bytes.length)
  // The window lies inside `bytes`, so `a < n - 1` holds whenever
  // `a + 1 < b` does; it is spelled out for the bounds proof.
  if (
    a >= 0 &&
    a < n - 1 &&
    a + 1 < b &&
    toI32(bytes[a]) === URL_COLON &&
    toI32(bytes[a + 1]) === URL_COLON
  ) {
    elided = true
    i = a + 2
  }
  while (i < b) {
    // A group before the array has no digits, and nine groups are already
    // too many; answering both first keeps the counts below in range.
    if (i < 0 || groups > 8) {
      return false
    }
    const start: i32 = i
    while (i >= 0 && i < b && i < toI32(bytes.length) && urlHexValue(toI32(bytes[i])) >= 0) {
      i += 1
    }
    if (i === start) {
      return false
    }
    if (i >= 0 && i < b && i < toI32(bytes.length) && toI32(bytes[i]) === URL_DOT) {
      if (!urlIsIpv4(bytes, start, b)) {
        return false
      }
      groups += 2
      i = b
    } else {
      if (i - start > 4) {
        return false
      }
      groups += 1
      if (i >= 0 && i < b && i < toI32(bytes.length)) {
        if (toI32(bytes[i]) !== URL_COLON || i + 1 === b) {
          return false
        }
        i += 1
        if (i < toI32(bytes.length) && toI32(bytes[i]) === URL_COLON) {
          if (elided) {
            return false
          }
          elided = true
          i += 1
        }
      }
    }
  }
  return elided ? groups <= 7 : groups === 8
}

/**
 * True when a reg-name `bytes[a, b)` would be read as a number by a resolver
 * or by the WHATWG host parser: its last label (a trailing `.` aside) is all
 * digits or `0x` and hex. Such a host must be a dotted-decimal IPv4 address
 * exactly, so `127.1`, `0x7f.0.0.1` and `017700000001` never reach a lookup
 * that reads them as 127.0.0.1.
 */
const urlLooksNumeric = (bytes: u8[], a: i32, b: i32): boolean => {
  // The window lies inside `bytes`, so the bounds beside `a` below always
  // hold; they are spelled out for the proof.
  const n: i32 = toI32(bytes.length)
  let end: i32 = b
  if (end > a && end > 0 && end <= toI32(bytes.length) && toI32(bytes[end - 1]) === URL_DOT) {
    end -= 1
  }
  let start: i32 = end
  while (start > a && start > 0 && start <= toI32(bytes.length) && toI32(bytes[start - 1]) !== URL_DOT) {
    start -= 1
  }
  if (start === end) {
    return false
  }
  let i: i32 = start
  if (
    start >= 0 &&
    start < n - 1 &&
    start + 1 < end &&
    toI32(bytes[start]) === 48 &&
    (toI32(bytes[start + 1]) | 32) === 120
  ) {
    i = start + 2
    while (i >= 0 && i < end && i < toI32(bytes.length) && urlHexValue(toI32(bytes[i])) >= 0) {
      i += 1
    }
    return i === end
  }
  while (i >= 0 && i < end && i < toI32(bytes.length) && urlIsDigit(toI32(bytes[i]))) {
    i += 1
  }
  return i === end
}

/** Reads the authority `bytes[a, b)` into `u`, or answers false when it breaks a rule `urlParse` names. */
const urlReadAuthority = (bytes: u8[], a: i32, b: i32, u: Url): boolean => {
  const at: i32 = urlFind(bytes, a, b, URL_AT)
  let h: i32 = a
  if (at < b) {
    if (urlFind(bytes, at + 1, b, URL_AT) < b) {
      return false
    }
    if (urlFind(bytes, a, at, URL_OPEN_BRACKET) < at || urlFind(bytes, a, at, URL_CLOSE_BRACKET) < at) {
      return false
    }
    const colon: i32 = urlFind(bytes, a, at, URL_COLON)
    const username: string | null = urlSlice(bytes, a, colon)
    if (username === null) {
      return false
    }
    u.username = username
    if (colon < at) {
      const password: string | null = urlSlice(bytes, colon + 1, at)
      if (password === null) {
        return false
      }
      u.password = password
    }
    h = at + 1
  }
  const portAt: i32 = urlHostEnd(bytes, h, b)
  if (portAt < 0) {
    return false
  }
  // `h` lies inside the window, which lies inside `bytes`; the bounds are
  // spelled out for the proof.
  let host: string | null = null
  if (h >= 0 && h < b && h < toI32(bytes.length) && toI32(bytes[h]) === URL_OPEN_BRACKET) {
    host = urlLowerString(bytes, h + 1, portAt - 1)
  } else {
    host = urlLowerString(bytes, h, portAt)
  }
  if (host === null) {
    return false
  }
  u.host = host
  if (portAt < b && portAt + 1 < b) {
    const port: i32 = urlPortOf(bytes, portAt + 1, b)
    if (port < 0) {
      return false
    }
    u.port = port
  }
  return true
}

/**
 * Where the host that starts `bytes[h, b)` ends: the index of the `:` that
 * starts its port, or `b` when there is none; -1 when the host breaks a rule
 * `urlParse` names. The host is a bracketed IPv6 address, or a reg-name of
 * unreserved bytes that is a dotted-decimal IPv4 address if it reads as a
 * number at all. An empty host is allowed.
 */
const urlHostEnd = (bytes: u8[], h: i32, b: i32): i32 => {
  if (h >= 0 && h < b && h < toI32(bytes.length) && toI32(bytes[h]) === URL_OPEN_BRACKET) {
    const close: i32 = urlFind(bytes, h, b, URL_CLOSE_BRACKET)
    // `urlFind` answers an index in `[h, b]`, so `close >= b` is `close === b`
    // and the other bound always holds; both keep `close + 1` in range.
    if (close < 0 || close >= b || !urlIsIpv6(bytes, h + 1, close)) {
      return -1
    }
    if (close + 1 < b && close + 1 < toI32(bytes.length) && toI32(bytes[close + 1]) !== URL_COLON) {
      return -1
    }
    return close + 1
  }
  // One pass finds the port's `:` and holds each byte before it to the
  // unreserved set, lowercase letters, the common case, first.
  const n: i32 = toI32(bytes.length)
  let i: i32 = h
  while (i >= 0 && i < b && i < n) {
    const c: i32 = toI32(bytes[i])
    if (c < 97 || c > 122) {
      if (c === URL_COLON) {
        break
      }
      if (!urlIsUnreserved(c)) {
        return -1
      }
    }
    i += 1
  }
  // A label that reads as a number ends in a digit, a hex letter or the `x`
  // of a bare `0x`, a trailing `.` aside, so a host whose last byte is any
  // other skips `urlLooksNumeric`'s scan of its last label.
  let last: i32 = i > 0 ? i - 1 : -1
  if (last > h && last >= 0 && last < n && toI32(bytes[last]) === URL_DOT) {
    last -= 1
  }
  if (last < h || last < 0 || last >= n) {
    return i
  }
  const tail: i32 = toI32(bytes[last]) | 32
  if (
    (urlIsDigit(tail) || (tail >= 97 && tail <= 102) || tail === 120) &&
    urlLooksNumeric(bytes, h, i) &&
    !urlIsIpv4(bytes, h, i)
  ) {
    return -1
  }
  return i
}

/** The port `bytes[a, b)` names, digits up to 65535, or -1 when it is not one. */
const urlPortOf = (bytes: u8[], a: i32, b: i32): i32 => {
  // At most 65535, the largest port (RFC 6335 §6: a port is 16 bits), held
  // as a range the proof reads, so with a digit added the sum is at most
  // 655359.
  let port: integer<0, 65535> = 0
  let i: i32 = a
  while (i >= 0 && i < b && i < toI32(bytes.length)) {
    const c: i32 = toI32(bytes[i])
    // `urlIsDigit`, written out so the proof sees the digit's range.
    if (c < 48 || c > 57) {
      return -1
    }
    const next: i32 = port * 10 + (c - 48)
    if (next > 65535) {
      return -1
    }
    port = next
    i += 1
  }
  return port
}

/**
 * Whether `bytes[a, b)` is `uri-host [ ":" port ]` (RFC 3986 §3.2.2, §3.2.3)
 * by the rules `urlParse` holds a URL's host and port to: a bracketed IPv6
 * address, a dotted-decimal IPv4 address, or a reg-name of unreserved bytes
 * that does not read as a number, then an optional `:` and a port of digits
 * up to 65535. An empty host and an empty port are allowed, as in a URL; a
 * percent-encoded or sub-delims byte in a reg-name is not. It is the rule an
 * HTTP server holds a `Host` field to (RFC 9112 §3.2). Allocates nothing.
 *
 * @param bytes The bytes that hold the value.
 * @param a The index of the value's first byte.
 * @param b The index past the value's last byte.
 * @returns True when the bytes are a host and an optional port; false otherwise, and for a window outside `bytes`.
 */
export const urlIsHostPort = (bytes: u8[], a: i32, b: i32): boolean => {
  if (a < 0 || b < a || b > toI32(bytes.length)) {
    return false
  }
  const portAt: i32 = urlHostEnd(bytes, a, b)
  if (portAt < 0) {
    return false
  }
  // `portAt >= b` is spelled out so the proof sees `portAt + 1` in range.
  return portAt >= b || portAt + 1 >= b || urlPortOf(bytes, portAt + 1, b) >= 0
}

/**
 * `s` split into a `Url` whose scheme is empty when `s` is a relative
 * reference, with its path as written; null when it breaks one of the rules
 * `urlParse` names, the host a scheme with a default port needs aside, which
 * only a resolved URL is held to.
 */
const urlReadReference = (s: string): Url | null => {
  const maybe: u8[] | null = urlBytesOf(s)
  if (maybe === null) {
    return null
  }
  const bytes: u8[] = maybe
  const n: i32 = toI32(bytes.length)
  let i: i32 = 0
  while (i >= 0 && i < n) {
    const c: i32 = toI32(bytes[i])
    // A WHATWG parser reads `\` as `/` under http(s), so it would end the
    // authority or start one where this reading does not: refused everywhere.
    if (
      c <= URL_SPACE ||
      c >= 127 ||
      c === URL_BACKSLASH ||
      (c === URL_PERCENT && urlEscapeAt(bytes, i, n) < 0)
    ) {
      return null
    }
    i += 1
  }
  // `urlFind` answers an index at most `n`, so the tests against the length
  // below, and `urlSlice`'s, always hold; they are spelled out for the proof.
  const u: Url = new Url()
  const hash: i32 = urlFind(bytes, 0, n, URL_HASH)
  if (hash < n) {
    const fragment: string | null = urlSlice(bytes, hash + 1, n)
    if (fragment === null) {
      return null
    }
    u.fragment = fragment
  }
  const question: i32 = urlFind(bytes, 0, hash, URL_QUESTION)
  if (question < hash) {
    const query: string | null = urlSlice(bytes, question + 1, hash)
    if (query === null) {
      return null
    }
    u.query = query
  }
  let pos: i32 = 0
  if (question > 0 && toI32(bytes.length) > 0 && urlIsAlpha(toI32(bytes[0]))) {
    let j: i32 = 1
    while (j < question && j < toI32(bytes.length)) {
      const c: i32 = toI32(bytes[j])
      if (!(urlIsAlpha(c) || urlIsDigit(c) || c === URL_PLUS || c === 45 || c === URL_DOT)) {
        break
      }
      j += 1
    }
    if (j < question && j < toI32(bytes.length) && toI32(bytes[j]) === URL_COLON) {
      const scheme: string | null = urlLowerString(bytes, 0, j)
      if (scheme === null) {
        return null
      }
      u.scheme = scheme
      pos = j + 1
    }
  }
  if (
    pos >= 0 &&
    pos < toI32(bytes.length) - 1 &&
    pos + 1 < question &&
    toI32(bytes[pos]) === URL_SLASH &&
    toI32(bytes[pos + 1]) === URL_SLASH
  ) {
    const end: i32 = urlFind(bytes, pos + 2, question, URL_SLASH)
    u.hasAuthority = true
    if (!urlReadAuthority(bytes, pos + 2, end, u)) {
      return null
    }
    pos = end
  }
  const path: string | null = urlSlice(bytes, pos, question)
  if (path === null) {
    return null
  }
  u.path = path
  return u
}

/** The index just past a `.` or `%2e` at `s[i]`, or -1 when there is neither. */
const urlDotAt = (s: string, i: i32, end: i32): i32 => {
  // Callers pass `0 <= i` and `end <= s.length`, so only `i >= end` can
  // answer here; the other bounds are spelled out for the proof.
  const n: i32 = toI32(s.length)
  if (i < 0 || i >= end || i >= n) {
    return -1
  }
  if (toI32(s.charCodeAt(i)) === URL_DOT) {
    return i + 1
  }
  if (
    i < n - 2 &&
    i + 2 < end &&
    toI32(s.charCodeAt(i)) === URL_PERCENT &&
    toI32(s.charCodeAt(i + 1)) === 50 &&
    (toI32(s.charCodeAt(i + 2)) | 32) === 101
  ) {
    return i + 3
  }
  return -1
}

/** 1 when the segment `s[a, b)` is `.`, 2 when it is `..`, either written with `%2e`, else 0. */
const urlDotSegment = (s: string, a: i32, b: i32): i32 => {
  // `urlDotAt` answers the index past the dot, which it steps to under the
  // bound that proves the step fits, so no sum is taken here.
  const next: i32 = urlDotAt(s, a, b)
  if (next < 0) {
    return 0
  }
  if (next === b) {
    return 1
  }
  return urlDotAt(s, next, b) === b ? 2 : 0
}

/**
 * RFC 3986 §5.2.4 remove_dot_segments, reading `%2e` as `.` the way the WHATWG
 * URL Standard does, so `/a/%2e%2e/b` is `/b` here and at a server that
 * decodes before it resolves. The output is kept as its segments, each with
 * the `/` before it, so "remove the last segment" is a `pop`.
 */
const urlRemoveDotSegments = (s: string): string => {
  const n: i32 = toI32(s.length)
  const out: string[] = []
  let i: i32 = 0
  while (i >= 0 && i < n) {
    // Each segment's end is found by a scan written out here, not in a
    // helper, so the proof sees it inside `s` where the segment is cut.
    if (toI32(s.charCodeAt(i)) !== URL_SLASH) {
      let j: i32 = i
      while (j >= 0 && j < n && toI32(s.charCodeAt(j)) !== URL_SLASH) {
        j += 1
      }
      if (urlDotSegment(s, i, j) > 0) {
        i = j < n ? j + 1 : n
      } else {
        // The scan starts at `i` and stops at `n` at most, so this test always
        // holds; it is spelled out so the cut keeps no clamp.
        if (i >= 0 && i <= j && j <= toI32(s.length)) {
          out.push(s.substring(i, j))
        }
        i = j
      }
    } else {
      let j: i32 = i + 1
      while (j >= 0 && j < n && toI32(s.charCodeAt(j)) !== URL_SLASH) {
        j += 1
      }
      const dots: i32 = urlDotSegment(s, i + 1, j)
      // Always true, as above; spelled out so the cut keeps no clamp.
      if (dots === 0 && i >= 0 && i <= j && j <= toI32(s.length)) {
        out.push(s.substring(i, j))
      } else if (dots === 2 && out.length > 0) {
        out.pop()
      }
      if (dots > 0 && j === n) {
        out.push("/")
      }
      i = j
    }
  }
  return out.join("")
}

/** `u` when a URL with its scheme may stand as it is, or null: a scheme with a default port needs a host. */
const urlFinish = (u: Url): Url | null => {
  if (urlDefaultPort(u.scheme) >= 0 && u.host === "") {
    return null
  }
  return u
}

/**
 * The absolute URL `s` split into its parts, or null when it is not one this
 * module accepts.
 *
 * `s` is refused when it has no scheme, holds a byte outside printable ASCII (a
 * control byte, a space, DEL or anything past 0x7F), a backslash or a `%` not
 * followed by two hex digits, or its authority has more than one `@`, a host
 * with a byte outside RFC 3986's unreserved set (so a percent-encoded one), a
 * host whose last label is numeric but that is not a dotted-decimal IPv4
 * address, a malformed IPv6 literal or a port that is not digits or is
 * above 65535. An http, https, ws or wss URL needs a non-empty host.
 *
 * The path's dot segments are removed, as RFC 3986 §5.2.2 removes them from a
 * reference with a scheme. Nothing is decoded. It allocates its answer.
 *
 * @param s The absolute URL, such as `https://example.com/a?b#c`.
 * @returns The URL's parts, still percent-encoded, `scheme` and `host` lower-cased; or null when `s` is refused.
 */
export const urlParse = (s: string): Url | null => {
  const u: Url | null = urlReadReference(s)
  if (u === null || u.scheme === "") {
    return null
  }
  u.path = urlRemoveDotSegments(u.path)
  return urlFinish(u)
}

/** RFC 3986 §5.2.3: `path` merged onto `base`'s directory. */
const urlMerge = (base: Url, path: string): string => {
  if (base.hasAuthority && base.path === "") {
    return "/" + path
  }
  let k: i32 = toI32(base.path.length)
  while (k > 0 && toI32(base.path.charCodeAt(k - 1)) !== URL_SLASH) {
    k -= 1
  }
  return base.path.substring(0, k) + path
}

/**
 * The reference `ref` resolved against the absolute URL `base` by RFC 3986
 * §5.2.2, strictly (`http:g` is `http:g`, not relative), or null when `ref`
 * breaks a rule `urlParse` names or what it resolves to is an http, https, ws
 * or wss URL without a host. `base`'s fragment is never carried over. It
 * allocates its answer and does not change `base`.
 *
 * @param base The URL `ref` is relative to, as `urlParse` made it.
 * @param ref The reference: an absolute URL, a network-path `//host/p`, an absolute path, a relative path, a query or a fragment.
 * @returns The resolved URL, still percent-encoded, or null when `ref` is refused or resolves to a URL without a host its scheme needs.
 */
export const urlResolve = (base: Url, ref: string): Url | null => {
  const r: Url | null = urlReadReference(ref)
  if (r === null) {
    return null
  }
  if (r.scheme === "") {
    r.scheme = base.scheme
    if (!r.hasAuthority) {
      r.hasAuthority = base.hasAuthority
      r.username = base.username
      r.password = base.password
      r.host = base.host
      r.port = base.port
      if (r.path === "") {
        r.path = base.path
        if (r.query === null) {
          r.query = base.query
        }
        return urlFinish(r)
      }
      // The path is not empty here; its length is tested for the proof.
      const path: string = r.path
      if (toI32(path.length) > 0 && toI32(path.charCodeAt(0)) !== URL_SLASH) {
        r.path = urlMerge(base, path)
      }
    }
  }
  r.path = urlRemoveDotSegments(r.path)
  return urlFinish(r)
}

/** `u`'s host as a URL writes it: an IPv6 address, the one host with a `:`, in brackets. */
const urlHostText = (u: Url): string => (u.host.indexOf(":") >= 0 ? "[" + u.host + "]" : u.host)

/**
 * `u` written back as RFC 3986 §5.3 recomposes it, an IPv6 host in brackets.
 * The userinfo is written when either half is non-empty. A path that starts
 * with `//` under no authority is written after `/.`, as the WHATWG URL
 * Standard writes it, so the string does not read back with an authority.
 *
 * @param u The URL to write; its parts are written as they are held, so still percent-encoded.
 * @returns The URL as one string, scheme to fragment.
 */
export const urlSerialize = (u: Url): string => {
  const parts: string[] = []
  if (u.scheme !== "") {
    parts.push(u.scheme + ":")
  }
  if (u.hasAuthority) {
    parts.push("//")
    if (u.username !== "" || u.password !== "") {
      parts.push(u.password !== "" ? u.username + ":" + u.password + "@" : u.username + "@")
    }
    parts.push(urlHostText(u))
    if (u.port >= 0) {
      parts.push(`:${u.port}`)
    }
  } else if (u.path.startsWith("//")) {
    parts.push("/.")
  }
  parts.push(u.path)
  const query: string | null = u.query
  if (query !== null) {
    parts.push("?" + query)
  }
  const fragment: string | null = u.fragment
  if (fragment !== null) {
    parts.push("#" + fragment)
  }
  return parts.join("")
}

/**
 * The port a scheme uses when a URL names none.
 *
 * @param scheme The scheme, lower-cased and without its `:`, as `Url.scheme` holds it.
 * @returns 80 for `http` and `ws`, 443 for `https` and `wss`, and -1 for any other scheme.
 */
export const urlDefaultPort = (scheme: string): i32 => {
  if (scheme === "http" || scheme === "ws") {
    return 80
  }
  if (scheme === "https" || scheme === "wss") {
    return 443
  }
  return -1
}

/**
 * `u`'s origin as `scheme://host:port`, the port always written (the scheme's
 * default when `u` names none), so origins compare as plain strings:
 * `http://A.com/x` and `http://a.com:80/y` are both `http://a.com:80`. Null for
 * a scheme other than http, https, ws or wss, which has no origin to compare.
 * Hosts are compared as written, lower-cased, so `[::1]` and `[0::1]` are
 * different origins, and so are `a.com.` and `a.com`: equal strings are the
 * same origin, and a split errs toward "different".
 *
 * @param u The URL whose origin is wanted.
 * @returns The origin, such as `https://example.com:443`, or null for a scheme with no default port.
 */
export const urlOrigin = (u: Url): string | null => {
  const fallback: i32 = urlDefaultPort(u.scheme)
  if (fallback < 0) {
    return null
  }
  const port: i32 = u.port >= 0 ? u.port : fallback
  return `${u.scheme}://${urlHostText(u)}:${port}`
}

/** The longest array there is, which bounds every encoded length. */
const ENCODED_MAX: u64 = toU64(2147483647)

/** U+FFFD, what `URLSearchParams` writes for a surrogate with no partner. */
const ENCODED_REPLACEMENT: i32 = 0xfffd

/** Whether `set` is one of the three sets. */
const isEncodeSet = (set: i32): boolean =>
  set === URL_ENCODE_COMPONENT || set === URL_ENCODE_PATH_SEGMENT || set === URL_ENCODE_FORM

/** Whether `set` writes the byte `b` as itself. `URL_ENCODE_FORM`'s space, one byte written as another, is not here. */
const encodeKeeps = (b: i32, set: i32): boolean => {
  if ((b >= 97 && b <= 122) || (b >= 65 && b <= 90) || (b >= 48 && b <= 57)) {
    return true
  }
  if (set === URL_ENCODE_PATH_SEGMENT) {
    // Printable ASCII but `"`, `#`, `%`, `/`, `<`, `>`, `?`, `^`, a backquote, `{` and `}`.
    return (
      b > URL_SPACE &&
      b < 127 &&
      b !== 34 &&
      b !== 35 &&
      b !== URL_PERCENT &&
      b !== URL_SLASH &&
      b !== 60 &&
      b !== 62 &&
      b !== URL_QUESTION &&
      b !== 94 &&
      b !== 96 &&
      b !== 123 &&
      b !== 125
    )
  }
  // `*`, `-`, `.` and `_` are kept by both of the others.
  if (b === 42 || b === 45 || b === 46 || b === 95) {
    return true
  }
  // `!`, `'`, `(`, `)` and `~`.
  return set === URL_ENCODE_COMPONENT && (b === 33 || (b >= 39 && b <= 41) || b === 126)
}

/** Whether `set` writes the byte `b` as one byte rather than as `%XX`. */
const encodesToOne = (b: i32, set: i32): boolean =>
  encodeKeeps(b, set) || (b === URL_SPACE && set === URL_ENCODE_FORM)

/** The upper-case hex digit of the low four bits of `v`. */
const upperHexDigit = (v: i32): u8 => {
  const d: i32 = v & 15
  return toU8(d < 10 ? 48 + d : 55 + d)
}

/**
 * Writes the byte `b` as `set` encodes it at `out[w]`, and answers the index
 * after it. The callers size `out` first, so there is always room; the tests
 * are what prove each index, and without room nothing is written.
 */
const encodeByteAt = (out: u8[], w: i32, b: i32, set: i32): i32 => {
  const size: i32 = toI32(out.length)
  if (w < 0 || w >= size) {
    return w
  }
  if (encodesToOne(b, set)) {
    out[w] = toU8(b === URL_SPACE ? URL_PLUS : b)
    return w + 1
  }
  if (w >= size - 2) {
    return w
  }
  out[w] = toU8(URL_PERCENT)
  out[w + 1] = upperHexDigit(b >> 4)
  out[w + 2] = upperHexDigit(b)
  return w + 3
}

/**
 * How many bytes `percentEncode` writes for `src[off, off + len)`. It
 * allocates nothing, and reads no byte outside the window.
 *
 * @param src The array holding the bytes to encode, UTF-8 where they are text.
 * @param off Where they start in `src`.
 * @param len How many bytes to encode.
 * @param set `URL_ENCODE_COMPONENT`, `URL_ENCODE_PATH_SEGMENT` or `URL_ENCODE_FORM`.
 * @returns The encoded length in bytes, or `URL_ENCODE_ERR_SET` for any other `set`, `URL_DECODE_ERR_WINDOW` for a window outside `src`, or `URL_DECODE_ERR_SPACE` for a length no array can hold.
 */
export const percentEncodedLength = (src: readonly u8[], off: i32, len: i32, set: i32): i32 => {
  if (!isEncodeSet(set)) {
    return URL_ENCODE_ERR_SET
  }
  const n: i32 = toI32(src.length)
  const end: i32 = urlWindowEnd(src, off, len)
  if (end < 0) {
    return URL_DECODE_ERR_WINDOW
  }
  // At most one per byte of `src`, so it never wraps; a `u32` because an `i32`
  // would need a check on every step.
  let escapes: u32 = 0
  let i: i32 = off
  while (i >= 0 && i < end && i < n) {
    if (!encodesToOne(toI32(src[i]), set)) {
      escapes += 1
    }
    i += 1
  }
  const total: u64 = toU64(len) + toU64(escapes) * toU64(2)
  return total > ENCODED_MAX ? URL_DECODE_ERR_SPACE : toI32(total)
}

/**
 * Percent-encodes `src[off, off + len)` into `out` from `at` on, a byte `set`
 * does not keep as `%XX` in upper-case hex, and answers how many bytes it
 * wrote. `percentDecode` with `URL_DECODE_ALLOW_NUL`, and `URL_DECODE_FORM`
 * for `URL_ENCODE_FORM`, gives the bytes back. It allocates nothing.
 *
 * `percentEncodedLength` bytes of room are needed, and never more than three
 * times `len`. Every refusal is answered before the first write, so `out` is
 * then untouched. `out` may be `src` only where the two windows do not
 * overlap: the encoded text is longer than what it is read from.
 *
 * @param src The array holding the bytes to encode, UTF-8 where they are text.
 * @param off Where they start in `src`.
 * @param len How many bytes to encode.
 * @param out The array the encoded bytes are written into.
 * @param at The index in `out` the first encoded byte goes to.
 * @param set `URL_ENCODE_COMPONENT`, `URL_ENCODE_PATH_SEGMENT` or `URL_ENCODE_FORM`.
 * @returns How many bytes were written from `out[at]` on, or `URL_ENCODE_ERR_SET` for any other `set`, `URL_DECODE_ERR_WINDOW` for a window outside `src` or an `at` outside `out`, or `URL_DECODE_ERR_SPACE` when `out` has too little room after `at`.
 */
export const percentEncode = (src: readonly u8[], off: i32, len: i32, out: u8[], at: i32, set: i32): i32 => {
  const length: i32 = percentEncodedLength(src, off, len, set)
  if (length < 0) {
    return length
  }
  const size: i32 = toI32(out.length)
  if (at < 0 || at > size) {
    return URL_DECODE_ERR_WINDOW
  }
  if (length > size - at) {
    return URL_DECODE_ERR_SPACE
  }
  const n: i32 = toI32(src.length)
  const end: i32 = urlWindowEnd(src, off, len)
  let i: i32 = off
  let w: i32 = at
  while (i >= 0 && i < end && i < n) {
    w = encodeByteAt(out, w, toI32(src[i]), set)
    i += 1
  }
  return length
}

/**
 * Whether a string's units are UTF-8 bytes, as natively, rather than UTF-16
 * units, as under Node. Written as an escape so that how this file is saved
 * cannot change the answer.
 */
const formUnitsAreBytes = (): boolean => toI32("\u00e9".length) === 2

/**
 * The code point at unit `i` of `s` under Node, shifted left once, with bit 0
 * set when it takes two units. A surrogate with no partner is U+FFFD.
 */
const formCodePoint = (s: string, i: i32): i32 => {
  const n: i32 = toI32(s.length)
  if (i < 0 || i >= n) {
    return 0
  }
  const c: i32 = toI32(s.charCodeAt(i))
  if (c < 0xd800 || c > 0xdfff) {
    return c << 1
  }
  const j: i32 = i + 1
  if (c < 0xdc00 && j < n) {
    const low: i32 = toI32(s.charCodeAt(j))
    if (low >= 0xdc00 && low <= 0xdfff) {
      return (((c & 0x3ff) * 1024 + (low & 0x3ff) + 0x10000) << 1) | 1
    }
  }
  return ENCODED_REPLACEMENT << 1
}

/** How many bytes `formTextAt` writes for `s`. */
const formTextLength = (s: string): u64 => {
  const n: i32 = toI32(s.length)
  const bytes: boolean = formUnitsAreBytes()
  // Two sums that cannot wrap: a unit adds at most one escape natively, and at
  // most three UTF-8 bytes under Node. Only `n` units are read.
  let ones: u32 = 0
  let escapes: u32 = 0
  let i: i32 = 0
  while (i < n) {
    let pair: boolean = false
    if (bytes) {
      if (encodesToOne(toI32(s.charCodeAt(i)), URL_ENCODE_FORM)) {
        ones += 1
      } else {
        escapes += 1
      }
    } else {
      const step: i32 = formCodePoint(s, i)
      const cp: i32 = step >> 1
      if (cp >= 0x80) {
        const tail: u32 = cp < 0x10000 ? 3 : 4
        escapes += cp < 0x800 ? 2 : tail
      } else if (encodesToOne(cp, URL_ENCODE_FORM)) {
        ones += 1
      } else {
        escapes += 1
      }
      pair = (step & 1) === 1
    }
    i += 1
    if (pair && i < n) {
      i += 1
    }
  }
  return toU64(ones) + toU64(escapes) * toU64(3)
}

/** Writes `s`'s UTF-8 bytes, form-encoded, at `out[at]`, and answers the index after them. */
const formTextAt = (s: string, out: u8[], at: i32): i32 => {
  const n: i32 = toI32(s.length)
  const bytes: boolean = formUnitsAreBytes()
  let w: i32 = at
  let i: i32 = 0
  while (i < n) {
    let pair: boolean = false
    if (bytes) {
      w = encodeByteAt(out, w, toI32(s.charCodeAt(i)), URL_ENCODE_FORM)
    } else {
      const step: i32 = formCodePoint(s, i)
      const cp: i32 = step >> 1
      if (cp < 0x80) {
        w = encodeByteAt(out, w, cp, URL_ENCODE_FORM)
      } else {
        // The lead byte, then six bits to each continuation byte.
        if (cp < 0x800) {
          w = encodeByteAt(out, w, (cp >> 6) | 0xc0, URL_ENCODE_FORM)
        } else {
          if (cp < 0x10000) {
            w = encodeByteAt(out, w, (cp >> 12) | 0xe0, URL_ENCODE_FORM)
          } else {
            w = encodeByteAt(out, w, (cp >> 18) | 0xf0, URL_ENCODE_FORM)
            w = encodeByteAt(out, w, ((cp >> 12) & 0x3f) | 0x80, URL_ENCODE_FORM)
          }
          w = encodeByteAt(out, w, ((cp >> 6) & 0x3f) | 0x80, URL_ENCODE_FORM)
        }
        w = encodeByteAt(out, w, (cp & 0x3f) | 0x80, URL_ENCODE_FORM)
      }
      pair = (step & 1) === 1
    }
    i += 1
    if (pair && i < n) {
      i += 1
    }
  }
  return w
}

/** Writes the delimiter `b` as it stands at `out[w]`, and answers the index after it. */
const formDelimiterAt = (out: u8[], w: i32, b: i32): i32 => {
  if (w < 0 || w >= toI32(out.length)) {
    return w
  }
  out[w] = toU8(b)
  return w + 1
}

/**
 * Builds an `application/x-www-form-urlencoded` body, or the query of a URL,
 * from name/value pairs: `name=value` joined by `&`, in the order added, each
 * side encoded with `URL_ENCODE_FORM`. For valid UTF-8 the bytes are the ones
 * `URLSearchParams` writes. A name may repeat. Natively a string's bytes are
 * encoded as they are, valid UTF-8 or not; under Node a string is UTF-16, and
 * is encoded as UTF-8.
 */
export class FormWriter {
  private names: string[]
  private values: string[]

  /** A writer with no pairs yet. */
  constructor() {
    this.names = []
    this.values = []
  }

  /**
   * Adds one pair after the ones already added.
   *
   * @param name The name, not yet encoded; it may be empty.
   * @param value The value, not yet encoded; `""` for a name with no value, which is written `name=`.
   */
  add(name: string, value: string): void {
    this.names.push(name)
    this.values.push(value)
  }

  /**
   * The body, in one array allocated at its exact length. The pairs are kept,
   * so a later call answers a new array holding them and any added since.
   *
   * @returns The encoded bytes: empty with no pairs, and also past 2147483647 bytes, which no array can hold.
   */
  finish(): u8[] {
    const pairs: i32 = toI32(this.names.length)
    // Unsigned, so no sum carries a check; it stops within one pair of the
    // limit, so none can wrap.
    let total: u64 = toU64(0)
    let i: i32 = 0
    while (i < pairs && i < toI32(this.names.length) && i < toI32(this.values.length)) {
      // The pair's `=`, and the `&` before every pair but the first.
      total += formTextLength(this.names[i]) + formTextLength(this.values[i]) + toU64(i > 0 ? 2 : 1)
      if (total > ENCODED_MAX) {
        return []
      }
      i += 1
    }
    // Never negative, since the total is under the limit; said so that the
    // allocation is proved.
    const size: i32 = toI32(total)
    if (size < 0) {
      return []
    }
    const out: u8[] = new Array<u8>(size)
    let w: i32 = 0
    i = 0
    while (i < pairs && i < toI32(this.names.length) && i < toI32(this.values.length)) {
      if (i > 0) {
        w = formDelimiterAt(out, w, URL_AMPERSAND)
      }
      w = formTextAt(this.names[i], out, w)
      w = formDelimiterAt(out, w, URL_EQUALS)
      w = formTextAt(this.values[i], out, w)
      i += 1
    }
    return out
  }
}
