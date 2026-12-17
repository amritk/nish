// NDJSON decoded record by record: `n` records of mixed widths, each
// `{"id":…,"qty":…,"cents":…,"ok":…}` with an id of 1 to 13 digits, cents of
// 1 to 9 digits and 0 to 3 spaces around its tokens, drawn by a fixed-seed
// 32-bit LCG from 4096 distinct records, of which one in 61 ends in CRLF and
// one in 97 is malformed. Both sides find the records with nish/json-lines'
// `jsonLineSpans` and decode each one with `decodeAt`, a top-level function
// that builds a nish/json-typed `JsonDecoder` over the record's span. `seq`
// is a plain loop over the records that this bench wrote; `par` is the
// caller-side pattern docs/guide/using-nish/json-lines.md shows, the caller's
// own `parallelFrom` over the same function. Both print the sum of the
// records' values.
import { jsonLineSpans } from "nish/json-lines"
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDecoder, jsonDecode } from "nish/json-typed"
import { parallelFrom } from "nish/threads"

/** One record's fields. */
class Order {
  id: i64 = 0
  cents: i64 = 0
  qty: i32 = 0
  ok: boolean = false
}

/** The value record `r` adds to the checksum: its fields mixed, or -1 when it does not decode. */
const decodeAt = (src: u8[], spans: i32[], r: i32): i64 => {
  if (r < 0 || r >= 67108864) {
    return -1
  }
  const j: i32 = r * 2
  if (j + 1 >= spans.length) {
    return -1
  }
  const d = new JsonDecoder(src, spans[j], spans[j + 1], new JsonLimits())
  const o = new Order()
  if (jsonDecode(d, o) !== 0) {
    return -1
  }
  return o.id + toI64(o.qty) * 7 + o.cents * 131 + (o.ok ? 1 : 0)
}

/** Writes byte `b` at `at` when `out` reaches it, and gives the next offset. */
const put = (out: u8[], at: i32, b: i32): i32 => {
  if (at >= 0 && at < out.length) {
    out[at] = toU8(b)
  }
  return at + 1
}

/** Writes the ASCII `s` at `at`. */
const putText = (out: u8[], at: i32, s: string): i32 => {
  let i: i32 = at
  for (let k: i32 = 0; k < s.length; k++) {
    i = put(out, i, s.charCodeAt(k))
  }
  return i
}

/** Writes `w` spaces at `at`. */
const pad = (out: u8[], at: i32, w: i32): i32 => {
  let i: i32 = at
  for (let k: i32 = 0; k < w; k++) {
    i = put(out, i, 32)
  }
  return i
}

/** Writes the decimal digits of `v`, which is not negative, at `at`. */
const putNum = (out: u8[], at: i32, v: i64): i32 => {
  let digits: i32 = 1
  let top: i64 = 1
  while (top <= v / 10) {
    top = top * 10
    digits += 1
  }
  let i: i32 = at
  let rest: i64 = v
  for (let k: i32 = 0; k < digits; k++) {
    i = put(out, i, toI32(rest / top) + 48)
    rest = rest % top
    top = top / 10
  }
  return i
}

/** The longest record `corpus` writes to its pool, in bytes. */
const RECORD_MAX: i32 = 128

/** The distinct records `corpus` draws from. */
const POOL: i32 = 4096

/**
 * `n` records drawn from `POOL` generated ones, each ended by its newline.
 * Drawing keeps the setup, which both sides run serially, short beside the
 * decode.
 */
const corpus = (n: i32): u8[] => {
  const pool: u8[] = new Array<u8>(POOL * RECORD_MAX)
  const starts: i32[] = []
  let x: u32 = toU32(20261217)
  let i: i32 = 0
  for (let r: i32 = 0; r < POOL; r++) {
    starts.push(i)
    x = x * toU32(1103515245) + toU32(12345)
    const a: i32 = toI32(x >>> 8)
    x = x * toU32(1103515245) + toU32(12345)
    const b: i32 = toI32(x >>> 8)
    const sp: i32 = a % 4
    // An id of 1 to 13 digits: `b` scaled up by a power of ten picked by `a`.
    let id: i64 = toI64(b % 1000)
    for (let k: i32 = 0; k < (a >> 4) % 11; k++) {
      id = id * 10 + toI64((b >> k) % 10)
    }
    i = putText(pool, i, "{")
    i = pad(pool, i, sp)
    i = putText(pool, i, `"id":`)
    i = pad(pool, i, sp)
    i = putNum(pool, i, id)
    i = putText(pool, i, `,"qty":`)
    i = putNum(pool, i, toI64((b >> 6) % 100000))
    i = pad(pool, i, sp)
    i = putText(pool, i, `,"cents":`)
    let cents: i64 = toI64(a % 10)
    for (let k: i32 = 0; k < (b >> 3) % 9; k++) {
      cents = cents * 10 + toI64((a >> k) % 10)
    }
    i = putNum(pool, i, cents)
    i = putText(pool, i, `,"ok":`)
    i = putText(pool, i, a % 3 === 0 ? "true" : "false")
    // One in 97 of the pool loses its closing brace.
    if (r % 97 !== 13) {
      i = pad(pool, i, sp)
      i = putText(pool, i, "}")
    }
    if (r % 61 === 5) {
      i = put(pool, i, 13)
    }
    i = put(pool, i, 10)
  }
  starts.push(i)
  // Which pool record each of the `n` is, and the bytes they take together.
  const picks: i32[] = []
  let size: i32 = 0
  for (let r: i32 = 0; r < n && r < 4194304; r++) {
    x = x * toU32(1103515245) + toU32(12345)
    const pick: i32 = toI32((x >>> 8) % toU32(POOL))
    if (pick >= 0 && pick + 1 < starts.length) {
      picks.push(pick)
      size += starts[pick + 1] - starts[pick]
    }
  }
  const out: u8[] = new Array<u8>(size)
  i = 0
  for (let r: i32 = 0; r < picks.length; r++) {
    const pick: i32 = picks[r]
    if (pick >= 0 && pick + 1 < starts.length) {
      for (let k: i32 = starts[pick]; k < starts[pick + 1] && k < pool.length; k++) {
        i = put(out, i, toI32(pool[k]))
      }
    }
  }
  return out
}

export const main = (): i32 => {
  const n: i32 = 400000 // bench:n
  const par = process.argv.length > 1 && process.argv[1] === "par"
  const src: u8[] = corpus(n)
  const spans: i32[] = jsonLineSpans(src)
  const records: i32 = toI32(spans.length) / 2
  let sum: i64 = 0
  if (par) {
    const values: i64[] = parallelFrom(records, (r) => decodeAt(src, spans, r))
    for (let r: i32 = 0; r < toI32(values.length); r++) {
      sum += values[r]
    }
  } else {
    for (let r: i32 = 0; r < records; r++) {
      sum += decodeAt(src, spans, r)
    }
  }
  console.log(`${records} ${sum}`)
  return 0
}
