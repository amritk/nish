// WP68 S1 (docs/wp68-shared-libraries.md §4): the decimal writers std/ carries,
// and the template literal src/ writes numbers with, timed side by side, to
// pick the one a shared copy starts from, against a candidate that writes two
// digits a step from a table. A million values are written one after another
// into one output, and the program prints a checksum of that output, which
// must agree. Every round changes one value at a position that moves with the
// round, so no round's input is another's. Only the writing is timed; the
// checksum is read after the clock stops. Each side's median over the rounds
// is printed, with its least and greatest and its ratio to the first side:
//
//   build/nish bench/wp68-decimal.ts --link build/wp68-decimal --profile speed --allow-panics
//   taskset -c 2 build/wp68-decimal
//
// The compiler must be one whose std/ has `putDecimalI32`; a seed from before
// it refuses the import.
//
// Five inputs are timed, each with its own twin band and checksums:
//
// - "non-negative": `i32` values of every length from one digit to ten, what
//   the `http1` writers take. Every copy that writes such a value is a side,
//   whatever its type; `http1B` is `http1A` byte for byte, the noise band.
//   `compress` is `http1A`'s write with `httpDecimalDigits`
//   (std/net/http-compress.ts) as the count, the one thing that copy does.
//   The lengths are drawn, so a side's branch on the length mispredicts.
//   `putI64` is there because a client's Content-Length and a parameter are
//   `i64` with a value this small.
// - "status": the same sides over values of three digits only, 100 to 599,
//   the length a response's status code always has.
// - "signed": `i64` values of every length from one digit to nineteen, half of
//   them negative, with zero and the `i64` minimum: what `pgPutDecimal` and
//   `JsonWriter.i64` take. `pgB` is `pgA` byte for byte, the noise band. The
//   `http1` copies and the `i32` writers take no such value, so they are not
//   sides here.
// - "length": `i64` values of every length from one digit to nineteen, none
//   negative: what `http1ClientPutDecimal` took. `clientB` is `client` byte
//   for byte, the noise band.
// - "u32 past i32": `u32` values from 2^31 to 2^32 - 1, the ones
//   `JsonWriter.u32` cannot hand to an `i32` writer. `u32PrevB` is `u32Prev`
//   byte for byte, the noise band.
//
// The `json` sides are copies of std/json.ts's former writers, which
// `putDecimalI32` and `putDecimalI64` (std/bytes.ts) replaced: `json` and
// `json64` as they were at ba537505c, when this bench was written, and
// `jsonPrev`, `json64Prev` and `u32Prev` as they were at 3dede2c9, the code
// the replacement removed. `putI32`, `putI64` and `u32Put` call the shipped
// functions from `nish/bytes` with the arguments `JsonWriter.i32`, `.i64` and
// `.u32` pass them: the writer's buffer, its cursor and the value.
//
// The `http1`, `client` and `pg` sides are copies too: of `http1PutDecimal`
// (std/net/http1-codec.ts), `http1ClientPutDecimal`
// (std/net/http1-client-codec.ts) and `pgPutDecimal` (std/net/postgres.ts) as
// they were at 9f95a1da, the last commit that had them. S3 replaced the three
// with `putDecimalI32` and `putDecimalI64`, which the three callers now pass
// the same arguments these sides take, less the digit count.
import { putDecimalI32, putDecimalI64 } from "nish/bytes"
import { monotonicNanos } from "nish:process"

const ROUNDS: i32 = 11
const COUNT: i32 = 1048576
const MOVE: i32 = 5237
/** Twenty bytes a value at most: a sign and nineteen digits. */
const ROOM: i32 = COUNT * 20

/** A copy of `http1Past`, std/net/http1-codec.ts: `at + n`, held inside `i32`. */
const past = (at: i32, n: i32): i32 => {
  const s: i64 = toI64(at) + toI64(n)
  const hi: i64 = s > toI64(2147483647) ? toI64(2147483647) : s
  const lo: i64 = hi < toI64(-2147483648) ? toI64(-2147483648) : hi
  return toI32(lo)
}

/** A copy of `http1DecimalDigits`, std/net/http1-codec.ts. */
const http1Digits = (n: i32): i32 => {
  if (n < 10) {
    return 1
  }
  if (n < 100) {
    return 2
  }
  if (n < 1000) {
    return 3
  }
  let digits: i32 = 4
  let v: i32 = n / 10000
  while (v > 0 && digits < 10) {
    v = v / 10
    digits += 1
  }
  return digits
}

