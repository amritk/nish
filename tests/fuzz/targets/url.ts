/**
 * Fuzz target: percent-decoding and the URL iterators (std/net/url.ts).
 *
 * The whole input is the text. It is percent-decoded under all eight
 * combinations of `URL_DECODE_FORM`, `URL_DECODE_LENIENT` and
 * `URL_DECODE_ALLOW_NUL`, into room for every byte and into room for half,
 * and decoded as a path segment; walked as a path and as a query, each
 * segment and each key and value decoded; and handed to `urlDecode` and
 * `urlQueryGet` as a string. The answers are checked against each other: a
 * decode reports an error exactly when `percentDecodeErrorAt` names a byte,
 * writes no more bytes than it reads, and a lenient decode of a text the
 * strict one accepts writes the same bytes. A query past its pair cap ends
 * `URL_QUERY_ERR_PAIRS` after exactly the cap, and `urlDecode` is null
 * whenever the strict decode refuses, and never when it accepts and writes
 * only ASCII. The whole input is also encoded with each encode set into exactly
 * `percentEncodedLength` bytes, which `percentDecode` gives back as the input,
 * and into one byte less, which is refused. A refusal is a negative code or
 * a null; a panic, or answers that disagree, is a crash.
 */
import {
  URL_DECODE_ALLOW_NUL,
  URL_DECODE_ERR_SPACE,
  URL_DECODE_FORM,
  URL_DECODE_LENIENT,
  URL_ENCODE_COMPONENT,
  URL_ENCODE_FORM,
  URL_ENCODE_PATH_SEGMENT,
  URL_QUERY_END,
  URL_QUERY_ERR_PAIRS,
  URL_QUERY_PAIR,
  UrlPathSegments,
  UrlQuery,
  UrlQueryLimits,
  percentDecode,
  percentDecodeErrorAt,
  percentDecodePathSegment,
  percentEncode,
  percentEncodedLength,
  urlDecode,
  urlQueryFind,
  urlQueryGet,
  urlQueryStart,
} from "nish/net/url"

/** Decodes `src[off, off + len)` with `flags` into room for every byte, checking what it answers. */
const decodeChecked = (src: u8[], off: i32, len: i32, flags: i32): void => {
  const out: u8[] = new Array<u8>(len)
  const n: i32 = percentDecode(src, off, len, out, 0, flags)
  const errorAt: i32 = percentDecodeErrorAt(src, off, len, out, 0, flags)
  if ((n < 0) !== (errorAt >= 0)) {
    panic(`url: percentDecode answered ${n} and percentDecodeErrorAt ${errorAt}`)
  }
  if (errorAt >= 0 && (errorAt < off || errorAt >= off + len)) {
    panic(`url: percentDecodeErrorAt ${errorAt} is outside the window`)
  }
  if (n > len) {
    panic("url: percentDecode wrote more bytes than it read")
  }
  if (n >= 0 && (flags & URL_DECODE_LENIENT) === 0) {
    const lenient: u8[] = new Array<u8>(len)
    if (percentDecode(src, off, len, lenient, 0, flags | URL_DECODE_LENIENT) !== n) {
      panic("url: a lenient decode of a strict text answered another length")
    }
    let i: i32 = 0
    while (i < n) {
      if (lenient[i] !== out[i]) {
        panic("url: a lenient decode of a strict text wrote other bytes")
      }
      i += 1
    }
  }
  // Half the room, and at an offset into it: a short `out` is ERR_SPACE, never a write past it.
  const half: i32 = len / 2
  const short: u8[] = new Array<u8>(half + 1)
  percentDecode(src, off, len, short, 1, flags)
  percentDecodePathSegment(src, off, len, out, 0, flags)
}

