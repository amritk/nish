/**
 * The grant's JSON, read by hand: WP34's N11 phase-one case
 * (`docs/wp34-network-stack.md`), an object of strings and integers and nothing
 * else, read from a byte window into tables made once.
 *
 * What it takes is RFC 8259 narrowed to what `JSON.stringify` writes for a
 * `SessionGrant`: a top-level object whose values are strings, integers
 * (`-?(0|[1-9][0-9]*)`, within an i64) or objects of the same, at most
 * `RELAY_JSON_DEPTH` deep, with at most `RELAY_JSON_MEMBERS` members at the
 * top, no key twice there, in a document of at most `RELAY_JSON_LENGTH`
 * bytes of UTF-8. Strings take every escape RFC 8259 §7 has, `\u` surrogate
 * pairs included; a lone surrogate, a raw control character or a byte that is
 * not UTF-8 is refused. Everything else is refused too — arrays, `true`,
 * `false`, `null`, a fraction or an exponent, an integer past i64, a second
 * value after the first — which is the difference from frame.rs's
 * `serde_json`: a grant is written by `signGrant`, and nothing it writes is
 * refused here.
 *
 * Only the top level is recorded, since the grant's fields are there: each
 * member's key and string value are unescaped into `text`, and an integer is
 * kept in `integer`. Nothing allocates after the constructor, and the work is
 * one pass over the bytes.
 */
import { websocketIsUtf8 } from "nish/net/websocket"

/** The most bytes a document may have. */
export const RELAY_JSON_LENGTH: i32 = 1024

/** The most members the top-level object may have. */
export const RELAY_JSON_MEMBERS: i32 = 16

/** The deepest an object may nest, the top level being 1. */
export const RELAY_JSON_DEPTH: i32 = 4

/** What a member's value is. */
export const JSON_STRING: i32 = 1
export const JSON_INTEGER: i32 = 2
export const JSON_OBJECT: i32 = 3

/** i64's largest value, which an integer may not pass: 2^63 - 1, spelt as arithmetic over exact literals. */
const JSON_HALF: i64 = 2147483648 * 2147483648
export const JSON_I64_MAX: i64 = JSON_HALF - 1 + JSON_HALF

/**
 * `a + b` for two values that are not negative, or -1 when it passes
 * `JSON_I64_MAX`: the room left below the limit is a difference that always
 * fits, so the sum is checked without one that could overflow.
 */
export const relayJsonAdd = (a: i64, b: i64): i64 => {
  if (a < 0 || b < 0) {
    return -1
  }
  const left: i64 = JSON_I64_MAX - a - b
  if (left < 0) {
    return -1
  }
  return JSON_I64_MAX - left
}

/**
 * The furthest a document may start in its buffer. No buffer the relay reads
 * comes near it; the cap, with `RELAY_JSON_LENGTH`, keeps the cursor's sums
 * inside i32.
 */
const RELAY_JSON_WINDOW_MAX: i32 = 0x3fff0000

/** Typed constants, since a bare literal handed to a method is an `f64` under `--number-mode f64`. */
const JSON_NO_MEMBER: i32 = -1
const JSON_SUPPLEMENTARY: i32 = 0x10000
/** UTF-8's lead bytes of a two-, three- and four-byte sequence. */
const JSON_LEAD_TWO: i32 = 0xc0
const JSON_LEAD_THREE: i32 = 0xe0
const JSON_LEAD_FOUR: i32 = 0xf0
const JSON_TAIL: i32 = 0x80

/** Appends byte `b` to `j.text`; false when it is full. */
const relayJsonPut = (j: RelayJson, b: i32): boolean => {
  const fill: i32 = j.fill
  if (fill < 0 || fill >= RELAY_JSON_LENGTH || fill >= toI32(j.text.length)) {
    return false
  }
  j.text[fill] = toU8(b)
  j.fill = fill + 1
  return true
}