/** A copy of `http1PutDecimal` as it was at 9f95a1da: counted, then one digit a step from the last. */
const http1A = (out: u8[], at: i32, n: i32): i32 => {
  const digits: i32 = http1Digits(n)
  const end: i32 = past(at, digits)
  let v: i32 = n
  for (let k: i32 = end; k > 0 && k > at && k <= toI32(out.length); k -= 1) {
    const digit: i32 = v % 10
    out[k - 1] = toU8(48 + digit)
    v = v / 10
  }
  return end
}

/** Its twin, for the noise band. */
const http1B = (out: u8[], at: i32, n: i32): i32 => {
  const digits: i32 = http1Digits(n)
  const end: i32 = past(at, digits)
  let v: i32 = n
  for (let k: i32 = end; k > 0 && k > at && k <= toI32(out.length); k -= 1) {
    const digit: i32 = v % 10
    out[k - 1] = toU8(48 + digit)
    v = v / 10
  }
  return end
}

/** A copy of `pgDecimalLength`, std/net/postgres.ts: counted on the negative side, two digits a step. */
const pgLength = (value: i64): i32 => {
  let n: u32 = value < 0 ? 2 : 1
  let v: i64 = value < 0 ? value : -value
  while (v <= -100) {
    v = v / 100
    n += 2
  }
  return toI32(v <= -10 ? n + 1 : n)
}

/** A copy of `pgPutDecimal` as it was at 9f95a1da: two digits a step from a `u64`. */
const pgPut = (out: u8[], at: i32, value: i64, n: i32): i32 => {
  if (!(at >= 0 && at < 2147483620 && n >= 1 && n <= 20 && at + n <= toI32(out.length))) {
    return -1
  }
  const first: i32 = value < 0 ? at + 1 : at
  let m: u64 = value < 0 ? toU64(0) - toU64(value) : toU64(value)
  let j: i32 = at + n - 2
  while (m >= 100 && j >= first && j >= 0 && j < 2147483640 && j + 2 <= toI32(out.length)) {
    const pair: u32 = toU32(m % 100)
    const tens: u32 = pair / 10
    out[j] = toU8(48 + tens)
    out[j + 1] = toU8(48 + pair - tens * 10)
    m = m / 100
    j -= 2
  }
  const pair: u32 = toU32(m)
  if (pair >= 10 && j >= first && j >= 0 && j < 2147483640 && j + 2 <= toI32(out.length)) {
    const tens: u32 = pair / 10
    out[j] = toU8(48 + tens)
    out[j + 1] = toU8(48 + pair - tens * 10)
  } else {
    const last: i32 = j + 1
    if (last >= first && last >= 0 && last < toI32(out.length)) {
      out[last] = toU8(48 + pair)
    }
  }
  if (value < 0 && at < toI32(out.length)) {
    out[at] = toU8(45)
  }
  return at + n
}

/** A copy of `jsonWriterPutDigits` as std/json.ts had it at ba537505c, with no suffix and the cursor passed and returned: counted against powers of ten on `-|v|`. */
const jsonPut = (buf: u8[], at: i32, v: i32): i32 => {
  const negative: i32 = v < 0 ? v : -v
  let digits: i32 = 1
  let bound: i32 = -10
  while (digits < 10 && negative <= bound) {
    digits += 1
    if (digits < 10) {
      bound = bound * 10
    }
  }
  const sign: i32 = v < 0 ? 1 : 0
  let rest: i32 = v
  const width: i32 = sign + digits
  if (at < 0 || at > toI32(buf.length) - width) {
    return -1
  }
  if (sign === 1) {
    buf[at] = toU8(45)
  }
  for (let k: i32 = at + sign + digits - 1; k >= at + sign && k >= 0 && k < toI32(buf.length); k -= 1) {
    const digit: i32 = rest % 10
    buf[k] = toU8(48 + (digit < 0 ? -digit : digit))
    rest = (rest - digit) / 10
  }
  return at + width
}

/** The two digits of every value below 100, `"00"` to `"99"`, as bytes. */
const PAIRS: string =
  "00010203040506070809101112131415161718192021222324252627282930313233343536373839404142434445464748495051525354555657585960616263646566676869707172737475767778798081828384858687888990919293949596979899"

