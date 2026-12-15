// Ported from the contest submission `submissions/nish-std-amritk/src/out.ts`
// of the twelve-dollar server challenge (commit 64b01bfa). Changed here: the
// `HEAD_ROOM` import and the `open` that used it are gone (no HTTP head is
// written), and `string` takes a `readonly u8[]`, so a lent record view can
// be its source. Copyright (c) 2026 Nish contributors. MIT License; see
// bench/sqlite-feed/LICENSE.md.
//
// The response bodies, written straight into a caller's byte array: compact
// JSON with SPEC.md's key order, strings escaped where JSON requires it and
// copied sixteen bytes at a time between escapes (`jsonPutString`). A writer never grows its array; `failed` says it ran out.
import { copyBytes } from "nish/bytes"
import { jsonPutString } from "nish/json"
import { u8x16, loadU8x16, store } from "nish:simd"

/** The ASCII `s` as bytes. */
export const bytesOf = (s: string): u8[] => {
  const b: u8[] = new Array<u8>(s.length)
  for (let k: i32 = 0; k < toI32(s.length); k++) {
    b[k] = toU8(s.charCodeAt(k))
  }
  return b
}

/** The ASCII `s`, at most 16 bytes, as `Out.key` writes it: zero past its length. */
export const keyOf = (s: string): u8x16 => {
  const b: u8[] = new Array<u8>(16)
  for (let k: i32 = 0; k < toI32(s.length) && k < 16; k++) {
    b[k] = toU8(s.charCodeAt(k))
  }
  return loadU8x16(b, 0)
}

/** Appends to `buf` from 0; `end` is where the next byte goes. */
export class Out {
  buf: u8[]
  /** Where the body starts: always 0 here (the submission's `open` left room for an HTTP head). */
  start: i32 = 0
  end: i32 = 0
  failed: boolean = false

  constructor(size: i32) {
    this.buf = new Array<u8>(size)
  }

  reset(): void {
    this.start = 0
    this.end = 0
    this.failed = false
  }

  /** Whether `buf` holds `n` more bytes, growing it if not; the check alone is small enough to inline. */
  room(n: i32): boolean {
    return this.end + n <= toI32(this.buf.length) || this.grow(n)
  }

  /** Grows `buf` to hold `n` more bytes, keeping what is written. */
  grow(n: i32): boolean {
    let size: i32 = toI32(this.buf.length) * 2
    while (size < this.end + n) {
      size = size * 2
    }
    if (size > 16777216) {
      this.failed = true
      return false
    }
    const next: u8[] = new Array<u8>(size)
    copyBytes(next, 0, this.buf, 0, this.end)
    this.buf = next
    return true
  }

  bytes(src: readonly u8[], off: i32, len: i32): void {
    if (len > 0 && this.room(len)) {
      copyBytes(this.buf, this.end, src, off, len)
      this.end += len
    }
  }

  /**
   * The first `len` bytes of `k`, at most 16: one room check and one 16-byte
   * store, where `bytes` calls libc `memmove` with a length it cannot see.
   * The bytes past `len` are written too, and overwritten by what comes next.
   */
  key(k: u8x16, len: i32): void {
    if (!this.room(16)) {
      return
    }
    const buf: u8[] = this.buf
    const o: i32 = this.end
    if (o < 0 || o > toI32(buf.length) - 16) {
      // Not taken after `room(16)`, but the store's bound for the prover.
      this.failed = true
      return
    }
    store(k, buf, o)
    this.end = o + len
  }

  byte(c: i32): void {
    if (this.room(1)) {
      this.buf[this.end] = toU8(c)
      this.end += 1
    }
  }

  /** `v` in decimal. */
  int(v: i64): void {
    if (!this.room(21)) {
      return
    }
    const buf: u8[] = this.buf
    let o: i32 = this.end
    let n: i64 = v
    if (n < 0) {
      buf[o] = toU8(45)
      o++
      n = -n
    }
    // The digits are counted by comparison, then written last to first with
    // one division each.
    let digits: i32 = 1
    let bound: i64 = 10
    while (digits < 19 && n >= bound) {
      digits++
      if (digits < 19) {
        bound = bound * 10
      }
    }
    let k: i32 = o + digits - 1
    while (n >= 10) {
      const q: i64 = n / 10
      buf[k] = toU8(48 + toI32(n - q * 10))
      n = q
      k--
    }
    buf[k] = toU8(48 + toI32(n))
    this.end = o + digits
  }

  /** `src[off, off + len)`, UTF-8, as a JSON string with its quotes. */
  string(src: readonly u8[], off: i32, len: i32): void {
    let e: i32 = jsonPutString(this.buf, this.end, src, off, len)
    if (e < 0) {
      // Each byte becomes at most six (\u00XX), and two quotes.
      if (!this.room(len * 6 + 2)) {
        return
      }
      e = jsonPutString(this.buf, this.end, src, off, len)
      if (e < 0) {
        this.failed = true
        return
      }
    }
    this.end = e
  }
}