/**
 * The bytes `text` gained since `start`: both are `fill`s, which
 * `relayJsonPut` keeps in `[0, RELAY_JSON_LENGTH]`. One outside it would
 * answer -1, on which the caller refuses the document; the test is what
 * proves the difference fits.
 */
const relayJsonSpan = (start: i32, stop: i32): i32 => {
  if (start < 0 || start > RELAY_JSON_LENGTH || stop < start || stop > RELAY_JSON_LENGTH) {
    return -1
  }
  return stop - start
}

/** Appends code point `cp` to `j.text` as UTF-8. */
const relayJsonPutCodePoint = (j: RelayJson, cp: i32): boolean => {
  if (cp < 0x80) {
    return relayJsonPut(j, cp)
  }
  if (cp < 0x800) {
    return relayJsonPut(j, JSON_LEAD_TWO | (cp >> 6)) && relayJsonPut(j, JSON_TAIL | (cp & 0x3f))
  }
  if (cp < 0x10000) {
    return (
      relayJsonPut(j, JSON_LEAD_THREE | (cp >> 12)) &&
      relayJsonPut(j, JSON_TAIL | ((cp >> 6) & 0x3f)) &&
      relayJsonPut(j, JSON_TAIL | (cp & 0x3f))
    )
  }
  return (
    relayJsonPut(j, JSON_LEAD_FOUR | (cp >> 18)) &&
    relayJsonPut(j, JSON_TAIL | ((cp >> 12) & 0x3f)) &&
    relayJsonPut(j, JSON_TAIL | ((cp >> 6) & 0x3f)) &&
    relayJsonPut(j, JSON_TAIL | (cp & 0x3f))
  )
}

/** The members of one top-level object, read by `read`. */
export class RelayJson {
  /** Each member's integer, when its kind is `JSON_INTEGER`. */
  integer: i64[]
  /** The unescaped keys and string values, back to back. */
  text: u8[]
  /** Each member's key, `text[keyStart .. keyStart + keyLength)`, its kind and its string value. */
  keyStart: i32[]
  keyLength: i32[]
  kind: i32[]
  valueStart: i32[]
  valueLength: i32[]
  /** How many members `read` found. */
  count: i32 = 0
  /** Where the next unescaped byte goes in `text`. */
  fill: i32 = 0
  /** Where `read` is in the document, and its end. */
  at: i32 = 0
  end: i32 = 0

  constructor() {
    this.integer = new Array<i64>(RELAY_JSON_MEMBERS)
    this.text = new Array<u8>(RELAY_JSON_LENGTH)
    this.keyStart = new Array<i32>(RELAY_JSON_MEMBERS)
    this.keyLength = new Array<i32>(RELAY_JSON_MEMBERS)
    this.kind = new Array<i32>(RELAY_JSON_MEMBERS)
    this.valueStart = new Array<i32>(RELAY_JSON_MEMBERS)
    this.valueLength = new Array<i32>(RELAY_JSON_MEMBERS)
  }

  /**
   * Reads the document `buf[off .. off + len)`: whether it is one object as
   * the module comment says. The members are in the tables until the next
   * call. A window outside `buf` is refused too.
   */
  read(buf: u8[], off: i32, len: i32): boolean {
    this.count = 0
    this.fill = 0
    this.at = 0
    this.end = 0
    if (off < 0 || off > RELAY_JSON_WINDOW_MAX || len < 0 || len > RELAY_JSON_LENGTH) {
      return false
    }
    const end: i32 = off + len
    if (end < off || end > toI32(buf.length) || !websocketIsUtf8(buf, off, end - off)) {
      return false
    }
    this.at = off
    this.end = end
    this.space(buf)
    if (!this.object(buf)) {
      return false
    }
    this.space(buf)
    return this.at === this.end
  }

  /** The byte at the cursor, or -1 at the end. */
  peek(buf: u8[]): i32 {
    const at: i32 = this.at
    return at >= 0 && at < this.end && at < toI32(buf.length) ? toI32(buf[at]) : -1
  }