/** The candidate: `http1A`'s count, then two digits a step in `i32` from `PAIRS`. */
const pairs = (out: u8[], at: i32, n: i32): i32 => {
  const digits: i32 = http1Digits(n)
  let v: i32 = n
  let k: i32 = at + digits - 2
  while (v >= 100 && k >= at && k >= 0 && k + 1 < toI32(out.length)) {
    const pair: i32 = (v % 100) * 2
    out[k] = toU8(PAIRS.charCodeAt(pair))
    out[k + 1] = toU8(PAIRS.charCodeAt(pair + 1))
    v = v / 100
    k -= 2
  }
  if (v >= 10 && k >= at && k >= 0 && k + 1 < toI32(out.length)) {
    out[k] = toU8(PAIRS.charCodeAt(v * 2))
    out[k + 1] = toU8(PAIRS.charCodeAt(v * 2 + 1))
  } else if (k + 1 >= at && k + 1 >= 0 && k + 1 < toI32(out.length)) {
    out[k + 1] = toU8(48 + v)
  }
  return at + digits
}

/** `pgPut`'s twin, for the signed input's noise band. */
const pgPutTwin = (out: u8[], at: i32, value: i64, n: i32): i32 => {
  if (!(at >= 0 && at < 2147483620 && n >= 1 && n <= 20 && at + n <= toI32(out.length))) {
    return -1
  }
  const first: i32 = value < 0 ? at + 1 : at
  let m: u64 = value < 0 ? toU64(0) - toU64(value) : toU64(value)
  let j: i32 = at + n - 2
  while (m >= 100 && j >= first && j >= 0 && j < 2147483640 && j + 2 <= toI32(out.length)) {
    const pair: u32 = toU32(m % 100)
    const tens: u32 = pair / 10
    out[j] = toU8(48 + tens)
    out[j + 1] = toU8(48 + pair - tens * 10)
    m = m / 100
    j -= 2
  }
  const pair: u32 = toU32(m)
  if (pair >= 10 && j >= first && j >= 0 && j < 2147483640 && j + 2 <= toI32(out.length)) {
    const tens: u32 = pair / 10
    out[j] = toU8(48 + tens)
    out[j + 1] = toU8(48 + pair - tens * 10)
  } else {
    const last: i32 = j + 1
    if (last >= first && last >= 0 && last < toI32(out.length)) {
      out[last] = toU8(48 + pair)
    }
  }
  if (value < 0 && at < toI32(out.length)) {
    out[at] = toU8(45)
  }
  return at + n
}

/** A copy of `jsonWriterPutDigits64` as std/json.ts had it at ba537505c, with the cursor passed and returned: counted against powers of ten on `-|v|`. */
const json64 = (buf: u8[], at: i32, v: i64): i32 => {
  const ten: i64 = toI64(10)
  const negative: i64 = v < 0 ? v : -v
  let digits: i32 = 1
  let bound: i64 = -ten
  while (digits < 19 && negative <= bound) {
    digits += 1
    if (digits < 19) {
      bound = bound * ten
    }
  }
  const sign: i32 = v < 0 ? 1 : 0
  let rest: i64 = v
  const width: i32 = sign + digits
  if (at < 0 || at > toI32(buf.length) - width) {
    return -1
  }
  if (sign === 1) {
    buf[at] = toU8(45)
  }
  for (let k: i32 = at + width - 1; k >= at + sign && k >= 0 && k < toI32(buf.length); k -= 1) {
    const digit: i32 = toI32(rest % ten)
    buf[k] = toU8(48 + (digit < 0 ? -digit : digit))
    rest = rest / ten
  }
  return at + width
}

/** A copy of `jsonSpanEnd` as std/json.ts had it at 3dede2c9: `at + count` when it fits `length`, else -1. */
const spanEnd = (length: i32, at: i32, count: i32): i32 => {
  if (length < 0 || at < 0 || count < 0) {
    return -1
  }
  const room: i32 = length - at
  if (room < 0) {
    return -1
  }
  const gap: i32 = room - count
  return gap < 0 ? -1 : length - gap
}

/**
 * A copy of `jsonWriterPutDigits` as std/json.ts had it at 3dede2c9, the code
 * `putDecimalI32` replaced, with the cursor passed and returned: `|v|` as a
 * `u32` counted against powers of ten, then one digit a step from the last,
 * and `suffix`, when not negative, as one more digit after them.
 */
