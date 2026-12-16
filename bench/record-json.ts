// Records to JSON under an instruction count: twenty records a round, each an
// i64 id, two strings that need escapes and a boolean, written byte by byte
// through a field writer of the kind a server keeps (`Out`: `buf: u8[]` and
// `end: i32`, every byte behind a `room` check). The keys and punctuation go
// through `raw` and `byte`, the id through `int`, the strings through
// `string`, which escapes each byte the way `JSON.stringify` does, so the hot
// path is `this.buf[this.end] = b; this.end += 1` on a field-held array.
// Each round's ids move with the round, and the program folds every round's
// length and one byte of it into the checksum it prints.
//
// With `check` as `process.argv[1]` it writes round 0 once and prints it as
// it is; bench/record-json/run.mjs and the `record_json` check of tests/run.js
// hold those bytes to `JSON.stringify` of the same records
// (bench/record-json/records.mjs). A number as `process.argv[1]` sets the
// rounds, which the wall-time pairs of run.mjs use.

/** `"id":` */
const KEY_ID: readonly u8[] = [34, 105, 100, 34, 58]
/** `,"name":` */
const KEY_NAME: readonly u8[] = [44, 34, 110, 97, 109, 101, 34, 58]
/** `,"note":` */
const KEY_NOTE: readonly u8[] = [44, 34, 110, 111, 116, 101, 34, 58]
/** `,"active":` */
const KEY_ACTIVE: readonly u8[] = [44, 34, 97, 99, 116, 105, 118, 101, 34, 58]
/** `true` */
const TRUE: readonly u8[] = [116, 114, 117, 101]
/** `false` */
const FALSE: readonly u8[] = [102, 97, 108, 115, 101]
/** The lower-case hex digits a `\u00XX` escape spells. */
const HEX: readonly u8[] = [48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 97, 98, 99, 100, 101, 102]

const RECORDS: i32 = 20
/** Room for one round: twenty records of at most about 160 bytes each. */
const ROOM: i32 = 8192

const TEXT: string = "the quick brown fox jumps over the lazy dog while seven wizards box quietly"

/** The ten bytes a string may carry that change under escaping (or, for `/`, do not). */
const ESCAPED: string = '"\\\n\t\u0001/\r\b\f\u001f'

/** The first id: 2^52, so every id needs more than 32 bits and stays exact as a JS number. */
const ID_BASE: i64 = 4503599627370496

/** A field writer: appends to `buf` at `end`; never grows, and `failed` says it ran out. */
class Out {
  buf: u8[]
  end: i32 = 0
  failed: boolean = false

  constructor(size: i32) {
    this.buf = new Array<u8>(size)
  }

  /** Whether `buf` holds `n` more bytes; sets `failed` if not. */
  room(n: i32): boolean {
    if (this.end + n <= toI32(this.buf.length)) {
      return true
    }
    this.failed = true
    return false
  }

  byte(c: i32): void {
    if (this.room(1)) {
      this.buf[this.end] = toU8(c)
      this.end += 1
    }
  }

  /** Every byte of `src`, one `byte` each. */
  raw(src: readonly u8[]): void {
    for (let k: i32 = 0; k < toI32(src.length); k++) {
      this.byte(toI32(src[k]))
    }
  }

  /** `v` in decimal; `v` is above the least i64. */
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
      if (k >= 0 && k < toI32(buf.length)) {
        buf[k] = toU8(48 + toI32(n - q * 10))
      }
      n = q
      k--
    }
    buf[k] = toU8(48 + toI32(n))
    this.end = o + digits
  }

  /** The ASCII bytes of `src` as a JSON string with its quotes, escaped as `JSON.stringify` escapes them. */
  string(src: readonly u8[]): void {
    this.byte(34)
    for (let k: i32 = 0; k < toI32(src.length); k++) {
      const b: i32 = toI32(src[k])
      if (b === 34 || b === 92) {
        this.byte(92)
        this.byte(b)
      } else if (b >= 32) {
        this.byte(b)
      } else if (b === 10) {
        this.byte(92)
        this.byte(110)
      } else if (b === 9) {
        this.byte(92)
        this.byte(116)
      } else if (b === 13) {
        this.byte(92)
        this.byte(114)
      } else if (b === 8) {
        this.byte(92)
        this.byte(98)
      } else if (b === 12) {
        this.byte(92)
        this.byte(102)
      } else {
        this.byte(92)
        this.byte(117)
        this.byte(48)
        this.byte(48)
        const hi: i32 = b >> 4
        const lo: i32 = b & 15
        this.byte(toI32(HEX[hi]))
        this.byte(toI32(HEX[lo]))
      }
    }
    this.byte(34)
  }

  bool(b: boolean): void {
    this.raw(b ? TRUE : FALSE)
  }
}

class Rec {
  id: i64 = 0
  name: u8[] = []
  note: u8[] = []
  active: boolean = false
}

/** The bytes of an ASCII `text`. */
const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length))
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i))
  }
  return out
}

/** One byte of `ESCAPED`, picked by `k`. */
const escapedOf = (k: i32): string => ESCAPED.substring(k % 10, (k % 10) + 1)

/** Record `i`; its id is set per round. */
const recordOf = (i: i32): Rec => {
  const r = new Rec()
  r.name = bytesOf(`user_${(i * 7919) % 100000}${escapedOf(i)}_${i}`)
  const len: i32 = 10 + ((i * 53) % 60)
  const mid: i32 = len / 2
  r.note = bytesOf(TEXT.substring(0, mid) + escapedOf(i * 3 + 1) + TEXT.substring(mid, len))
  r.active = i % 3 !== 0
  return r
}

/** Record `i`'s id in round `f`: above 2^52, negative for one record in five. */
const idOf = (i: i32, f: i32): i64 => {
  const id: i64 = ID_BASE + toI64(i) * 1000003 + toI64(f)
  return i % 5 === 3 ? -id : id
}

/** Writes round `f` of `recs` into `out` from 0, as one JSON array. */
const writeRound = (out: Out, recs: Rec[], f: i32): void => {
  out.end = 0
  out.byte(91)
  for (let i: i32 = 0; i < toI32(recs.length); i++) {
    const r: Rec = recs[i]
    if (i > 0) {
      out.byte(44)
    }
    out.byte(123)
    out.raw(KEY_ID)
    out.int(idOf(i, f))
    out.raw(KEY_NAME)
    out.string(r.name)
    out.raw(KEY_NOTE)
    out.string(r.note)
    out.raw(KEY_ACTIVE)
    out.bool(r.active)
    out.byte(125)
  }
  out.byte(93)
}

export const main = (): i32 => {
  let n: i32 = 2000 // bench:n
  const recs: Rec[] = []
  for (let i: i32 = 0; i < RECORDS; i++) {
    recs.push(recordOf(i))
  }
  const out = new Out(ROOM)
  const arg: string = toI32(process.argv.length) > 1 ? process.argv[1] : ""
  if (arg === "check") {
    writeRound(out, recs, 0)
    if (out.failed) {
      return 1
    }
    writeBytes(out.buf, 0, out.end)
    return 0
  }
  if (arg !== "") {
    n = toI32(parseInt(arg))
  }
  let sum: u64 = 0
  for (let f: i32 = 0; f < n; f++) {
    writeRound(out, recs, f)
    if (out.failed || out.end < 1) {
      return 1
    }
    const at: i32 = f % out.end
    if (at >= 0 && at < toI32(out.buf.length)) {
      sum += toU64(out.end) + toU64(out.buf[at])
    }
  }
  console.log(`${sum}`)
  return 0
}