  /**
   * Steps the cursor over one byte. At the end it stays, where every `peek`
   * is -1; `read` sets an end no further than `RELAY_JSON_WINDOW_MAX` plus a
   * document, so the cap on the step is never what stops it.
   */
  step(): void {
    const at: i32 = this.at
    if (at >= 0 && at < this.end && at < RELAY_JSON_WINDOW_MAX + RELAY_JSON_LENGTH) {
      this.at = at + 1
    }
  }

  /** Steps over whitespace (RFC 8259 §2). */
  space(buf: u8[]): void {
    let c: i32 = this.peek(buf)
    while (c === 0x20 || c === 0x09 || c === 0x0a || c === 0x0d) {
      this.step()
      c = this.peek(buf)
    }
  }

  /**
   * The top-level object at the cursor, recording its members; nested
   * objects are read and checked by `nested`, not recorded.
   */
  object(buf: u8[]): boolean {
    if (this.peek(buf) !== 0x7b) {
      return false
    }
    this.step()
    this.space(buf)
    if (this.peek(buf) === 0x7d) {
      this.step()
      return true
    }
    const { integer, keyStart, keyLength, kind, valueStart, valueLength } = this
    for (let guard: i32 = 0; guard <= RELAY_JSON_MEMBERS; guard++) {
      const m: i32 = this.count
      if (
        m < 0 ||
        m >= RELAY_JSON_MEMBERS ||
        m >= toI32(integer.length) ||
        m >= toI32(keyStart.length) ||
        m >= toI32(keyLength.length) ||
        m >= toI32(kind.length) ||
        m >= toI32(valueStart.length) ||
        m >= toI32(valueLength.length)
      ) {
        return false
      }
      const key: i32 = this.fill
      keyStart[m] = key
      if (!this.string(buf)) {
        return false
      }
      const keySpan: i32 = relayJsonSpan(key, this.fill)
      if (keySpan < 0) {
        return false
      }
      keyLength[m] = keySpan
      if (this.duplicate(m)) {
        return false
      }
      this.space(buf)
      if (this.peek(buf) !== 0x3a) {
        return false
      }
      this.step()
      this.space(buf)
      const c: i32 = this.peek(buf)
      const value: i32 = this.fill
      valueStart[m] = value
      valueLength[m] = 0
      integer[m] = 0
      if (c === 0x22) {
        kind[m] = JSON_STRING
        if (!this.string(buf)) {
          return false
        }
        const valueSpan: i32 = relayJsonSpan(value, this.fill)
        if (valueSpan < 0) {
          return false
        }
        valueLength[m] = valueSpan
      } else if (c === 0x7b) {
        kind[m] = JSON_OBJECT
        if (!this.nested(buf)) {
          return false
        }
      } else {
        kind[m] = JSON_INTEGER
        if (!this.number(buf, m)) {
          return false
        }
      }
      this.count = m + 1
      this.space(buf)
      const next: i32 = this.peek(buf)
      this.step()
      if (next === 0x7d) {
        return true
      }
      if (next !== 0x2c) {
        return false
      }
      this.space(buf)
    }
    return false
  }

  /** Whether member `m`'s key is an earlier member's. */
  duplicate(m: i32): boolean {
    const { keyStart, keyLength } = this
    if (m < 0 || m >= toI32(keyStart.length) || m >= toI32(keyLength.length)) {
      return false
    }
    for (let k: i32 = 0; k < m; k++) {
      if (k >= toI32(keyStart.length) || k >= toI32(keyLength.length)) {
        return false
      }
      if (keyLength[k] === keyLength[m] && this.sameText(keyStart[k], keyStart[m], keyLength[m])) {
        return true
      }
    }
    return false
  }