const jsonPrev = (buf: u8[], at: i32, v: i32, suffix: i32): i32 => {
  const ten: u32 = 10
  const one: u32 = 1
  let rest: u32 = v < 0 ? toU32(~v) + one : toU32(v)
  let digits: i32 = 1
  let bound: u32 = ten
  while (digits < 10 && rest >= bound) {
    digits += 1
    if (digits < 10) {
      bound = bound * ten
    }
  }
  const sign: integer<0, 1> = v < 0 ? 1 : 0
  const extra: integer<0, 1> = suffix >= 0 ? 1 : 0
  const cap: i32 = toI32(buf.length)
  const found: i32 = digits
  const count: integer<0, 10> = found >= 0 && found <= 10 ? found : 1
  const width: i32 = sign + count + extra
  const end: i32 = spanEnd(cap, at, width)
  if (at < 0 || at >= cap || end < 0) {
    return -1
  }
  if (sign === 1) {
    buf[at] = toU8(45)
  }
  let k: i32 = end - 1
  if (extra === 1 && k >= 0 && k < toI32(buf.length)) {
    buf[k] = toU8(toU32(48) + toU32(suffix))
    k -= 1
  }
  for (let left: i32 = digits; left > 0 && k >= 0 && k < toI32(buf.length); left -= 1) {
    const digit: u32 = rest % ten
    buf[k] = toU8(toU32(48) + digit)
    rest = (rest - digit) / ten
    k -= 1
  }
  return end
}

/** A copy of `jsonWriterPutDigits64` as std/json.ts had it at 3dede2c9, the code `putDecimalI64` replaced, with the cursor passed and returned. */
const json64Prev = (buf: u8[], at: i32, v: i64): i32 => {
  const ten: u64 = toU64(10)
  let rest: u64 = v < 0 ? toU64(~v) + toU64(1) : toU64(v)
  let digits: i32 = 1
  let bound: u64 = ten
  while (digits < 19 && rest >= bound) {
    digits += 1
    if (digits < 19) {
      bound = bound * ten
    }
  }
  const sign: integer<0, 1> = v < 0 ? 1 : 0
  const cap: i32 = toI32(buf.length)
  const found: i32 = digits
  const count: integer<0, 19> = found >= 0 && found <= 19 ? found : 1
  const width: i32 = sign + count
  const end: i32 = spanEnd(cap, at, width)
  if (at < 0 || at >= cap || end < 0) {
    return -1
  }
  if (sign === 1) {
    buf[at] = toU8(45)
  }
  let k: i32 = end - 1
  for (let left: i32 = digits; left > 0 && k >= 0 && k < toI32(buf.length); left -= 1) {
    const digit: u64 = rest % ten
    buf[k] = toU8(toU32(48) + toU32(digit))
    rest = (rest - digit) / ten
    k -= 1
  }
  return end
}

/** `JsonWriter.u32` past `i32`'s range as std/json.ts had it at 3dede2c9: all but the last digit through `jsonPrev`, the last as its suffix. */
const u32Prev = (buf: u8[], at: i32, v: u32): i32 => {
  const ten: u32 = 10
  const last: u32 = v % ten
  return jsonPrev(buf, at, toI32((v - last) / ten), toI32(last))
}

/** `u32Prev`'s twin, for the noise band. */
const u32PrevB = (buf: u8[], at: i32, v: u32): i32 => {
  const ten: u32 = 10
  const last: u32 = v % ten
  return jsonPrev(buf, at, toI32((v - last) / ten), toI32(last))
}

/** A copy of `http1ClientDigits`, std/net/http1-client-codec.ts. */
const clientDigits = (n: i64): i32 => {
  let digits: u32 = 1
  let v: i64 = n
  while (v >= toI64(10)) {
    v = v / toI64(10)
    digits = digits + toU32(1)
  }
  return toI32(digits)
}

/** A copy of `http1ClientPutDecimal` as it was at 9f95a1da: `i64`, one digit a step. */
const client = (out: u8[], at: i32, n: i64): i32 => {
  const digits: i32 = clientDigits(n)
  if (digits < 1 || digits > 19 || at < 0 || at > 2147483628) {
    return at
  }
  const end: i32 = at + digits
  let v: i64 = n
  for (let k: i32 = end - 1; k >= at && k >= 0 && k < toI32(out.length); k -= 1) {
    out[k] = toU8(toU32(toI32(v % toI64(10))) + toU32(48))
    v = v / toI64(10)
  }
  return end
}