/** Encodes all of `src` with `set` and decodes it again, checking that `src` comes back. */
const encodeChecked = (src: u8[], set: i32, flags: i32): void => {
  const len: i32 = toI32(src.length)
  const need: i32 = percentEncodedLength(src, 0, len, set)
  if (need < len) {
    panic(`url: percentEncodedLength answered ${need} for ${len} bytes`)
  }
  const out: u8[] = new Array<u8>(need)
  const n: i32 = percentEncode(src, 0, len, out, 0, set)
  if (n !== need) {
    panic(`url: percentEncode wrote ${n} bytes where percentEncodedLength said ${need}`)
  }
  const back: u8[] = new Array<u8>(len)
  if (percentDecode(out, 0, need, back, 0, flags | URL_DECODE_ALLOW_NUL) !== len) {
    panic("url: decoding what percentEncode wrote answered another length")
  }
  let i: i32 = 0
  while (i < len) {
    if (back[i] !== src[i]) {
      panic("url: decoding what percentEncode wrote gave other bytes")
    }
    i += 1
  }
  if (need > 0) {
    const short: u8[] = new Array<u8>(need - 1)
    if (percentEncode(src, 0, len, short, 0, set) !== URL_DECODE_ERR_SPACE) {
      panic("url: percentEncode took a buffer one byte too small")
    }
  }
}

export const fuzzOne = (data: u8[]): void => {
  const len: i32 = toI32(data.length)
  encodeChecked(data, URL_ENCODE_COMPONENT, 0)
  encodeChecked(data, URL_ENCODE_PATH_SEGMENT, 0)
  encodeChecked(data, URL_ENCODE_FORM, URL_DECODE_FORM)
  let flags: i32 = 0
  while (flags < 8) {
    decodeChecked(data, 0, len, flags)
    flags += 1
  }

  const path: UrlPathSegments = new UrlPathSegments()
  path.reset(data, 0, len)
  let covered: i32 = 0
  let segments: i32 = 0
  while (path.next()) {
    if (path.start < 0 || path.length < 0 || path.start + path.length > len) {
      panic("url: a path segment is outside the path")
    }
    decodeChecked(data, path.start, path.length, 0)
    covered += path.length
    segments += 1
    if (segments > len + 1) {
      panic("url: more path segments than bytes")
    }
  }
  if (len > 0 && covered + segments - 1 > len) {
    panic("url: the path segments cover more than the path")
  }

  const limits: UrlQueryLimits = new UrlQueryLimits()
  limits.maxPairs = 16
  const q: UrlQuery = new UrlQuery(limits)
  const at: i32 = urlQueryStart(data, 0, len)
  const from: i32 = at < 0 ? 0 : at + 1
  q.reset(data, from, len - from)
  let pairs: i32 = 0
  let last: i32 = q.next()
  while (last === URL_QUERY_PAIR) {
    if (q.keyStart < from || q.keyLength < 0 || q.keyStart + q.keyLength > len) {
      panic("url: a query key is outside the query")
    }
    if (q.valueStart < from || q.valueLength < 0 || q.valueStart + q.valueLength > len) {
      panic("url: a query value is outside the query")
    }
    decodeChecked(data, q.keyStart, q.keyLength, 1)
    decodeChecked(data, q.valueStart, q.valueLength, 1)
    pairs += 1
    if (pairs > limits.maxPairs) {
      panic("url: the query answered more pairs than its cap")
    }
    last = q.next()
  }
  if (last !== URL_QUERY_END) {
    if (last !== URL_QUERY_ERR_PAIRS || q.failed !== URL_QUERY_ERR_PAIRS || pairs !== limits.maxPairs) {
      panic(`url: the query ended ${last} (failed ${q.failed}) after ${pairs} pairs`)
    }
  }
  q.reset(data, from, len - from)
  urlQueryFind(q, "a")

  // `String.fromBytes` copies the bytes as they are, so `text` is `data`.
  const text: string = String.fromBytes(data, 0, len)
  const strict: u8[] = new Array<u8>(len)
  const strictLen: i32 = percentDecode(data, 0, len, strict, 0, 0)
  let ascii: boolean = true
  let i: i32 = 0
  while (i < strictLen) {
    if (strict[i] >= 128) {
      ascii = false
    }
    i += 1
  }
  const decoded: string | null = urlDecode(text, 0)
  if (strictLen < 0 && decoded !== null) {
    panic(`url: urlDecode accepted a text percentDecode refuses (${strictLen})`)
  }
  if (strictLen >= 0 && ascii && decoded === null) {
    panic("url: urlDecode refused a text that decodes to ASCII")
  }
  urlDecode(text, 1)
  urlQueryGet(text, "a")
}