  /** Whether `text[a .. a + n)` and `text[b .. b + n)` are the same bytes. */
  sameText(a: i32, b: i32, n: i32): boolean {
    const text: u8[] = this.text
    if (a < 0 || a > RELAY_JSON_LENGTH || b < 0 || b > RELAY_JSON_LENGTH || n > RELAY_JSON_LENGTH) {
      return false
    }
    for (let k: i32 = 0; k < n && k < RELAY_JSON_LENGTH; k++) {
      const i: i32 = a + k
      const j: i32 = b + k
      if (i < 0 || j < 0 || i >= toI32(text.length) || j >= toI32(text.length) || text[i] !== text[j]) {
        return false
      }
    }
    return true
  }

  /**
   * A nested object at the cursor, read through without recording: its
   * values strings, integers or objects, at most `RELAY_JSON_DEPTH` deep
   * counting the top level. Iterative, with the depth as the only state,
   * since an object holds nothing that needs a stack.
   */
  nested(buf: u8[]): boolean {
    let depth: i32 = 1
    // After `{` a key or `}` may come; after a value, `,` or `}`.
    let afterValue: boolean = false
    this.step()
    const fill: i32 = this.fill
    for (let guard: i32 = 0; guard < RELAY_JSON_LENGTH; guard++) {
      this.space(buf)
      const c: i32 = this.peek(buf)
      if (c === 0x7d) {
        this.step()
        if (depth <= 1) {
          this.fill = fill
          return true
        }
        depth = depth - 1
        afterValue = true
        continue
      }
      if (afterValue) {
        if (c !== 0x2c) {
          return false
        }
        this.step()
        this.space(buf)
      }
      // A key, then `:`, then a value.
      if (!this.string(buf)) {
        return false
      }
      this.space(buf)
      if (this.peek(buf) !== 0x3a) {
        return false
      }
      this.step()
      this.space(buf)
      const v: i32 = this.peek(buf)
      this.fill = fill
      if (v === 0x7b) {
        // 2 is RELAY_JSON_DEPTH - 2, written out because the prover bounds the sum
        // below only from a literal: one level for the top, one for this object.
        if (depth < 0 || depth > 2) {
          return false
        }
        depth = depth + 1
        this.step()
        this.space(buf)
        afterValue = false
        continue
      }
      if (v === 0x22) {
        if (!this.string(buf)) {
          return false
        }
      } else if (!this.number(buf, JSON_NO_MEMBER)) {
        return false
      }
      this.fill = fill
      afterValue = true
    }
    return false
  }

  /** The four hex digits of a `\u` escape at the cursor, or -1. */
  hex4(buf: u8[]): i32 {
    let v: i32 = 0
    for (let k: i32 = 0; k < 4; k++) {
      const c: i32 = this.peek(buf)
      // A digit's low four bits are its value, and `A`..`F` or `a`..`f`'s are 1..6.
      let d: i32 = -1
      if (c >= 0x30 && c <= 0x39) {
        d = c & 0x0f
      } else if ((c >= 0x41 && c <= 0x46) || (c >= 0x61 && c <= 0x66)) {
        d = (c & 0x0f) + 9
      }
      if (d < 0) {
        return -1
      }
      v = (v << 4) | d
      this.step()
    }
    return v
  }

  /** A `\u` escape's code point, the cursor past the `u`: a surrogate pair is one, a lone surrogate -1. */
  unicode(buf: u8[]): i32 {
    const first: i32 = this.hex4(buf)
    if (first < 0 || (first >= 0xdc00 && first <= 0xdfff)) {
      return -1
    }
    if (first < 0xd800 || first > 0xdbff) {
      return first
    }
    if (this.peek(buf) !== 0x5c) {
      return -1
    }
    this.step()
    if (this.peek(buf) !== 0x75) {
      return -1
    }
    this.step()
    const second: i32 = this.hex4(buf)
    if (second < 0xdc00 || second > 0xdfff) {
      return -1
    }
    // Inside their ranges `first - 0xd800` and `second - 0xdc00` are their low ten bits.
    return JSON_SUPPLEMENTARY + (first & 0x3ff) * 1024 + (second & 0x3ff)
  }