/** Its twin, for the "length" input's noise band. */
const clientB = (out: u8[], at: i32, n: i64): i32 => {
  const digits: i32 = clientDigits(n)
  if (digits < 1 || digits > 19 || at < 0 || at > 2147483628) {
    return at
  }
  const end: i32 = at + digits
  let v: i64 = n
  for (let k: i32 = end - 1; k >= at && k >= 0 && k < toI32(out.length); k -= 1) {
    out[k] = toU8(toU32(toI32(v % toI64(10))) + toU32(48))
    v = v / toI64(10)
  }
  return end
}

/** A copy of `httpDecimalDigits`, std/net/http-compress.ts, which writes nothing: a count, one divide a digit. */
const compressDigits = (n: i32): i32 => {
  let digits: i32 = 1
  let rest: i32 = n
  while (rest >= 10 && digits < 10) {
    rest = rest / 10
    digits += 1
  }
  return digits
}

/** `http1A`'s write with `compressDigits` as the count. */
const compress = (out: u8[], at: i32, n: i32): i32 => {
  const digits: i32 = compressDigits(n)
  const end: i32 = past(at, digits)
  let v: i32 = n
  for (let k: i32 = end; k > 0 && k > at && k <= toI32(out.length); k -= 1) {
    const digit: i32 = v % 10
    out[k - 1] = toU8(48 + digit)
    v = v / 10
  }
  return end
}

/** The candidate for signed `i64`: `pgLength`'s count, then two digits a step in `u64` from `PAIRS`. */
const pairs64 = (out: u8[], at: i32, value: i64, n: i32): i32 => {
  if (!(at >= 0 && at < 2147483620 && n >= 1 && n <= 20 && at + n <= toI32(out.length))) {
    return -1
  }
  const first: i32 = value < 0 ? at + 1 : at
  let m: u64 = value < 0 ? toU64(0) - toU64(value) : toU64(value)
  let j: i32 = at + n - 2
  while (m >= 100 && j >= first && j >= 0 && j + 1 < toI32(out.length)) {
    const pair: i32 = toI32(m % 100) * 2
    out[j] = toU8(PAIRS.charCodeAt(pair))
    out[j + 1] = toU8(PAIRS.charCodeAt(pair + 1))
    m = m / 100
    j -= 2
  }
  const last: i32 = toI32(m)
  if (last >= 10 && j >= first && j >= 0 && j + 1 < toI32(out.length)) {
    out[j] = toU8(PAIRS.charCodeAt(last * 2))
    out[j + 1] = toU8(PAIRS.charCodeAt(last * 2 + 1))
  } else if (j + 1 >= first && j + 1 >= 0 && j + 1 < toI32(out.length)) {
    out[j + 1] = toU8(48 + last)
  }
  if (value < 0 && at < toI32(out.length)) {
    out[at] = toU8(45)
  }
  return at + n
}

/** Sorts `times` ascending, in place, by insertion: a side has `ROUNDS` of them. */
const sortTimes = (times: i64[]): void => {
  for (let i: i32 = 1; i < toI32(times.length); i += 1) {
    const t: i64 = times[i]
    let k: i32 = i
    while (k > 0 && times[k - 1] > t) {
      times[k] = times[k - 1]
      k -= 1
    }
    times[k] = t
  }
}

/** `ns` for one value of the `COUNT` a round writes, to a hundredth. */
const each = (ns: i64): f64 => Math.round((toF64(ns) / toF64(COUNT)) * 100.0) / 100.0

/**
 * Prints one line per side: its median round and that median's ratio to the
 * first side's, in the form `bench/wp68-run.mjs` reads for its noise warnings,
 * then the median, least and greatest in ns a value. Then whether every
 * checksum equals the first: answers 0 when they do and 1 otherwise.
 */
const reportRounds = (names: string[], times: i64[][], sums: i64[]): i32 => {
  let agree = true
  let first: f64 = 0.0
  for (let side = 0; side < names.length; side++) {
    const t: i64[] = times[side]
    sortTimes(t)
    const mid: f64 = toF64(t[ROUNDS / 2])
    if (side === 0) {
      first = mid
    }
    const ratio: f64 = Math.round((mid / first) * 1000.0) / 1000.0
    const spread: string = `${each(t[0])}-${each(t[ROUNDS - 1])}`
    console.log(
      `${names[side]}: ${mid / 1000.0} us, ${ratio}x of ${names[0]}, ${each(t[ROUNDS / 2])} ns a value (${spread}), checksum ${sums[side]}`
    )
    if (sums[side] !== sums[0]) {
      agree = false
    }
  }
  console.log(agree ? "checksums agree" : "checksums DIFFER")
  return agree ? 0 : 1
}

/** One empty list of times for each of `count` sides. */
const noTimes = (count: i32): i64[][] => {
  const times: i64[][] = []
  for (let side: i32 = 0; side < count; side += 1) {
    times.push([])
  }
  return times
}

/** The bytes `out[0 .. end)` folded, each weighted by its place in an eight-byte cycle. */
const fold = (out: u8[], end: i32): i64 => {
  let s: i64 = toI64(end)
  for (let i: i32 = 0; i < end && i < toI32(out.length); i += 1) {
    s += toI64(out[i]) * toI64((i & 7) + 1)
  }
  return s
}

/** The same fold over a `string`. */
const foldText = (text: string): i64 => {
  let s: i64 = toI64(text.length)
  for (let i: i32 = 0; i < toI32(text.length); i += 1) {
    s += toI64(text.charCodeAt(i)) * toI64((i & 7) + 1)
  }
  return s
}

/** A value of one to ten digits: `x` shifted right by 1 to 31 places, kept below 2^31. */
const drawn = (x: u32): i32 => toI32((x >> (toU32(1) + ((x >> 3) % 31))) & 2147483647)

/** A signed value of one to nineteen digits: 64 bits of `x` and `y` shifted right by 1 to 63 places, negated when `y` is odd. */
const drawnWide = (x: u32, y: u32): i64 => {
  const bits: u64 = (toU64(x) << toU64(32)) | toU64(y)
  const v: i64 = toI64(bits >> toU64(toU32(1) + ((y >> 3) % 63)))
  return (y & 1) === 1 ? -v : v
}

/**
 * Writes every value with byte side `side`; the end, or -1 when a writer
 * refused. The side is chosen once, outside the loop over the values.
 */
const writeAll = (out: u8[], values: i32[], side: i32): i32 => {
  let at: i32 = 0
  if (side === 0) {
    for (const v of values) {
      at = http1A(out, at, v)
    }
  } else if (side === 1) {
    for (const v of values) {
      at = http1B(out, at, v)
    }
  } else if (side === 2) {
    for (const v of values) {
      const wide: i64 = toI64(v)
      at = pgPut(out, at, wide, pgLength(wide))
      if (at < 0) {
        return -1
      }
    }
  } else if (side === 3) {
    for (const v of values) {
      at = jsonPut(out, at, v)
      if (at < 0) {
        return -1
      }
    }
  } else if (side === 4) {
    for (const v of values) {
      at = client(out, at, toI64(v))
    }
  } else if (side === 5) {
    for (const v of values) {
      at = compress(out, at, v)
    }
  } else if (side === 7) {
    for (const v of values) {
      at = jsonPrev(out, at, v, -1)
      if (at < 0) {
        return -1
      }
    }
  } else if (side === 8) {
    for (const v of values) {
      at = putDecimalI32(out, at, v)
      if (at < 0) {
        return -1
      }
    }
  } else if (side === 9) {
    for (const v of values) {
      at = putDecimalI64(out, at, toI64(v))
      if (at < 0) {
        return -1
      }
    }
  } else {
    for (const v of values) {
      at = pairs(out, at, v)
    }
  }
  return at
}

/** As `writeAll`, for the signed `i64` values. */
const writeWide = (out: u8[], values: i64[], side: i32): i32 => {
  let at: i32 = 0
  if (side === 0) {
    for (const v of values) {
      at = pgPut(out, at, v, pgLength(v))
      if (at < 0) {
        return -1
      }
    }
  } else if (side === 1) {
    for (const v of values) {
      at = pgPutTwin(out, at, v, pgLength(v))
      if (at < 0) {
        return -1
      }
    }
  } else if (side === 2) {
    for (const v of values) {
      at = json64(out, at, v)
      if (at < 0) {
        return -1
      }
    }
  } else if (side === 4) {
    for (const v of values) {
      at = json64Prev(out, at, v)
      if (at < 0) {
        return -1
      }
    }
  } else if (side === 5) {
    for (const v of values) {
      at = putDecimalI64(out, at, v)
      if (at < 0) {
        return -1
      }
    }
  } else {
    for (const v of values) {
      at = pairs64(out, at, v, pgLength(v))
      if (at < 0) {
        return -1
      }
    }
  }
  return at
}