  /** The string at the cursor, unescaped onto `text` (RFC 8259 §7). */
  string(buf: u8[]): boolean {
    if (this.peek(buf) !== 0x22) {
      return false
    }
    this.step()
    for (let guard: i32 = 0; guard < RELAY_JSON_LENGTH; guard++) {
      const c: i32 = this.peek(buf)
      if (c < 0x20) {
        // The end of the document, or a raw control character.
        return false
      }
      this.step()
      if (c === 0x22) {
        return true
      }
      if (c !== 0x5c) {
        if (!relayJsonPut(this, c)) {
          return false
        }
        continue
      }
      const e: i32 = this.peek(buf)
      this.step()
      let out: i32 = -1
      if (e === 0x22 || e === 0x5c || e === 0x2f) {
        out = e
      } else if (e === 0x62) {
        out = 0x08
      } else if (e === 0x66) {
        out = 0x0c
      } else if (e === 0x6e) {
        out = 0x0a
      } else if (e === 0x72) {
        out = 0x0d
      } else if (e === 0x74) {
        out = 0x09
      } else if (e === 0x75) {
        out = this.unicode(buf)
      }
      if (out < 0 || !relayJsonPutCodePoint(this, out)) {
        return false
      }
    }
    return false
  }

  /** The integer at the cursor, into member `m`'s slot when `m` is one. */
  number(buf: u8[], m: i32): boolean {
    let negative: boolean = false
    if (this.peek(buf) === 0x2d) {
      negative = true
      this.step()
    }
    let c: i32 = this.peek(buf)
    if (c < 0x30 || c > 0x39) {
      return false
    }
    let value: i64 = 0
    if (c === 0x30) {
      this.step()
    } else {
      while (c >= 0x30 && c <= 0x39) {
        // `c` is `0`..`9`, whose low four bits are its value.
        // Ten times is eight plus two, each a checked sum, so every step answers -1 past the limit.
        const two: i64 = relayJsonAdd(value, value)
        const four: i64 = relayJsonAdd(two, two)
        const ten: i64 = relayJsonAdd(relayJsonAdd(four, four), two)
        value = relayJsonAdd(ten, toI64(c & 0x0f))
        if (value < 0) {
          return false
        }
        this.step()
        c = this.peek(buf)
      }
    }
    // A fraction, an exponent, or a digit after a leading zero.
    const after: i32 = this.peek(buf)
    if (after === 0x2e || after === 0x65 || after === 0x45 || (after >= 0x30 && after <= 0x39)) {
      return false
    }
    // Never negative, since the loop keeps it in [0, JSON_I64_MAX]; the test proves `-value` fits.
    if (value < 0) {
      return false
    }
    if (m >= 0 && m < toI32(this.integer.length)) {
      this.integer[m] = negative ? -value : value
    }
    return true
  }

  /** The member whose key is `name` (ASCII), or -1. */
  find(name: string): i32 {
    const n: i32 = toI32(name.length)
    const keyLength: i32[] = this.keyLength
    for (let m: i32 = 0; m < this.count && m < toI32(keyLength.length); m++) {
      if (keyLength[m] === n && this.keyIs(m, name)) {
        return m
      }
    }
    return -1
  }

  /** Whether member `m`'s key is `name`'s bytes. */
  keyIs(m: i32, name: string): boolean {
    if (m < 0 || m >= toI32(this.keyStart.length) || toI32(name.length) > RELAY_JSON_LENGTH) {
      return false
    }
    const start: i32 = this.keyStart[m]
    if (start < 0 || start > RELAY_JSON_LENGTH) {
      return false
    }
    for (let k: i32 = 0; k < toI32(name.length) && k < RELAY_JSON_LENGTH; k++) {
      const at: i32 = start + k
      if (at < 0 || at >= toI32(this.text.length) || toI32(this.text[at]) !== toI32(name.charCodeAt(k))) {
        return false
      }
    }
    return true
  }
}