/**
 * A non-negative `i32` input: every side, the template literal last. With
 * `status`, every value is three digits, 100 to 599, as a response's status
 * line writes it, and a round's changed value stays three digits; otherwise
 * the lengths are drawn from one digit to ten.
 */
const measureNarrow = (out: u8[], status: boolean): i32 => {
  console.log(
    status
      ? "status: i32 values of three digits, 100 to 599"
      : "non-negative: i32 values of one to ten digits"
  )
  const values: i32[] = []
  let x: u32 = 2463534242
  for (let i = 0; i < COUNT; i++) {
    x ^= x << 13
    x ^= x >> 17
    x ^= x << 5
    values.push(status ? 100 + toI32(x % 500) : drawn(x))
  }
  const names: string[] = [
    "http1A",
    "http1B",
    "pg",
    "json",
    "client",
    "compress",
    "pairs",
    "jsonPrev",
    "putI32",
    "putI64",
    "template",
  ]
  const times: i64[][] = noTimes(11)
  const sums: i64[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  for (let round = 0; round < ROUNDS; round++) {
    const at: i32 = (round * MOVE) % COUNT
    if (at < 0 || at >= values.length) {
      return 1
    }
    values[at] = status ? 100 + ((round * 37) % 500) : round * 1000003
    // Each round starts at a different side, so no side always runs first.
    for (let k = 0; k < 11; k++) {
      const side: i32 = (round + k) % 11
      if (side < 0 || side >= times.length || side >= sums.length) {
        return 1
      }
      let s: i64 = 0
      const t0 = monotonicNanos()
      if (side < 10) {
        const end: i32 = writeAll(out, values, side)
        times[side].push(monotonicNanos() - t0)
        s = fold(out, end)
      } else {
        const parts: string[] = []
        for (const v of values) {
          parts.push(`${v}`)
        }
        const joined = parts.join("")
        times[side].push(monotonicNanos() - t0)
        s = foldText(joined)
      }
      sums[side] = (sums[side] * 31 + s) % 1000000007
    }
  }
  return reportRounds(names, times, sums)
}

/** The signed `i64` input, with zero and the `i64` minimum in it. */
const measureWide = (out: u8[]): i32 => {
  console.log("signed: i64 values of one to nineteen digits, half negative, with 0 and the i64 minimum")
  const values: i64[] = []
  let x: u32 = 2463534242
  for (let i = 0; i < COUNT; i++) {
    x ^= x << 13
    x ^= x >> 17
    x ^= x << 5
    const hi: u32 = x
    x ^= x << 13
    x ^= x >> 17
    x ^= x << 5
    values.push(drawnWide(hi, x))
  }
  if (values.length < 2) {
    return 1
  }
  // -2^63, built from 2^62 by a shift and a negation.
  const half: i64 = toI64(1) << toI64(62)
  values[0] = -half - half
  values[1] = toI64(0)
  const names: string[] = ["pgA", "pgB", "json64", "pairs64", "json64Prev", "putI64"]
  const times: i64[][] = noTimes(6)
  const sums: i64[] = [0, 0, 0, 0, 0, 0]
  for (let round = 0; round < ROUNDS; round++) {
    const at: i32 = 2 + ((round * MOVE) % (COUNT - 2))
    if (at < 0 || at >= values.length) {
      return 1
    }
    values[at] = toI64(round * 1000003) * toI64(round % 2 === 0 ? 1000000007 : -1000000007)
    for (let k = 0; k < 6; k++) {
      const side: i32 = (round + k) % 6
      if (side < 0 || side >= times.length || side >= sums.length) {
        return 1
      }
      const t0 = monotonicNanos()
      const end: i32 = writeWide(out, values, side)
      times[side].push(monotonicNanos() - t0)
      const s: i64 = fold(out, end)
      sums[side] = (sums[side] * 31 + s) % 1000000007
    }
  }
  return reportRounds(names, times, sums)
}

/** As `writeAll`, for the non-negative `i64` values. */
const writeLength = (out: u8[], values: i64[], side: i32): i32 => {
  let at: i32 = 0
  if (side === 0) {
    for (const v of values) {
      at = client(out, at, v)
    }
  } else if (side === 1) {
    for (const v of values) {
      at = clientB(out, at, v)
    }
  } else {
    for (const v of values) {
      at = putDecimalI64(out, at, v)
      if (at < 0) {
        return -1
      }
    }
  }
  return at
}

/** The non-negative `i64` input, with zero and the `i64` maximum in it. */
const measureLength = (out: u8[]): i32 => {
  console.log("length: i64 values of one to nineteen digits, none negative, with 0 and the i64 maximum")
  const values: i64[] = []
  let x: u32 = 2463534242
  for (let i = 0; i < COUNT; i++) {
    x ^= x << 13
    x ^= x >> 17
    x ^= x << 5
    const hi: u32 = x
    x ^= x << 13
    x ^= x >> 17
    x ^= x << 5
    values.push(drawnWide(hi, x & 4294967294))
  }
  const half: i64 = toI64(1) << toI64(62)
  values[0] = half - toI64(1) + half
  values[1] = toI64(0)
  const names: string[] = ["client", "clientB", "putI64"]
  const times: i64[][] = noTimes(3)
  const sums: i64[] = [0, 0, 0]
  for (let round = 0; round < ROUNDS; round++) {
    values[2 + ((round * MOVE) % (COUNT - 2))] = toI64(round * 1000003) * toI64(1000000007)
    for (let k = 0; k < 3; k++) {
      const side: i32 = (round + k) % 3
      const t0 = monotonicNanos()
      const end: i32 = writeLength(out, values, side)
      times[side].push(monotonicNanos() - t0)
      sums[side] = (sums[side] * 31 + fold(out, end)) % 1000000007
    }
  }
  return reportRounds(names, times, sums)
}

/** As `writeAll`, for the `u32` values past `i32`'s range. */
const writeU32 = (out: u8[], values: u32[], side: i32): i32 => {
  let at: i32 = 0
  if (side === 0) {
    for (const v of values) {
      at = u32Prev(out, at, v)
      if (at < 0) {
        return -1
      }
    }
  } else if (side === 1) {
    for (const v of values) {
      at = u32PrevB(out, at, v)
      if (at < 0) {
        return -1
      }
    }
  } else {
    for (const v of values) {
      at = putDecimalI64(out, at, toI64(v))
      if (at < 0) {
        return -1
      }
    }
  }
  return at
}

/** The `u32` input past `i32`'s range, 2^31 to 2^32 - 1, every value ten digits. */
const measureU32 = (out: u8[]): i32 => {
  console.log("u32 past i32: u32 values from 2147483648 to 4294967295")
  const top: u32 = 2147483648
  const values: u32[] = []
  let x: u32 = 2463534242
  for (let i = 0; i < COUNT; i++) {
    x ^= x << 13
    x ^= x >> 17
    x ^= x << 5
    values.push(top | x)
  }
  const names: string[] = ["u32Prev", "u32PrevB", "u32Put"]
  const times: i64[][] = noTimes(3)
  const sums: i64[] = [0, 0, 0]
  for (let round = 0; round < ROUNDS; round++) {
    const at: i32 = (round * MOVE) % COUNT
    if (at < 0 || at >= values.length) {
      return 1
    }
    values[at] = top | toU32(round * 1000003)
    for (let k = 0; k < 3; k++) {
      const side: i32 = (round + k) % 3
      if (side < 0 || side >= times.length || side >= sums.length) {
        return 1
      }
      const t0 = monotonicNanos()
      const end: i32 = writeU32(out, values, side)
      times[side].push(monotonicNanos() - t0)
      const s: i64 = fold(out, end)
      sums[side] = (sums[side] * 31 + s) % 1000000007
    }
  }
  return reportRounds(names, times, sums)
}

export const main = (): i32 => {
  const out = new Array<u8>(ROOM)
  const narrow = measureNarrow(out, false)
  const status = measureNarrow(out, true)
  const wide = measureWide(out)
  const lengths = measureLength(out)
  const unsigned = measureU32(out)
  return narrow + status + wide + lengths + unsigned
}
