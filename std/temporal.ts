/**
 * `nish/temporal` — dates, times, instants and durations in the ISO 8601
 * calendar, under the names and the rules of TC39's `Temporal`
 * (`docs/wp64-temporal.md`).
 *
 *     import { PlainDate, durationOf, plainDateFrom } from "nish/temporal";
 *
 *     const run = (): Result<void, string> => {
 *       const due: PlainDate = plainDateFrom("2024-01-31").orReturn();
 *       const next: PlainDate = due.add(durationOf(0, 1).orReturn()).orReturn(); // 2024-02-29
 *       console.log(next.toString());
 *       console.log(due.until(next).orReturn().toString());                     // P29D
 *       return Ok();
 *     };
 *
 *     export const main = (): i32 => (run().ok ? 0 : 1);
 *
 * **Eight types, each immutable.** `PlainDate`, `PlainTime` and `PlainDateTime`
 * are wall-clock values with no time zone, and `PlainYearMonth` and
 * `PlainMonthDay` are a date with its day or its year left out (`2024-01`,
 * `12-25`); `Instant` is an exact point on the
 * UTC timeline; `ZonedDateTime` is an instant in a time zone (`UTC`, a fixed
 * offset, or an IANA zone read from `$TZDIR`, else `/usr/share/zoneinfo`, or
 * compiled in by `--embed-tzdata`);
 * `Duration` is ten signed fields, `years` to `nanoseconds`.
 * Every method answers a new value. A field reads as Temporal's getter of the
 * same name does (`d.year`, `d.dayOfWeek`, `t.nanosecond`), and the string
 * forms are Temporal's byte for byte. `toLocaleString()` answers what
 * `toString()` does: this module formats for no locale.
 *
 * **What is Temporal's and what is this module's.** A class here is the
 * Temporal class of the same name, and `plainDateFrom(s)` is
 * `Temporal.PlainDate.from(s)`, `plainDateCompare(a, b)` is
 * `Temporal.PlainDate.compare(a, b)`, and so on for each type: Nish has no
 * `static` members, so the class's statics are free functions named after it.
 * The arithmetic follows the specification's: `add` constrains a day past the
 * end of the month (`2024-01-31` plus a month is `2024-02-29`), `until` and
 * `since` answer the largest unit Temporal's default does (days for a date or a
 * date-time, hours for a time, seconds for an instant), and a string Temporal
 * refuses with a `RangeError` is an `Err` here whose text starts
 * `RangeError:`, and so is every other call that can fail. The `...OrNull` functions are this module's own: the same
 * parse, answering `null` instead.
 *
 * **Option bags** are classes whose fields all have defaults, so a literal names
 * only the ones it changes: `until` and `since` take a `DifferenceOptions`
 * (`{ largestUnit: "year", roundingMode: "halfExpand" }`), `round` a
 * `RoundOptions`, `Duration.total` a `TotalOptions`, and `with` a
 * `PlainDateLike`, `PlainTimeLike` or `PlainDateTimeLike` with an
 * `AssignOptions` (`{ overflow: "reject" }`). A unit, mode or increment
 * Temporal refuses answers `Err` with its `RangeError` text.
 *
 * **What is not here yet** (`docs/wp64-temporal.md` §6): `with` on a
 * `PlainYearMonth` or `PlainMonthDay`, the `ZonedDateTime` bags
 * (`{ disambiguation: "reject" }`, its `with`), `relativeTo` for a
 * `Duration`'s calendar units, calendars other than `iso8601`, locale-aware
 * formatting, and `epochNanoseconds`, which is a `bigint` in JavaScript. An
 * `Instant` is any nanosecond in Temporal's range of ±10^8 days from 1970,
 * held as `i64` seconds and `i32` nanoseconds; `epochNanosecondsI64` answers
 * its nanoseconds as one `i64` (a `bigint` to a JavaScript host) for
 * 1677-09-21 to 2262-04-11, the range an `i64` holds, and answers `Err` with the
 * `RangeError` text outside it. A `Duration`'s fields are `i64`, which is narrower
 * than Temporal's for microseconds and nanoseconds alone.
 *
 * **Private helpers carry the module's name** because they share the
 * importing program's flat symbol namespace (`docs/wp26-stdlib.md` §3e).
 */

import { TzifZone } from "nish/temporal-tzif"
import { TzdataFound, tzdataFind, tzdataMissNote } from "nish/temporal-tzdata"
import {
  addWrapping,
  asU8x16,
  mulWrapping,
  shr,
  shuffle,
  splatU16x8,
  store,
  subWrapping,
  u8x16,
  u16x8,
} from "nish:simd"

/** Nanoseconds in a second. */
const TEMPORAL_NS_PER_SECOND: i64 = 1000000000

/** Seconds in a day; a day is 24 hours in every type here but ZonedDateTime. */
const TEMPORAL_SECONDS_PER_DAY: i64 = 86400

/** Nanoseconds in a day. */
const TEMPORAL_NS_PER_DAY: i64 = 86400000000000

/** The epoch day of +275760-09-13, the last date Temporal can represent. */
const TEMPORAL_MAX_EPOCH_DAY: i64 = 100000000

/** The last instant Temporal represents, in epoch seconds: the start of `TEMPORAL_MAX_EPOCH_DAY`. */
const TEMPORAL_MAX_EPOCH_SECOND: i64 = 8640000000000

/** The negation of `TEMPORAL_MAX_EPOCH_SECOND`. */
const TEMPORAL_MIN_EPOCH_SECOND: i64 = -8640000000000

/** The epoch day of -271821-04-19, the first date Temporal can represent. */
const TEMPORAL_MIN_EPOCH_DAY: i64 = -100000001

/** The largest magnitude of a duration's normalized seconds: 2^53 - 1. */
const TEMPORAL_MAX_DURATION_SECONDS: i64 = 9007199254740991

/** The negation of `TEMPORAL_MAX_DURATION_SECONDS`. */
const TEMPORAL_MIN_DURATION_SECONDS: i64 = -9007199254740991

/** The bound on `years`, `months` and `weeks`: 2^32, exclusive. */
const TEMPORAL_MAX_CALENDAR_FIELD: i64 = 4294967296

/** The negation of `TEMPORAL_MAX_CALENDAR_FIELD`, the bound below. */
const TEMPORAL_MIN_CALENDAR_FIELD: i64 = -4294967296

/** The units, smallest first, so that "larger" is `>`. */
const TEMPORAL_UNIT_NANOSECOND: i32 = 0
const TEMPORAL_UNIT_MICROSECOND: i32 = 1
const TEMPORAL_UNIT_MILLISECOND: i32 = 2
const TEMPORAL_UNIT_SECOND: i32 = 3
const TEMPORAL_UNIT_MINUTE: i32 = 4
const TEMPORAL_UNIT_HOUR: i32 = 5
const TEMPORAL_UNIT_DAY: i32 = 6
const TEMPORAL_UNIT_WEEK: i32 = 7
const TEMPORAL_UNIT_MONTH: i32 = 8
const TEMPORAL_UNIT_YEAR: i32 = 9

// ---------------------------------------------------------------------------
// Integer helpers. Every divisor in this file is a positive constant, so an
// `i64` division truncates under Node exactly as the native `sdiv` does, and
// the floor helpers below build on that truncation.
// ---------------------------------------------------------------------------

/** The error every checked sum gives where its result leaves the i64 range. */
const TEMPORAL_RANGE_ERROR: string = "RangeError: the arithmetic leaves the integer range"

/** `what` as Temporal's `RangeError` names it: the text of every `Err` this file gives. */
const temporalRangeText = (what: string): string => `RangeError: ${what}`

// The checked sums. Each splits its operands into a high and a low 32-bit
// half and sums the halves, which never overflow: the result fits the i64
// range exactly when the high half's sum fits an `i32`, and is that half
// shifted back over the low one. Past the i64 range JavaScript's Temporal
// throws a `RangeError` long before, so these give one too.
//
// A `Result` is an allocation, so the sums the arithmetic runs on every call
// (`temporalPlus`, `temporalMinus`, `temporalTimes`) answer a plain `i64`
// instead: `TEMPORAL_OVERFLOW` where the result leaves the range, and again
// wherever an operand is `TEMPORAL_OVERFLOW`, so a chain of them is tested
// once, where it ends. `temporalAdd`, `temporalSub` and `temporalMul` are
// the same sums as a `Result`.

/**
 * What `temporalPlus`, `temporalMinus` and `temporalTimes` answer where the
 * result leaves the i64 range: the least `i64`. No Temporal value comes near
 * it, so a sum that lands on it exactly is refused too.
 */
const TEMPORAL_OVERFLOW: i64 = -2147483648 * 4294967296

/**
 * The `i64` whose bits from 32 up are `high` and whose low 32 bits are those
 * of `low`, or `TEMPORAL_OVERFLOW` where `high` does not fit an `i32`.
 */
const temporalJoin = (high: i64, low: i64): i64 => {
  const h: i32 = toI32(high)
  if (toI64(h) !== high) {
    return TEMPORAL_OVERFLOW
  }
  return (toI64(h) << 32) | (low & 4294967295)
}

/** `x`, or a `RangeError` where it is `TEMPORAL_OVERFLOW`. */
const temporalChecked = (x: i64): Result<i64, string> => {
  if (x === TEMPORAL_OVERFLOW) {
    return Err(TEMPORAL_RANGE_ERROR)
  }
  return Ok(x)
}

/** `a + b`, or `TEMPORAL_OVERFLOW` where it leaves the i64 range or an operand is that. */
const temporalPlus = (a: i64, b: i64): i64 => {
  // Operands under 2^62 in magnitude, a shift left and back leaving them as
  // they are, sum without overflow and above the least `i64`; the halves are
  // the path for the rest, `TEMPORAL_OVERFLOW` among them.
  if ((a << 1) >> 1 === a && (b << 1) >> 1 === b) {
    return ((a << 1) >> 1) + ((b << 1) >> 1)
  }
  if (a === TEMPORAL_OVERFLOW || b === TEMPORAL_OVERFLOW) {
    return TEMPORAL_OVERFLOW
  }
  const low: i64 = (a & 4294967295) + (b & 4294967295)
  const high: i64 = (a >> 32) + (b >> 32) + (low >> 32)
  return temporalJoin(high, low)
}

/** `a - b`, or `TEMPORAL_OVERFLOW` where it leaves the i64 range or an operand is that. */
const temporalMinus = (a: i64, b: i64): i64 => {
  if ((a << 1) >> 1 === a && (b << 1) >> 1 === b) {
    return ((a << 1) >> 1) - ((b << 1) >> 1)
  }
  if (a === TEMPORAL_OVERFLOW || b === TEMPORAL_OVERFLOW) {
    return TEMPORAL_OVERFLOW
  }
  // The low halves' difference is in (-2^32, 2^32): its shift is the borrow.
  const low: i64 = (a & 4294967295) - (b & 4294967295)
  const high: i64 = (a >> 32) - (b >> 32) + (low >> 32)
  return temporalJoin(high, low)
}

/**
 * `a * k` for a factor `k` from 1 to 2^20, or `TEMPORAL_OVERFLOW` where it
 * leaves the i64 range or `a` is that.
 */
const temporalTimes = (a: i64, k: integer<1, 1048576>): i64 => {
  // An `a` that fits an `i32` multiplies directly: the product is under 2^51.
  const small: i32 = toI32(a)
  if (toI64(small) === a) {
    return toI64(small) * toI64(k)
  }
  if (a === TEMPORAL_OVERFLOW) {
    return TEMPORAL_OVERFLOW
  }
  // The low half goes in two 16-bit pieces, so every product and sum below
  // stays under 2^53: `mid` is the low half's product over 2^16.
  const k64: i64 = toI64(k)
  const bottom: i64 = (a & 65535) * k64
  const mid: i64 = ((a >> 16) & 65535) * k64 + (bottom >> 16)
  const high: i64 = (a >> 32) * k64 + (mid >> 16)
  return temporalJoin(high, ((mid & 65535) << 16) | (bottom & 65535))
}

/** `a + b`, or a `RangeError` where it leaves the i64 range. */
const temporalAdd = (a: i64, b: i64): Result<i64, string> => temporalChecked(temporalPlus(a, b))

/** `a - b`, or a `RangeError` where it leaves the i64 range. */
const temporalSub = (a: i64, b: i64): Result<i64, string> => temporalChecked(temporalMinus(a, b))

/**
 * A `Duration` field negated. The `Duration` factories refuse the least `i64`
 * in every field (its bounds, or for microseconds and nanoseconds, a test of
 * its own), so the negation's high half always fits an `i32` and is kept whole.
 */
const temporalNegField = (x: i64): i64 => {
  if ((x << 1) >> 1 === x) {
    return toI64(0) - ((x << 1) >> 1)
  }
  const low: i64 = toI64(0) - (x & 4294967295)
  const high: i64 = toI64(0) - (x >> 32) + (low >> 32)
  return (toI64(toI32(high)) << 32) | (low & 4294967295)
}

/** The magnitude of a `Duration` field `x` whose sign is negative when `negative`. */
const temporalMagnitude = (x: i64, negative: boolean): i64 => (negative ? temporalNegField(x) : x)

/** `x` negated when `negative`, or `TEMPORAL_OVERFLOW` where that leaves the i64 range. */
const temporalSigned = (x: i64, negative: boolean): i64 => (negative ? temporalMinus(0, x) : x)

/** `a * k` for a factor `k` from 1 to 2^20, or a `RangeError` where it leaves the i64 range. */
const temporalMul = (a: i64, k: integer<1, 1048576>): Result<i64, string> =>
  temporalChecked(temporalTimes(a, k))

// The divisions. Every divisor here is a constant from 2 to a day's
// nanoseconds, or a rounding increment `temporalIncrement` has bounded to that
// range, so the test that opens each is never true and its `0` is never the
// answer; it is what lets the compiler prove the quotient and the remainder
// cannot overflow.

/** The largest divisor any caller passes: the nanoseconds in a day. */
const TEMPORAL_MAX_DIVISOR: i64 = 86400000000000

/** `a / b` rounded toward negative infinity, for `2 <= b <= TEMPORAL_MAX_DIVISOR`. */
const temporalFloorDiv = (a: i64, b: i64): i64 => {
  if (b < 2 || b > TEMPORAL_MAX_DIVISOR) {
    return 0
  }
  const q: i64 = a / b
  // A divisor of at least 2 leaves the quotient above the least i64.
  return a % b < 0 ? q - 1 : q
}

/** `a` modulo `b` in `[0, b)`, for `2 <= b <= TEMPORAL_MAX_DIVISOR`. */
const temporalFloorMod = (a: i64, b: i64): i64 => {
  if (b < 2 || b > TEMPORAL_MAX_DIVISOR) {
    return 0
  }
  const r: i64 = a % b
  return r < 0 ? r + b : r
}

/**
 * `a` modulo `b` in `[0, b)`, for `2 <= b <= 10^9`: `temporalFloorMod` with
 * a remainder that `i32` holds, so the sums built on it need no check.
 */
const temporalModSmall = (a: i64, b: integer<2, 1000000000>): integer<0, 999999999> => {
  // The remainder is in `[0, b)`, so the truncation is exact and the test always true.
  const r: i32 = toI32(temporalFloorMod(a, toI64(b)))
  return r >= 0 && r <= 999999999 ? r : 0
}

/** `a / b` rounded toward zero, for `2 <= b <= TEMPORAL_MAX_DIVISOR`. */
const temporalTruncDiv = (a: i64, b: i64): i64 => {
  if (b < 2 || b > TEMPORAL_MAX_DIVISOR) {
    return 0
  }
  return a / b
}

/** -1, 0 or 1 as `a` is below, equal to or above `b`, with no subtraction to overflow. */
const temporalOrder = (a: i64, b: i64): i32 => {
  if (a < b) {
    return -1
  }
  return a > b ? 1 : 0
}

/** -1, 0 or 1 as `a` is negative, zero or positive. */
const temporalSign = (a: i64): i32 => {
  if (a < 0) {
    return -1
  }
  return a > 0 ? 1 : 0
}

// The writers. Every `toString` fills one byte buffer and makes one string of
// it, rather than joining a template's parts: each `${n}` and each join is an
// allocation and a copy, and they were a fifth of the time `toString` took.
// Each writer puts its text at `at` and answers the index just past it.

/** The most bytes any `toString` here writes: a `Duration` of ten 19-digit fields. */
const TEMPORAL_TEXT_MAX: i32 = 256

/**
 * The text of `out` up to `end`, the index the last writer answered. Each
 * `toString` sizes `out` at `TEMPORAL_TEXT_MAX`, which holds its longest text,
 * so `end` stays inside `out` and the guard always holds; it is written out
 * because the prover does not carry a writer's answer back to its caller
 * (#2208), and it replaces the bounds check the slice would keep.
 */
const temporalText = (out: u8[], end: i32): string =>
  end >= 0 && end <= toI32(out.length) ? String.fromBytes(out, 0, end) : ""

/** Write the ASCII byte `c` at `at`. */
const temporalPutByte = (out: u8[], at: i32, c: i32): i32 => {
  if (at < 0 || at >= toI32(out.length)) {
    return at
  }
  out[at] = toU8(c)
  return at + 1
}

/** Write `n`, which is not negative, in decimal; when the digits would run past `out`, none are written. */
const temporalPutNumber = (out: u8[], at: i32, n: i64): i32 => {
  let count: i32 = 1
  let rest: i64 = n
  // An i64 has at most nineteen digits.
  while (rest >= 10 && count < 19) {
    rest = rest / 10
    count = count + 1
  }
  // Two `i32`s summed in `i64` cannot overflow.
  const end: i64 = toI64(at) + toI64(count)
  let v: i64 = n
  for (let k: i32 = toI32(toI64(at) + toI64(count) - 1); k >= at && k >= 0 && k < toI32(out.length); k--) {
    out[k] = toU8(48) + toU8(v % 10)
    v = v / 10
  }
  return toI32(end)
}

// The fixed-width writers: a date or a time is always the same digits, so
// they are written two at a time, with one bounds test that covers both, and
// no count of digits first. `n / 10` of an `i32` is a multiply and a shift,
// and each digit is a `u8` sum, which wraps rather than checks.

/** Write `n`, 0 to 99, as two digits. */
const temporalPut2 = (out: u8[], at: i32, n: i32): i32 => {
  if (at < 0 || at > toI32(out.length) - 2) {
    return at
  }
  const u: u32 = toU32(n)
  const tens: u32 = u / 10
  out[at] = toU8(48 + tens)
  out[at + 1] = toU8(48 + u - tens * 10)
  return at + 2
}

/** Write `n`, 0 to 9999, as four digits. */
const temporalPut4 = (out: u8[], at: i32, n: i32): i32 => {
  const u: u32 = toU32(n)
  const high: u32 = u / 100
  return temporalPut2(out, temporalPut2(out, at, toI32(high)), toI32(u - high * 100))
}

/** Write a year as Temporal does: four digits for 0 to 9999, otherwise a sign and six digits. */
const temporalPutYear = (out: u8[], at: i32, year: i32): i32 => {
  if (year >= 0 && year <= 9999) {
    return temporalPut4(out, at, year)
  }
  // The negation wraps in `u32`, so it holds even for the least `i32`.
  const magnitude: u32 = year < 0 ? toU32(0) - toU32(year) : toU32(year)
  const signed: i32 = temporalPutByte(out, at, year < 0 ? 45 : 43)
  return temporalPut4(out, temporalPut2(out, signed, toI32(magnitude / 10000)), toI32(magnitude % 10000))
}

/**
 * Write `YYYY-MM-DD` for a year from 0 to 9999 in one vector store: the four
 * two-digit groups are lanes of a `u16x8`, each lane's tens are
 * `(v * 103) >> 10` (exact below 100), one shuffle interleaves the tens and
 * ones bytes with a zero byte where each `-` goes, and adding a template of
 * `0` and `-` makes the text. `out` must have 16 bytes from `at`; the store's
 * test is never false for a caller here.
 */
const temporalPutDate4 = (out: u8[], at: i32, year: i32, month: i32, day: i32): i32 => {
  const v: u16x8 = u16x8(
    toU16(year / 100),
    toU16(year % 100),
    toU16(month),
    toU16(day),
    toU16(0),
    toU16(0),
    toU16(0),
    toU16(0)
  )
  const tens: u16x8 = shr(mulWrapping(v, splatU16x8(toU16(103))), 10)
  const ones: u16x8 = subWrapping(v, mulWrapping(tens, splatU16x8(toU16(10))))
  // Byte 2k of a little-endian u16x8 is lane k's low byte; 8 is lane 4, a zero.
  const digits: u8x16 = shuffle(
    asU8x16(tens),
    asU8x16(ones),
    0,
    16,
    2,
    18,
    8,
    4,
    20,
    8,
    6,
    22,
    8,
    8,
    8,
    8,
    8,
    8
  )
  const template: u8x16 = u8x16(
    toU8(48),
    toU8(48),
    toU8(48),
    toU8(48),
    toU8(45),
    toU8(48),
    toU8(48),
    toU8(45),
    toU8(48),
    toU8(48),
    toU8(0),
    toU8(0),
    toU8(0),
    toU8(0),
    toU8(0),
    toU8(0)
  )
  // The text is built before the test: a call between the test and the store
  // would leave the prover without the test's bound.
  const text: u8x16 = addWrapping(digits, template)
  if (at >= 0 && at <= toI32(out.length) - 16) {
    store(text, out, at)
    return at + 10
  }
  return at
}

/**
 * Write `YYYY-MM-DDTHH:MM:SS` for a year from 0 to 9999 in two vector stores,
 * as `temporalPutDate4` writes a date: seven two-digit groups in one `u16x8`,
 * the first sixteen bytes of text from one shuffle and the last three from a
 * second. `out` must have 32 bytes from `at`; the bytes past the nineteenth
 * are zeros for the caller to write over. The test that opens it is never
 * true for a caller here, whose buffer is `TEMPORAL_TEXT_MAX` bytes.
 */
const temporalPutDateTime4 = (
  out: u8[],
  at: i32,
  year: i32,
  month: i32,
  day: i32,
  hour: i32,
  minute: i32,
  second: i32
): i32 => {
  const v: u16x8 = u16x8(
    toU16(year / 100),
    toU16(year % 100),
    toU16(month),
    toU16(day),
    toU16(hour),
    toU16(minute),
    toU16(second),
    toU16(0)
  )
  const tens: u16x8 = shr(mulWrapping(v, splatU16x8(toU16(103))), 10)
  const ones: u16x8 = subWrapping(v, mulWrapping(tens, splatU16x8(toU16(10))))
  const t: u8x16 = asU8x16(tens)
  const o: u8x16 = asU8x16(ones)
  // Byte 14 is lane 7's tens, a zero, where each separator goes.
  const head: u8x16 = shuffle(t, o, 0, 16, 2, 18, 14, 4, 20, 14, 6, 22, 14, 8, 24, 14, 10, 26)
  const tail: u8x16 = shuffle(t, o, 14, 12, 28, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14)
  const headText: u8x16 = u8x16(
    toU8(48),
    toU8(48),
    toU8(48),
    toU8(48),
    toU8(45),
    toU8(48),
    toU8(48),
    toU8(45),
    toU8(48),
    toU8(48),
    toU8(84),
    toU8(48),
    toU8(48),
    toU8(58),
    toU8(48),
    toU8(48)
  )
  const tailText: u8x16 = u8x16(
    toU8(58),
    toU8(48),
    toU8(48),
    toU8(0),
    toU8(0),
    toU8(0),
    toU8(0),
    toU8(0),
    toU8(0),
    toU8(0),
    toU8(0),
    toU8(0),
    toU8(0),
    toU8(0),
    toU8(0),
    toU8(0)
  )
  if (at < 0 || at > toI32(out.length) - 32) {
    return at
  }
  store(addWrapping(head, headText), out, at)
  store(addWrapping(tail, tailText), out, at + 16)
  return at + 19
}

/** Write `YYYY-MM-DD`. */
const temporalPutDate = (out: u8[], at: i32, year: i32, month: i32, day: i32): i32 => {
  let i: i32 = temporalPutYear(out, at, year)
  i = temporalPut2(out, temporalPutByte(out, i, 45), month)
  return temporalPut2(out, temporalPutByte(out, i, 45), day)
}

/**
 * Write `ns` nanoseconds of a second as Temporal's automatic precision does:
 * nothing for zero, otherwise a `.` and up to nine digits with the trailing
 * zeros dropped. All nine are written and the end then moved back over the
 * zeros, which the last two groups of four digits count: the low group's
 * zeros, or four and the middle group's, or eight.
 */
const temporalPutFraction = (out: u8[], at: i32, ns: i32): i32 => {
  if (ns === 0) {
    return at
  }
  const rest: i32 = ns % 100000000
  const middle: i32 = toI32(rest / 10000)
  const low: i32 = rest % 10000
  const end: i32 = temporalPut4(
    out,
    temporalPut4(out, temporalPutByte(out, temporalPutByte(out, at, 46), 48 + toI32(ns / 100000000)), middle),
    low
  )
  // With both groups zero the eight zeros are all, and `1` drops no more.
  // Each step takes a constant from an `i32` widened to `i64`, which cannot overflow.
  let group: i32 = low
  let past: i32 = end
  if (low === 0) {
    group = middle !== 0 ? middle : 1
    past = middle !== 0 ? toI32(toI64(end) - 4) : toI32(toI64(end) - 8)
  }
  if (group % 10 !== 0) {
    return past
  }
  if (group % 100 !== 0) {
    return toI32(toI64(past) - 1)
  }
  return group % 1000 !== 0 ? toI32(toI64(past) - 2) : toI32(toI64(past) - 3)
}

/** Write `HH:MM:SS` and the fraction of the second. */
const temporalPutTime = (out: u8[], at: i32, hour: i32, minute: i32, second: i32, sub: i32): i32 => {
  let i: i32 = temporalPut2(out, at, hour)
  i = temporalPut2(out, temporalPutByte(out, i, 58), minute)
  i = temporalPut2(out, temporalPutByte(out, i, 58), second)
  return temporalPutFraction(out, i, sub)
}

/** Write the time of day `ns` nanoseconds after midnight. */
const temporalPutNanoOfDay = (out: u8[], at: i32, ns: i64): i32 => {
  const secs: i32 = toI32(ns / TEMPORAL_NS_PER_SECOND)
  const minutes: i32 = toI32(secs / 60)
  return temporalPutTime(
    out,
    at,
    toI32(minutes / 60),
    minutes % 60,
    secs % 60,
    toI32(ns % TEMPORAL_NS_PER_SECOND)
  )
}

/** Write `n` and the designator `c`, as a duration field is written. */
const temporalPutField = (out: u8[], at: i32, n: i64, c: i32): i32 =>
  temporalPutByte(out, temporalPutNumber(out, at, n), c)

// ---------------------------------------------------------------------------
// The proleptic Gregorian calendar (Hinnant, "chrono-Compatible Low-Level Date
// Algorithms": days_from_civil and civil_from_days over 400-year eras).
// ---------------------------------------------------------------------------

/** Whether `year` is a leap year of the proleptic Gregorian calendar. */
const temporalIsLeapYear = (year: i64): boolean => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)

/** The days in `month` (1 to 12) of `year`. */
const temporalDaysInMonth = (year: i64, month: i32): i32 =>
  temporalMonthLength(month, month === 2 && temporalIsLeapYear(year))

/** The days in `month` (1 to 12) of a year that is a leap year when `leap`. */
const temporalMonthLength = (month: i32, leap: boolean): i32 => {
  if (month === 2) {
    return leap ? 29 : 28
  }
  if (month === 4 || month === 6 || month === 9 || month === 11) {
    return 30
  }
  return 31
}

/** The days of a common year before the first of each month. */
const TEMPORAL_DAYS_BEFORE_MONTH: readonly i32[] = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]

/** The month as Temporal codes it, `M01` to `M12`, without building a string. */
const temporalMonthCode = (month: i32): string => {
  switch (month) {
    case 1:
      return "M01"
    case 2:
      return "M02"
    case 3:
      return "M03"
    case 4:
      return "M04"
    case 5:
      return "M05"
    case 6:
      return "M06"
    case 7:
      return "M07"
    case 8:
      return "M08"
    case 9:
      return "M09"
    case 10:
      return "M10"
    case 11:
      return "M11"
    default:
      return "M12"
  }
}

/** Whether `year` is inside Temporal's range of -271821 to 275760. */
const temporalYearInRange = (year: i32): boolean => year >= -271821 && year <= 275760

/**
 * The days from 1970-01-01 to the given date, negative before it. Every
 * caller has checked the date, its year with `temporalYearInRange` or a
 * four-digit read, so the test is never true for one here; it is
 * what bounds each term below. The years count from 1 March of the year
 * 400,000 years before 0, a whole number of 400-year eras, so every term is
 * nonnegative and the divisions need no floor.
 */
const temporalEpochDay = (year: i32, month: i32, day: i32): Result<i64, string> => {
  const epochDay: i64 = temporalEpochDayOf(year, month, day)
  if (epochDay === TEMPORAL_OVERFLOW) {
    return Err(temporalRangeText("PlainDate: the fields are not a date"))
  }
  return Ok(epochDay)
}

/** `temporalEpochDay` without the `Result`: `TEMPORAL_OVERFLOW` for fields that are not a date. */
const temporalEpochDayOf = (year: i32, month: i32, day: i32): i64 => {
  const shifted: i64 = toI64(year) + 399999
  if (shifted < 0 || shifted > 799999 || month < 1 || month > 12 || day < 1 || day > 31) {
    return TEMPORAL_OVERFLOW
  }
  const m9: i64 = toI64(month) + 9
  const y: i64 = shifted + m9 / 12
  const yoe: i64 = y % 400
  const doy: i64 = (toI64(153) * (m9 % 12) + 2) / 5 + toI64(day) - 1
  // 146,816,468 is the 1,000 eras' 146,097,000 days plus the 719,468 from
  // 0000-03-01 to 1970-01-01.
  return (y / 400) * 146097 + yoe * 365 + yoe / 4 + doy - yoe / 100 - 146816468
}

/** The days from 1 January to the given date, plus one, in a year that is a leap year when `leap`. */
const temporalDayOfYear = (month: i32, day: i32, leap: boolean): i32 => {
  const before: i32 = month >= 1 && month <= 12 ? TEMPORAL_DAYS_BEFORE_MONTH[month - 1] : 0
  // A checked day is below 32 and `before` below 335: the `i64` sum is exact and fits an `i32`.
  return toI32(toI64(before) + toI64(day) + toI64(leap && month > 2 ? 1 : 0))
}

/**
 * The ISO weekday of an epoch day in Temporal's range: 1 for Monday to 7 for
 * Sunday. The day counts from 1,000 eras before 0000-03-01, nonnegative there,
 * and 146,816,470 days is 3 more than a whole number of weeks, which puts
 * 1970-01-01, a Thursday, on 4.
 */
const temporalDayOfWeek = (epochDay: i64): i32 => {
  // Every caller checked the day is in Temporal's range, far inside `i32`, so
  // the truncation is exact and the test always true.
  const day: i32 = toI32(epochDay)
  const up: i32 = day >= -146816470 && day <= 146816470 ? day + 146816470 : 0
  return (up % 7) + 1
}

/** How many ISO weeks `year` has: 53 when it starts on a Thursday, or is a leap year starting on a Wednesday. */
const temporalWeeksInYear = (year: i32): i32 =>
  temporalWeekdayOfDecember31(year, 0) === 4 || temporalWeekdayOfDecember31(year, 1) === 3 ? 53 : 52

/**
 * The weekday of 31 December of the year `back` years before `y`, a year in
 * Temporal's range, 0 for Sunday to 6 for Saturday. The year counts from
 * 400,000 years before 0, nonnegative there; the shift adds 497,000 days, a
 * whole number of weeks, so the weekday is unchanged.
 */
const temporalWeekdayOfDecember31 = (y: i32, back: integer<0, 1>): i64 => {
  // Temporal's years are within 275,760 of 0, so the test is always true.
  const up: i32 = y >= -399999 && y <= 400000 ? y + 400000 - back : 0
  const ys: integer<0, 800000> = up >= 0 && up <= 800000 ? up : 0
  return toI64((ys + ys / 4 - ys / 100 + ys / 400) % 7)
}

/** A `RangeError` unless `year`, `month` and `day` name a real date. */
const temporalCheckDate = (what: string, year: i64, month: i64, day: i64): Result<void, string> => {
  const problem: string = temporalDateProblem(what, year, month, day)
  if (problem.length > 0) {
    return Err(temporalRangeText(problem))
  }
  return Ok()
}

/**
 * Why the fields name no date `temporalCheckDate` accepts, as its
 * `RangeError` words it, or `""` when they name one.
 */
const temporalDateProblem = (what: string, year: i64, month: i64, day: i64): string => {
  if (year < -271821 || year > 275760) {
    return `${what}: year ${year} is outside -271821 to 275760`
  }
  if (month < 1 || month > 12) {
    return `${what}: month ${month} is outside 1 to 12`
  }
  const most: i32 = temporalDaysInMonth(year, toI32(month))
  if (day < 1 || day > toI64(most)) {
    return `${what}: day ${day} is outside 1 to ${most}`
  }
  return ""
}

/** A `RangeError` unless the fields name a time of day. */
const temporalCheckTime = (
  what: string,
  hour: i64,
  minute: i64,
  second: i64,
  millisecond: i64,
  microsecond: i64,
  nanosecond: i64
): Result<void, string> => {
  if (hour < 0 || hour > 23) {
    return Err(temporalRangeText(`${what}: hour ${hour} is outside 0 to 23`))
  }
  if (minute < 0 || minute > 59) {
    return Err(temporalRangeText(`${what}: minute ${minute} is outside 0 to 59`))
  }
  if (second < 0 || second > 59) {
    return Err(temporalRangeText(`${what}: second ${second} is outside 0 to 59`))
  }
  if (millisecond < 0 || millisecond > 999) {
    return Err(temporalRangeText(`${what}: millisecond ${millisecond} is outside 0 to 999`))
  }
  if (microsecond < 0 || microsecond > 999) {
    return Err(temporalRangeText(`${what}: microsecond ${microsecond} is outside 0 to 999`))
  }
  if (nanosecond < 0 || nanosecond > 999) {
    return Err(temporalRangeText(`${what}: nanosecond ${nanosecond} is outside 0 to 999`))
  }
  return Ok()
}

/**
 * The nanoseconds since midnight of a time of day. Every caller has checked
 * the fields, so the test is never true for one here; it is what bounds the
 * sum.
 */
const temporalNanoOfDay = (
  hour: i32,
  minute: i32,
  second: i32,
  millisecond: i32,
  microsecond: i32,
  nanosecond: i32
): i64 => {
  if (
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59 ||
    second < 0 ||
    second > 59 ||
    millisecond < 0 ||
    millisecond > 999 ||
    microsecond < 0 ||
    microsecond > 999 ||
    nanosecond < 0 ||
    nanosecond > 999
  ) {
    return 0
  }
  return (
    (toI64(hour) * 3600 + toI64(minute) * 60 + toI64(second)) * TEMPORAL_NS_PER_SECOND +
    toI64(millisecond) * 1000000 +
    toI64(microsecond) * 1000 +
    toI64(nanosecond)
  )
}

/** A date on an epoch day, after checking the day is inside Temporal's range. */
const temporalDateOfEpochDay = (epochDay: i64): Result<PlainDate, string> => {
  if (epochDay < TEMPORAL_MIN_EPOCH_DAY || epochDay > TEMPORAL_MAX_EPOCH_DAY) {
    return Err(temporalRangeText("PlainDate: the date is outside Temporal's range"))
  }
  const civil: i64 = temporalCivilOfEpochDay(epochDay)
  return Ok(
    new PlainDate(
      TemporalSeal.Checked,
      temporalCivilYear(civil),
      temporalCivilMonth(civil),
      temporalCivilDay(civil),
      epochDay
    )
  )
}

/**
 * The year, month and day of an epoch day, packed into one integer so that
 * nothing is allocated: `(year + 400000) * 512 + month * 32 + day`, which
 * stays below 2^31 over Temporal's whole range. `temporalCivilYear`,
 * `temporalCivilMonth` and `temporalCivilDay` take it apart. Every caller has
 * checked the day is in that range, so the test is never true for one here,
 * and its answer, 1970-01-01's packing, is never read.
 * The days count from 0000-03-01 less 1,000 eras of 400 years, so in range
 * every term is a nonnegative `u64` below 2^28 and the arithmetic is exact.
 */
const temporalCivilOfEpochDay = (epochDay: i64): i64 => {
  if (epochDay < -100000001 || epochDay > 100000000) {
    return 205808673
  }
  const z: u64 = toU64(epochDay + 146816468)
  const doe: u64 = z % 146097
  const yoe: u64 = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365
  const doy: u64 = doe - (yoe * 365 + yoe / 4 - yoe / 100)
  const mp: u64 = (doy * 5 + 2) / 153
  const day: u64 = doy + 1 - (mp * 153 + 2) / 5
  const month: u64 = mp < 10 ? mp + 3 : mp - 9
  const year: u64 = (z / 146097) * 400 + yoe + (month <= 2 ? 1 : 0)
  return toI64(year * 512 + month * 32 + day)
}

/** The year of a packed civil date: the packed year less 400,000, which a packed date's year keeps within `i32`. */
const temporalCivilYear = (civil: i64): i32 => toI32(civil / 512 - 400000)

/** The month of a packed civil date. */
const temporalCivilMonth = (civil: i64): i32 => toI32(toI64(civil / 32) % 16)

/** The day of a packed civil date. */
const temporalCivilDay = (civil: i64): i32 => toI32(civil % 32)

/** The time of day `ns` nanoseconds after midnight, `0 <= ns < 86,400 s`. */
const temporalTimeOfNanos = (ns: i64): Result<PlainTime, string> => {
  const sub: i64 = temporalFloorMod(ns, TEMPORAL_NS_PER_SECOND)
  const secs: i64 = temporalFloorDiv(ns, TEMPORAL_NS_PER_SECOND)
  return plainTimeOf(
    toI32(temporalTruncDiv(secs, 3600)),
    toI32(temporalTruncDiv(secs, 60) % 60),
    toI32(secs % 60),
    toI32(temporalTruncDiv(sub, 1000000)),
    toI32(temporalTruncDiv(sub, 1000) % 1000),
    toI32(sub % 1000)
  )
}

// ---------------------------------------------------------------------------
// Time spans: a signed length of time as whole seconds and a nanosecond
// remainder in [0, 10^9), which holds Temporal's whole range without the 83
// bits one nanosecond count would need.
// ---------------------------------------------------------------------------

/** @internal A signed length of time, `seconds + nanos / 10^9`; not part of Temporal. */
class TemporalSpan {
  /** Whole seconds, rounded toward negative infinity. */
  readonly seconds: i64
  /** The nanoseconds past `seconds`, `0 <= nanos < 10^9`. */
  readonly nanos: i32

  /**
   * A span of `seconds` and `nanos`, normalized so that `nanos` is in range.
   * Where the seconds leave the i64 range, or `seconds` or `nanos` is
   * already `TEMPORAL_OVERFLOW`, the seconds are `TEMPORAL_OVERFLOW`.
   *
   * @param seconds whole seconds
   * @param nanos nanoseconds to add, of any sign
   */
  constructor(seconds: i64, nanos: i64) {
    if (nanos >= 0 && nanos < TEMPORAL_NS_PER_SECOND) {
      this.seconds = seconds
      this.nanos = toI32(nanos)
    } else {
      const whole: i64 = temporalPlus(seconds, temporalFloorDiv(nanos, TEMPORAL_NS_PER_SECOND))
      this.seconds = nanos === TEMPORAL_OVERFLOW ? TEMPORAL_OVERFLOW : whole
      this.nanos = toI32(temporalFloorMod(nanos, TEMPORAL_NS_PER_SECOND))
    }
  }

  /**
   * This span plus `other`.
   *
   * @param other the span to add
   * @returns the sum
   */
  plus(other: TemporalSpan): Result<TemporalSpan, string> {
    return temporalSpanChecked(this.sum(other))
  }

  /**
   * This span plus `other`, its seconds `TEMPORAL_OVERFLOW` where they leave
   * the i64 range: `plus` with no `Result` to allocate.
   *
   * @param other the span to add
   * @returns the sum
   */
  sum(other: TemporalSpan): TemporalSpan {
    return temporalSpanOf(temporalPlus(this.seconds, other.seconds), toI64(this.nanos) + toI64(other.nanos))
  }

  /**
   * This span negated.
   *
   * @returns the span of the same length in the other direction
   */
  negated(): Result<TemporalSpan, string> {
    return temporalSpanChecked(this.opposite())
  }

  /**
   * This span negated, its seconds `TEMPORAL_OVERFLOW` where they leave the
   * i64 range: `negated` with no `Result` to allocate.
   *
   * @returns the span of the same length in the other direction
   */
  opposite(): TemporalSpan {
    return temporalSpanOf(temporalMinus(0, this.seconds), -toI64(this.nanos))
  }

  /**
   * -1, 0 or 1 as the span is negative, zero or positive.
   *
   * @returns the sign
   */
  sign(): i32 {
    if (this.seconds < 0) {
      return -1
    }
    return this.seconds > 0 || this.nanos > 0 ? 1 : 0
  }

  /**
   * How many whole days the span holds, rounded toward zero.
   *
   * @returns the days, with the span's sign
   */
  truncDays(): Result<i64, string> {
    return temporalChecked(this.wholeDays())
  }

  /**
   * `truncDays` without the `Result`: `TEMPORAL_OVERFLOW` for an overflowed span.
   *
   * @returns the days, with the span's sign
   */
  wholeDays(): i64 {
    if (this.seconds === TEMPORAL_OVERFLOW) {
      return TEMPORAL_OVERFLOW
    }
    if (this.sign() >= 0) {
      return temporalFloorDiv(this.seconds, TEMPORAL_SECONDS_PER_DAY)
    }
    return temporalMinus(0, temporalFloorDiv(this.opposite().seconds, TEMPORAL_SECONDS_PER_DAY))
  }
}

/**
 * The span of `seconds` and `nanos`, normalized so that `nanos` is in range,
 * or a `RangeError` where the seconds leave the i64 range.
 */
const temporalSpan = (seconds: i64, nanos: i64): Result<TemporalSpan, string> =>
  temporalSpanChecked(temporalSpanOf(seconds, nanos))

/**
 * `temporalSpan` with no `Result` to allocate: where the seconds leave the
 * i64 range, or `seconds` or `nanos` is already `TEMPORAL_OVERFLOW`, the span's seconds
 * are `TEMPORAL_OVERFLOW`, which `sum` and `opposite` keep and the caller
 * tests once, with `temporalSpanChecked`, before it reads the span.
 */
const temporalSpanOf = (seconds: i64, nanos: i64): TemporalSpan => new TemporalSpan(seconds, nanos)

/** `span`, or a `RangeError` where `temporalSpanOf` marked its seconds `TEMPORAL_OVERFLOW`. */
const temporalSpanChecked = (span: TemporalSpan): Result<TemporalSpan, string> => {
  if (span.seconds === TEMPORAL_OVERFLOW) {
    return Err(TEMPORAL_RANGE_ERROR)
  }
  return Ok(span)
}

/** The time fields of `d` as one span; its days too, each 24 hours, when `withDays`. */
const temporalSpanOfDuration = (d: Duration, withDays: boolean): Result<TemporalSpan, string> =>
  temporalSpanChecked(temporalDurationSpan(d, withDays))

/** `temporalSpanOfDuration` as `temporalSpanOf` answers it, with no `Result` to allocate. */
const temporalDurationSpan = (d: Duration, withDays: boolean): TemporalSpan =>
  temporalSpanOf(temporalDurationSeconds(d, withDays), temporalDurationNanos(d))

/**
 * The whole seconds of `d`'s time fields, and of its days when `withDays`,
 * with each sub-second field's whole seconds; `temporalDurationNanos` is the
 * rest, or `TEMPORAL_OVERFLOW`. Arithmetic on the fields, so that nothing is
 * allocated: the sum stays below 2^53 for every valid duration.
 */
const temporalDurationSeconds = (d: Duration, withDays: boolean): i64 => {
  let seconds: i64 = temporalPlus(
    temporalPlus(temporalTimes(d.hours, 3600), temporalTimes(d.minutes, 60)),
    d.seconds
  )
  if (withDays) {
    seconds = temporalPlus(seconds, temporalTimes(d.days, 86400))
  }
  if (d.milliseconds !== 0) {
    seconds = temporalPlus(seconds, temporalFloorDiv(d.milliseconds, 1000))
  }
  if (d.microseconds !== 0) {
    seconds = temporalPlus(seconds, temporalFloorDiv(d.microseconds, 1000000))
  }
  if (d.nanoseconds !== 0) {
    seconds = temporalPlus(seconds, temporalFloorDiv(d.nanoseconds, TEMPORAL_NS_PER_SECOND))
  }
  return seconds
}

/** The nanoseconds `temporalDurationSeconds` leaves out, each field's in `[0, 10^9)`, so below 3 × 10^9. */
const temporalDurationNanos = (d: Duration): i64 => {
  // Each remainder is below 10^9, so the `u64` sum is exact.
  let nanos: u64 = 0
  if (d.milliseconds !== 0) {
    nanos = toU64(temporalFloorMod(d.milliseconds, 1000)) * 1000000
  }
  if (d.microseconds !== 0) {
    nanos = nanos + toU64(temporalFloorMod(d.microseconds, 1000000)) * 1000
  }
  if (d.nanoseconds !== 0) {
    nanos = nanos + toU64(temporalFloorMod(d.nanoseconds, TEMPORAL_NS_PER_SECOND))
  }
  return toI64(nanos)
}

/** Whether every time field of `d`, hours to nanoseconds, is zero. */
const temporalNoTime = (d: Duration): boolean =>
  d.hours === 0 &&
  d.minutes === 0 &&
  d.seconds === 0 &&
  d.milliseconds === 0 &&
  d.microseconds === 0 &&
  d.nanoseconds === 0

/**
 * The epoch day `(year, month, day)` lands on after `years` and `months`,
 * with the day constrained to the new month, then `days` more; `epochDay` is
 * where it starts, used as it is when there are no years or months. A year
 * outside Temporal's range answers the day after `TEMPORAL_MAX_EPOCH_DAY`, and
 * a sum that leaves the i64 range, or `days` that already did, answers
 * `TEMPORAL_OVERFLOW`, so the caller's one `temporalDayInRange` test refuses
 * every answer that is not a date and `temporalDayRangeText` names why.
 */
const temporalMovedEpochDay = (
  year0: i32,
  month0: i32,
  day0: i32,
  epochDay: i64,
  years: i64,
  months: i64,
  days: i64
): i64 => {
  if (days === TEMPORAL_OVERFLOW) {
    return TEMPORAL_OVERFLOW
  }
  let start: i64 = epochDay
  if (years !== 0 || months !== 0) {
    const month1: i64 = temporalMinus(temporalPlus(toI64(month0), months), 1)
    if (month1 === TEMPORAL_OVERFLOW) {
      return TEMPORAL_OVERFLOW
    }
    const year: i64 = temporalPlus(temporalPlus(toI64(year0), years), temporalFloorDiv(month1, 12))
    if (year === TEMPORAL_OVERFLOW) {
      return TEMPORAL_OVERFLOW
    }
    const month: i64 = toI64(temporalModSmall(month1, 12)) + 1
    if (year < -271821 || year > 275760) {
      return TEMPORAL_MAX_EPOCH_DAY + 1
    }
    const most: i32 = temporalDaysInMonth(year, toI32(month))
    start = temporalEpochDayOf(toI32(year), toI32(month), day0 > most ? most : day0)
  }
  return temporalPlus(start, days)
}

/** Whether `epochDay` is inside Temporal's range of dates. */
const temporalDayInRange = (epochDay: i64): boolean =>
  epochDay >= TEMPORAL_MIN_EPOCH_DAY && epochDay <= TEMPORAL_MAX_EPOCH_DAY

/** The `RangeError` text for an epoch day `temporalDayInRange` refuses. */
const temporalDayRangeText = (epochDay: i64): string =>
  epochDay === TEMPORAL_OVERFLOW
    ? TEMPORAL_RANGE_ERROR
    : temporalRangeText("PlainDate: the date is outside Temporal's range")

/**
 * `span` as a duration whose largest field is `largest` (a day at most), as
 * Temporal's BalanceTimeDuration writes one: every field has the span's sign.
 * A span `temporalSpanOf` marked overflowed answers the `RangeError`.
 */
const temporalBalance = (span: TemporalSpan, largest: i32): Result<Duration, string> => {
  if (span.seconds === TEMPORAL_OVERFLOW) {
    return Err(TEMPORAL_RANGE_ERROR)
  }
  const sign: i32 = span.sign()
  // Seconds above the least `i64` negate exactly.
  const m: TemporalSpan = sign < 0 ? span.opposite() : span
  const s: i64 = m.seconds
  const n: i64 = toI64(m.nanos)
  let days: i64 = 0
  let hours: i64 = 0
  let minutes: i64 = 0
  let seconds: i64 = 0
  let ms: i64 = temporalTruncDiv(n, 1000000)
  let us: i64 = temporalTruncDiv(n, 1000) % 1000
  let ns: i64 = n % 1000
  if (largest >= TEMPORAL_UNIT_DAY) {
    days = temporalTruncDiv(s, TEMPORAL_SECONDS_PER_DAY)
    hours = temporalTruncDiv(s, 3600) % 24
    minutes = temporalTruncDiv(s, 60) % 60
    seconds = s % 60
  } else if (largest === TEMPORAL_UNIT_HOUR) {
    hours = temporalTruncDiv(s, 3600)
    minutes = temporalTruncDiv(s, 60) % 60
    seconds = s % 60
  } else if (largest === TEMPORAL_UNIT_MINUTE) {
    minutes = temporalTruncDiv(s, 60)
    seconds = s % 60
  } else if (largest === TEMPORAL_UNIT_SECOND) {
    seconds = s
  } else {
    // A sub-second largest unit: the whole count in that unit must fit an i64.
    let limit: i64 = 9007199
    if (largest === TEMPORAL_UNIT_MILLISECOND) {
      limit = 9007199254740
    } else if (largest === TEMPORAL_UNIT_MICROSECOND) {
      limit = 9007199254
    }
    if (s > limit) {
      return Err(temporalRangeText("Duration: the length does not fit this module's i64 fields in that unit"))
    }
    if (largest === TEMPORAL_UNIT_MILLISECOND) {
      ms = temporalPlus(temporalTimes(s, 1000), ms)
    } else if (largest === TEMPORAL_UNIT_MICROSECOND) {
      us = temporalPlus(temporalPlus(temporalTimes(s, 1000000), temporalTimes(ms, 1000)), us)
      ms = 0
    } else {
      ns = temporalPlus(
        temporalPlus(
          temporalPlus(temporalTimes(temporalTimes(s, 1000000), 1000), temporalTimes(ms, 1000000)),
          temporalTimes(us, 1000)
        ),
        ns
      )
      ms = 0
      us = 0
    }
    if (ms === TEMPORAL_OVERFLOW || us === TEMPORAL_OVERFLOW || ns === TEMPORAL_OVERFLOW) {
      return Err(TEMPORAL_RANGE_ERROR)
    }
  }
  // Every field is now non-negative and below the sentinel, so negating it is exact.
  const neg: boolean = sign < 0
  if (s < TEMPORAL_MAX_DURATION_SECONDS) {
    // Fields of one sign whose whole seconds come to under the maximum are
    // a valid duration: `durationOf`'s checks would pass, so they are skipped.
    return Ok(
      new Duration(
        TemporalSeal.Checked,
        0,
        0,
        0,
        temporalSigned(days, neg),
        temporalSigned(hours, neg),
        temporalSigned(minutes, neg),
        temporalSigned(seconds, neg),
        temporalSigned(ms, neg),
        temporalSigned(us, neg),
        temporalSigned(ns, neg),
        sign
      )
    )
  }
  return durationOf(
    0,
    0,
    0,
    temporalSigned(days, neg),
    temporalSigned(hours, neg),
    temporalSigned(minutes, neg),
    temporalSigned(seconds, neg),
    temporalSigned(ms, neg),
    temporalSigned(us, neg),
    temporalSigned(ns, neg)
  )
}

// ---------------------------------------------------------------------------
// Option bags and rounding: the units and rounding modes `until`, `since`,
// `round`, `total` and `with` take, and the engine behind them, after
// Temporal's GetDifferenceSettings, RoundRelativeDuration and its nudges.
// ---------------------------------------------------------------------------

/** A unit option left out (`""`). */
const TEMPORAL_UNIT_ABSENT: i32 = -2
/** The unit option `"auto"`. */
const TEMPORAL_UNIT_AUTO: i32 = -1

/** The rounding modes, in the order `temporalParseMode` reads them. */
const TEMPORAL_MODE_CEIL: i32 = 0
const TEMPORAL_MODE_FLOOR: i32 = 1
const TEMPORAL_MODE_EXPAND: i32 = 2
const TEMPORAL_MODE_TRUNC: i32 = 3
const TEMPORAL_MODE_HALF_CEIL: i32 = 4
const TEMPORAL_MODE_HALF_FLOOR: i32 = 5
const TEMPORAL_MODE_HALF_EXPAND: i32 = 6
const TEMPORAL_MODE_HALF_TRUNC: i32 = 7
const TEMPORAL_MODE_HALF_EVEN: i32 = 8

/** Temporal's unsigned rounding modes, which a mode becomes once the sign is known. */
const TEMPORAL_ROUND_ZERO: i32 = 0
const TEMPORAL_ROUND_INFINITY: i32 = 1
const TEMPORAL_ROUND_HALF_ZERO: i32 = 2
const TEMPORAL_ROUND_HALF_INFINITY: i32 = 3
const TEMPORAL_ROUND_HALF_EVEN: i32 = 4

/** A `with` field left out: no Temporal field takes the least `i32`. */
const TEMPORAL_ABSENT_FIELD: i32 = -2147483648

/**
 * The unit a unit option names, singular or plural, `TEMPORAL_UNIT_AUTO`
 * for `"auto"` and `TEMPORAL_UNIT_ABSENT` for `""`; any other name raises.
 */
const temporalParseUnit = (what: string, name: string): Result<i32, string> => {
  if (name === "") {
    return Ok(TEMPORAL_UNIT_ABSENT)
  }
  if (name === "auto") {
    return Ok(TEMPORAL_UNIT_AUTO)
  }
  if (name === "year" || name === "years") {
    return Ok(TEMPORAL_UNIT_YEAR)
  }
  if (name === "month" || name === "months") {
    return Ok(TEMPORAL_UNIT_MONTH)
  }
  if (name === "week" || name === "weeks") {
    return Ok(TEMPORAL_UNIT_WEEK)
  }
  if (name === "day" || name === "days") {
    return Ok(TEMPORAL_UNIT_DAY)
  }
  if (name === "hour" || name === "hours") {
    return Ok(TEMPORAL_UNIT_HOUR)
  }
  if (name === "minute" || name === "minutes") {
    return Ok(TEMPORAL_UNIT_MINUTE)
  }
  if (name === "second" || name === "seconds") {
    return Ok(TEMPORAL_UNIT_SECOND)
  }
  if (name === "millisecond" || name === "milliseconds") {
    return Ok(TEMPORAL_UNIT_MILLISECOND)
  }
  if (name === "microsecond" || name === "microseconds") {
    return Ok(TEMPORAL_UNIT_MICROSECOND)
  }
  if (name === "nanosecond" || name === "nanoseconds") {
    return Ok(TEMPORAL_UNIT_NANOSECOND)
  }
  return Err(temporalRangeText(`${what}: ${name} is not a unit`))
}

/** The rounding mode `name` spells; any other name raises. */
const temporalParseMode = (what: string, name: string): Result<i32, string> => {
  if (name === "ceil") {
    return Ok(TEMPORAL_MODE_CEIL)
  }
  if (name === "floor") {
    return Ok(TEMPORAL_MODE_FLOOR)
  }
  if (name === "expand") {
    return Ok(TEMPORAL_MODE_EXPAND)
  }
  if (name === "trunc") {
    return Ok(TEMPORAL_MODE_TRUNC)
  }
  if (name === "halfCeil") {
    return Ok(TEMPORAL_MODE_HALF_CEIL)
  }
  if (name === "halfFloor") {
    return Ok(TEMPORAL_MODE_HALF_FLOOR)
  }
  if (name === "halfExpand") {
    return Ok(TEMPORAL_MODE_HALF_EXPAND)
  }
  if (name === "halfTrunc") {
    return Ok(TEMPORAL_MODE_HALF_TRUNC)
  }
  if (name === "halfEven") {
    return Ok(TEMPORAL_MODE_HALF_EVEN)
  }
  return Err(temporalRangeText(`${what}: ${name} is not a rounding mode`))
}

/** `mode` as Temporal's GetUnsignedRoundingMode words it for a value that is `negative` or not. */
const temporalUnsignedMode = (mode: i32, negative: boolean): i32 => {
  if (mode === TEMPORAL_MODE_CEIL) {
    return negative ? TEMPORAL_ROUND_ZERO : TEMPORAL_ROUND_INFINITY
  }
  if (mode === TEMPORAL_MODE_FLOOR) {
    return negative ? TEMPORAL_ROUND_INFINITY : TEMPORAL_ROUND_ZERO
  }
  if (mode === TEMPORAL_MODE_EXPAND) {
    return TEMPORAL_ROUND_INFINITY
  }
  if (mode === TEMPORAL_MODE_TRUNC) {
    return TEMPORAL_ROUND_ZERO
  }
  if (mode === TEMPORAL_MODE_HALF_CEIL) {
    return negative ? TEMPORAL_ROUND_HALF_ZERO : TEMPORAL_ROUND_HALF_INFINITY
  }
  if (mode === TEMPORAL_MODE_HALF_FLOOR) {
    return negative ? TEMPORAL_ROUND_HALF_INFINITY : TEMPORAL_ROUND_HALF_ZERO
  }
  if (mode === TEMPORAL_MODE_HALF_EXPAND) {
    return TEMPORAL_ROUND_HALF_INFINITY
  }
  if (mode === TEMPORAL_MODE_HALF_TRUNC) {
    return TEMPORAL_ROUND_HALF_ZERO
  }
  return TEMPORAL_ROUND_HALF_EVEN
}

/** `mode` with ceiling and floor swapped, as `since` reads it. */
const temporalNegatedMode = (mode: i32): i32 => {
  if (mode === TEMPORAL_MODE_CEIL) {
    return TEMPORAL_MODE_FLOOR
  }
  if (mode === TEMPORAL_MODE_FLOOR) {
    return TEMPORAL_MODE_CEIL
  }
  if (mode === TEMPORAL_MODE_HALF_CEIL) {
    return TEMPORAL_MODE_HALF_FLOOR
  }
  if (mode === TEMPORAL_MODE_HALF_FLOOR) {
    return TEMPORAL_MODE_HALF_CEIL
  }
  return mode
}

/**
 * Whether an unsigned rounding mode takes a nonnegative value to the larger of
 * its two neighbours: `remNonzero` when it is not on the smaller, `cmp` the
 * sign of its distance past the midpoint, `qOdd` when the smaller one is an
 * odd multiple of the increment (Temporal's ApplyUnsignedRoundingMode).
 */
const temporalRoundsAway = (umode: i32, remNonzero: boolean, cmp: i32, qOdd: boolean): boolean => {
  if (!remNonzero || umode === TEMPORAL_ROUND_ZERO) {
    return false
  }
  if (umode === TEMPORAL_ROUND_INFINITY) {
    return true
  }
  if (cmp !== 0) {
    return cmp > 0
  }
  return umode === TEMPORAL_ROUND_HALF_INFINITY || (umode === TEMPORAL_ROUND_HALF_EVEN && qOdd)
}

/**
 * The nanoseconds in `inc` of `unit`, for an increment a caller has checked:
 * at most 1440 minutes, 24 hours or one day, so the answer is a day at most.
 */
const temporalIncrementNanos = (unit: i32, inc: i32): Result<i64, string> => {
  if (unit === TEMPORAL_UNIT_NANOSECOND) {
    return Ok(toI64(inc))
  }
  if (unit === TEMPORAL_UNIT_MICROSECOND) {
    return Ok(toI64(inc) * 1000)
  }
  if (unit === TEMPORAL_UNIT_MILLISECOND) {
    return Ok(toI64(inc) * 1000000)
  }
  if (unit === TEMPORAL_UNIT_SECOND) {
    return Ok(toI64(inc) * TEMPORAL_NS_PER_SECOND)
  }
  if (unit === TEMPORAL_UNIT_MINUTE) {
    return temporalMul(temporalMul(toI64(inc) * 60, 1000000).orReturn(), 1000)
  }
  if (unit === TEMPORAL_UNIT_HOUR) {
    return temporalMul(temporalMul(toI64(inc) * 3600, 1000000).orReturn(), 1000)
  }
  return Ok(TEMPORAL_NS_PER_DAY)
}

/** The largest increment Temporal allows `unit` in a difference or a duration's rounding, exclusive; 0 for none. */
const temporalMaxIncrement = (unit: i32): i64 => {
  if (unit === TEMPORAL_UNIT_HOUR) {
    return 24
  }
  if (unit === TEMPORAL_UNIT_MINUTE || unit === TEMPORAL_UNIT_SECOND) {
    return 60
  }
  return unit < TEMPORAL_UNIT_SECOND ? 1000 : 0
}

/** How many of `unit`, an hour at most or a day, a day holds: the inclusive maximum of an increment that rounds an instant. */
const temporalDayIn = (unit: i32): i64 => {
  if (unit === TEMPORAL_UNIT_DAY) {
    return 1
  }
  if (unit === TEMPORAL_UNIT_HOUR) {
    return 24
  }
  if (unit === TEMPORAL_UNIT_MINUTE) {
    return 1440
  }
  if (unit === TEMPORAL_UNIT_SECOND) {
    return 86400
  }
  if (unit === TEMPORAL_UNIT_MILLISECOND) {
    return 86400000
  }
  return unit === TEMPORAL_UNIT_MICROSECOND ? 86400000000 : TEMPORAL_NS_PER_DAY
}

/**
 * Raise unless `inc` is from 1 to 10^9 and, where `maximum` is not 0, at
 * most `maximum` (less one unless `inclusive`) and a divisor of it.
 */
const temporalCheckIncrement = (
  what: string,
  inc: i32,
  maximum: i64,
  inclusive: boolean
): Result<void, string> => {
  if (inc < 1 || inc > 1000000000) {
    return Err(temporalRangeText(`${what}: roundingIncrement ${inc} is outside 1 to 1000000000`))
  }
  const most: i64 = inclusive ? maximum : temporalSub(maximum, 1).orReturn()
  const over = toI64(inc) > most
  if (maximum !== 0 && (over || (inc >= 2 && temporalFloorMod(maximum, toI64(inc)) !== 0))) {
    return Err(
      temporalRangeText(
        `${what}: roundingIncrement ${inc} ${over ? `exceeds ${most}` : `does not divide ${maximum}`}`
      )
    )
  }
  return Ok()
}

/**
 * Round a nonnegative `m` to a multiple of `unit` nanoseconds, a divisor of a
 * day, by the unsigned mode `umode`; `m` as it is for a `unit` below 2.
 */
const temporalRoundUnsigned = (m: TemporalSpan, unit: i64, umode: i32): Result<TemporalSpan, string> => {
  if (unit < 2) {
    return Ok(m)
  }
  const days: i64 = temporalFloorDiv(m.seconds, TEMPORAL_SECONDS_PER_DAY)
  const within: i64 = toI64(temporalModSmall(m.seconds, 86400)) * TEMPORAL_NS_PER_SECOND + toI64(m.nanos)
  const rem: i64 = temporalFloorMod(within, unit)
  const rest: i64 = temporalSub(unit, rem).orReturn()
  const cmp: i32 = temporalCompareI64(rem, rest)
  // The quotient's parity is that of the day's own plus, when a day holds an
  // odd count of units, the days'.
  const perDay: i64 = temporalFloorDiv(TEMPORAL_NS_PER_DAY, unit)
  const qOdd: boolean = (temporalFloorDiv(within, unit) & 1) !== (perDay & 1 & (days & 1))
  const kept: i64 = temporalSub(within, rem).orReturn()
  const away: boolean = temporalRoundsAway(umode, rem !== 0, cmp, qOdd)
  return temporalSpan(temporalMul(days, 86400).orReturn(), away ? temporalAdd(kept, unit).orReturn() : kept)
}

/** Round a nonnegative `m` to a multiple of `k` 24-hour days by the unsigned mode `umode`. */
const temporalRoundDaysUnsigned = (m: TemporalSpan, k: i64, umode: i32): Result<TemporalSpan, string> => {
  if (k < 2) {
    return temporalRoundUnsigned(m, TEMPORAL_NS_PER_DAY, umode)
  }
  const d: i64 = temporalFloorDiv(m.seconds, TEMPORAL_SECONDS_PER_DAY)
  const r: i64 = toI64(temporalModSmall(m.seconds, 86400)) * TEMPORAL_NS_PER_SECOND + toI64(m.nanos)
  const remDays: i64 = temporalFloorMod(d, k)
  // Twice the remainder in days against `k`: past it, short of it by one
  // (an odd `k`, where the part day decides), or on it.
  const over: i64 = temporalSub(temporalAdd(remDays, remDays).orReturn(), k).orReturn()
  let cmp: i32 = -1
  if (over >= 1) {
    cmp = 1
  } else if (over === 0) {
    cmp = r > 0 ? 1 : 0
  } else if (over === -1) {
    cmp = temporalSign(temporalSub(temporalAdd(r, r).orReturn(), TEMPORAL_NS_PER_DAY).orReturn())
  }
  const qOdd: boolean = (temporalFloorDiv(d, k) & 1) === 1
  const base: i64 = temporalSub(d, remDays).orReturn()
  const away: boolean = temporalRoundsAway(umode, remDays > 0 || r > 0, cmp, qOdd)
  return temporalSpan(temporalMul(away ? temporalAdd(base, k).orReturn() : base, 86400).orReturn(), 0)
}

/**
 * `span` rounded to `inc` of `smallest`, a day at most, by the signed mode
 * `mode` (Temporal's RoundTimeDurationToIncrement).
 */
const temporalRoundSpan = (
  span: TemporalSpan,
  smallest: i32,
  inc: i32,
  mode: i32
): Result<TemporalSpan, string> => {
  const negative: boolean = span.sign() < 0
  const m: TemporalSpan = negative ? span.negated().orReturn() : span
  const umode: i32 = temporalUnsignedMode(mode, negative)
  const r: TemporalSpan =
    smallest === TEMPORAL_UNIT_DAY
      ? temporalRoundDaysUnsigned(m, toI64(inc), umode).orReturn()
      : temporalRoundUnsigned(m, temporalIncrementNanos(smallest, inc).orReturn(), umode).orReturn()
  return negative ? r.negated() : Ok(r)
}

/** -1, 0 or 1 as `a` is before, at or after `b`. */
const temporalSpanCompare = (a: TemporalSpan, b: TemporalSpan): i32 => {
  if (a.seconds !== b.seconds) {
    return a.seconds < b.seconds ? -1 : 1
  }
  if (a.nanos === b.nanos) {
    return 0
  }
  return a.nanos < b.nanos ? -1 : 1
}

/** `x` rounded toward zero to a multiple of `inc`, from 1 to 10^9. */
const temporalTruncTo = (x: i64, inc: i64): Result<i64, string> => {
  if (inc < 2) {
    return Ok(x)
  }
  if (x >= 0) {
    return temporalSub(x, temporalFloorMod(x, inc))
  }
  const m: i64 = temporalSub(0, x).orReturn()
  return temporalSub(0, temporalSub(m, temporalFloorMod(m, inc)).orReturn())
}

/**
 * The options `until` and `since` take: Temporal's difference options. Each
 * field left out takes the default Temporal gives it.
 */
export class DifferenceOptions {
  /** The largest unit of the answer, singular or plural (`"years"`, `"hour"`), or `"auto"` for the type's default. */
  largestUnit?: string = "auto"
  /** The smallest unit of the answer; `""` for the smallest the type has. */
  smallestUnit?: string = ""
  /** The answer is rounded to a multiple of this many smallest units, from 1. */
  roundingIncrement?: i32 = 1
  /** How the answer rounds: `ceil`, `floor`, `expand`, `trunc`, `halfCeil`, `halfFloor`, `halfExpand`, `halfTrunc` or `halfEven`. */
  roundingMode?: string = "trunc"
}

/**
 * The options `round` takes. `smallestUnit` is required; `largestUnit` is
 * read by `Duration.round` alone.
 */
export class RoundOptions {
  /** The unit to round to, singular or plural (`"minute"`, `"days"`). */
  smallestUnit?: string = ""
  /** The largest unit of a rounded `Duration`, or `"auto"`; `""` for the duration's own. */
  largestUnit?: string = ""
  /** The value is rounded to a multiple of this many smallest units, from 1. */
  roundingIncrement?: i32 = 1
  /** How the value rounds, one of the nine modes `DifferenceOptions.roundingMode` lists. */
  roundingMode?: string = "halfExpand"
}

/** The options `Duration.total` takes. */
export class TotalOptions {
  /** The unit to count the duration in, singular or plural; required. */
  unit?: string = ""
}

/** The options `with` takes. */
export class AssignOptions {
  /** `"constrain"` clamps a field past its range to the nearest value; `"reject"` raises a `RangeError` instead. */
  overflow?: string = "constrain"
}

/** The fields `PlainDate.with` replaces; each one left out keeps the date's own. */
export class PlainDateLike {
  /** The year. */
  year?: i32 = -2147483648
  /** The month, from 1. */
  month?: i32 = -2147483648
  /** The day of the month, from 1. */
  day?: i32 = -2147483648
}

/** The fields `PlainTime.with` replaces; each one left out keeps the time's own. */
export class PlainTimeLike {
  /** The hour, 0 to 23. */
  hour?: i32 = -2147483648
  /** The minute, 0 to 59. */
  minute?: i32 = -2147483648
  /** The second, 0 to 59. */
  second?: i32 = -2147483648
  /** The millisecond, 0 to 999. */
  millisecond?: i32 = -2147483648
  /** The microsecond, 0 to 999. */
  microsecond?: i32 = -2147483648
  /** The nanosecond, 0 to 999. */
  nanosecond?: i32 = -2147483648
}

/** The fields `PlainDateTime.with` replaces; each one left out keeps the date-time's own. */
export class PlainDateTimeLike {
  /** The year. */
  year?: i32 = -2147483648
  /** The month, from 1. */
  month?: i32 = -2147483648
  /** The day of the month, from 1. */
  day?: i32 = -2147483648
  /** The hour, 0 to 23. */
  hour?: i32 = -2147483648
  /** The minute, 0 to 59. */
  minute?: i32 = -2147483648
  /** The second, 0 to 59. */
  second?: i32 = -2147483648
  /** The millisecond, 0 to 999. */
  millisecond?: i32 = -2147483648
  /** The microsecond, 0 to 999. */
  microsecond?: i32 = -2147483648
  /** The nanosecond, 0 to 999. */
  nanosecond?: i32 = -2147483648
}

/** @internal The settings a difference reads from its options; not part of Temporal. */
class TemporalSettings {
  /** The largest unit. */
  readonly largest: i32
  /** The smallest unit. */
  readonly smallest: i32
  /** The rounding increment. */
  readonly inc: i32
  /** The signed rounding mode, already negated for `since`. */
  readonly mode: i32

  /**
   * The settings as read.
   *
   * @param largest the largest unit
   * @param smallest the smallest unit
   * @param inc the rounding increment
   * @param mode the rounding mode
   */
  constructor(largest: i32, smallest: i32, inc: i32, mode: i32) {
    this.largest = largest
    this.smallest = smallest
    this.inc = inc
    this.mode = mode
  }

  /**
   * Whether the settings round at all.
   *
   * @returns false for nanoseconds by 1
   */
  rounds(): boolean {
    return this.smallest !== TEMPORAL_UNIT_NANOSECOND || this.inc !== 1
  }
}

/**
 * Temporal's GetDifferenceSettings: the units `opt` names, each from
 * `lowest` to `highest`, with `defaultLargest` and `fallbackSmallest` for
 * the ones left out.
 */
const temporalDifferenceSettings = (
  what: string,
  opt: DifferenceOptions,
  since: boolean,
  lowest: i32,
  highest: i32,
  defaultLargest: i32,
  fallbackSmallest: i32
): Result<TemporalSettings, string> => {
  let largest: i32 = temporalParseUnit(what, opt.largestUnit!).orReturn()
  const inc: i32 = opt.roundingIncrement!
  temporalCheckIncrement(what, inc, 0, false).orReturn()
  const parsedMode: i32 = temporalParseMode(what, opt.roundingMode!).orReturn()
  let smallest: i32 = temporalParseUnit(what, opt.smallestUnit!).orReturn()
  if (largest >= 0 && (largest < lowest || largest > highest)) {
    return Err(temporalRangeText(`${what}: largestUnit ${opt.largestUnit} is not allowed here`))
  }
  if (smallest === TEMPORAL_UNIT_AUTO || (smallest >= 0 && (smallest < lowest || smallest > highest))) {
    return Err(temporalRangeText(`${what}: smallestUnit ${opt.smallestUnit} is not allowed here`))
  }
  if (smallest === TEMPORAL_UNIT_ABSENT) {
    smallest = fallbackSmallest
  }
  if (largest < 0) {
    largest = defaultLargest > smallest ? defaultLargest : smallest
  }
  if (largest < smallest) {
    return Err(temporalRangeText(`${what}: largestUnit is smaller than smallestUnit`))
  }
  temporalCheckIncrement(what, inc, temporalMaxIncrement(smallest), false).orReturn()
  return Ok(
    new TemporalSettings(largest, smallest, inc, since ? temporalNegatedMode(parsedMode) : parsedMode)
  )
}

/**
 * A time difference rounded and balanced by `s`, negated for `since`
 * (Temporal's DifferenceInstant and DifferenceTemporalPlainTime).
 */
const temporalTimeDifference = (
  span: TemporalSpan,
  s: TemporalSettings,
  since: boolean
): Result<Duration, string> => {
  const rounded: TemporalSpan = s.rounds()
    ? temporalRoundSpan(span, s.smallest, s.inc, s.mode).orReturn()
    : span
  const d: Duration = temporalBalance(rounded, s.largest).orReturn()
  return Ok(since ? d.negated() : d)
}

/** The `smallestUnit` a `round` requires, raising where it is left out or outside `lowest` to `highest`. */
const temporalRoundingUnit = (what: string, options: RoundOptions, highest: i32): Result<i32, string> => {
  const unit: i32 = temporalParseUnit(what, options.smallestUnit!).orReturn()
  if (unit === TEMPORAL_UNIT_ABSENT) {
    return Err(temporalRangeText(`${what}: smallestUnit is required`))
  }
  if (unit < 0 || unit > highest) {
    return Err(temporalRangeText(`${what}: smallestUnit ${options.smallestUnit} is not allowed here`))
  }
  return Ok(unit)
}

/** @internal Temporal's internal duration record: date fields and a time span; not part of Temporal. */
class TemporalDiff {
  /** Years. */
  readonly years: i64
  /** Months. */
  readonly months: i64
  /** Weeks. */
  readonly weeks: i64
  /** Days. */
  readonly days: i64
  /** The time, of the same sign. */
  readonly time: TemporalSpan

  /**
   * The record as given.
   *
   * @param years years
   * @param months months
   * @param weeks weeks
   * @param days days
   * @param time the time
   */
  constructor(years: i64, months: i64, weeks: i64, days: i64, time: TemporalSpan) {
    this.years = years
    this.months = months
    this.weeks = weeks
    this.days = days
    this.time = time
  }

  /**
   * The record's sign, from its largest nonzero field.
   *
   * @returns -1, 0 or 1
   */
  sign(): i32 {
    if (this.years !== 0) {
      return temporalSign(this.years)
    }
    if (this.months !== 0) {
      return temporalSign(this.months)
    }
    if (this.weeks !== 0) {
      return temporalSign(this.weeks)
    }
    if (this.days !== 0) {
      return temporalSign(this.days)
    }
    return this.time.sign()
  }

  /**
   * The record as a `Duration`, its time balanced up to `timeLargest`.
   *
   * @param timeLargest the largest unit of the time fields, a day at most
   * @returns the duration
   */
  toDuration(timeLargest: i32): Result<Duration, string> {
    const t: Duration = temporalBalance(this.time, timeLargest).orReturn()
    return durationOf(
      this.years,
      this.months,
      this.weeks,
      temporalAdd(this.days, t.days).orReturn(),
      t.hours,
      t.minutes,
      t.seconds,
      t.milliseconds,
      t.microseconds,
      t.nanoseconds
    )
  }
}

/** The zero span. */
const temporalZeroSpan = (): TemporalSpan => new TemporalSpan(0, 0)

/**
 * The instant the wall-clock time `nanoOfDay` on `epochDay` stands for in
 * `zone`, resolved as `compatible`; as UTC where `zone` is null.
 */
const temporalLocalEpoch = (
  zone: TemporalZone | null,
  epochDay: i64,
  nanoOfDay: i64
): Result<TemporalSpan, string> => {
  const local: i64 = temporalAdd(
    temporalMul(epochDay, 86400).orReturn(),
    temporalFloorDiv(nanoOfDay, TEMPORAL_NS_PER_SECOND)
  ).orReturn()
  const sub: i64 = temporalFloorMod(nanoOfDay, TEMPORAL_NS_PER_SECOND)
  if (zone === null) {
    return temporalSpan(local, sub)
  }
  return temporalSpan(temporalResolveLocal(zone, local, TEMPORAL_COMPATIBLE).orReturn(), sub)
}

/** The epoch day `years`, `months` and `days` after `epochDay`, constrained, raising outside Temporal's range. */
const temporalDatePlus = (epochDay: i64, years: i64, months: i64, days: i64): Result<i64, string> => {
  const civil: i64 = temporalCivilOfEpochDay(epochDay)
  const moved: i64 = temporalMovedEpochDay(
    temporalCivilYear(civil),
    temporalCivilMonth(civil),
    temporalCivilDay(civil),
    epochDay,
    years,
    months,
    days
  )
  return temporalDayInRange(moved) ? Ok(moved) : Err(temporalDayRangeText(moved))
}

/** The instant the origin's date plus a date duration, at the origin's time of day, stands for. */
const temporalOriginPlus = (
  zone: TemporalZone | null,
  epochDay: i64,
  nanoOfDay: i64,
  years: i64,
  months: i64,
  weeks: i64,
  days: i64
): Result<TemporalSpan, string> =>
  temporalLocalEpoch(
    zone,
    temporalDatePlus(
      epochDay,
      years,
      months,
      temporalAdd(temporalMul(weeks, 7).orReturn(), days).orReturn()
    ).orReturn(),
    nanoOfDay
  )

/** -1, 0 or 1 as `a` is before, equal to or after `b`. */
const temporalCompareI32 = (a: i32, b: i32): i32 => {
  if (a < b) {
    return -1
  }
  return a > b ? 1 : 0
}

/** -1, 0 or 1 as `a` is below, equal to or above `b`. */
const temporalCompareI64 = (a: i64, b: i64): i32 => {
  if (a < b) {
    return -1
  }
  return a > b ? 1 : 0
}

/**
 * The date difference from `one` to `two`, epoch days, in units up to
 * `largest`, a day at least (Temporal's ISO CalendarDateUntil, in closed form).
 */
const temporalDateUntil = (one: i64, two: i64, largest: i32): Result<TemporalDiff, string> => {
  const difference: i64 = temporalMinus(two, one)
  if (difference === TEMPORAL_OVERFLOW) {
    return Err(TEMPORAL_RANGE_ERROR)
  }
  const sign: i32 = temporalSign(difference)
  if (sign === 0) {
    return Ok(new TemporalDiff(0, 0, 0, 0, temporalZeroSpan()))
  }
  const c1: i64 = temporalCivilOfEpochDay(one)
  const c2: i64 = temporalCivilOfEpochDay(two)
  const y1: i32 = temporalCivilYear(c1)
  const m1: i32 = temporalCivilMonth(c1)
  const d1: i32 = temporalCivilDay(c1)
  let years: i64 = 0
  let months: i64 = 0
  if (largest >= TEMPORAL_UNIT_MONTH) {
    // A candidate overshoots `two` when its month and day pass `two`'s in the
    // direction of travel: one step back then stops short of it.
    const byDay: i32 = temporalCompareI32(d1, temporalCivilDay(c2))
    const byMonth: i32 = temporalCompareI32(m1, temporalCivilMonth(c2))
    if (largest === TEMPORAL_UNIT_YEAR) {
      years = temporalMinus(toI64(temporalCivilYear(c2)), toI64(y1))
      const past: i32 = byMonth !== 0 ? byMonth : byDay
      if (years !== 0 && past === sign) {
        years = temporalMinus(years, toI64(sign))
      }
    }
    const base: i64 = temporalPlus(temporalTimes(temporalPlus(toI64(y1), years), 12), toI64(m1))
    const target: i64 = temporalPlus(
      temporalTimes(toI64(temporalCivilYear(c2)), 12),
      toI64(temporalCivilMonth(c2))
    )
    months = temporalMinus(target, base)
    if (months !== 0 && byDay === sign) {
      months = temporalMinus(months, toI64(sign))
    }
    if (years === TEMPORAL_OVERFLOW || months === TEMPORAL_OVERFLOW) {
      return Err(TEMPORAL_RANGE_ERROR)
    }
  }
  const start: i64 = temporalMovedEpochDay(y1, m1, d1, one, years, months, 0)
  if (!temporalDayInRange(start)) {
    return Err(temporalDayRangeText(start))
  }
  let days: i64 = temporalMinus(two, start)
  if (days === TEMPORAL_OVERFLOW) {
    return Err(TEMPORAL_RANGE_ERROR)
  }
  let weeks: i64 = 0
  if (largest === TEMPORAL_UNIT_WEEK) {
    weeks = temporalTruncDiv(days, 7)
    days = days % 7
  }
  return Ok(new TemporalDiff(years, months, weeks, days, temporalZeroSpan()))
}

/**
 * The difference from one wall-clock date-time to another, in units up to
 * `largest` (Temporal's DifferenceISODateTime).
 */
const temporalDateTimeUntil = (
  e1: i64,
  t1: i64,
  e2: i64,
  t2: i64,
  largest: i32
): Result<TemporalDiff, string> => {
  let time: TemporalSpan = temporalSpan(0, temporalSub(t2, t1).orReturn()).orReturn()
  const timeSign: i32 = time.sign()
  let adjusted: i64 = e2
  const dateSign: i32 = temporalSign(temporalSub(e2, e1).orReturn())
  if (timeSign !== 0 && dateSign !== 0 && timeSign !== dateSign) {
    adjusted = temporalAdd(e2, toI64(timeSign)).orReturn()
    time = time.plus(new TemporalSpan(timeSign > 0 ? -86400 : 86400, 0)).orReturn()
  }
  const date: TemporalDiff = temporalDateUntil(
    e1,
    adjusted,
    largest > TEMPORAL_UNIT_DAY ? largest : TEMPORAL_UNIT_DAY
  ).orReturn()
  if (largest < TEMPORAL_UNIT_DAY) {
    return Ok(
      new TemporalDiff(
        0,
        0,
        0,
        0,
        time.plus(new TemporalSpan(temporalMul(date.days, 86400).orReturn(), 0)).orReturn()
      )
    )
  }
  return Ok(new TemporalDiff(date.years, date.months, date.weeks, date.days, time))
}

/** @internal What a nudge answers: the record, the instant it lands on, and whether it rounded up a unit. */
class TemporalNudge {
  /** The nudged record. */
  readonly diff: TemporalDiff
  /** The instant it lands on. */
  readonly epoch: TemporalSpan
  /** Whether the rounding carried into the next unit. */
  readonly expanded: boolean

  /**
   * The nudge as given.
   *
   * @param diff the nudged record
   * @param epoch the instant it lands on
   * @param expanded whether the rounding carried
   */
  constructor(diff: TemporalDiff, epoch: TemporalSpan, expanded: boolean) {
    this.diff = diff
    this.epoch = epoch
    this.expanded = expanded
  }
}

/** Temporal's NudgeToCalendarUnit: round `d` in `unit`, a week or larger, or a day in a zone. */
const temporalNudgeCalendar = (
  sign: i32,
  d: TemporalDiff,
  dest: TemporalSpan,
  e1: i64,
  t1: i64,
  zone: TemporalZone | null,
  inc: i32,
  unit: i32,
  mode: i32
): Result<TemporalNudge, string> => {
  const incr: i64 = toI64(inc)
  const step: i64 = sign < 0 ? temporalSub(0, incr).orReturn() : incr
  let r1: i64 = 0
  let y1: i64 = d.years
  let mo1: i64 = d.months
  let w1: i64 = d.weeks
  let y2: i64 = d.years
  let mo2: i64 = d.months
  let w2: i64 = d.weeks
  let d1: i64 = 0
  let d2: i64 = 0
  if (unit === TEMPORAL_UNIT_YEAR) {
    r1 = temporalTruncTo(d.years, incr).orReturn()
    y1 = r1
    y2 = temporalAdd(r1, step).orReturn()
    mo1 = 0
    mo2 = 0
    w1 = 0
    w2 = 0
  } else if (unit === TEMPORAL_UNIT_MONTH) {
    r1 = temporalTruncTo(d.months, incr).orReturn()
    mo1 = r1
    mo2 = temporalAdd(r1, step).orReturn()
    w1 = 0
    w2 = 0
  } else if (unit === TEMPORAL_UNIT_WEEK) {
    const weeksStart: i64 = temporalDatePlus(e1, d.years, d.months, 0).orReturn()
    const weeksEnd: i64 = temporalAdd(weeksStart, d.days).orReturn()
    const more: TemporalDiff = temporalDateUntil(weeksStart, weeksEnd, TEMPORAL_UNIT_WEEK).orReturn()
    r1 = temporalTruncTo(temporalAdd(d.weeks, more.weeks).orReturn(), incr).orReturn()
    w1 = r1
    w2 = temporalAdd(r1, step).orReturn()
  } else {
    r1 = temporalTruncTo(d.days, incr).orReturn()
    d1 = r1
    d2 = temporalAdd(r1, step).orReturn()
  }
  const start: TemporalSpan = temporalOriginPlus(zone, e1, t1, y1, mo1, w1, d1).orReturn()
  const end: TemporalSpan = temporalOriginPlus(zone, e1, t1, y2, mo2, w2, d2).orReturn()
  const fromStart: i32 = temporalSpanCompare(dest, start)
  const toEnd: i32 = temporalSpanCompare(end, dest)
  if ((fromStart !== 0 && fromStart !== sign) || (toEnd !== 0 && toEnd !== sign)) {
    return Err(temporalRangeText("Duration: the rounding passes the end of its unit"))
  }
  if (temporalSpanCompare(end, start) === 0) {
    return Err(temporalRangeText("Duration: the unit to round in has no length"))
  }
  const num: TemporalSpan = dest.plus(start.negated().orReturn()).orReturn()
  const den: TemporalSpan = end.plus(start.negated().orReturn()).orReturn()
  const an: TemporalSpan = sign < 0 ? num.negated().orReturn() : num
  const ad: TemporalSpan = sign < 0 ? den.negated().orReturn() : den
  const r1Abs: i64 = r1 < 0 ? temporalSub(0, r1).orReturn() : r1
  const qOdd: boolean = ((incr < 2 ? r1Abs : temporalTruncDiv(r1Abs, incr)) & 1) === 1
  const away: boolean =
    temporalSpanCompare(an, ad) === 0 ||
    temporalRoundsAway(
      temporalUnsignedMode(mode, sign < 0),
      an.sign() !== 0,
      temporalSpanCompare(an.plus(an).orReturn(), ad),
      qOdd
    )
  if (away) {
    return Ok(new TemporalNudge(new TemporalDiff(y2, mo2, w2, d2, temporalZeroSpan()), end, true))
  }
  return Ok(new TemporalNudge(new TemporalDiff(y1, mo1, w1, d1, temporalZeroSpan()), start, false))
}

/** Temporal's NudgeToDayOrTime: round `d`, days counted as 24 hours, in `smallest`, a day at most. */
const temporalNudgeDayOrTime = (
  d: TemporalDiff,
  dest: TemporalSpan,
  largest: i32,
  inc: i32,
  smallest: i32,
  mode: i32
): Result<TemporalNudge, string> => {
  const time: TemporalSpan = d.time
    .plus(new TemporalSpan(temporalMul(d.days, 86400).orReturn(), 0))
    .orReturn()
  const rounded: TemporalSpan = temporalRoundSpan(time, smallest, inc, mode).orReturn()
  const wholeDays: i64 = time.truncDays().orReturn()
  const roundedDays: i64 = rounded.truncDays().orReturn()
  const expanded: boolean = temporalSign(temporalSub(roundedDays, wholeDays).orReturn()) === time.sign()
  const epoch: TemporalSpan = dest.plus(rounded.plus(time.negated().orReturn()).orReturn()).orReturn()
  if (largest < TEMPORAL_UNIT_DAY) {
    return Ok(new TemporalNudge(new TemporalDiff(d.years, d.months, d.weeks, 0, rounded), epoch, expanded))
  }
  const rest: TemporalSpan = rounded
    .plus(temporalSpan(temporalMul(temporalSub(0, roundedDays).orReturn(), 86400).orReturn(), 0).orReturn())
    .orReturn()
  return Ok(
    new TemporalNudge(new TemporalDiff(d.years, d.months, d.weeks, roundedDays, rest), epoch, expanded)
  )
}

/** Temporal's NudgeToZonedTime: round the time of `d` in `unit`, an hour at most, within its day in `zone`. */
const temporalNudgeZoned = (
  sign: i32,
  d: TemporalDiff,
  e1: i64,
  t1: i64,
  zone: TemporalZone,
  inc: i32,
  unit: i32,
  mode: i32
): Result<TemporalNudge, string> => {
  const startDay: i64 = temporalDatePlus(
    e1,
    d.years,
    d.months,
    temporalAdd(temporalMul(d.weeks, 7).orReturn(), d.days).orReturn()
  ).orReturn()
  const start: TemporalSpan = temporalLocalEpoch(zone, startDay, t1).orReturn()
  const end: TemporalSpan = temporalLocalEpoch(
    zone,
    temporalAdd(startDay, toI64(sign)).orReturn(),
    t1
  ).orReturn()
  const daySpan: TemporalSpan = end.plus(start.negated().orReturn()).orReturn()
  const rounded: TemporalSpan = temporalRoundSpan(d.time, unit, inc, mode).orReturn()
  const beyond: TemporalSpan = rounded.plus(daySpan.negated().orReturn()).orReturn()
  const past: i32 = beyond.sign()
  if (past === 0 || past === sign) {
    const again: TemporalSpan = temporalRoundSpan(beyond, unit, inc, mode).orReturn()
    const days: i64 = temporalAdd(d.days, toI64(sign)).orReturn()
    return Ok(
      new TemporalNudge(
        new TemporalDiff(d.years, d.months, d.weeks, days, again),
        end.plus(again).orReturn(),
        true
      )
    )
  }
  return Ok(
    new TemporalNudge(
      new TemporalDiff(d.years, d.months, d.weeks, d.days, rounded),
      start.plus(rounded).orReturn(),
      false
    )
  )
}

/** Temporal's BubbleRelativeDuration: carry a rounded-up unit on into the larger ones, up to `largest`. */
const temporalBubble = (
  sign: i32,
  d: TemporalDiff,
  nudged: TemporalSpan,
  e1: i64,
  t1: i64,
  zone: TemporalZone | null,
  largest: i32,
  from: i32
): Result<TemporalDiff, string> => {
  let out: TemporalDiff = d
  if (from < TEMPORAL_UNIT_WEEK && largest === TEMPORAL_UNIT_WEEK) {
    const week: TemporalDiff | null = temporalBubbleTo(
      TEMPORAL_UNIT_WEEK,
      sign,
      out,
      nudged,
      e1,
      t1,
      zone
    ).orReturn()
    if (week === null) {
      return Ok(out)
    }
    out = week
  }
  if (from < TEMPORAL_UNIT_MONTH && largest >= TEMPORAL_UNIT_MONTH) {
    const month: TemporalDiff | null = temporalBubbleTo(
      TEMPORAL_UNIT_MONTH,
      sign,
      out,
      nudged,
      e1,
      t1,
      zone
    ).orReturn()
    if (month === null) {
      return Ok(out)
    }
    out = month
  }
  if (from < TEMPORAL_UNIT_YEAR && largest >= TEMPORAL_UNIT_YEAR) {
    const year: TemporalDiff | null = temporalBubbleTo(
      TEMPORAL_UNIT_YEAR,
      sign,
      out,
      nudged,
      e1,
      t1,
      zone
    ).orReturn()
    if (year === null) {
      return Ok(out)
    }
    out = year
  }
  return Ok(out)
}

/**
 * One step of the bubble: `out` with one more of `unit` and nothing below it,
 * or null when that end lies past `nudged`.
 */
const temporalBubbleTo = (
  unit: i32,
  sign: i32,
  out: TemporalDiff,
  nudged: TemporalSpan,
  e1: i64,
  t1: i64,
  zone: TemporalZone | null
): Result<TemporalDiff | null, string> => {
  const s: i64 = toI64(sign)
  const years: i64 = unit === TEMPORAL_UNIT_YEAR ? temporalAdd(out.years, s).orReturn() : out.years
  let months: i64 = unit === TEMPORAL_UNIT_MONTH ? temporalAdd(out.months, s).orReturn() : out.months
  if (unit === TEMPORAL_UNIT_YEAR) {
    months = 0
  }
  const weeks: i64 = unit === TEMPORAL_UNIT_WEEK ? temporalAdd(out.weeks, s).orReturn() : 0
  const end: TemporalSpan = temporalOriginPlus(zone, e1, t1, years, months, weeks, 0).orReturn()
  const short: i32 = temporalSpanCompare(nudged, end)
  if (short !== 0 && short !== sign) {
    const none: TemporalDiff | null = null
    return Ok(none)
  }
  return Ok(new TemporalDiff(years, months, weeks, 0, temporalZeroSpan()))
}

/** The nudge `temporalRoundRelative` rounds `d` by: calendar units, a zoned day or time, or a plain one. */
const temporalNudge = (
  sign: i32,
  d: TemporalDiff,
  dest: TemporalSpan,
  e1: i64,
  t1: i64,
  zone: TemporalZone | null,
  s: TemporalSettings
): Result<TemporalNudge, string> => {
  if (s.smallest >= TEMPORAL_UNIT_WEEK || (zone !== null && s.smallest === TEMPORAL_UNIT_DAY)) {
    return temporalNudgeCalendar(sign, d, dest, e1, t1, zone, s.inc, s.smallest, s.mode)
  }
  if (zone !== null) {
    return temporalNudgeZoned(sign, d, e1, t1, zone, s.inc, s.smallest, s.mode)
  }
  return temporalNudgeDayOrTime(d, dest, s.largest, s.inc, s.smallest, s.mode)
}

/**
 * Temporal's RoundRelativeDuration: `d`, from the wall-clock origin `e1`,
 * `t1` to the instant `dest`, rounded by `s`.
 */
const temporalRoundRelative = (
  d: TemporalDiff,
  dest: TemporalSpan,
  e1: i64,
  t1: i64,
  zone: TemporalZone | null,
  s: TemporalSettings
): Result<TemporalDiff, string> => {
  const sign: i32 = d.sign() < 0 ? -1 : 1
  const nudge: TemporalNudge = temporalNudge(sign, d, dest, e1, t1, zone, s).orReturn()
  if (nudge.expanded && s.smallest !== TEMPORAL_UNIT_WEEK) {
    const from: i32 = s.smallest > TEMPORAL_UNIT_DAY ? s.smallest : TEMPORAL_UNIT_DAY
    return temporalBubble(sign, nudge.diff, nudge.epoch, e1, t1, zone, s.largest, from)
  }
  return Ok(nudge.diff)
}

/** The settings of a date's difference: units from a day up, days by default. */
const temporalDateSettings = (
  what: string,
  options: DifferenceOptions,
  since: boolean
): Result<TemporalSettings, string> =>
  temporalDifferenceSettings(
    what,
    options,
    since,
    TEMPORAL_UNIT_DAY,
    TEMPORAL_UNIT_YEAR,
    TEMPORAL_UNIT_DAY,
    TEMPORAL_UNIT_DAY
  )

/**
 * The difference from one wall-clock date-time to another, rounded by `s`
 * against the calendar and negated for `since` (Temporal's
 * DifferencePlainDateTimeWithRounding).
 */
const temporalWallDifference = (
  e1: i64,
  t1: i64,
  e2: i64,
  t2: i64,
  s: TemporalSettings,
  since: boolean
): Result<Duration, string> => {
  const exact: TemporalDiff = temporalDateTimeUntil(e1, t1, e2, t2, s.largest).orReturn()
  const d: TemporalDiff = s.rounds()
    ? temporalRoundRelative(exact, temporalLocalEpoch(null, e2, t2).orReturn(), e1, t1, null, s).orReturn()
    : exact
  const out: Duration = d.toDuration(s.largest > TEMPORAL_UNIT_DAY ? TEMPORAL_UNIT_DAY : s.largest).orReturn()
  return Ok(since ? out.negated() : out)
}

/** Raise Temporal's `TypeError` for a `with` that names no field. */
const temporalNoFields = (what: string): Result<void, string> =>
  Err(`TypeError: ${what}: name at least one field to change`)

/** Whether `overflow` is `"reject"`, raising on anything but it and `"constrain"`. */
const temporalRejects = (what: string, options: AssignOptions | null): Result<boolean, string> => {
  const overflow: string = options === null ? "constrain" : options.overflow!
  if (overflow === "reject") {
    return Ok(true)
  }
  if (overflow !== "constrain") {
    return Err(temporalRangeText(`${what}: overflow ${overflow} is not constrain or reject`))
  }
  return Ok(false)
}

/** `field`, or `own` where it was left out. */
const temporalField = (field: i32, own: i32): i32 => (field === TEMPORAL_ABSENT_FIELD ? own : field)

/** `x` clamped to `0..most`, or as it is when `reject`. */
const temporalClamp = (x: i32, most: i32, reject: boolean): i32 => {
  if (reject) {
    return x
  }
  if (x < 0) {
    return 0
  }
  return x > most ? most : x
}

/** The date `with` lands on: a month or day under 1 raises; past their range they clamp unless `reject`. */
const temporalRegulatedDate = (
  what: string,
  year: i32,
  month: i32,
  day: i32,
  reject: boolean
): Result<PlainDate, string> => {
  if (month < 1 || day < 1) {
    return Err(temporalRangeText(`${what}: month and day start at 1`))
  }
  if (reject || year < -271821 || year > 275760) {
    return plainDateOf(year, month, day)
  }
  const m: i32 = month > 12 ? 12 : month
  const most: i32 = temporalDaysInMonth(toI64(year), m)
  return plainDateOf(year, m, day > most ? most : day)
}

// ---------------------------------------------------------------------------
// The string reader: RFC 9557 date-times (ISO 8601 with RFC 3339's offsets and
// bracketed annotations) and ISO 8601 durations, as Temporal's grammar reads
// them.
// ---------------------------------------------------------------------------

/** @internal One parse of a Temporal string; `ok` is false once anything is wrong. Not part of Temporal. */
class TemporalReader {
  /** The text being read. */
  readonly text: string
  /** The offset's nanoseconds east of UTC, when `hasOffset`. */
  offsetNanos: i64
  /** The index of the next character. */
  at: i32
  /** The date's fields, when `hasDate`. */
  year: i32
  month: i32
  day: i32
  /** The time's fields, when `hasTime`; midnight otherwise. */
  hour: i32
  minute: i32
  second: i32
  /** The nanoseconds past `second`. */
  fraction: i32
  /** Where the time zone annotation's name starts, if one was read. */
  zoneStart: i32
  /** Where the time zone annotation's name ends, or 0 where none was read: a name follows its `[`. */
  zoneEnd: i32
  /** Whether the text has parsed so far. */
  ok: boolean
  /** Whether a date was read. */
  hasDate: boolean
  /** Whether a time was read. */
  hasTime: boolean
  /** Whether a `Z` was read in the offset's place. */
  utc: boolean
  /** Whether a numeric offset was read. */
  hasOffset: boolean
  /** Whether the string's calendar, if it names one, is `iso8601`. */
  isoCalendar: boolean

  /**
   * A reader at the start of `text`.
   *
   * @param text the string to read
   */
  constructor(text: string) {
    this.text = text
    this.at = 0
    this.ok = true
    this.hasDate = false
    this.year = 0
    this.month = 1
    this.day = 1
    this.hasTime = false
    this.hour = 0
    this.minute = 0
    this.second = 0
    this.fraction = 0
    this.utc = false
    this.hasOffset = false
    this.offsetNanos = 0
    this.zoneStart = 0
    this.zoneEnd = 0
    this.isoCalendar = true
  }

  /**
   * The character code at `at + ahead`, or -1 past the end.
   *
   * @param ahead how far past `at` to look, 0 or 1
   * @returns the code
   */
  peek(ahead: i32): i32 {
    const i: i32 = this.at
    if (i < 0 || i >= toI32(this.text.length)) {
      return -1
    }
    if (ahead === 0) {
      return toI32(this.text.charCodeAt(i))
    }
    if (ahead !== 1 || i >= toI32(this.text.length) - 1) {
      return -1 // the reader looks at most one character ahead
    }
    return toI32(this.text.charCodeAt(i + 1))
  }

  /** Move `at` one character on; at the end it stays there, and every caller has just seen a character. */
  step(): void {
    const i: i32 = this.at
    if (i >= 0 && i < toI32(this.text.length)) {
      this.at = i + 1
    }
  }

  /**
   * Whether the character `ahead` past `at` is a decimal digit.
   *
   * @param ahead how far past `at` to look, 0 or 1
   * @returns whether it is one
   */
  digitAt(ahead: i32): boolean {
    const c: i32 = this.peek(ahead)
    return c >= 48 && c <= 57
  }

  /**
   * Whether every character has been read.
   *
   * @returns whether the reader is at the end
   */
  done(): boolean {
    return this.at >= toI32(this.text.length)
  }

  /**
   * Consume `c` if it is next.
   *
   * @param c the character code
   * @returns whether it was there
   */
  eat(c: i32): boolean {
    if (this.peek(toI32(0)) === c) {
      this.step()
      return true
    }
    return false
  }

  /**
   * Read exactly `count` digits as a number, or mark the parse failed.
   *
   * @param count how many digits
   * @returns their value, or 0 on failure
   */
  digits(count: i32): i32 {
    // At most six digits, so the u32 sum never wraps.
    let value: u32 = 0
    for (let i: i32 = 0; i < count; i++) {
      const c: i32 = this.peek(toI32(0))
      if (c < 48 || c > 57) {
        this.ok = false
        return 0
      }
      value = value * 10 + toU32(c - 48)
      this.step()
    }
    return toI32(value)
  }

  /**
   * Read a `.` or `,` and one to nine digits as nanoseconds, if one is next.
   *
   * @returns the nanoseconds the fraction names, or 0 when there is none
   */
  fractionDigits(): i32 {
    const c: i32 = this.peek(toI32(0))
    if ((c !== 46 && c !== 44) || !this.digitAt(toI32(1))) {
      return 0
    }
    this.step()
    // At most nine digits, so the u32 sum never wraps.
    let value: u32 = 0
    let count: i32 = 0
    while (this.digitAt(toI32(0))) {
      if (count >= 9) {
        this.ok = false
        return 0
      }
      value = value * 10 + toU32(this.peek(toI32(0))) - 48
      count = count + 1
      this.step()
    }
    while (count < 9) {
      value = value * 10
      count = count + 1
    }
    return toI32(value)
  }

  /**
   * Read a year: `YYYY` or `±YYYYYY`.
   *
   * @returns the year, or 0 on failure
   */
  readYear(): i32 {
    const sign: i32 = this.peek(toI32(0))
    if (sign !== 43 && sign !== 45) {
      return this.digits(toI32(4))
    }
    this.step()
    const year: i32 = this.digits(toI32(6))
    if (sign === 43) {
      return year
    }
    if (year === 0) {
      this.ok = false // -000000 is not a year
    }
    return toI32(0 - toI64(year))
  }

  /**
   * Read a date: `YYYY-MM-DD`, `±YYYYYY-MM-DD`, or either without the dashes.
   * It reads the year itself rather than through `readYear`, whose call costs
   * the parse bench 0.29% of its instructions.
   */
  readDate(): void {
    const sign: i32 = this.peek(toI32(0))
    let year: i32 = 0
    if (sign === 43 || sign === 45) {
      this.step()
      year = this.digits(toI32(6))
      if (sign !== 43 && year === 0) {
        this.ok = false // -000000 is not a year
      }
      if (sign !== 43) {
        year = toI32(0 - toI64(year))
      }
    } else {
      year = this.digits(toI32(4))
    }
    const extended: boolean = this.eat(toI32(45))
    const month: i32 = this.digits(toI32(2))
    if (extended && !this.eat(toI32(45))) {
      this.ok = false
    }
    const day: i32 = this.digits(toI32(2))
    if (!this.ok) {
      return
    }
    if (month < 1 || month > 12 || day < 1 || day > temporalDaysInMonth(toI64(year), month)) {
      this.ok = false
      return
    }
    this.hasDate = true
    this.year = year
    this.month = month
    this.day = day
  }

  /** Read a time: `HH`, `HH:MM`, `HH:MM:SS[.f]`, or the same without colons. */
  readTime(): void {
    this.hour = this.digits(toI32(2))
    if (this.digitAt(toI32(0)) || this.peek(toI32(0)) === 58) {
      const extended: boolean = this.eat(toI32(58))
      this.minute = this.digits(toI32(2))
      if ((extended && this.peek(toI32(0)) === 58) || (!extended && this.digitAt(toI32(0)))) {
        if (extended) {
          this.step()
        }
        this.second = this.digits(toI32(2))
        this.fraction = this.fractionDigits()
      }
    }
    if (this.second === 60) {
      this.second = 59 // a leap second reads as the second before it
    }
    if (this.hour > 23 || this.minute > 59 || this.second > 59) {
      this.ok = false
    }
    this.hasTime = this.ok
  }

  /** Read `Z`, or a `±HH[:MM[:SS[.f]]]` offset, if one is next. */
  readOffset(): void {
    const c: i32 = this.peek(toI32(0))
    if (c === 90 || c === 122) {
      this.step()
      this.utc = true
      return
    }
    if (c !== 43 && c !== 45) {
      return
    }
    this.step()
    const hours: i32 = this.digits(toI32(2))
    let minutes: i32 = 0
    let seconds: i32 = 0
    let fraction: i32 = 0
    if (this.digitAt(toI32(0)) || this.peek(toI32(0)) === 58) {
      const extended: boolean = this.eat(toI32(58))
      minutes = this.digits(toI32(2))
      if ((extended && this.peek(toI32(0)) === 58) || (!extended && this.digitAt(toI32(0)))) {
        if (extended) {
          this.step()
        }
        seconds = this.digits(toI32(2))
        fraction = this.fractionDigits()
      }
    }
    if (hours > 23 || minutes > 59 || seconds > 59) {
      this.ok = false
      return
    }
    // The tests above leave each field in range, so these restate the ranges for the sum.
    const h: integer<0, 23> = hours >= 0 && hours <= 23 ? hours : 0
    const m: integer<0, 59> = minutes >= 0 && minutes <= 59 ? minutes : 0
    const sec: integer<0, 59> = seconds >= 0 && seconds <= 59 ? seconds : 0
    const frac: integer<0, 999999999> = fraction >= 0 && fraction <= 999999999 ? fraction : 0
    const total: i64 = (toI64(h) * 3600 + toI64(m) * 60 + toI64(sec)) * 1000000000 + toI64(frac)
    this.hasOffset = true
    this.offsetNanos = c === 43 ? total : 0 - total
  }

  /**
   * Read the bracketed annotations: at most one time zone, first, then
   * `key=value` pairs, each spelled as the grammar spells them. Two calendars
   * where either is critical, and an unknown critical key, fail the parse; a
   * calendar other than `iso8601` only clears `isoCalendar`, for the types
   * that hold a calendar to refuse.
   */
  readAnnotations(): void {
    let calendars: i32 = 0
    let criticalCalendar: boolean = false
    let first: boolean = true
    while (this.ok && this.eat(toI32(91))) {
      const critical: boolean = this.eat(toI32(33))
      const start: i32 = this.at
      while (!this.done() && this.peek(toI32(0)) !== 93) {
        this.step()
      }
      if (this.done() || this.at === start) {
        this.ok = false
        return
      }
      // The annotation is `text[start, end)`, read in place: a substring per
      // pass would be kept until the caller's memory is released (NL9018).
      const end: i32 = this.at
      this.step()
      let eq: i32 = start
      while (eq < end && temporalCharAt(this.text, eq) !== 61) {
        eq = eq + 1
      }
      if (eq >= end) {
        // A time zone: only first, only once, and spelled as the grammar's
        // TimeZoneIdentifier. Whether the zone exists is asked only by
        // `zonedDateTimeFrom`, the one reader that holds a zone.
        if (!first || !temporalIsTimeZoneName(this.text, start, end)) {
          this.ok = false
          return
        }
        this.zoneStart = start
        this.zoneEnd = end
      } else {
        const text: string = this.text
        if (!temporalIsAnnotationKey(text, start, eq) || !temporalIsAnnotationValue(text, eq + 1, end)) {
          this.ok = false
          return
        }
        if (temporalRangeIs(text, start, eq, "u-ca")) {
          if (calendars < 2) {
            calendars = calendars + 1 // only none, one or more than one matters
          }
          criticalCalendar = criticalCalendar || critical
          // The first calendar is the string's; only a type that holds a
          // calendar refuses one other than iso8601 (`isoCalendar`).
          if (calendars === 1) {
            this.isoCalendar = temporalRangeIs(text, eq + 1, end, "iso8601")
          }
        } else if (critical) {
          this.ok = false
          return
        }
      }
      first = false
    }
    if (calendars > 1 && criticalCalendar) {
      this.ok = false
    }
  }

  /**
   * Read a whole date-time string: a date, then optionally `T`, `t` or a space
   * and a time, an offset, and annotations, to the end of the text.
   */
  readDateTime(): void {
    this.readDate()
    if (!this.ok) {
      return
    }
    const c: i32 = this.peek(toI32(0))
    if ((c === 84 || c === 116 || c === 32) && this.digitAt(toI32(1))) {
      this.step()
      this.readTime()
      if (this.ok) {
        this.readOffset()
      }
    }
    if (this.ok) {
      this.readAnnotations()
    }
    if (!this.done()) {
      this.ok = false
    }
  }

  /** Read the year and month alone: `YYYY-MM`, `±YYYYYY-MM`, or either without the dash, then annotations. */
  readYearMonth(): void {
    const year: i32 = this.readYear()
    this.eat(toI32(45))
    const month: i32 = this.digits(toI32(2))
    if (month < 1 || month > 12) {
      this.ok = false
    }
    this.finishShort(year, month, toI32(1))
  }

  /** Read the month and day alone: `MM-DD`, `--MM-DD`, or either without the dash, then annotations. */
  readMonthDay(): void {
    if (this.eat(toI32(45)) && !this.eat(toI32(45))) {
      this.ok = false
    }
    const month: i32 = this.digits(toI32(2))
    this.eat(toI32(45))
    const day: i32 = this.digits(toI32(2))
    if (month < 1 || month > 12 || day < 1 || day > temporalDaysInMonth(toI64(1972), month)) {
      this.ok = false
    }
    this.finishShort(toI32(1972), month, day)
  }

  /** Keep a short form's date, then read its annotations and require the end. */
  finishShort(year: i32, month: i32, day: i32): void {
    if (!this.ok) {
      return
    }
    this.hasDate = true
    this.year = year
    this.month = month
    this.day = day
    this.readAnnotations()
    if (!this.done()) {
      this.ok = false
    }
  }
}

// The annotation checks read `text[from, to)` in place, so that reading
// annotations allocates nothing.

/** Whether `text[from, to)` is an annotation key: a lowercase letter or `_`, then lowercase letters, digits, `_` or `-`. */
const temporalIsAnnotationKey = (text: string, from: i32, to: i32): boolean => {
  if (to <= from) {
    return false
  }
  for (let i: i32 = from; i < to; i++) {
    const c: i32 = temporalCharAt(text, i)
    const letter: boolean = (c >= 97 && c <= 122) || c === 95
    if (!letter && (i === from || !((c >= 48 && c <= 57) || c === 45))) {
      return false
    }
  }
  return true
}

/** Whether `c` is an ASCII letter or digit. */
const temporalIsAlphaNumeric = (c: i32): boolean =>
  (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122)

/** Whether `text[from, to)` is an annotation value: runs of ASCII letters and digits joined by single `-`. */
const temporalIsAnnotationValue = (text: string, from: i32, to: i32): boolean => {
  let inRun: boolean = false
  for (let i: i32 = from; i < to; i++) {
    const c: i32 = temporalCharAt(text, i)
    if (temporalIsAlphaNumeric(c)) {
      inRun = true
    } else if (c === 45 && inRun) {
      inRun = false
    } else {
      return false
    }
  }
  return inRun
}

/**
 * Whether `text[from, to)` is a TimeZoneIdentifier by Temporal's grammar: an
 * offset, `±HH`, `±HHMM` or `±HH:MM`, or names joined by `/`, each starting
 * with a letter, `.` or `_` and going on in letters, digits, `.`, `_`, `-` or
 * `+`.
 */
const temporalIsTimeZoneName = (text: string, from: i32, to: i32): boolean => {
  if (from < 0 || from >= to) {
    return false
  }
  const n: i64 = toI64(to) - toI64(from)
  const first: i32 = temporalCharAt(text, from)
  if (first === 43 || first === 45) {
    const hours: i32 = temporalFastTwo(text, from + 1)
    if (hours < 0 || hours > 23) {
      return false
    }
    if (n === 3) {
      return true
    }
    // `±HHMM`, or `±HH:MM` with the colon; positions are summed in i64,
    // which `from + 4` cannot leave.
    const colon: boolean = n === 6 && temporalCharAt(text, toI32(toI64(from) + 3)) === 58
    if (n !== 5 && !colon) {
      return false
    }
    const minutes: i32 = temporalFastTwo(text, toI32(colon ? toI64(from) + 4 : toI64(from) + 3))
    return minutes >= 0 && minutes <= 59
  }
  let empty: boolean = true
  for (let i: i32 = from; i < to; i++) {
    const c: i32 = temporalCharAt(text, i)
    if (c === 47) {
      if (empty) {
        return false
      }
      empty = true
    } else {
      const leading: boolean = (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 46 || c === 95
      if (!leading && (empty || !(temporalIsAlphaNumeric(c) || c === 45 || c === 43))) {
        return false
      }
      empty = false
    }
  }
  return !empty // the last name may not be empty either
}

/** Whether `text[from, to)` is `want`, ignoring the case of ASCII letters; `want` is lowercase. */
const temporalRangeIs = (text: string, from: i32, to: i32, want: string): boolean => {
  if (toI64(to) - toI64(from) !== toI64(want.length)) {
    return false
  }
  for (let i: i32 = 0; i < toI32(want.length); i++) {
    let c: i32 = temporalCharAt(text, toI32(toI64(from) + toI64(i)))
    if (c >= 65 && c <= 90) {
      c = c + 32
    }
    if (c !== temporalCharAt(want, i)) {
      return false
    }
  }
  return true
}

// The fast paths. Nearly every string a program reads is in the one form
// `toString` writes: `YYYY-MM-DD`, then `THH:MM`, `:SS` and a fraction. These
// read exactly that form, straight from the string, with no reader to
// allocate and no range to check (a four-digit year is always inside it).
// Anything else, valid or not, answers -1 and goes to `TemporalReader`, so a
// fast path accepts only strings the reader would read the same way.

/** The character code at `at`, or -1 outside the text. */
const temporalCharAt = (text: string, at: i32): i32 =>
  at >= 0 && at < toI32(text.length) ? toI32(text.charCodeAt(at)) : -1

/** Whether `c` is `T`, `t` or a space, which may stand between a date and a time. */
const temporalIsTimeDesignator = (c: i32): boolean => c === 84 || c === 116 || c === 32

/** The two decimal digits at `at` as a number, or -1 when either is not a digit. */
const temporalFastTwo = (text: string, at: i32): integer<-1, 99> => {
  if (at < 0 || at >= toI32(text.length) - 1) {
    return -1
  }
  // A code below `0` wraps past 9 here, so one test refuses either side.
  const high: u32 = toU32(toI32(text.charCodeAt(at))) - 48
  const low: u32 = toU32(toI32(text.charCodeAt(at + 1))) - 48
  if (high > 9 || low > 9) {
    return -1
  }
  // `high` and `low` are digits, so the test is always true; it states the range.
  const v: i32 = toI32(high * 10 + low)
  return v >= 0 && v <= 99 ? v : -1
}

/**
 * The date `YYYY-MM-DD` at the start of `text`, packed as
 * `temporalCivilOfEpochDay` packs one, or -1 when the text does not start
 * with one in exactly that form or the date does not exist.
 */
const temporalFastDate = (text: string): i64 => {
  const century: integer<-1, 99> = temporalFastTwo(text, 0)
  const yy: integer<-1, 99> = temporalFastTwo(text, 2)
  const month: i32 = temporalFastTwo(text, 5)
  const day: i32 = temporalFastTwo(text, 8)
  if (century < 0 || yy < 0 || month < 1 || month > 12 || day < 1) {
    return -1
  }
  if (temporalCharAt(text, 4) !== 45 || temporalCharAt(text, 7) !== 45) {
    return -1
  }
  const year: i32 = century * 100 + yy
  if (day > temporalDaysInMonth(toI64(year), month)) {
    return -1
  }
  return (toI64(year) + 400000) * 512 + toI64(month) * 32 + toI64(day)
}

/**
 * The time `HH:MM`, `HH:MM:SS` or `HH:MM:SS.f` that runs from index 11, just
 * past a date and its designator, to exactly `end`, as nanoseconds since
 * midnight, or -1 when it is not in that form. Second 60 reads as 59, as the reader reads it.
 */
const temporalFastTime = (text: string, end: i32): i64 => {
  const at: i32 = 11
  const hour: i32 = temporalFastTwo(text, at)
  const minute: i32 = temporalFastTwo(text, at + 3)
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59 || temporalCharAt(text, at + 2) !== 58) {
    return -1
  }
  let second: i32 = 0
  let fraction: u32 = 0
  let i: i32 = at + 5
  if (i < end) {
    second = temporalFastTwo(text, i + 1)
    if (temporalCharAt(text, i) !== 58 || second < 0 || second > 60) {
      return -1
    }
    if (second === 60) {
      second = 59
    }
    i = i + 3
    if (i < end) {
      const dot: i32 = temporalCharAt(text, i)
      const digits: i32 = end - i - 1
      if ((dot !== 46 && dot !== 44) || digits < 1 || digits > 9) {
        return -1
      }
      for (let k: i32 = i + 1; k < end; k++) {
        const d: u32 = toU32(temporalCharAt(text, k)) - 48
        if (d > 9) {
          return -1
        }
        fraction = fraction * 10 + d
      }
      for (let k: i32 = digits; k < 9; k++) {
        fraction = fraction * 10
      }
      i = end
    }
  }
  if (i !== end) {
    return -1
  }
  return (toI64(hour) * 3600 + toI64(minute) * 60 + toI64(second)) * 1000000000 + toI64(toI32(fraction))
}

/**
 * Whether the date `r` read is inside Temporal's range: a date from
 * -271821-04-19 to +275760-09-13, and with `withTime`, a date-time after
 * -271821-04-19T00:00. The reader has already checked the month and day,
 * and reads a year of up to six digits.
 */
const temporalReadInRange = (r: TemporalReader, withTime: boolean): boolean => {
  if (!temporalYearInRange(r.year)) {
    return false
  }
  // Fields that are no date give `TEMPORAL_OVERFLOW`, below the least epoch day.
  const day: i64 = temporalEpochDayOf(r.year, r.month, r.day)
  if (day < TEMPORAL_MIN_EPOCH_DAY || day > TEMPORAL_MAX_EPOCH_DAY) {
    return false
  }
  const midnight: boolean = r.hour === 0 && r.minute === 0 && r.second === 0 && r.fraction === 0
  return !(withTime && day === TEMPORAL_MIN_EPOCH_DAY && midnight)
}

/** The reader after reading `text` as a date-time string. */
const temporalReadDateTime = (text: string): TemporalReader => {
  const r: TemporalReader = new TemporalReader(text)
  r.readDateTime()
  return r
}

// ---------------------------------------------------------------------------
// PlainDate
// ---------------------------------------------------------------------------

/**
 * What a public class's constructor takes first, which no other module can
 * name: a value is built by its `...Of` factory, which checks the fields and
 * answers a `RangeError` in a `Result`.
 */
enum TemporalSeal {
  Checked,
}

/**
 * The date `isoYear-isoMonth-isoDay`, as `new Temporal.PlainDate(y, m, d)`,
 * or a `RangeError` when the fields name no date, or one outside Temporal's
 * range of -271821-04-19 to +275760-09-13.
 *
 * @param isoYear the year
 * @param isoMonth the month, 1 to 12
 * @param isoDay the day of the month, from 1
 * @returns the date, or the `RangeError`
 */
export const plainDateOf = (isoYear: i32, isoMonth: i32, isoDay: i32): Result<PlainDate, string> => {
  temporalCheckDate("PlainDate", toI64(isoYear), toI64(isoMonth), toI64(isoDay)).orReturn()
  // The fields are a date, so `epochDay` is not `TEMPORAL_OVERFLOW`; were it,
  // it would be below the least epoch day.
  const epochDay: i64 = temporalEpochDayOf(isoYear, isoMonth, isoDay)
  if (epochDay < TEMPORAL_MIN_EPOCH_DAY || epochDay > TEMPORAL_MAX_EPOCH_DAY) {
    return Err(temporalRangeText("PlainDate: the date is outside Temporal's range"))
  }
  return Ok(new PlainDate(TemporalSeal.Checked, isoYear, isoMonth, isoDay, epochDay))
}

/**
 * A calendar date with no time and no time zone: `Temporal.PlainDate` in the
 * ISO 8601 calendar. Every field is Temporal's getter of the same name.
 */
export class PlainDate {
  /** The month as Temporal codes it: `M01` to `M12`. */
  readonly monthCode: string
  /** The calendar, always `iso8601`. */
  readonly calendarId: string
  /** @internal The days since 1970-01-01; not part of Temporal. */
  readonly epochDay: i64
  /** The year; negative before 1 BCE's year 0. */
  readonly year: i32
  /** The month, 1 to 12. */
  readonly month: i32
  /** The day of the month, from 1. */
  readonly day: i32
  /** The weekday, 1 for Monday to 7 for Sunday. */
  readonly dayOfWeek: i32
  /** The day of the year, 1 for 1 January. */
  readonly dayOfYear: i32
  /** The ISO week number, 1 to 53. */
  readonly weekOfYear: i32
  /** The year the ISO week belongs to, which differs from `year` near New Year. */
  readonly yearOfWeek: i32
  /** Days in a week: 7. */
  readonly daysInWeek: i32
  /** Days in this date's month. */
  readonly daysInMonth: i32
  /** Days in this date's year: 365 or 366. */
  readonly daysInYear: i32
  /** Months in a year: 12. */
  readonly monthsInYear: i32
  /** Whether this date's year is a leap year. */
  readonly inLeapYear: boolean

  /**
   * @internal The date `isoYear-isoMonth-isoDay`, which `plainDateOf` has
   * checked; `epochDay` is its days since 1970-01-01.
   *
   * @param _seal what only this module can name
   * @param isoYear the year
   * @param isoMonth the month, 1 to 12
   * @param isoDay the day of the month, from 1
   * @param epochDay the days since 1970-01-01
   */
  constructor(_seal: TemporalSeal, isoYear: i32, isoMonth: i32, isoDay: i32, epochDay: i64) {
    const y: i64 = toI64(isoYear)
    const leap: boolean = temporalIsLeapYear(y)
    const doy: i32 = temporalDayOfYear(isoMonth, isoDay, leap)
    const dow: i32 = temporalDayOfWeek(epochDay)
    let week: i32 = toI32((toI64(doy) - toI64(dow) + 10) / 7)
    let weekYear: i32 = isoYear
    // Only the first and last days of a year can be in another year's week, so
    // the 52-or-53 question is asked only there. The checked year is far
    // inside `i32`, so the year either side of it is exact.
    if (week < 1) {
      weekYear = toI32(toI64(isoYear) - 1)
      week = temporalWeeksInYear(weekYear)
    } else if (week === 53 && temporalWeeksInYear(isoYear) === 52) {
      weekYear = toI32(toI64(isoYear) + 1)
      week = 1
    }
    this.year = isoYear
    this.month = isoMonth
    this.day = isoDay
    this.monthCode = temporalMonthCode(isoMonth)
    this.calendarId = "iso8601"
    this.dayOfWeek = dow
    this.dayOfYear = doy
    this.weekOfYear = week
    this.yearOfWeek = weekYear
    this.daysInWeek = 7
    this.daysInMonth = temporalMonthLength(isoMonth, leap)
    this.daysInYear = leap ? 366 : 365
    this.monthsInYear = 12
    this.inLeapYear = leap
    this.epochDay = epochDay
  }

  /**
   * The date as Temporal writes it: `2024-01-15`, or `+012345-01-15` for a
   * year past 9999 or before 0.
   *
   * @returns the ISO 8601 form
   */
  toString(): string {
    const out: u8[] = new Array<u8>(TEMPORAL_TEXT_MAX)
    if (this.year >= 0 && this.year <= 9999) {
      return temporalText(out, temporalPutDate4(out, 0, this.year, this.month, this.day))
    }
    const end: i32 = temporalPutDate(out, 0, this.year, this.month, this.day)
    return temporalText(out, end)
  }

  /**
   * The same string as `toString`, which is what `JSON.stringify` writes.
   *
   * @returns the ISO 8601 form
   */
  toJSON(): string {
    return this.toString()
  }

  /**
   * The same string as `toString`: this module formats for no locale.
   *
   * @returns the ISO 8601 form
   */
  toLocaleString(): string {
    return this.toString()
  }

  /**
   * Whether `other` is the same date.
   *
   * @param other the date to compare with
   * @returns whether the two are equal
   */
  equals(other: PlainDate): boolean {
    return this.epochDay === other.epochDay
  }

  /**
   * This date moved by `duration`: its years and months first, with a day
   * past the end of the new month moved back to its last day (Temporal's
   * `overflow: "constrain"`), then its weeks and days, then whole days of its
   * time fields. Answers `Err` with the `RangeError` text when the answer is outside
   * Temporal's range.
   *
   * @param duration how far to move
   * @returns the new date
   */
  add(duration: Duration): Result<PlainDate, string> {
    let days: i64 = temporalPlus(temporalTimes(duration.weeks, 7), duration.days)
    if (!temporalNoTime(duration)) {
      days = temporalPlus(days, temporalDurationSpan(duration, false).wholeDays())
    }
    const epochDay: i64 = temporalMovedEpochDay(
      this.year,
      this.month,
      this.day,
      this.epochDay,
      duration.years,
      duration.months,
      days
    )
    if (!temporalDayInRange(epochDay)) {
      return Err(temporalDayRangeText(epochDay))
    }
    return temporalDateOfEpochDay(epochDay)
  }

  /**
   * This date moved back by `duration`: `add` of its negation.
   *
   * @param duration how far to move back
   * @returns the new date
   */
  subtract(duration: Duration): Result<PlainDate, string> {
    return this.add(duration.negated())
  }

  /**
   * The days from this date to `other`, as a duration of days alone
   * (Temporal's default `largestUnit: "day"`); negative when `other` is
   * earlier.
   *
   * @param other the later date
   * @param options the largest and smallest unit, a day at least, increment and rounding mode
   * @returns the difference
   */
  until(other: PlainDate, options: DifferenceOptions | null = null): Result<Duration, string> {
    if (options === null) {
      // Two dates' epoch days are within 2^27 of 0: the difference never overflows.
      return durationOf(0, 0, 0, temporalMinus(other.epochDay, this.epochDay))
    }
    const s: TemporalSettings = temporalDateSettings("PlainDate.until", options, false).orReturn()
    return temporalWallDifference(this.epochDay, 0, other.epochDay, 0, s, false)
  }

  /**
   * The days from `other` to this date: `other.until(this)` without options,
   * and with them the difference to `other` rounded with the mode's ceiling
   * and floor swapped, then negated, as Temporal's `since` reads them.
   *
   * @param other the earlier date
   * @param options the largest and smallest unit, a day at least, increment and rounding mode
   * @returns the difference
   */
  since(other: PlainDate, options: DifferenceOptions | null = null): Result<Duration, string> {
    if (options === null) {
      // Two dates' epoch days are within 2^27 of 0: the difference never overflows.
      return durationOf(0, 0, 0, temporalMinus(this.epochDay, other.epochDay))
    }
    const s: TemporalSettings = temporalDateSettings("PlainDate.since", options, true).orReturn()
    return temporalWallDifference(this.epochDay, 0, other.epochDay, 0, s, true)
  }

  /**
   * This date with the fields `fields` names replaced. Past its range a
   * month or day clamps under `overflow: "constrain"`, the default, and
   * raises a `RangeError` under `"reject"`; naming no field raises a
   * `TypeError`.
   *
   * @param fields the fields to replace
   * @param options the overflow
   * @returns the date
   */
  with(fields: PlainDateLike, options: AssignOptions | null = null): Result<PlainDate, string> {
    const what: string = "PlainDate.with"
    if (
      fields.year === TEMPORAL_ABSENT_FIELD &&
      fields.month === TEMPORAL_ABSENT_FIELD &&
      fields.day === TEMPORAL_ABSENT_FIELD
    ) {
      temporalNoFields(what).orReturn()
    }
    return temporalRegulatedDate(
      what,
      temporalField(fields.year!, this.year),
      temporalField(fields.month!, this.month),
      temporalField(fields.day!, this.day),
      temporalRejects(what, options).orReturn()
    )
  }

  /**
   * This date at `time`.
   *
   * @param time the time of day
   * @returns the date-time
   */
  toPlainDateTime(time: PlainTime): Result<PlainDateTime, string> {
    return temporalDateTimeAt(
      this,
      time.hour,
      time.minute,
      time.second,
      time.millisecond,
      time.microsecond,
      time.nanosecond
    )
  }

  /**
   * The first instant of this date in a time zone: midnight, or, where the
   * zone skips midnight that day, the instant it skips it. Answers `Err` with the
   * `RangeError` text when `timeZoneId` names no zone.
   *
   * @param timeZoneId `UTC`, an offset such as `+05:30`, or an IANA name
   * @returns the moment
   */
  toZonedDateTime(timeZoneId: string): Result<ZonedDateTime, string> {
    const zone: TemporalZone = temporalZoneOf(timeZoneId).orReturn()
    return temporalZoned(temporalDayStart(zone, this.epochDay).orReturn(), 0, zone)
  }
}

/** The `RangeError` text for a string `plainDateFrom` refuses. */
const temporalDateParseError = (text: string): string => `PlainDate: cannot parse "${text}"`

/**
 * `Temporal.PlainDate.from(text)`: the date an RFC 9557 string names. A time,
 * an offset and annotations may follow the date and are ignored but for a
 * calendar, which must be `iso8601`; a `Z` is refused, as it is in Temporal.
 * Answers `Err` with the `RangeError` text on anything else.
 *
 * @param text such as `2024-01-15`, `20240115` or `2024-01-15T12:00[u-ca=iso8601]`
 * @returns the date
 */
export const plainDateFrom = (text: string): Result<PlainDate, string> => {
  const date: PlainDate | null = plainDateFromOrNull(text)
  if (date === null) {
    return Err(temporalRangeText(temporalDateParseError(text)))
  }
  return Ok(date)
}

/**
 * `plainDateFrom`, answering `null` instead of `Err` on a string it
 * refuses. Not part of Temporal.
 *
 * @param text the string to parse
 * @returns the date, or `null`
 */
export const plainDateFromOrNull = (text: string): PlainDate | null => {
  if (text.length === 10) {
    const civil: i64 = temporalFastDate(text)
    if (civil >= 0) {
      const made: Result<PlainDate, string> = plainDateOf(
        temporalCivilYear(civil),
        temporalCivilMonth(civil),
        temporalCivilDay(civil)
      )
      if (!made.ok) {
        return null
      }
      return made.value
    }
  }
  const r: TemporalReader = temporalReadDateTime(text)
  if (!r.ok || r.utc || !r.isoCalendar || !temporalReadInRange(r, false)) {
    return null
  }
  const made2: Result<PlainDate, string> = plainDateOf(r.year, r.month, r.day)
  if (!made2.ok) {
    return null
  }
  return made2.value
}

/**
 * `Temporal.PlainDate.compare(a, b)`: -1, 0 or 1 as `a` is before, the same
 * as, or after `b`, which is the comparator `sort` takes.
 *
 * @param a the first date
 * @param b the second date
 * @returns the order of the two
 */
export const plainDateCompare = (a: PlainDate, b: PlainDate): i32 => temporalOrder(a.epochDay, b.epochDay)

// ---------------------------------------------------------------------------
// PlainYearMonth
// ---------------------------------------------------------------------------

/** Whether `year-month` is inside Temporal's year-month range, -271821-04 to +275760-09. */
const temporalYearMonthInLimits = (year: i32, month: i32): boolean => {
  if (!temporalYearInRange(year)) {
    return false
  }
  return !(year === -271821 && month < 4) && !(year === 275760 && month > 9)
}

/**
 * The epoch day of the first of `year-month`, answering `Err` with the `RangeError` text
 * where that day is outside a date's range (only -271821-04 is).
 */
const temporalFirstOfMonth = (what: string, year: i32, month: i32): Result<i64, string> => {
  const day: i64 = temporalEpochDay(year, month, 1).orReturn()
  if (day < TEMPORAL_MIN_EPOCH_DAY) {
    return Err(temporalRangeText(`${what}: the first of the month is outside Temporal's range`))
  }
  return Ok(day)
}

/**
 * The month `isoYear-isoMonth`, as `new Temporal.PlainYearMonth(y, m)`, or a
 * `RangeError` when the month is not 1 to 12, or the year-month is outside
 * Temporal's range of -271821-04 to +275760-09.
 *
 * @param isoYear the year
 * @param isoMonth the month, 1 to 12
 * @returns the month, or the `RangeError`
 */
export const plainYearMonthOf = (isoYear: i32, isoMonth: i32): Result<PlainYearMonth, string> => {
  if (isoMonth < 1 || isoMonth > 12 || !temporalYearMonthInLimits(isoYear, isoMonth)) {
    return Err(temporalRangeText("PlainYearMonth: the year-month is outside Temporal's range"))
  }
  return Ok(new PlainYearMonth(TemporalSeal.Checked, isoYear, isoMonth))
}

/**
 * A month of a year with no day: `Temporal.PlainYearMonth` in the ISO 8601
 * calendar. Every field is Temporal's getter of the same name.
 */
export class PlainYearMonth {
  /** The month as Temporal codes it: `M01` to `M12`. */
  readonly monthCode: string
  /** The calendar, always `iso8601`. */
  readonly calendarId: string
  /** The year; negative before 1 BCE's year 0. */
  readonly year: i32
  /** The month, 1 to 12. */
  readonly month: i32
  /** Days in this month. */
  readonly daysInMonth: i32
  /** Days in this year: 365 or 366. */
  readonly daysInYear: i32
  /** Months in a year: 12. */
  readonly monthsInYear: i32
  /** Whether this year is a leap year. */
  readonly inLeapYear: boolean

  /**
   * @internal The month `isoYear-isoMonth`, which `plainYearMonthOf` has checked.
   *
   * @param _seal what only this module can name
   * @param isoYear the year
   * @param isoMonth the month, 1 to 12
   */
  constructor(_seal: TemporalSeal, isoYear: i32, isoMonth: i32) {
    const leap: boolean = temporalIsLeapYear(toI64(isoYear))
    this.year = isoYear
    this.month = isoMonth
    this.monthCode = temporalMonthCode(isoMonth)
    this.calendarId = "iso8601"
    this.daysInMonth = temporalMonthLength(isoMonth, leap)
    this.daysInYear = leap ? 366 : 365
    this.monthsInYear = 12
    this.inLeapYear = leap
  }

  /**
   * The year-month as Temporal writes it: `2024-01`, or `+012345-01` for a
   * year past 9999 or before 0.
   *
   * @returns the ISO 8601 form
   */
  toString(): string {
    const out: u8[] = new Array<u8>(TEMPORAL_TEXT_MAX)
    const at: i32 = temporalPutByte(out, temporalPutYear(out, 0, this.year), 45)
    return temporalText(out, temporalPut2(out, at, this.month))
  }

  /**
   * The same string as `toString`, which is what `JSON.stringify` writes.
   *
   * @returns the ISO 8601 form
   */
  toJSON(): string {
    return this.toString()
  }

  /**
   * The same string as `toString`: this module formats for no locale.
   *
   * @returns the ISO 8601 form
   */
  toLocaleString(): string {
    return this.toString()
  }

  /**
   * Whether `other` is the same year-month.
   *
   * @param other the year-month to compare with
   * @returns whether the two are equal
   */
  equals(other: PlainYearMonth): boolean {
    return this.year === other.year && this.month === other.month
  }

  /**
   * This year-month moved by the years and months of `duration`. Answers `Err` with
   * the `RangeError` text when `duration` has weeks, days or time, when `overflow`
   * is not `constrain` or `reject`, or when the first of either month is
   * outside Temporal's range.
   *
   * @param duration how far to move: years and months only
   * @param options `overflow`, which a first of the month never needs
   * @returns the new year-month
   */
  add(duration: Duration, options: AssignOptions | null = null): Result<PlainYearMonth, string> {
    temporalRejects("PlainYearMonth.add", options).orReturn()
    if (duration.weeks !== 0 || duration.days !== 0 || !temporalNoTime(duration)) {
      return Err(temporalRangeText("PlainYearMonth.add: only years and months can be added"))
    }
    const first: i64 = temporalFirstOfMonth("PlainYearMonth.add", this.year, this.month).orReturn()
    const moved: i64 = temporalMovedEpochDay(
      this.year,
      this.month,
      1,
      first,
      duration.years,
      duration.months,
      0
    )
    if (!temporalDayInRange(moved)) {
      return Err(temporalDayRangeText(moved))
    }
    const date: PlainDate = temporalDateOfEpochDay(moved).orReturn()
    return plainYearMonthOf(date.year, date.month)
  }

  /**
   * This year-month moved back by the years and months of `duration`:
   * `add(duration.negated(), options)`.
   *
   * @param duration how far to move back: years and months only
   * @param options `overflow`, which a first of the month never needs
   * @returns the new year-month
   */
  subtract(duration: Duration, options: AssignOptions | null = null): Result<PlainYearMonth, string> {
    return this.add(duration.negated(), options)
  }

  /**
   * The years and months from this year-month to `other`. Without options
   * the answer is in years and months; with them, the largest and smallest
   * units are a month or a year, rounded as Temporal's `until` does.
   *
   * @param other the later year-month
   * @param options the largest and smallest unit, increment and rounding mode
   * @returns the difference
   */
  until(other: PlainYearMonth, options: DifferenceOptions | null = null): Result<Duration, string> {
    return temporalYearMonthDifference("PlainYearMonth.until", this, other, options, false)
  }

  /**
   * The years and months from `other` to this year-month, as Temporal's
   * `since` reads its options.
   *
   * @param other the earlier year-month
   * @param options the largest and smallest unit, increment and rounding mode
   * @returns the difference
   */
  since(other: PlainYearMonth, options: DifferenceOptions | null = null): Result<Duration, string> {
    return temporalYearMonthDifference("PlainYearMonth.since", this, other, options, true)
  }

  /**
   * The date on `day` of this month, as `toPlainDate({ day })`: a day past
   * the month's end is its last day. Answers `Err` with the `RangeError` text for a day
   * under 1 or a date outside Temporal's range.
   *
   * @param day the day of the month, from 1
   * @returns the date
   */
  toPlainDate(day: i32): Result<PlainDate, string> {
    return temporalRegulatedDate("PlainYearMonth.toPlainDate", this.year, this.month, day, false)
  }
}

/**
 * Temporal's DifferenceTemporalPlainYearMonth: the months from `a` to `b`
 * in units of a month and a year, negated for `since`.
 */
const temporalYearMonthDifference = (
  what: string,
  a: PlainYearMonth,
  b: PlainYearMonth,
  options: DifferenceOptions | null,
  since: boolean
): Result<Duration, string> => {
  const s: TemporalSettings | null =
    options === null
      ? null
      : temporalDifferenceSettings(
          what,
          options,
          since,
          TEMPORAL_UNIT_MONTH,
          TEMPORAL_UNIT_YEAR,
          TEMPORAL_UNIT_YEAR,
          TEMPORAL_UNIT_MONTH
        ).orReturn()
  if (a.equals(b)) {
    return durationOf()
  }
  const e1: i64 = temporalFirstOfMonth(what, a.year, a.month).orReturn()
  const e2: i64 = temporalFirstOfMonth(what, b.year, b.month).orReturn()
  if (s === null) {
    // The years and months apart, given one sign without a multiply the
    // prover would have to bound.
    let years: i64 = toI64(b.year) - toI64(a.year)
    let months: i64 = toI64(b.month) - toI64(a.month)
    if (years > 0 && months < 0) {
      years = years - 1
      months = months + 12
    } else if (years < 0 && months > 0) {
      years = years + 1
      months = months - 12
    }
    const out: Duration = durationOf(years, months).orReturn()
    return Ok(since ? out.negated() : out)
  }
  return temporalWallDifference(e1, 0, e2, 0, s, since)
}

/**
 * `Temporal.PlainYearMonth.from(text)`: a year-month string such as
 * `2024-01`, `202401` or `+012345-01`, or any date-time string, whose day
 * and time are dropped. The calendar must be `iso8601`, and a `Z` is
 * refused. Answers `Err` with the `RangeError` text on anything else.
 *
 * @param text such as `2024-01` or `2024-01-15T12:00`
 * @returns the year-month
 */
export const plainYearMonthFrom = (text: string): Result<PlainYearMonth, string> => {
  const ym: PlainYearMonth | null = plainYearMonthFromOrNull(text)
  if (ym === null) {
    return Err(temporalRangeText(`PlainYearMonth: cannot parse "${text}"`))
  }
  return Ok(ym)
}

/**
 * `plainYearMonthFrom`, answering `null` instead of `Err` on a string it
 * refuses. Not part of Temporal.
 *
 * @param text the string to parse
 * @returns the year-month, or `null`
 */
export const plainYearMonthFromOrNull = (text: string): PlainYearMonth | null => {
  let r: TemporalReader = temporalReadDateTime(text)
  if (!r.ok) {
    r = new TemporalReader(text)
    r.readYearMonth()
  }
  if (!r.ok || r.utc || !r.isoCalendar || !temporalYearMonthInLimits(r.year, r.month)) {
    return null
  }
  const made: Result<PlainYearMonth, string> = plainYearMonthOf(r.year, r.month)
  if (!made.ok) {
    return null
  }
  return made.value
}

/**
 * `Temporal.PlainYearMonth.compare(a, b)`: -1, 0 or 1 as `a` is before, the
 * same as, or after `b`.
 *
 * @param a the first year-month
 * @param b the second year-month
 * @returns the order of the two
 */
export const plainYearMonthCompare = (a: PlainYearMonth, b: PlainYearMonth): i32 =>
  temporalSign(a.year !== b.year ? toI64(a.year) - toI64(b.year) : toI64(a.month) - toI64(b.month))

// ---------------------------------------------------------------------------
// PlainMonthDay
// ---------------------------------------------------------------------------

/**
 * The day `isoMonth-isoDay`, as `new Temporal.PlainMonthDay(m, d)`, or a
 * `RangeError` when the fields name no day of 1972.
 *
 * @param isoMonth the month, 1 to 12
 * @param isoDay the day of the month, from 1
 * @returns the day, or the `RangeError`
 */
export const plainMonthDayOf = (isoMonth: i32, isoDay: i32): Result<PlainMonthDay, string> => {
  temporalCheckDate("PlainMonthDay", toI64(1972), toI64(isoMonth), toI64(isoDay)).orReturn()
  return Ok(new PlainMonthDay(TemporalSeal.Checked, isoMonth, isoDay))
}

/**
 * A day of a month with no year, such as a birthday: `Temporal.PlainMonthDay`
 * in the ISO 8601 calendar, whose reference year is the leap year 1972, so
 * `02-29` is one.
 */
export class PlainMonthDay {
  /** The month as Temporal codes it: `M01` to `M12`. */
  readonly monthCode: string
  /** The calendar, always `iso8601`. */
  readonly calendarId: string
  /** @internal The month, 1 to 12; Temporal has only `monthCode`. */
  readonly month: i32
  /** The day of the month, from 1. */
  readonly day: i32

  /**
   * @internal The day `isoMonth-isoDay`, which `plainMonthDayOf` has checked.
   *
   * @param _seal what only this module can name
   * @param isoMonth the month, 1 to 12
   * @param isoDay the day of the month, from 1
   */
  constructor(_seal: TemporalSeal, isoMonth: i32, isoDay: i32) {
    this.month = isoMonth
    this.day = isoDay
    this.monthCode = temporalMonthCode(isoMonth)
    this.calendarId = "iso8601"
  }

  /**
   * The month and day as Temporal writes them: `12-25`.
   *
   * @returns the ISO 8601 form
   */
  toString(): string {
    const out: u8[] = new Array<u8>(TEMPORAL_TEXT_MAX)
    const at: i32 = temporalPutByte(out, temporalPut2(out, 0, this.month), 45)
    return temporalText(out, temporalPut2(out, at, this.day))
  }

  /**
   * The same string as `toString`, which is what `JSON.stringify` writes.
   *
   * @returns the ISO 8601 form
   */
  toJSON(): string {
    return this.toString()
  }

  /**
   * The same string as `toString`: this module formats for no locale.
   *
   * @returns the ISO 8601 form
   */
  toLocaleString(): string {
    return this.toString()
  }

  /**
   * Whether `other` is the same month and day.
   *
   * @param other the month-day to compare with
   * @returns whether the two are equal
   */
  equals(other: PlainMonthDay): boolean {
    return this.month === other.month && this.day === other.day
  }

  /**
   * This day in `year`, as `toPlainDate({ year })`: 02-29 in a common year
   * is 02-28. Answers `Err` with the `RangeError` text for a date outside Temporal's range.
   *
   * @param year the year
   * @returns the date
   */
  toPlainDate(year: i32): Result<PlainDate, string> {
    return temporalRegulatedDate("PlainMonthDay.toPlainDate", year, this.month, this.day, false)
  }
}

/**
 * `Temporal.PlainMonthDay.from(text)`: a month-day string such as `12-25`,
 * `--12-25` or `1225`, or any date-time string, whose year and time are
 * dropped. The calendar must be `iso8601`, and a `Z` is refused. Answers `Err` with
 * the `RangeError` text on anything else.
 *
 * @param text such as `12-25` or `2024-12-25`
 * @returns the month-day
 */
export const plainMonthDayFrom = (text: string): Result<PlainMonthDay, string> => {
  const md: PlainMonthDay | null = plainMonthDayFromOrNull(text)
  if (md === null) {
    return Err(temporalRangeText(`PlainMonthDay: cannot parse "${text}"`))
  }
  return Ok(md)
}

/**
 * `plainMonthDayFrom`, answering `null` instead of `Err` on a string it
 * refuses. Not part of Temporal.
 *
 * @param text the string to parse
 * @returns the month-day, or `null`
 */
export const plainMonthDayFromOrNull = (text: string): PlainMonthDay | null => {
  let r: TemporalReader = temporalReadDateTime(text)
  if (!r.ok) {
    r = new TemporalReader(text)
    r.readMonthDay()
  }
  if (!r.ok || r.utc || !r.isoCalendar) {
    return null
  }
  const made: Result<PlainMonthDay, string> = plainMonthDayOf(r.month, r.day)
  if (!made.ok) {
    return null
  }
  return made.value
}

// ---------------------------------------------------------------------------
// PlainTime
// ---------------------------------------------------------------------------

/**
 * The time `hour:minute:second.millisecond microsecond nanosecond`, as
 * `new Temporal.PlainTime(...)`; every field defaults to 0, so
 * `plainTimeOf()` is midnight. A field out of range is a `RangeError`.
 *
 * @param hour 0 to 23
 * @param minute 0 to 59
 * @param second 0 to 59
 * @param millisecond 0 to 999
 * @param microsecond 0 to 999
 * @param nanosecond 0 to 999
 * @returns the time, or the `RangeError`
 */
export const plainTimeOf = (
  hour: i32 = 0,
  minute: i32 = 0,
  second: i32 = 0,
  millisecond: i32 = 0,
  microsecond: i32 = 0,
  nanosecond: i32 = 0
): Result<PlainTime, string> => {
  temporalCheckTime(
    "PlainTime",
    toI64(hour),
    toI64(minute),
    toI64(second),
    toI64(millisecond),
    toI64(microsecond),
    toI64(nanosecond)
  ).orReturn()
  return Ok(new PlainTime(TemporalSeal.Checked, hour, minute, second, millisecond, microsecond, nanosecond))
}

/** A time of day with no date and no time zone: `Temporal.PlainTime`. */
export class PlainTime {
  /** The hour, 0 to 23. */
  readonly hour: i32
  /** The minute, 0 to 59. */
  readonly minute: i32
  /** The second, 0 to 59. */
  readonly second: i32
  /** The millisecond, 0 to 999. */
  readonly millisecond: i32
  /** The microsecond, 0 to 999. */
  readonly microsecond: i32
  /** The nanosecond, 0 to 999. */
  readonly nanosecond: i32
  /** @internal Nanoseconds since midnight; not part of Temporal. */
  readonly nanoOfDay: i64

  /**
   * @internal The time `hour:minute:second.millisecond microsecond
   * nanosecond`, whose fields `plainTimeOf` has checked.
   *
   * @param _seal what only this module can name
   * @param hour 0 to 23
   * @param minute 0 to 59
   * @param second 0 to 59
   * @param millisecond 0 to 999
   * @param microsecond 0 to 999
   * @param nanosecond 0 to 999
   */
  constructor(
    _seal: TemporalSeal,
    hour: i32,
    minute: i32,
    second: i32,
    millisecond: i32,
    microsecond: i32,
    nanosecond: i32
  ) {
    this.hour = hour
    this.minute = minute
    this.second = second
    this.millisecond = millisecond
    this.microsecond = microsecond
    this.nanosecond = nanosecond
    this.nanoOfDay = temporalNanoOfDay(hour, minute, second, millisecond, microsecond, nanosecond)
  }

  /**
   * The time as Temporal writes it: `09:05:00`, with the fraction of the
   * second to as many digits as it needs (`09:05:00.25`).
   *
   * @returns the ISO 8601 form
   */
  toString(): string {
    const out: u8[] = new Array<u8>(TEMPORAL_TEXT_MAX)
    // The nanoseconds past the second: each field is under 1000, so this is exact.
    const sub: i32 = toI32(
      toI64(this.millisecond) * 1000000 + toI64(this.microsecond) * 1000 + toI64(this.nanosecond)
    )
    const end: i32 = temporalPutTime(out, 0, this.hour, this.minute, this.second, sub)
    return temporalText(out, end)
  }

  /**
   * The same string as `toString`.
   *
   * @returns the ISO 8601 form
   */
  toJSON(): string {
    return this.toString()
  }

  /**
   * The same string as `toString`: this module formats for no locale.
   *
   * @returns the ISO 8601 form
   */
  toLocaleString(): string {
    return this.toString()
  }

  /**
   * Whether `other` is the same time.
   *
   * @param other the time to compare with
   * @returns whether the two are equal
   */
  equals(other: PlainTime): boolean {
    return this.nanoOfDay === other.nanoOfDay
  }

  /**
   * This time moved by the time fields of `duration`, wrapping past midnight;
   * the years, months, weeks and days are ignored, as Temporal ignores them.
   *
   * @param duration how far to move
   * @returns the new time
   */
  add(duration: Duration): Result<PlainTime, string> {
    // A valid duration's time fields total under 2^53 seconds: the span never overflows.
    const span: TemporalSpan = temporalDurationSpan(duration, false)
    const seconds: i32 = temporalModSmall(span.seconds, 86400)
    // `seconds` is below a day and `span.nanos` below a second, so their sum
    // in nanoseconds is under 10^14; `nanoOfDay` is below a day's nanoseconds.
    const ns: i64 = temporalAdd(toI64(seconds) * 1000000000 + toI64(span.nanos), this.nanoOfDay).orReturn()
    return temporalTimeOfNanos(temporalFloorMod(ns, TEMPORAL_NS_PER_DAY))
  }

  /**
   * This time moved back by `duration`: `add` of its negation.
   *
   * @param duration how far to move back
   * @returns the new time
   */
  subtract(duration: Duration): Result<PlainTime, string> {
    return this.add(duration.negated())
  }

  /**
   * The time from this time to `other` on the same day, in hours and smaller
   * units (Temporal's default `largestUnit: "hour"`).
   *
   * @param other the later time
   * @param options the largest and smallest unit, increment and rounding mode
   * @returns the difference
   */
  until(other: PlainTime, options: DifferenceOptions | null = null): Result<Duration, string> {
    const span: TemporalSpan = temporalSpan(
      0,
      temporalSub(other.nanoOfDay, this.nanoOfDay).orReturn()
    ).orReturn()
    if (options === null) {
      return temporalBalance(span, TEMPORAL_UNIT_HOUR)
    }
    const s: TemporalSettings = temporalDifferenceSettings(
      "PlainTime.until",
      options,
      false,
      TEMPORAL_UNIT_NANOSECOND,
      TEMPORAL_UNIT_HOUR,
      TEMPORAL_UNIT_HOUR,
      TEMPORAL_UNIT_NANOSECOND
    ).orReturn()
    return temporalTimeDifference(span, s, false)
  }

  /**
   * The time from `other` to this time: `other.until(this)` without options,
   * and with them the difference to `other` rounded with the mode's ceiling
   * and floor swapped, then negated, as Temporal's `since` reads them.
   *
   * @param other the earlier time
   * @param options the largest and smallest unit, increment and rounding mode
   * @returns the difference
   */
  since(other: PlainTime, options: DifferenceOptions | null = null): Result<Duration, string> {
    if (options === null) {
      return temporalBalance(
        temporalSpan(0, temporalSub(this.nanoOfDay, other.nanoOfDay).orReturn()).orReturn(),
        TEMPORAL_UNIT_HOUR
      )
    }
    const s: TemporalSettings = temporalDifferenceSettings(
      "PlainTime.since",
      options,
      true,
      TEMPORAL_UNIT_NANOSECOND,
      TEMPORAL_UNIT_HOUR,
      TEMPORAL_UNIT_HOUR,
      TEMPORAL_UNIT_NANOSECOND
    ).orReturn()
    return temporalTimeDifference(
      temporalSpan(0, temporalSub(other.nanoOfDay, this.nanoOfDay).orReturn()).orReturn(),
      s,
      true
    )
  }

  /**
   * This time rounded to `roundingIncrement` of `smallestUnit`, an hour at
   * most; a time that rounds up to midnight wraps to it.
   *
   * @param options the unit, increment and rounding mode
   * @returns the rounded time
   */
  round(options: RoundOptions): Result<PlainTime, string> {
    const what: string = "PlainTime.round"
    const inc: i32 = options.roundingIncrement!
    temporalCheckIncrement(what, inc, 0, false).orReturn()
    const mode: i32 = temporalParseMode(what, options.roundingMode!).orReturn()
    const unit: i32 = temporalRoundingUnit(what, options, TEMPORAL_UNIT_HOUR).orReturn()
    temporalCheckIncrement(what, inc, temporalMaxIncrement(unit), false).orReturn()
    const r: TemporalSpan = temporalRoundUnsigned(
      temporalSpan(0, this.nanoOfDay).orReturn(),
      temporalIncrementNanos(unit, inc).orReturn(),
      temporalUnsignedMode(mode, false)
    ).orReturn()
    return temporalTimeOfNanos(toI64(temporalModSmall(r.seconds, 86400)) * 1000000000 + toI64(r.nanos))
  }

  /**
   * This time with the fields `fields` names replaced. With `overflow:
   * "constrain"`, the default, a field past its range is clamped to it; with
   * `"reject"` it raises a `RangeError`. Naming no field raises a `TypeError`.
   *
   * @param fields the fields to replace
   * @param options the overflow behaviour
   * @returns the new time
   */
  with(fields: PlainTimeLike, options: AssignOptions | null = null): Result<PlainTime, string> {
    const what: string = "PlainTime.with"
    if (
      fields.hour === TEMPORAL_ABSENT_FIELD &&
      fields.minute === TEMPORAL_ABSENT_FIELD &&
      fields.second === TEMPORAL_ABSENT_FIELD &&
      fields.millisecond === TEMPORAL_ABSENT_FIELD &&
      fields.microsecond === TEMPORAL_ABSENT_FIELD &&
      fields.nanosecond === TEMPORAL_ABSENT_FIELD
    ) {
      temporalNoFields(what).orReturn()
    }
    const reject: boolean = temporalRejects(what, options).orReturn()
    return plainTimeOf(
      temporalClamp(temporalField(fields.hour!, this.hour), 23, reject),
      temporalClamp(temporalField(fields.minute!, this.minute), 59, reject),
      temporalClamp(temporalField(fields.second!, this.second), 59, reject),
      temporalClamp(temporalField(fields.millisecond!, this.millisecond), 999, reject),
      temporalClamp(temporalField(fields.microsecond!, this.microsecond), 999, reject),
      temporalClamp(temporalField(fields.nanosecond!, this.nanosecond), 999, reject)
    )
  }
}

/**
 * `Temporal.PlainTime.from(text)`: the time an RFC 9557 string names, either
 * a time alone (`12:30`, `T1230`, `12:30:15.5`) or a date-time, whose date is
 * ignored. A string with no time, one with a `Z`, and a time alone without
 * its `T` that would also read as a year and month or a month and day
 * (`2021-12`, `1214`) are refused, as Temporal refuses them. Answers `Err` with the
 * `RangeError` text on anything else.
 *
 * @param text the string to parse
 * @returns the time
 */
export const plainTimeFrom = (text: string): Result<PlainTime, string> => {
  const time: PlainTime | null = plainTimeFromOrNull(text)
  if (time === null) {
    return Err(temporalRangeText(`PlainTime: cannot parse "${text}"`))
  }
  return Ok(time)
}

/**
 * `plainTimeFrom`, answering `null` instead of `Err` on a string it
 * refuses. Not part of Temporal.
 *
 * @param text the string to parse
 * @returns the time, or `null`
 */
export const plainTimeFromOrNull = (text: string): PlainTime | null => {
  const full: TemporalReader = temporalReadDateTime(text)
  if (full.ok) {
    if (!full.hasTime || full.utc) {
      return null
    }
    const made: Result<PlainTime, string> = plainTimeOf(
      full.hour,
      full.minute,
      full.second,
      toI32(full.fraction / 1000000),
      toI32(full.fraction / 1000) % 1000,
      full.fraction % 1000
    )
    if (!made.ok) {
      return null
    }
    return made.value
  }
  const r: TemporalReader = new TemporalReader(text)
  const designated: boolean = r.eat(toI32(84)) || r.eat(toI32(116))
  r.readTime()
  if (r.ok) {
    r.readOffset()
  }
  if (r.ok) {
    r.readAnnotations()
  }
  if (!r.ok || !r.done() || r.utc) {
    return null
  }
  if (!designated && temporalLooksLikeYearMonthOrMonthDay(text)) {
    return null
  }
  const made2: Result<PlainTime, string> = plainTimeOf(
    r.hour,
    r.minute,
    r.second,
    toI32(r.fraction / 1000000),
    toI32(r.fraction / 1000) % 1000,
    r.fraction % 1000
  )
  if (!made2.ok) {
    return null
  }
  return made2.value
}

/**
 * Whether `text`, before any annotation, reads as a year and month
 * (`2021-12`, `202112`) or a month and day (`12-14`, `1214`), which a time
 * without its `T` may not be. Only a month and day that exist count, in the
 * leap year 1972 that `PlainMonthDay` takes for reference: `0229` is one, so
 * it is refused as a time, and `0230` is not, so it reads as 02:30, as
 * Node's `Temporal` reads it.
 */
const temporalLooksLikeYearMonthOrMonthDay = (text: string): boolean => {
  const bracket: i32 = toI32(text.indexOf("["))
  const head: string = bracket < 0 ? text : text.substring(0, bracket)
  const n: i32 = toI32(head.length)
  for (let i: i32 = 0; i < n; i++) {
    const c: i32 = toI32(head.charCodeAt(i))
    if (!((c >= 48 && c <= 57) || c === 45)) {
      return false
    }
  }
  if (n === 7 && temporalCharAt(head, 4) === 45) {
    const m: i32 = temporalFastTwo(head, 5)
    return m >= 1 && m <= 12
  }
  if (n === 6 && toI32(head.indexOf("-")) < 0) {
    const m: i32 = temporalFastTwo(head, 4)
    return m >= 1 && m <= 12
  }
  if ((n === 5 && temporalCharAt(head, 2) === 45) || (n === 4 && toI32(head.indexOf("-")) < 0)) {
    const m: i32 = temporalFastTwo(head, 0)
    const d: i32 = temporalFastTwo(head, n === 5 ? 3 : 2)
    return m >= 1 && m <= 12 && d >= 1 && d <= temporalDaysInMonth(1972, m)
  }
  return false
}

/**
 * `Temporal.PlainTime.compare(a, b)`: -1, 0 or 1 as `a` is earlier than, the
 * same as, or later than `b`.
 *
 * @param a the first time
 * @param b the second time
 * @returns the order of the two
 */
export const plainTimeCompare = (a: PlainTime, b: PlainTime): i32 => temporalOrder(a.nanoOfDay, b.nanoOfDay)

// ---------------------------------------------------------------------------
// PlainDateTime
// ---------------------------------------------------------------------------

/**
 * The date-time, as `new Temporal.PlainDateTime(...)`; the time fields
 * default to 0. A field out of range, or a moment outside Temporal's range
 * of -271821-04-19T00:00:00.000000001 to +275760-09-13T23:59:59.999999999,
 * is a `RangeError`.
 *
 * @param isoYear the year
 * @param isoMonth the month, 1 to 12
 * @param isoDay the day of the month, from 1
 * @param hour 0 to 23
 * @param minute 0 to 59
 * @param second 0 to 59
 * @param millisecond 0 to 999
 * @param microsecond 0 to 999
 * @param nanosecond 0 to 999
 * @returns the date-time, or the `RangeError`
 */
export const plainDateTimeOf = (
  isoYear: i32,
  isoMonth: i32,
  isoDay: i32,
  hour: i32 = 0,
  minute: i32 = 0,
  second: i32 = 0,
  millisecond: i32 = 0,
  microsecond: i32 = 0,
  nanosecond: i32 = 0
): Result<PlainDateTime, string> => {
  const date: PlainDate = plainDateOf(isoYear, isoMonth, isoDay).orReturn()
  temporalCheckTime(
    "PlainDateTime",
    toI64(hour),
    toI64(minute),
    toI64(second),
    toI64(millisecond),
    toI64(microsecond),
    toI64(nanosecond)
  ).orReturn()
  return temporalDateTimeAt(date, hour, minute, second, millisecond, microsecond, nanosecond)
}

/**
 * The date-time of `date` at a time whose fields are checked, or a
 * `RangeError` for the one moment of Temporal's first day it excludes:
 * midnight.
 */
const temporalDateTimeAt = (
  date: PlainDate,
  hour: i32,
  minute: i32,
  second: i32,
  millisecond: i32,
  microsecond: i32,
  nanosecond: i32
): Result<PlainDateTime, string> => {
  if (
    date.epochDay === TEMPORAL_MIN_EPOCH_DAY &&
    temporalNanoOfDay(hour, minute, second, millisecond, microsecond, nanosecond) === 0
  ) {
    return Err(temporalRangeText("PlainDateTime: the date-time is outside Temporal's range"))
  }
  return Ok(
    new PlainDateTime(TemporalSeal.Checked, date, hour, minute, second, millisecond, microsecond, nanosecond)
  )
}

/**
 * A date and a time of day with no time zone: `Temporal.PlainDateTime` in the
 * ISO 8601 calendar. It has every field of `PlainDate` and of `PlainTime`.
 */
export class PlainDateTime {
  /** The month as Temporal codes it: `M01` to `M12`. */
  readonly monthCode: string
  /** The calendar, always `iso8601`. */
  readonly calendarId: string
  /** @internal The days since 1970-01-01; not part of Temporal. */
  readonly epochDay: i64
  /** @internal Nanoseconds since midnight; not part of Temporal. */
  readonly nanoOfDay: i64
  /** The year. */
  readonly year: i32
  /** The month, 1 to 12. */
  readonly month: i32
  /** The day of the month, from 1. */
  readonly day: i32
  /** The weekday, 1 for Monday to 7 for Sunday. */
  readonly dayOfWeek: i32
  /** The day of the year, 1 for 1 January. */
  readonly dayOfYear: i32
  /** The ISO week number, 1 to 53. */
  readonly weekOfYear: i32
  /** The year the ISO week belongs to. */
  readonly yearOfWeek: i32
  /** Days in a week: 7. */
  readonly daysInWeek: i32
  /** Days in this date's month. */
  readonly daysInMonth: i32
  /** Days in this date's year: 365 or 366. */
  readonly daysInYear: i32
  /** Months in a year: 12. */
  readonly monthsInYear: i32
  /** The hour, 0 to 23. */
  readonly hour: i32
  /** The minute, 0 to 59. */
  readonly minute: i32
  /** The second, 0 to 59. */
  readonly second: i32
  /** The millisecond, 0 to 999. */
  readonly millisecond: i32
  /** The microsecond, 0 to 999. */
  readonly microsecond: i32
  /** The nanosecond, 0 to 999. */
  readonly nanosecond: i32
  /** Whether this date's year is a leap year. */
  readonly inLeapYear: boolean

  /**
   * @internal The date-time of `date` at a time of day whose fields
   * `plainDateTimeOf` has checked, as is the moment's range.
   *
   * @param _seal what only this module can name
   * @param date the date
   * @param hour 0 to 23
   * @param minute 0 to 59
   * @param second 0 to 59
   * @param millisecond 0 to 999
   * @param microsecond 0 to 999
   * @param nanosecond 0 to 999
   */
  constructor(
    _seal: TemporalSeal,
    date: PlainDate,
    hour: i32,
    minute: i32,
    second: i32,
    millisecond: i32,
    microsecond: i32,
    nanosecond: i32
  ) {
    const nanoOfDay: i64 = temporalNanoOfDay(hour, minute, second, millisecond, microsecond, nanosecond)
    this.year = date.year
    this.month = date.month
    this.day = date.day
    this.monthCode = date.monthCode
    this.calendarId = date.calendarId
    this.dayOfWeek = date.dayOfWeek
    this.dayOfYear = date.dayOfYear
    this.weekOfYear = date.weekOfYear
    this.yearOfWeek = date.yearOfWeek
    this.daysInWeek = date.daysInWeek
    this.daysInMonth = date.daysInMonth
    this.daysInYear = date.daysInYear
    this.monthsInYear = date.monthsInYear
    this.inLeapYear = date.inLeapYear
    this.hour = hour
    this.minute = minute
    this.second = second
    this.millisecond = millisecond
    this.microsecond = microsecond
    this.nanosecond = nanosecond
    this.epochDay = date.epochDay
    this.nanoOfDay = nanoOfDay
  }

  /**
   * The date-time as Temporal writes it: `2024-01-15T09:05:00`, with the
   * fraction of the second to as many digits as it needs.
   *
   * @returns the ISO 8601 form
   */
  toString(): string {
    const out: u8[] = new Array<u8>(TEMPORAL_TEXT_MAX)
    // The nanoseconds past the second: each field is under 1000, so this is exact.
    const sub: i32 = toI32(
      toI64(this.millisecond) * 1000000 + toI64(this.microsecond) * 1000 + toI64(this.nanosecond)
    )
    if (this.year >= 0 && this.year <= 9999) {
      const seconds: i32 = temporalPutDateTime4(
        out,
        0,
        this.year,
        this.month,
        this.day,
        this.hour,
        this.minute,
        this.second
      )
      return temporalText(out, temporalPutFraction(out, seconds, sub))
    }
    const date: i32 = temporalPutDate(out, 0, this.year, this.month, this.day)
    const end: i32 = temporalPutTime(
      out,
      temporalPutByte(out, date, 84),
      this.hour,
      this.minute,
      this.second,
      sub
    )
    return temporalText(out, end)
  }

  /**
   * The same string as `toString`.
   *
   * @returns the ISO 8601 form
   */
  toJSON(): string {
    return this.toString()
  }

  /**
   * The same string as `toString`: this module formats for no locale.
   *
   * @returns the ISO 8601 form
   */
  toLocaleString(): string {
    return this.toString()
  }

  /**
   * The date part.
   *
   * @returns the date
   */
  toPlainDate(): PlainDate {
    return new PlainDate(TemporalSeal.Checked, this.year, this.month, this.day, this.epochDay)
  }

  /**
   * The time part.
   *
   * @returns the time
   */
  toPlainTime(): PlainTime {
    return new PlainTime(
      TemporalSeal.Checked,
      this.hour,
      this.minute,
      this.second,
      this.millisecond,
      this.microsecond,
      this.nanosecond
    )
  }

  /**
   * This date-time with its time replaced by `time`.
   *
   * @param time the new time of day
   * @returns the new date-time
   */
  withPlainTime(time: PlainTime): Result<PlainDateTime, string> {
    return this.toPlainDate().toPlainDateTime(time)
  }

  /**
   * This wall-clock time in a time zone, Temporal's `compatible` way: in a
   * fold the earlier of the two instants, in a gap the time moved forward by
   * the gap's length. Answers `Err` with the `RangeError` text when `timeZoneId` names no
   * zone.
   *
   * @param timeZoneId `UTC`, an offset such as `+05:30`, or an IANA name
   * @returns the moment
   */
  toZonedDateTime(timeZoneId: string): Result<ZonedDateTime, string> {
    const zone: TemporalZone = temporalZoneOf(timeZoneId).orReturn()
    const local: i64 = temporalAdd(
      temporalMul(this.epochDay, 86400).orReturn(),
      this.nanoOfDay / TEMPORAL_NS_PER_SECOND
    ).orReturn()
    return temporalZoned(
      temporalResolveLocal(zone, local, TEMPORAL_COMPATIBLE).orReturn(),
      this.nanoOfDay % TEMPORAL_NS_PER_SECOND,
      zone
    )
  }

  /**
   * Whether `other` is the same date-time.
   *
   * @param other the date-time to compare with
   * @returns whether the two are equal
   */
  equals(other: PlainDateTime): boolean {
    return this.epochDay === other.epochDay && this.nanoOfDay === other.nanoOfDay
  }

  /**
   * This date-time moved by `duration`: the time fields first, carrying whole
   * days, then the years and months with the day constrained to the new
   * month, then the weeks, the days and the carried days — Temporal's
   * AddDurationToDateTime. Answers `Err` with the `RangeError` text outside Temporal's range.
   *
   * @param duration how far to move
   * @returns the new date-time
   */
  add(duration: Duration): Result<PlainDateTime, string> {
    let carryDays: i64 = 0
    let nanoOfDay: i64 = this.nanoOfDay
    if (!temporalNoTime(duration)) {
      const nanos: i64 = temporalPlus(temporalDurationNanos(duration), this.nanoOfDay)
      const total: i64 = temporalPlus(
        temporalDurationSeconds(duration, false),
        temporalFloorDiv(nanos, TEMPORAL_NS_PER_SECOND)
      )
      if (nanos === TEMPORAL_OVERFLOW || total === TEMPORAL_OVERFLOW) {
        return Err(TEMPORAL_RANGE_ERROR)
      }
      carryDays = temporalFloorDiv(total, TEMPORAL_SECONDS_PER_DAY)
      nanoOfDay =
        toI64(temporalModSmall(total, 86400)) * 1000000000 + toI64(temporalModSmall(nanos, 1000000000))
    }
    const epochDay: i64 = temporalMovedEpochDay(
      this.year,
      this.month,
      this.day,
      this.epochDay,
      duration.years,
      duration.months,
      temporalPlus(temporalPlus(temporalTimes(duration.weeks, 7), duration.days), carryDays)
    )
    if (!temporalDayInRange(epochDay)) {
      return Err(temporalDayRangeText(epochDay))
    }
    const civil: i64 = temporalCivilOfEpochDay(epochDay)
    const secs: i64 = toI64(nanoOfDay / TEMPORAL_NS_PER_SECOND)
    const sub: i32 = toI32(nanoOfDay % TEMPORAL_NS_PER_SECOND)
    return plainDateTimeOf(
      temporalCivilYear(civil),
      temporalCivilMonth(civil),
      temporalCivilDay(civil),
      toI32(secs / 3600),
      toI32(toI64(secs / 60) % 60),
      toI32(secs % 60),
      toI32(sub / 1000000),
      toI32(sub / 1000) % 1000,
      sub % 1000
    )
  }

  /**
   * This date-time moved back by `duration`: `add` of its negation.
   *
   * @param duration how far to move back
   * @returns the new date-time
   */
  subtract(duration: Duration): Result<PlainDateTime, string> {
    return this.add(duration.negated())
  }

  /**
   * The time from this date-time to `other` in days and smaller units
   * (Temporal's default `largestUnit: "day"`), every field with one sign.
   *
   * @param other the later date-time
   * @param options the largest and smallest unit, increment and rounding mode
   * @returns the difference
   */
  until(other: PlainDateTime, options: DifferenceOptions | null = null): Result<Duration, string> {
    if (options === null) {
      return temporalBalance(temporalDateTimeSpan(this, other), TEMPORAL_UNIT_DAY)
    }
    const s: TemporalSettings = temporalDateTimeSettings("PlainDateTime.until", options, false).orReturn()
    return temporalWallDifference(this.epochDay, this.nanoOfDay, other.epochDay, other.nanoOfDay, s, false)
  }

  /**
   * The time from `other` to this date-time: `other.until(this)` without
   * options, and with them the difference to `other` rounded with the mode's
   * ceiling and floor swapped, then negated, as Temporal's `since` reads them.
   *
   * @param other the earlier date-time
   * @param options the largest and smallest unit, increment and rounding mode
   * @returns the difference
   */
  since(other: PlainDateTime, options: DifferenceOptions | null = null): Result<Duration, string> {
    if (options === null) {
      return temporalBalance(temporalDateTimeSpan(other, this), TEMPORAL_UNIT_DAY)
    }
    const s: TemporalSettings = temporalDateTimeSettings("PlainDateTime.since", options, true).orReturn()
    return temporalWallDifference(this.epochDay, this.nanoOfDay, other.epochDay, other.nanoOfDay, s, true)
  }

  /**
   * This date-time rounded to `roundingIncrement` of `smallestUnit`, a day
   * at most, counted from midnight; the increment divides the next unit up,
   * and a day rounds by 1 alone. Answers `Err` with the `RangeError` text where the answer
   * leaves Temporal's range.
   *
   * @param options the unit, increment and rounding mode
   * @returns the rounded date-time
   */
  round(options: RoundOptions): Result<PlainDateTime, string> {
    const what: string = "PlainDateTime.round"
    const inc: i32 = options.roundingIncrement!
    temporalCheckIncrement(what, inc, 0, false).orReturn()
    const mode: i32 = temporalParseMode(what, options.roundingMode!).orReturn()
    const unit: i32 = temporalRoundingUnit(what, options, TEMPORAL_UNIT_DAY).orReturn()
    if (unit === TEMPORAL_UNIT_DAY) {
      temporalCheckIncrement(what, inc, 1, true).orReturn()
    } else {
      temporalCheckIncrement(what, inc, temporalMaxIncrement(unit), false).orReturn()
    }
    const r: TemporalSpan = temporalRoundUnsigned(
      temporalSpan(0, this.nanoOfDay).orReturn(),
      temporalIncrementNanos(unit, inc).orReturn(),
      temporalUnsignedMode(mode, false)
    ).orReturn()
    const day: i64 =
      r.seconds >= TEMPORAL_SECONDS_PER_DAY ? temporalAdd(this.epochDay, 1).orReturn() : this.epochDay
    return temporalDateOfEpochDay(day)
      .orReturn()
      .toPlainDateTime(
        temporalTimeOfNanos(
          toI64(temporalModSmall(r.seconds, 86400)) * 1000000000 + toI64(r.nanos)
        ).orReturn()
      )
  }

  /**
   * This date-time with the fields `fields` names replaced. Past its range a
   * field clamps under `overflow: "constrain"`, the default, and raises a
   * `RangeError` under `"reject"`; naming no field raises a `TypeError`.
   *
   * @param fields the fields to replace
   * @param options the overflow
   * @returns the date-time
   */
  with(fields: PlainDateTimeLike, options: AssignOptions | null = null): Result<PlainDateTime, string> {
    const what: string = "PlainDateTime.with"
    if (
      fields.year === TEMPORAL_ABSENT_FIELD &&
      fields.month === TEMPORAL_ABSENT_FIELD &&
      fields.day === TEMPORAL_ABSENT_FIELD &&
      fields.hour === TEMPORAL_ABSENT_FIELD &&
      fields.minute === TEMPORAL_ABSENT_FIELD &&
      fields.second === TEMPORAL_ABSENT_FIELD &&
      fields.millisecond === TEMPORAL_ABSENT_FIELD &&
      fields.microsecond === TEMPORAL_ABSENT_FIELD &&
      fields.nanosecond === TEMPORAL_ABSENT_FIELD
    ) {
      temporalNoFields(what).orReturn()
    }
    const reject: boolean = temporalRejects(what, options).orReturn()
    const date: PlainDate = temporalRegulatedDate(
      what,
      temporalField(fields.year!, this.year),
      temporalField(fields.month!, this.month),
      temporalField(fields.day!, this.day),
      reject
    ).orReturn()
    return date.toPlainDateTime(
      plainTimeOf(
        temporalClamp(temporalField(fields.hour!, this.hour), 23, reject),
        temporalClamp(temporalField(fields.minute!, this.minute), 59, reject),
        temporalClamp(temporalField(fields.second!, this.second), 59, reject),
        temporalClamp(temporalField(fields.millisecond!, this.millisecond), 999, reject),
        temporalClamp(temporalField(fields.microsecond!, this.microsecond), 999, reject),
        temporalClamp(temporalField(fields.nanosecond!, this.nanosecond), 999, reject)
      ).orReturn()
    )
  }
}

/** The settings of a date-time's difference: every unit, days by default. */
const temporalDateTimeSettings = (
  what: string,
  options: DifferenceOptions,
  since: boolean
): Result<TemporalSettings, string> =>
  temporalDifferenceSettings(
    what,
    options,
    since,
    TEMPORAL_UNIT_NANOSECOND,
    TEMPORAL_UNIT_YEAR,
    TEMPORAL_UNIT_DAY,
    TEMPORAL_UNIT_NANOSECOND
  )

/** The span from `a` to `b`, every day 24 hours. */
const temporalDateTimeSpan = (a: PlainDateTime, b: PlainDateTime): TemporalSpan =>
  temporalSpanOf(
    temporalTimes(temporalMinus(b.epochDay, a.epochDay), 86400),
    temporalMinus(b.nanoOfDay, a.nanoOfDay)
  )

/**
 * `Temporal.PlainDateTime.from(text)`: the date-time an RFC 9557 string
 * names; a date alone is midnight. An offset and annotations are ignored but
 * for a calendar, which must be `iso8601`; a `Z` is refused. Answers `Err` with the
 * `RangeError` text on anything else.
 *
 * @param text such as `2024-01-15T09:05` or `2024-01-15 09:05:00.5`
 * @returns the date-time
 */
export const plainDateTimeFrom = (text: string): Result<PlainDateTime, string> => {
  const dt: PlainDateTime | null = plainDateTimeFromOrNull(text)
  if (dt === null) {
    return Err(temporalRangeText(`PlainDateTime: cannot parse "${text}"`))
  }
  return Ok(dt)
}

/**
 * `plainDateTimeFrom`, answering `null` instead of `Err` on a string it
 * refuses. Not part of Temporal.
 *
 * @param text the string to parse
 * @returns the date-time, or `null`
 */
export const plainDateTimeFromOrNull = (text: string): PlainDateTime | null => {
  const length: i32 = toI32(text.length)
  if (length >= 16 && temporalIsTimeDesignator(temporalCharAt(text, 10))) {
    const civil: i64 = temporalFastDate(text)
    const nanoOfDay: i64 = civil < 0 ? -1 : temporalFastTime(text, length)
    if (nanoOfDay >= 0) {
      const secs: i32 = toI32(nanoOfDay / TEMPORAL_NS_PER_SECOND)
      const sub: i32 = toI32(nanoOfDay % TEMPORAL_NS_PER_SECOND)
      const made: Result<PlainDateTime, string> = plainDateTimeOf(
        temporalCivilYear(civil),
        temporalCivilMonth(civil),
        temporalCivilDay(civil),
        toI32(secs / 3600),
        toI32(secs / 60) % 60,
        secs % 60,
        toI32(sub / 1000000),
        toI32(sub / 1000) % 1000,
        sub % 1000
      )
      if (!made.ok) {
        return null
      }
      return made.value
    }
  }
  const r: TemporalReader = temporalReadDateTime(text)
  if (!r.ok || r.utc || !r.isoCalendar || !temporalReadInRange(r, true)) {
    return null
  }
  const made2: Result<PlainDateTime, string> = plainDateTimeOf(
    r.year,
    r.month,
    r.day,
    r.hour,
    r.minute,
    r.second,
    toI32(r.fraction / 1000000),
    toI32(r.fraction / 1000) % 1000,
    r.fraction % 1000
  )
  if (!made2.ok) {
    return null
  }
  return made2.value
}

/**
 * `Temporal.PlainDateTime.compare(a, b)`: -1, 0 or 1 as `a` is before, the
 * same as, or after `b`.
 *
 * @param a the first date-time
 * @param b the second date-time
 * @returns the order of the two
 */
export const plainDateTimeCompare = (a: PlainDateTime, b: PlainDateTime): i32 => {
  const byDay: i32 = temporalOrder(a.epochDay, b.epochDay)
  return byDay !== 0 ? byDay : temporalOrder(a.nanoOfDay, b.nanoOfDay)
}

// ---------------------------------------------------------------------------
// Duration
// ---------------------------------------------------------------------------

/**
 * The duration, as `new Temporal.Duration(...)`; every field defaults to 0.
 * A `RangeError` when two fields have different signs, when `years`,
 * `months` or `weeks` reaches 2^32, when the rest comes to 2^53 seconds or
 * more, or when `microseconds` or `nanoseconds` is the least `i64`, whose
 * negation does not fit.
 *
 * @param years years
 * @param months months
 * @param weeks weeks
 * @param days days
 * @param hours hours
 * @param minutes minutes
 * @param seconds seconds
 * @param milliseconds milliseconds
 * @param microseconds microseconds
 * @param nanoseconds nanoseconds
 * @returns the duration, or the `RangeError`
 */
export const durationOf = (
  years: i64 = 0,
  months: i64 = 0,
  weeks: i64 = 0,
  days: i64 = 0,
  hours: i64 = 0,
  minutes: i64 = 0,
  seconds: i64 = 0,
  milliseconds: i64 = 0,
  microseconds: i64 = 0,
  nanoseconds: i64 = 0
): Result<Duration, string> => {
  // The checks are written out here, not a call of a helper, because every
  // `until` and `add` builds a `Duration` through it: as a call they cost
  // `until` on a date 70% (bench/temporal.ts). Each bound is tested on both
  // sides. The least `i64` as microseconds or nanoseconds is within them, so
  // a guard after them refuses it.
  let sign: i32 = temporalSignOf(0, years)
  sign = temporalSignOf(sign, months)
  sign = temporalSignOf(sign, weeks)
  sign = temporalSignOf(sign, days)
  sign = temporalSignOf(sign, hours)
  sign = temporalSignOf(sign, minutes)
  sign = temporalSignOf(sign, seconds)
  sign = temporalSignOf(sign, milliseconds)
  sign = temporalSignOf(sign, microseconds)
  sign = temporalSignOf(sign, nanoseconds)
  if (sign === TEMPORAL_MIXED_SIGNS) {
    return Err(temporalRangeText("Duration: the fields have mixed signs"))
  }
  const c: i64 = TEMPORAL_MAX_CALENDAR_FIELD
  const low: i64 = TEMPORAL_MIN_CALENDAR_FIELD
  if (years <= low || years >= c || months <= low || months >= c || weeks <= low || weeks >= c) {
    return Err(temporalRangeText("Duration: years, months and weeks must each be below 2^32"))
  }
  // Within these bounds days to milliseconds come to at most 2^50 seconds
  // each, microseconds and nanoseconds to under 2^44 and their remainders'
  // carry to 2, so the fields come to under 2^53 seconds: only a field past
  // them has its sum taken.
  if (
    days < -8589934592 ||
    days > 8589934592 ||
    hours < -274877906944 ||
    hours > 274877906944 ||
    minutes < -17592186044416 ||
    minutes > 17592186044416 ||
    seconds < -1125899906842624 ||
    seconds > 1125899906842624 ||
    milliseconds < -4503599627370496 ||
    milliseconds > 4503599627370496
  ) {
    temporalCheckLength(days, hours, minutes, seconds, milliseconds, microseconds, nanoseconds).orReturn()
  }
  // The least `i64` is under 2^53 seconds as microseconds or nanoseconds, but
  // its negation does not fit, so `negated` and `abs` could not answer it. It
  // is the one negative value that a shift left by one takes to zero.
  if (
    (microseconds < 0 && microseconds << 1 === toI64(0)) ||
    (nanoseconds < 0 && nanoseconds << 1 === toI64(0))
  ) {
    return Err(temporalRangeText("Duration: microseconds and nanoseconds must be above the least i64"))
  }
  return Ok(
    new Duration(
      TemporalSeal.Checked,
      years,
      months,
      weeks,
      days,
      hours,
      minutes,
      seconds,
      milliseconds,
      microseconds,
      nanoseconds,
      sign
    )
  )
}

/**
 * A length of time in ten signed fields: `Temporal.Duration`. A duration is
 * not balanced: `PT90M` keeps its 90 minutes. Every non-zero field has the
 * same sign.
 */
export class Duration {
  /** Years. */
  readonly years: i64
  /** Months. */
  readonly months: i64
  /** Weeks. */
  readonly weeks: i64
  /** Days. */
  readonly days: i64
  /** Hours. */
  readonly hours: i64
  /** Minutes. */
  readonly minutes: i64
  /** Seconds. */
  readonly seconds: i64
  /** Milliseconds. */
  readonly milliseconds: i64
  /** Microseconds. */
  readonly microseconds: i64
  /** Nanoseconds. */
  readonly nanoseconds: i64
  /** -1, 0 or 1: the sign every non-zero field shares. */
  readonly sign: i32
  /** Whether every field is zero. */
  readonly blank: boolean

  /**
   * @internal The duration of fields `durationOf` has checked, which share
   * the sign `sign`.
   *
   * @param _seal what only this module can name
   * @param years years
   * @param months months
   * @param weeks weeks
   * @param days days
   * @param hours hours
   * @param minutes minutes
   * @param seconds seconds
   * @param milliseconds milliseconds
   * @param microseconds microseconds
   * @param nanoseconds nanoseconds
   * @param sign -1, 0 or 1
   */
  constructor(
    _seal: TemporalSeal,
    years: i64,
    months: i64,
    weeks: i64,
    days: i64,
    hours: i64,
    minutes: i64,
    seconds: i64,
    milliseconds: i64,
    microseconds: i64,
    nanoseconds: i64,
    sign: i32
  ) {
    this.years = years
    this.months = months
    this.weeks = weeks
    this.days = days
    this.hours = hours
    this.minutes = minutes
    this.seconds = seconds
    this.milliseconds = milliseconds
    this.microseconds = microseconds
    this.nanoseconds = nanoseconds
    this.sign = sign
    this.blank = sign === 0
  }

  /**
   * The duration as ISO 8601 writes it: `P1Y2M3W4DT5H6M7.008S`, `-PT90M`,
   * and `PT0S` when blank. The seconds and their fractions are written as one
   * decimal number, so `PT1.5S` reads back as 1 second and 500 milliseconds.
   *
   * @returns the ISO 8601 form
   */
  toString(): string {
    // Every field shares the sign and none is the least `i64`, so each
    // magnitude below is exact.
    const k: boolean = this.sign < 0
    const out: u8[] = new Array<u8>(TEMPORAL_TEXT_MAX)
    let i: i32 = 0
    if (k) {
      i = temporalPutByte(out, i, 45)
    }
    i = temporalPutByte(out, i, 80)
    if (this.years !== 0) {
      i = temporalPutField(out, i, temporalMagnitude(this.years, k), 89)
    }
    if (this.months !== 0) {
      i = temporalPutField(out, i, temporalMagnitude(this.months, k), 77)
    }
    if (this.weeks !== 0) {
      i = temporalPutField(out, i, temporalMagnitude(this.weeks, k), 87)
    }
    if (this.days !== 0) {
      i = temporalPutField(out, i, temporalMagnitude(this.days, k), 68)
    }
    const zeroAbove: boolean =
      this.years === 0 &&
      this.months === 0 &&
      this.weeks === 0 &&
      this.days === 0 &&
      this.hours === 0 &&
      this.minutes === 0
    // The seconds and their fractions are one decimal number, balanced. Every
    // field times `k` is not negative, so each division here truncates as a
    // floor would.
    // `durationOf` bounds the sum below 2^53, so the `u64` sums are exact.
    const ms: u64 = toU64(temporalMagnitude(this.milliseconds, k))
    const us: u64 = toU64(temporalMagnitude(this.microseconds, k))
    const ns: u64 = toU64(temporalMagnitude(this.nanoseconds, k))
    let fraction: u64 = (ms % 1000) * 1000000 + (us % 1000000) * 1000 + (ns % 1000000000)
    // Both terms are under 2^53, so the sum cannot overflow.
    const wholeSeconds: i64 = temporalPlus(
      temporalMagnitude(this.seconds, k),
      toI64(ms / 1000 + us / 1000000 + ns / 1000000000 + fraction / 1000000000)
    )
    fraction = fraction % 1000000000
    const withSeconds: boolean = wholeSeconds !== 0 || fraction !== 0 || zeroAbove
    if (this.hours !== 0 || this.minutes !== 0 || withSeconds) {
      i = temporalPutByte(out, i, 84)
    }
    if (this.hours !== 0) {
      i = temporalPutField(out, i, temporalMagnitude(this.hours, k), 72)
    }
    if (this.minutes !== 0) {
      i = temporalPutField(out, i, temporalMagnitude(this.minutes, k), 77)
    }
    if (withSeconds) {
      i = temporalPutNumber(out, i, wholeSeconds)
      i = temporalPutByte(out, temporalPutFraction(out, i, toI32(fraction)), 83)
    }
    return temporalText(out, i)
  }

  /**
   * The same string as `toString`.
   *
   * @returns the ISO 8601 form
   */
  toJSON(): string {
    return this.toString()
  }

  /**
   * The same string as `toString`: this module formats for no locale.
   *
   * @returns the ISO 8601 form
   */
  toLocaleString(): string {
    return this.toString()
  }

  /**
   * This duration with every field's sign flipped.
   *
   * @returns the negated duration
   */
  negated(): Duration {
    return new Duration(
      TemporalSeal.Checked,
      temporalNegField(this.years),
      temporalNegField(this.months),
      temporalNegField(this.weeks),
      temporalNegField(this.days),
      temporalNegField(this.hours),
      temporalNegField(this.minutes),
      temporalNegField(this.seconds),
      temporalNegField(this.milliseconds),
      temporalNegField(this.microseconds),
      temporalNegField(this.nanoseconds),
      -((this.sign << 1) >> 1) // the shift pair shows the prover sign fits 31 bits
    )
  }

  /**
   * This duration with every field made non-negative.
   *
   * @returns the absolute duration
   */
  abs(): Duration {
    return this.sign < 0 ? this.negated() : this
  }

  /**
   * The sum of this duration and `other`, balanced up to the larger of the
   * two's largest non-zero unit, as Temporal's `Duration.prototype.add`
   * balances it (`P1D` plus `PT25H` is `P2DT1H`). Answers `Err` with the `RangeError` text
   * when either has years, months or weeks, whose length depends on a date.
   *
   * @param other the duration to add
   * @returns the sum
   */
  add(other: Duration): Result<Duration, string> {
    if (
      this.years !== 0 ||
      this.months !== 0 ||
      this.weeks !== 0 ||
      other.years !== 0 ||
      other.months !== 0 ||
      other.weeks !== 0
    ) {
      return Err(temporalRangeText("Duration: adding years, months or weeks needs a relativeTo date"))
    }
    const a: i32 = temporalLargestUnit(this)
    const b: i32 = temporalLargestUnit(other)
    const sum: TemporalSpan = temporalDurationSpan(this, true).sum(temporalDurationSpan(other, true))
    if (sum.seconds === TEMPORAL_OVERFLOW) {
      return Err(TEMPORAL_RANGE_ERROR)
    }
    return temporalBalance(sum, a > b ? a : b)
  }

  /**
   * This duration minus `other`: `add` of its negation.
   *
   * @param other the duration to subtract
   * @returns the difference
   */
  subtract(other: Duration): Result<Duration, string> {
    return this.add(other.negated())
  }

  /**
   * This duration rounded to `roundingIncrement` of `smallestUnit` and
   * balanced up to `largestUnit`, each day counted as 24 hours, as
   * Temporal's `Duration.prototype.round` does without `relativeTo`. One of
   * the two units is required; `largestUnit` left out or `"auto"` is the
   * larger of `smallestUnit` and this duration's largest non-zero unit.
   * Answers `Err` with the `RangeError` text when the duration has years, months or weeks,
   * or either unit is one, whose length depends on a date.
   *
   * @param options the units, increment and rounding mode
   * @returns the rounded duration
   */
  round(options: RoundOptions): Result<Duration, string> {
    const what: string = "Duration.round"
    const s: TemporalSettings = temporalDurationSettings(what, options, temporalLargestUnit(this)).orReturn()
    const span: TemporalSpan = temporalSpanOfDuration(this, true).orReturn()
    const rounded: TemporalSpan = s.rounds()
      ? temporalRoundSpan(span, s.smallest, s.inc, s.mode).orReturn()
      : span
    return temporalBalance(rounded, s.largest)
  }

  /**
   * This duration counted in `unit`, each day as 24 hours, as Temporal's
   * `Duration.prototype.total` does without `relativeTo`: `PT1H30M` is
   * 1.5 hours. Answers `Err` with the `RangeError` text when the duration has years,
   * months or weeks, or `unit` is one, whose length depends on a date.
   *
   * @param options the unit to count in
   * @returns the duration's length in `unit`
   */
  total(options: TotalOptions): Result<f64, string> {
    const what: string = "Duration.total"
    const unit: i32 = temporalParseUnit(what, options.unit!).orReturn()
    if (unit === TEMPORAL_UNIT_ABSENT) {
      return Err(temporalRangeText(`${what}: unit is required`))
    }
    if (unit < 0) {
      return Err(temporalRangeText(`${what}: unit ${options.unit} is not allowed here`))
    }
    if (unit > TEMPORAL_UNIT_DAY || temporalLargestUnit(this) > TEMPORAL_UNIT_DAY) {
      return Err(temporalRangeText(`${what}: years, months or weeks need a relativeTo date`))
    }
    const span: TemporalSpan = temporalSpanOfDuration(this, true).orReturn()
    const negative: boolean = span.sign() < 0
    const m: TemporalSpan = negative ? span.negated().orReturn() : span
    const n: f64 = toF64(m.nanos)
    let out: f64 = 0
    if (unit === TEMPORAL_UNIT_SECOND) {
      out = toF64(m.seconds) + n / 1000000000
    } else if (unit > TEMPORAL_UNIT_SECOND) {
      const per: i64 = temporalUnitSeconds(unit)
      const whole: i64 = temporalFloorDiv(m.seconds, per)
      const part: i64 = temporalFloorMod(m.seconds, per)
      out = toF64(whole) + (toF64(part) * 1000000000 + n) / (toF64(per) * 1000000000)
    } else {
      const ns: f64 = toF64(temporalIncrementNanos(unit, 1).orReturn())
      out = toF64(m.seconds) * (1000000000 / ns) + n / ns
    }
    return Ok(negative ? 0 - out : out)
  }
}

/** The seconds in `unit`, a minute to a day. */
const temporalUnitSeconds = (unit: i32): i64 => {
  if (unit === TEMPORAL_UNIT_DAY) {
    return TEMPORAL_SECONDS_PER_DAY
  }
  return unit === TEMPORAL_UNIT_HOUR ? 3600 : 60
}

/**
 * The settings `Duration.round` reads (Temporal's, without `relativeTo`):
 * `largestUnit` left out or `"auto"` is the larger of `smallestUnit` and
 * `existing`, the duration's own; neither unit, nor `existing`, may be a
 * week or larger.
 */
const temporalDurationSettings = (
  what: string,
  options: RoundOptions,
  existing: i32
): Result<TemporalSettings, string> => {
  let largest: i32 = temporalParseUnit(what, options.largestUnit!).orReturn()
  const inc: i32 = options.roundingIncrement!
  temporalCheckIncrement(what, inc, 0, false).orReturn()
  const mode: i32 = temporalParseMode(what, options.roundingMode!).orReturn()
  let smallest: i32 = temporalParseUnit(what, options.smallestUnit!).orReturn()
  if (smallest === TEMPORAL_UNIT_AUTO) {
    return Err(temporalRangeText(`${what}: smallestUnit ${options.smallestUnit} is not allowed here`))
  }
  if (smallest === TEMPORAL_UNIT_ABSENT) {
    if (largest === TEMPORAL_UNIT_ABSENT) {
      return Err(temporalRangeText(`${what}: smallestUnit or largestUnit is required`))
    }
    smallest = TEMPORAL_UNIT_NANOSECOND
  }
  if (largest < 0) {
    largest = existing > smallest ? existing : smallest
  }
  if (largest < smallest) {
    return Err(temporalRangeText(`${what}: largestUnit is smaller than smallestUnit`))
  }
  if (existing > TEMPORAL_UNIT_DAY || largest > TEMPORAL_UNIT_DAY) {
    return Err(temporalRangeText(`${what}: years, months or weeks need a relativeTo date`))
  }
  temporalCheckIncrement(what, inc, temporalMaxIncrement(smallest), false).orReturn()
  return Ok(new TemporalSettings(largest, smallest, inc, mode))
}

/**
 * `durationOf`'s test that the time fields, of one sign, come to under
 * 2^53 seconds, a `RangeError` where they do not: each field's own bound
 * first, so that their sum fits an `i64`, then the sum.
 */
const temporalCheckLength = (
  days: i64,
  hours: i64,
  minutes: i64,
  seconds: i64,
  milliseconds: i64,
  microseconds: i64,
  nanoseconds: i64
): Result<void, string> => {
  const m: i64 = TEMPORAL_MAX_DURATION_SECONDS
  if (
    days < -104249991374 ||
    days > 104249991374 ||
    hours < -2501999792983 ||
    hours > 2501999792983 ||
    minutes < -150119987579016 ||
    minutes > 150119987579016 ||
    seconds < TEMPORAL_MIN_DURATION_SECONDS ||
    seconds > m
  ) {
    return Err(temporalRangeText("Duration: the time fields come to 2^53 seconds or more"))
  }
  if (
    temporalWholeSeconds(days, hours, minutes, seconds, milliseconds, microseconds, nanoseconds).orReturn() >
    m
  ) {
    return Err(temporalRangeText("Duration: the time fields come to 2^53 seconds or more"))
  }
  return Ok()
}

/**
 * `sign` after a field `n`: its sign, or `TEMPORAL_MIXED_SIGNS` when it
 * differs from a non-zero `sign`, which every later field keeps.
 */
const temporalSignOf = (sign: i32, n: i64): i32 => {
  if (n === 0 || sign === TEMPORAL_MIXED_SIGNS) {
    return sign
  }
  const s: i32 = n < 0 ? -1 : 1
  return sign !== 0 && s !== sign ? TEMPORAL_MIXED_SIGNS : s
}

/** What `temporalSignOf` answers once two fields' signs differ. */
const TEMPORAL_MIXED_SIGNS: i32 = 2

/**
 * The magnitude of the whole seconds of the time fields, rounded toward
 * zero, for fields that share one sign and are each within the bounds the
 * factory checks first, so that the sum fits an `i64`: the fields' own
 * whole seconds plus the seconds their remainders carry.
 */
const temporalWholeSeconds = (
  days: i64,
  hours: i64,
  minutes: i64,
  seconds: i64,
  milliseconds: i64,
  microseconds: i64,
  nanoseconds: i64
): Result<i64, string> => {
  // With the fields so bounded every term below is under 2^54 in magnitude.
  // The terms are summed as two halves, the bits from 32 up in `high` and the
  // low 32 bits in `low`, so no partial sum overflows; a product's three
  // 16-bit pieces go to the halves they land in. The join carries `low` into
  // `high` and raises if the total leaves the `i64` range.
  const remainders: i64 =
    (milliseconds % 1000) * 1000000 + (microseconds % 1000000) * 1000 + (nanoseconds % 1000000000)
  const ms: i64 = milliseconds / 1000
  const us: i64 = microseconds / 1000000
  const ns: i64 = nanoseconds / 1000000000
  const rest: i64 = remainders / 1000000000
  const dMid: i64 = ((days >> 16) & 65535) * 86400
  const hMid: i64 = ((hours >> 16) & 65535) * 3600
  const mMid: i64 = ((minutes >> 16) & 65535) * 60
  const low: i64 =
    (days & 65535) * 86400 +
    (dMid & 65535) * 65536 +
    (hours & 65535) * 3600 +
    (hMid & 65535) * 65536 +
    (minutes & 65535) * 60 +
    (mMid & 65535) * 65536 +
    (seconds & 4294967295) +
    (ms & 4294967295) +
    (us & 4294967295) +
    (ns & 4294967295) +
    (rest & 4294967295)
  const high: i64 =
    (days >> 32) * 86400 +
    (dMid >> 16) +
    (hours >> 32) * 3600 +
    (hMid >> 16) +
    (minutes >> 32) * 60 +
    (mMid >> 16) +
    (seconds >> 32) +
    (ms >> 32) +
    (us >> 32) +
    (ns >> 32) +
    (rest >> 32) +
    (low >> 32)
  const whole: i64 = temporalChecked(temporalJoin(high, low)).orReturn()
  return whole < 0 ? temporalSub(0, whole) : Ok(whole)
}

/** The largest unit `d` has a non-zero field in, or nanoseconds when it is blank. */
const temporalLargestUnit = (d: Duration): i32 => {
  if (d.years !== 0) {
    return TEMPORAL_UNIT_YEAR
  }
  if (d.months !== 0) {
    return TEMPORAL_UNIT_MONTH
  }
  if (d.weeks !== 0) {
    return TEMPORAL_UNIT_WEEK
  }
  if (d.days !== 0) {
    return TEMPORAL_UNIT_DAY
  }
  if (d.hours !== 0) {
    return TEMPORAL_UNIT_HOUR
  }
  if (d.minutes !== 0) {
    return TEMPORAL_UNIT_MINUTE
  }
  if (d.seconds !== 0) {
    return TEMPORAL_UNIT_SECOND
  }
  if (d.milliseconds !== 0) {
    return TEMPORAL_UNIT_MILLISECOND
  }
  if (d.microseconds !== 0) {
    return TEMPORAL_UNIT_MICROSECOND
  }
  return TEMPORAL_UNIT_NANOSECOND
}

/**
 * `Temporal.Duration.from(text)`: the duration an ISO 8601 string names,
 * `[+-]P[nY][nM][nW][nD][T[nH][nM][nS]]` in either case, where the last time
 * field may have a fraction of up to nine digits (`PT1.5H` is an hour and 30
 * minutes). Answers `Err` with the `RangeError` text on anything else.
 *
 * @param text such as `P1Y2M`, `PT36H` or `-P1DT0.5S`
 * @returns the duration
 */
export const durationFrom = (text: string): Result<Duration, string> => {
  const d: Duration | null = durationFromOrNull(text)
  if (d === null) {
    return Err(temporalRangeText(`Duration: cannot parse "${text}"`))
  }
  return Ok(d)
}

/**
 * `durationFrom`, answering `null` instead of `Err` on a string it
 * refuses. Not part of Temporal.
 *
 * @param text the string to parse
 * @returns the duration, or `null`
 */
export const durationFromOrNull = (text: string): Duration | null => {
  const r: TemporalReader = new TemporalReader(text)
  let negative: boolean = false
  if (r.eat(toI32(45))) {
    negative = true
  } else {
    r.eat(toI32(43))
  }
  if (!r.eat(toI32(80)) && !r.eat(toI32(112))) {
    return null
  }
  // Fields in order: Y M W D, then after T: H M S. `rank` is the last read.
  const values: i64[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  let rank: i32 = -1
  let inTime: boolean = false
  let any: boolean = false
  let fractionSeen: boolean = false
  while (!r.done()) {
    const c: i32 = r.peek(toI32(0))
    if (c === 84 || c === 116) {
      if (inTime) {
        return null
      }
      inTime = true
      r.step()
      if (r.done()) {
        return null
      }
      continue
    }
    if (fractionSeen || !r.digitAt(toI32(0))) {
      return null
    }
    // At most 16 digits, so the `u64` value never wraps.
    let n: u64 = 0
    let count: i32 = 0
    while (r.digitAt(toI32(0))) {
      if (count >= 16) {
        return null
      }
      n = n * 10 + toU64(r.peek(toI32(0))) - 48
      count = count + 1
      r.step()
    }
    const beforeFraction: i32 = r.at
    const fraction: i32 = r.fractionDigits()
    const sawFraction: boolean = r.at !== beforeFraction
    const unit: i32 = r.peek(toI32(0)) | 32 // lowercased
    r.step()
    const slot: i32 = temporalDurationSlot(unit, inTime)
    if (slot < 0 || slot >= toI32(values.length) || slot <= rank || !r.ok) {
      return null
    }
    rank = slot
    any = true
    values[slot] = toI64(n)
    if (sawFraction) {
      if (!inTime) {
        return null
      }
      fractionSeen = true
      // The fraction of an hour, a minute or a second, spread over the smaller
      // fields. It is below 10^9 nanoseconds of the unit, so below an hour's
      // nanoseconds, and the `u64` product never wraps.
      let ns: u64 = toU64(fraction)
      if (slot === 4) {
        ns = ns * 3600
      } else if (slot === 5) {
        ns = ns * 60
      }
      if (slot === 4) {
        const minutes: u64 = ns / 1000000000 / 60
        values[5] = toI64(minutes)
        ns = ns - minutes * 60000000000
      }
      if (slot <= 5) {
        values[6] = toI64(ns / 1000000000)
        ns = ns % 1000000000
      }
      values[7] = toI64(ns / 1000000)
      values[8] = toI64((ns / 1000) % 1000)
      values[9] = toI64(ns % 1000)
    }
  }
  if (!any || !r.ok) {
    return null
  }
  if (negative) {
    // Every value is below 10^16, so its negation fits and never raises.
    for (let i: i32 = 0; i < toI32(values.length); i++) {
      values[i] = temporalNegField(values[i])
    }
  }
  const made: Result<Duration, string> = durationOf(
    values[0],
    values[1],
    values[2],
    values[3],
    values[4],
    values[5],
    values[6],
    values[7],
    values[8],
    values[9]
  )
  if (!made.ok) {
    return null
  }
  return made.value
}

/**
 * The field a duration designator fills: 0 to 3 for `Y`, `M`, `W` and `D`
 * before the `T`, 4 to 6 for `H`, `M` and `S` after it, and -1 for any other
 * character. `unit` is already lowercased.
 */
const temporalDurationSlot = (unit: i32, inTime: boolean): i32 => {
  if (inTime) {
    if (unit === 104) {
      return 4
    }
    if (unit === 109) {
      return 5
    }
    return unit === 115 ? 6 : -1
  }
  if (unit === 121) {
    return 0
  }
  if (unit === 109) {
    return 1
  }
  if (unit === 119) {
    return 2
  }
  return unit === 100 ? 3 : -1
}

/**
 * `Temporal.Duration.compare(a, b)`: -1, 0 or 1 as `a` is shorter than, as
 * long as, or longer than `b`, each day counted as 24 hours. Answers `Err` with the
 * `RangeError` text when either has years, months or weeks, which Temporal
 * compares only against a `relativeTo` date; two durations with the same
 * fields compare equal whatever they hold.
 *
 * @param a the first duration
 * @param b the second duration
 * @returns the order of the two
 */
export const durationCompare = (a: Duration, b: Duration): Result<i32, string> => {
  if (
    a.years === b.years &&
    a.months === b.months &&
    a.weeks === b.weeks &&
    a.days === b.days &&
    a.hours === b.hours &&
    a.minutes === b.minutes &&
    a.seconds === b.seconds &&
    a.milliseconds === b.milliseconds &&
    a.microseconds === b.microseconds &&
    a.nanoseconds === b.nanoseconds
  ) {
    return Ok(toI32(0))
  }
  if (a.years !== 0 || a.months !== 0 || a.weeks !== 0 || b.years !== 0 || b.months !== 0 || b.weeks !== 0) {
    return Err(temporalRangeText("Duration: comparing years, months or weeks needs a relativeTo date"))
  }
  return Ok(
    temporalSpanCompare(
      temporalSpanOfDuration(a, true).orReturn(),
      temporalSpanOfDuration(b, true).orReturn()
    )
  )
}

// ---------------------------------------------------------------------------
// Instant
// ---------------------------------------------------------------------------

/**
 * The instant `epochSeconds` seconds and `nanoseconds` nanoseconds after the
 * epoch. This is this module's factory, not Temporal's, whose
 * `new Temporal.Instant(epochNanoseconds)` takes a `bigint`; use
 * `instantFromEpochMilliseconds` or `instantFrom` for a portable program.
 * A `RangeError` outside ±10^8 days of the epoch.
 *
 * @param epochSeconds whole seconds since the epoch
 * @param nanoseconds nanoseconds to add, of any sign below 2^53
 * @returns the instant, or the `RangeError`
 */
export const instantOf = (epochSeconds: i64, nanoseconds: i64 = 0): Result<Instant, string> => {
  const span: TemporalSpan = temporalSpan(epochSeconds, nanoseconds).orReturn()
  if (!temporalInstantInRange(span.seconds, toI64(span.nanos))) {
    return Err(temporalRangeText("Instant: the instant is outside Temporal's range"))
  }
  return Ok(new Instant(TemporalSeal.Checked, span.seconds, span.nanos))
}

/**
 * An exact point on the UTC timeline, to the nanosecond: `Temporal.Instant`.
 * It has no calendar and no time zone; `toString` writes it in UTC.
 */
export class Instant {
  /** Milliseconds since 1970-01-01T00:00:00Z, rounded toward negative infinity. */
  readonly epochMilliseconds: f64
  /** @internal Whole seconds since the epoch, rounded down; not part of Temporal. */
  readonly epochSeconds: i64
  /** @internal The nanoseconds past `epochSeconds`, 0 to 999,999,999; not part of Temporal. */
  readonly nanosecondOfSecond: i32

  /**
   * @internal The instant `seconds` and `nanos` after the epoch, which
   * `instantOf` has normalized and checked.
   *
   * @param _seal what only this module can name
   * @param seconds whole seconds since the epoch
   * @param nanos the nanoseconds past them, 0 to 999,999,999
   */
  constructor(_seal: TemporalSeal, seconds: i64, nanos: i32) {
    this.epochSeconds = seconds
    this.nanosecondOfSecond = nanos
    // In range, `seconds` is within ±8.64 × 10^12, so the milliseconds are an
    // integer below 2^53 in magnitude, which every `f64` step here holds exactly.
    this.epochMilliseconds = toF64(seconds) * 1000 + toF64(nanos / 1000000)
  }

  /**
   * The instant in UTC as Temporal writes it: `2024-01-15T09:05:00Z`, with the
   * fraction of the second to as many digits as it needs.
   *
   * @returns the RFC 3339 form
   */
  toString(): string {
    const day: i64 = temporalFloorDiv(this.epochSeconds, TEMPORAL_SECONDS_PER_DAY)
    const secondOfDay: i64 = temporalFloorMod(this.epochSeconds, TEMPORAL_SECONDS_PER_DAY)
    const civil: i64 = temporalCivilOfEpochDay(day)
    const out: u8[] = new Array<u8>(TEMPORAL_TEXT_MAX)
    const year: i32 = temporalCivilYear(civil)
    const nanoOfDay: i64 =
      toI64(temporalModSmall(this.epochSeconds, 86400)) * 1000000000 + toI64(this.nanosecondOfSecond)
    let i: i32 = 0
    if (year >= 0 && year <= 9999) {
      const secs: i32 = toI32(secondOfDay)
      const minutes: i32 = toI32(secs / 60)
      i = temporalPutDateTime4(
        out,
        0,
        year,
        temporalCivilMonth(civil),
        temporalCivilDay(civil),
        toI32(minutes / 60),
        minutes % 60,
        toI32(toU32(secs) % 60)
      )
      i = temporalPutFraction(out, i, this.nanosecondOfSecond)
    } else {
      i = temporalPutDate(out, 0, year, temporalCivilMonth(civil), temporalCivilDay(civil))
      i = temporalPutNanoOfDay(out, temporalPutByte(out, i, 84), nanoOfDay)
    }
    return temporalText(out, temporalPutByte(out, i, 90))
  }

  /**
   * Temporal's `epochNanoseconds` as an `i64`, which a JavaScript host sees as
   * the same `bigint`: the nanoseconds since 1970-01-01T00:00:00Z. Not part of
   * Temporal. It holds the instants from 1677-09-21T00:12:43.145224192Z to
   * 2262-04-11T23:47:16.854775807Z, and answers `Err` with the `RangeError` text outside
   * them.
   *
   * @returns the nanoseconds since the epoch
   */
  epochNanosecondsI64(): Result<i64, string> {
    return temporalEpochNanosI64(this.epochSeconds, this.nanosecondOfSecond, "Instant")
  }

  /**
   * The same string as `toString`.
   *
   * @returns the RFC 3339 form
   */
  toJSON(): string {
    return this.toString()
  }

  /**
   * The same string as `toString`: this module formats for no locale.
   *
   * @returns the ISO 8601 form
   */
  toLocaleString(): string {
    return this.toString()
  }

  /**
   * This instant in a time zone. Answers `Err` with the `RangeError` text when
   * `timeZoneId` names no zone.
   *
   * @param timeZoneId `UTC`, an offset such as `+05:30`, or an IANA name
   * @returns the moment
   */
  toZonedDateTimeISO(timeZoneId: string): Result<ZonedDateTime, string> {
    return zonedDateTimeOf(this.epochSeconds, toI64(this.nanosecondOfSecond), timeZoneId)
  }

  /**
   * Whether `other` is the same instant.
   *
   * @param other the instant to compare with
   * @returns whether the two are equal
   */
  equals(other: Instant): boolean {
    return this.epochSeconds === other.epochSeconds && this.nanosecondOfSecond === other.nanosecondOfSecond
  }

  /**
   * This instant moved by `duration`, which may hold hours and smaller units
   * only: a day is not always 24 hours once a zone is involved, so Temporal
   * refuses days and larger units here, and so does this, with a `RangeError`.
   *
   * @param duration how far to move
   * @returns the new instant
   */
  add(duration: Duration): Result<Instant, string> {
    if (duration.years !== 0 || duration.months !== 0 || duration.weeks !== 0 || duration.days !== 0) {
      return Err(
        temporalRangeText("Instant: a duration with days or larger units cannot be added to an instant")
      )
    }
    const span: TemporalSpan = temporalDurationSpan(duration, false)
    const seconds: i64 = temporalPlus(this.epochSeconds, span.seconds)
    if (seconds === TEMPORAL_OVERFLOW) {
      return Err(TEMPORAL_RANGE_ERROR)
    }
    return instantOf(seconds, toI64(this.nanosecondOfSecond) + toI64(span.nanos))
  }

  /**
   * This instant moved back by `duration`: `add` of its negation.
   *
   * @param duration how far to move back
   * @returns the new instant
   */
  subtract(duration: Duration): Result<Instant, string> {
    return this.add(duration.negated())
  }

  /**
   * The time from this instant to `other` in seconds and smaller units
   * (Temporal's default `largestUnit: "second"`).
   *
   * @param other the later instant
   * @param options the largest and smallest unit, an hour at most, increment and rounding mode
   * @returns the difference
   */
  until(other: Instant, options: DifferenceOptions | null = null): Result<Duration, string> {
    if (options === null) {
      return temporalBalance(temporalInstantSpan(this, other), TEMPORAL_UNIT_SECOND)
    }
    return temporalTimeDifference(
      temporalSpanChecked(temporalInstantSpan(this, other)).orReturn(),
      temporalInstantSettings("Instant.until", options, false).orReturn(),
      false
    )
  }

  /**
   * The time from `other` to this instant: `other.until(this)` without
   * options, and with them the difference to `other` rounded with the mode's
   * ceiling and floor swapped, then negated, as Temporal's `since` reads them.
   *
   * @param other the earlier instant
   * @param options the largest and smallest unit, an hour at most, increment and rounding mode
   * @returns the difference
   */
  since(other: Instant, options: DifferenceOptions | null = null): Result<Duration, string> {
    if (options === null) {
      return temporalBalance(temporalInstantSpan(other, this), TEMPORAL_UNIT_SECOND)
    }
    return temporalTimeDifference(
      temporalSpanChecked(temporalInstantSpan(this, other)).orReturn(),
      temporalInstantSettings("Instant.since", options, true).orReturn(),
      true
    )
  }

  /**
   * This instant rounded to `roundingIncrement` of `smallestUnit`, an hour at
   * most, counted from the epoch; the increment divides a day.
   *
   * @param options the unit, increment and rounding mode
   * @returns the rounded instant
   */
  round(options: RoundOptions): Result<Instant, string> {
    const what: string = "Instant.round"
    const inc: i32 = options.roundingIncrement!
    temporalCheckIncrement(what, inc, 0, false).orReturn()
    const mode: i32 = temporalParseMode(what, options.roundingMode!).orReturn()
    const unit: i32 = temporalRoundingUnit(what, options, TEMPORAL_UNIT_HOUR).orReturn()
    temporalCheckIncrement(what, inc, temporalDayIn(unit), true).orReturn()
    const r: TemporalSpan = temporalRoundUnsigned(
      new TemporalSpan(this.epochSeconds, toI64(this.nanosecondOfSecond)),
      temporalIncrementNanos(unit, inc).orReturn(),
      temporalUnsignedMode(mode, false)
    ).orReturn()
    return instantOf(r.seconds, toI64(r.nanos))
  }
}

/** The settings of an instant's difference: units up to an hour, seconds by default. */
const temporalInstantSettings = (
  what: string,
  options: DifferenceOptions,
  since: boolean
): Result<TemporalSettings, string> =>
  temporalDifferenceSettings(
    what,
    options,
    since,
    TEMPORAL_UNIT_NANOSECOND,
    TEMPORAL_UNIT_HOUR,
    TEMPORAL_UNIT_SECOND,
    TEMPORAL_UNIT_NANOSECOND
  )

/** The span from `a` to `b`. */
const temporalInstantSpan = (a: Instant, b: Instant): TemporalSpan =>
  temporalSpanOf(
    temporalMinus(b.epochSeconds, a.epochSeconds),
    toI64(b.nanosecondOfSecond) - toI64(a.nanosecondOfSecond)
  )

/** The first and last whole seconds whose nanoseconds an `i64` can count from the epoch. */
const TEMPORAL_I64_NS_FIRST_SECOND: i64 = -9223372037
const TEMPORAL_I64_NS_LAST_SECOND: i64 = 9223372036

/**
 * `seconds` and `nanos` (0 to 999,999,999) past the epoch as nanoseconds,
 * answering `Err` with `what`'s `RangeError` text past what an `i64` holds: -2^63 is
 * second -9,223,372,037 plus 145,224,192 ns, and 2^63 - 1 second
 * 9,223,372,036 plus 854,775,807 ns.
 *
 * The seconds are split as `5q + r`, `q` below 2^31, and each sum is one
 * expression of products of `q`, `r` and `nanos`, so the prover bounds every
 * step: no step passes -2^63 or 2^63 - 1.
 */
const temporalEpochNanosI64 = (seconds: i64, nanos: i32, what: string): Result<i64, string> => {
  const outside = `${what}: epochNanosecondsI64 is outside the i64 range, 1677-09-21 to 2262-04-11`
  if (
    nanos < 0 ||
    nanos > 999999999 ||
    seconds < TEMPORAL_I64_NS_FIRST_SECOND ||
    seconds > TEMPORAL_I64_NS_LAST_SECOND
  ) {
    return Err(temporalRangeText(outside))
  }
  if (seconds >= 0) {
    const q: i32 = toI32(seconds / 5)
    const r: i32 = toI32(seconds % 5)
    if (q < 0 || r < 0 || r > 4) {
      return Err(temporalRangeText(outside))
    }
    if (q < 1844674407) {
      return Ok(
        toI64(q) * 2000000000 +
          toI64(q) * 2000000000 +
          toI64(q) * 1000000000 +
          toI64(r) * 1000000000 +
          toI64(nanos)
      )
    }
    // The last q: 2^63 - 1 is 5 * 1,844,674,407 + 1 seconds and 854,775,807 ns.
    if (q > 1844674407 || r > 1) {
      return Err(temporalRangeText(outside))
    }
    if (r < 1) {
      return Ok(toI64(q) * 2000000000 + toI64(q) * 2000000000 + toI64(q) * 1000000000 + toI64(nanos))
    }
    if (nanos > 854775807) {
      return Err(temporalRangeText(outside))
    }
    return Ok(
      toI64(q) * 2000000000 + toI64(q) * 2000000000 + toI64(q) * 1000000000 + 1000000000 + toI64(nanos)
    )
  }
  // Below zero, `seconds` is -5q - k with k from 0 to 4.
  const q: i32 = toI32(seconds / -5)
  const m: i32 = toI32(seconds % 5)
  if (m > 0) {
    return Err(temporalRangeText(outside))
  }
  const r: i32 = m + 4
  if (q < 0 || r < 0 || r > 4) {
    return Err(temporalRangeText(outside))
  }
  const k: i32 = 4 - r
  if (k < 0 || k > 4) {
    return Err(temporalRangeText(outside))
  }
  if (q < 1844674407) {
    return Ok(
      toI64(q) * -2000000000 +
        toI64(q) * -2000000000 +
        toI64(q) * -1000000000 -
        toI64(k) * 1000000000 +
        toI64(nanos)
    )
  }
  // The last q: -2^63 is -5 * 1,844,674,407 - 2 seconds and 145,224,192 ns.
  if (q > 1844674407 || k > 2) {
    return Err(temporalRangeText(outside))
  }
  if (k < 2) {
    return Ok(
      toI64(q) * -2000000000 +
        toI64(q) * -2000000000 +
        toI64(q) * -1000000000 -
        toI64(k) * 1000000000 +
        toI64(nanos)
    )
  }
  // Counting up from -2^63 itself, so no step reaches below it.
  const u: i32 = 999999999 - nanos
  if (u < 0 || u > 854775807) {
    return Err(temporalRangeText(outside))
  }
  return Ok(
    toI64(q) * -2000000000 + toI64(q) * -2000000000 + toI64(q) * -1000000000 - 1000000000 - toI64(u) - 1
  )
}

/**
 * `Temporal.Instant.fromEpochMilliseconds(ms)`: the instant `ms` milliseconds
 * after 1970-01-01T00:00:00Z. Answers `Err` with the `RangeError` text when `ms` is not a
 * whole number or is outside ±8.64 × 10^15.
 *
 * @param ms milliseconds since the epoch
 * @returns the instant
 */
export const instantFromEpochMilliseconds = (ms: f64): Result<Instant, string> => {
  if (ms !== Math.floor(ms) || ms > 8.64e15 || ms < -8.64e15) {
    return Err(temporalRangeText("Instant: epoch milliseconds must be a whole number within ±8.64e15"))
  }
  const whole: i64 = toI64(ms)
  return instantOf(temporalFloorDiv(whole, 1000), toI64(temporalModSmall(whole, 1000)) * 1000000)
}

/**
 * `Temporal.Instant.from(text)`: the instant an RFC 9557 string names. It
 * must have a date, a time and either `Z` or a numeric offset, which is
 * subtracted (`2024-01-15T09:05+01:00` is `2024-01-15T08:05:00Z`); a
 * bracketed time zone after it is ignored. Answers `Err` with the `RangeError` text on
 * anything else.
 *
 * @param text such as `2024-01-15T09:05:00Z`
 * @returns the instant
 */
export const instantFrom = (text: string): Result<Instant, string> => {
  const i: Instant | null = temporalInstantParse(text).orReturn()
  if (i === null) {
    return Err(temporalRangeText(`Instant: cannot parse "${text}"`))
  }
  return Ok(i)
}

/**
 * `instantFrom`, answering `null` instead of `Err` on a string it
 * refuses. Not part of Temporal.
 *
 * @param text the string to parse
 * @returns the instant, or `null`
 */
export const instantFromOrNull = (text: string): Instant | null => {
  const parsed: Result<Instant | null, string> = temporalInstantParse(text)
  if (!parsed.ok) {
    return null
  }
  return parsed.value
}

/** `instantFromOrNull`'s parse, whose checked sums answer a `RangeError` text where they overflow. */
/** No Instant: the `null` a parse answers for a string it refuses. */
const temporalNoInstant = (): Instant | null => null

const temporalInstantParse = (text: string): Result<Instant | null, string> => {
  const length: i32 = toI32(text.length)
  const last: i32 = temporalCharAt(text, length - 1)
  // `Z`, or a `±HH:MM` offset, ends the string: the two forms RFC 3339 writes.
  let timeEnd: i32 = -1
  let offsetSeconds: i64 = 0
  if (last === 90 || last === 122) {
    timeEnd = length - 1
  } else {
    const sign: i32 = temporalCharAt(text, length - 6)
    const hours: i32 = temporalFastTwo(text, length - 5)
    const minutes: i32 = temporalFastTwo(text, length - 2)
    if (
      (sign === 43 || sign === 45) &&
      temporalCharAt(text, length - 3) === 58 &&
      hours >= 0 &&
      hours <= 23
    ) {
      if (minutes >= 0 && minutes <= 59) {
        timeEnd = length - 6
        const offset: i64 = toI64(hours) * 3600 + toI64(minutes) * 60
        offsetSeconds = sign === 43 ? offset : 0 - offset
      }
    }
  }
  if (timeEnd >= 16 && temporalIsTimeDesignator(temporalCharAt(text, 10))) {
    const civil: i64 = temporalFastDate(text)
    const nanoOfDay: i64 = civil < 0 ? -1 : temporalFastTime(text, timeEnd)
    if (nanoOfDay >= 0) {
      // A four-digit year keeps the day within ±4 × 10^6 and the offset is below a
      // day, so the sums never overflow; fields that are no date give
      // `TEMPORAL_OVERFLOW`, which the sums keep and `temporalChecked` answers.
      const seconds: i64 = temporalChecked(
        temporalMinus(
          temporalPlus(
            temporalTimes(
              temporalEpochDayOf(
                temporalCivilYear(civil),
                temporalCivilMonth(civil),
                temporalCivilDay(civil)
              ),
              86400
            ),
            nanoOfDay / TEMPORAL_NS_PER_SECOND
          ),
          offsetSeconds
        )
      ).orReturn()
      const made: Result<Instant, string> = instantOf(seconds, nanoOfDay % TEMPORAL_NS_PER_SECOND)
      if (!made.ok) {
        return Ok(temporalNoInstant())
      }
      return Ok(made.value)
    }
  }
  const r: TemporalReader = temporalReadDateTime(text)
  if (!r.ok || !r.hasTime || (!r.utc && !r.hasOffset) || !temporalYearInRange(r.year)) {
    return Ok(temporalNoInstant())
  }
  // The years in range keep the day within ±4 × 10^8 and the offset is below
  // a day, so these sums never overflow; fields that are no date give
  // `TEMPORAL_OVERFLOW`, which the sums keep and `temporalChecked` answers.
  const seconds: i64 = temporalPlus(
    temporalTimes(temporalEpochDayOf(r.year, r.month, r.day), 86400),
    toI64(r.hour) * 3600 + toI64(r.minute) * 60 + toI64(r.second)
  )
  const nanos: i64 = temporalMinus(toI64(r.fraction), r.offsetNanos)
  const exactSeconds: i64 = temporalChecked(
    temporalPlus(
      seconds,
      nanos === TEMPORAL_OVERFLOW ? nanos : temporalFloorDiv(nanos, TEMPORAL_NS_PER_SECOND)
    )
  ).orReturn()
  const exactNanos: i64 = temporalFloorMod(nanos, TEMPORAL_NS_PER_SECOND)
  if (!temporalInstantInRange(exactSeconds, exactNanos)) {
    return Ok(temporalNoInstant())
  }
  const made2: Result<Instant, string> = instantOf(exactSeconds, exactNanos)
  if (!made2.ok) {
    return Ok(temporalNoInstant())
  }
  return Ok(made2.value)
}

/** Whether `seconds` and `nanos` (in `[0, 10^9)`) past the epoch are within Temporal's ±10^8 days. */
const temporalInstantInRange = (seconds: i64, nanos: i64): boolean => {
  const limit: i64 = TEMPORAL_MAX_EPOCH_SECOND
  return seconds >= TEMPORAL_MIN_EPOCH_SECOND && seconds <= limit && !(seconds === limit && nanos > 0)
}

/**
 * `Temporal.Instant.compare(a, b)`: -1, 0 or 1 as `a` is before, the same as,
 * or after `b`.
 *
 * @param a the first instant
 * @param b the second instant
 * @returns the order of the two
 */
export const instantCompare = (a: Instant, b: Instant): i32 => {
  const bySecond: i32 = temporalOrder(a.epochSeconds, b.epochSeconds)
  return bySecond !== 0 ? bySecond : temporalOrder(toI64(a.nanosecondOfSecond), toI64(b.nanosecondOfSecond))
}

/**
 * `Temporal.Now.instant()`: the wall clock now, to the nanosecond the
 * operating system reports. Capability: clock.
 *
 * @returns the current instant
 */
export const nowInstant = (): Instant => {
  const ns: i64 = wallClockNanos()
  // Any i64 of nanoseconds is within 293 years of the epoch, inside
  // Temporal's ±10^8 days, so the clock's reading needs no range check.
  return new Instant(
    TemporalSeal.Checked,
    temporalFloorDiv(ns, TEMPORAL_NS_PER_SECOND),
    temporalModSmall(ns, 1000000000)
  )
}

// ---------------------------------------------------------------------------
// ZonedDateTime: an instant in a time zone. A zone is UTC or a fixed offset,
// which never touch the file system, or an IANA zone found by
// `nish/temporal-tzdata`: read from the zoneinfo directory (`$TZDIR`, else
// /usr/share/zoneinfo), or, under `--embed-tzdata`, from the copy of the
// database compiled into the program.
// ---------------------------------------------------------------------------

/** What an instant resolves to when a disambiguation of `reject` refuses: outside every range. */
const TEMPORAL_NO_INSTANT: i64 = -9000000000000000

/** Temporal's `disambiguation` choices for a wall-clock time a zone skips or repeats. */
const TEMPORAL_COMPATIBLE: i32 = 0
const TEMPORAL_EARLIER: i32 = 1
const TEMPORAL_LATER: i32 = 2
const TEMPORAL_REJECT: i32 = 3

/** @internal A time zone: a fixed offset, or the rules of a TZif file. Not part of Temporal. */
class TemporalZone {
  /** The offset in seconds east of UTC, when `tzif` is `null`. */
  readonly fixed: i64
  /** The id as `timeZoneId` reports it: `UTC`, `±HH:MM`, or the IANA name, its case as on disk. */
  readonly id: string
  /** The zone's rules, or `null` for a fixed offset. */
  readonly tzif: TzifZone | null

  /**
   * A zone.
   *
   * @param id the zone's id
   * @param fixed the offset of a fixed zone, in seconds east
   * @param tzif the rules of an IANA zone, or `null`
   */
  constructor(id: string, fixed: i64, tzif: TzifZone | null) {
    this.id = id
    this.fixed = fixed
    this.tzif = tzif
  }

  /**
   * The offset in effect at an instant.
   *
   * @param t seconds since the epoch
   * @returns seconds east of UTC
   */
  offsetAt(t: i64): i64 {
    const z: TzifZone | null = this.tzif
    return z === null ? this.fixed : z.offsetAt(t)
  }

  /**
   * The offsets a wall-clock time can stand for, in the order of their
   * instants: none in a gap, two in a fold.
   *
   * @param local the wall-clock time as seconds since 1970-01-01T00:00 local
   * @returns the offsets, seconds east
   */
  candidates(local: i64): i64[] {
    const z: TzifZone | null = this.tzif
    if (z === null) {
      const one: i64[] = [this.fixed]
      return one
    }
    return z.candidates(local)
  }
}

/**
 * The zone an id names: `UTC` in any case, an offset `±HH`, `±HHMM` or
 * `±HH:MM`, or an IANA name `nish/temporal-tzdata` finds, matched
 * ignoring case when the exact name is not there. A link keeps the name it
 * was asked by.
 *
 * @returns the zone, or `null` when the id is not one
 */
const temporalZoneFor = (id: string): TemporalZone | null => {
  const n: i32 = toI32(id.length)
  if (temporalRangeIs(id, 0, n, "utc")) {
    return new TemporalZone("UTC", 0, null)
  }
  const first: i32 = temporalCharAt(id, 0)
  if (first === 43 || first === 45) {
    if (!temporalIsTimeZoneName(id, 0, n)) {
      return null
    }
    const hours: i64 = toI64(temporalFastTwo(id, 1))
    const minutes: i64 = n === 3 ? 0 : toI64(temporalFastTwo(id, n - 2))
    const seconds: i64 = hours * 3600 + minutes * 60
    const fixed: i64 = first === 45 ? 0 - seconds : seconds
    const out: u8[] = new Array<u8>(8)
    return new TemporalZone(temporalText(out, temporalPutOffset(out, 0, fixed, false)), fixed, null)
  }
  if (!temporalIsTimeZoneName(id, 0, n)) {
    return null
  }
  const found: TzdataFound | null = tzdataFind(id)
  return found === null ? null : new TemporalZone(found.name, 0, found.zone)
}

/** `temporalZoneFor`, answering `Err` with the `RangeError` text on an id that is not a zone. */
const temporalZoneOf = (id: string): Result<TemporalZone, string> => {
  const zone: TemporalZone | null = temporalZoneFor(id)
  if (zone === null) {
    return Err(temporalRangeText(`ZonedDateTime: "${id}" is not a time zone${tzdataMissNote()}`))
  }
  return Ok(zone)
}

/**
 * `±HH:MM` for an offset of `seconds` east, with `:SS` when `withSeconds`
 * and the seconds are not zero, written at `at`; `-00:00` is `+00:00`.
 */
const temporalPutOffset = (out: u8[], at: i32, seconds: i64, withSeconds: boolean): i32 => {
  let i: i32 = temporalPutByte(out, at, seconds < 0 ? 45 : 43)
  // Each field's digits are read off the signed offset, a remainder below 100
  // either way, so no magnitude of the whole offset is ever taken.
  const h: i64 = (seconds / 3600) % 100
  const mi: i64 = (seconds / 60) % 60
  const se: i64 = seconds % 60
  const hours: i32 = toI32(h < 0 ? 0 - h : h)
  const minutes: i32 = toI32(mi < 0 ? 0 - mi : mi)
  const secs: i32 = toI32(se < 0 ? 0 - se : se)
  i = temporalPut2(out, i, hours)
  i = temporalPutByte(out, i, 58)
  i = temporalPut2(out, i, minutes)
  if (withSeconds && secs !== 0) {
    i = temporalPutByte(out, i, 58)
    i = temporalPut2(out, i, secs)
  }
  return i
}

/**
 * An offset of `nanos` east, in whole seconds rounded to the minute, halves
 * away from zero, as `toString` writes it. The seconds are truncated first,
 * so a remainder of 30 seconds or more, either way, rounds outward.
 */
const temporalOffsetToMinute = (nanos: i64): i64 => {
  const q: i64 = nanos / 60000000000
  const r: i64 = nanos % 60000000000
  if (r >= 30000000000) {
    return (q + 1) * 60
  }
  if (r <= -30000000000) {
    return (q - 1) * 60
  }
  return q * 60
}

/**
 * The instant, in whole seconds, a wall-clock time stands for in `zone`:
 * Temporal's DisambiguatePossibleEpochNanoseconds. In a fold `earlier` and
 * `compatible` take the first, `later` the second; in a gap `earlier` moves
 * back by the gap's length and `compatible` and `later` forward. `reject`
 * answers `TEMPORAL_NO_INSTANT` for either.
 *
 * @param local the wall-clock time as seconds since 1970-01-01T00:00 local
 */
const temporalResolveLocal = (zone: TemporalZone, local: i64, disambiguation: i32): Result<i64, string> => {
  const found: i64[] = zone.candidates(local)
  const n: i32 = toI32(found.length)
  if (found.length > 0 && (n === 1 || disambiguation !== TEMPORAL_REJECT)) {
    const o: i64 = disambiguation === TEMPORAL_LATER ? found[found.length - 1] : found[0]
    return temporalSub(local, o)
  }
  if (n > 1 || disambiguation === TEMPORAL_REJECT) {
    return Ok(TEMPORAL_NO_INSTANT)
  }
  const before: i64 = zone.offsetAt(temporalSub(local, TEMPORAL_SECONDS_PER_DAY).orReturn())
  const after: i64 = zone.offsetAt(temporalAdd(local, TEMPORAL_SECONDS_PER_DAY).orReturn())
  const gap: i64 = temporalSub(after, before).orReturn()
  if (disambiguation === TEMPORAL_EARLIER) {
    const moved: i64 = temporalSub(local, gap).orReturn()
    const back: i64[] = zone.candidates(moved)
    return Ok(back.length === 0 ? TEMPORAL_NO_INSTANT : temporalSub(moved, back[0]).orReturn())
  }
  const moved: i64 = temporalAdd(local, gap).orReturn()
  const forward: i64[] = zone.candidates(moved)
  return Ok(
    forward.length === 0 ? TEMPORAL_NO_INSTANT : temporalSub(moved, forward[forward.length - 1]).orReturn()
  )
}

/**
 * The instant, in whole seconds, the day `epochDay` starts at in `zone`:
 * midnight's first instant, or, when the zone skips midnight, the transition
 * that skips it (Temporal's GetStartOfDay).
 */
const temporalDayStart = (zone: TemporalZone, epochDay: i64): Result<i64, string> => {
  const local: i64 = temporalMul(epochDay, 86400).orReturn()
  const found: i64[] = zone.candidates(local)
  if (found.length > 0) {
    return Ok(temporalSub(local, found[0]).orReturn())
  }
  const z: TzifZone | null = zone.tzif
  return Ok(z === null ? local : z.nextTransition(temporalSub(local, TEMPORAL_SECONDS_PER_DAY).orReturn()))
}

/**
 * The moment `epochSeconds` seconds and `nanoseconds` nanoseconds after the
 * epoch, in the zone `timeZoneId`. This is this module's factory, not
 * Temporal's, whose `new Temporal.ZonedDateTime(epochNanoseconds, id)`
 * takes a `bigint`. A `RangeError` outside ±10^8 days of the epoch, or on an
 * id that is not a zone.
 *
 * @param epochSeconds whole seconds since the epoch
 * @param nanoseconds nanoseconds to add, of any sign below 2^53
 * @param timeZoneId `UTC`, an offset such as `+05:30`, or an IANA name
 * @returns the moment, or the `RangeError`
 */
export const zonedDateTimeOf = (
  epochSeconds: i64,
  nanoseconds: i64,
  timeZoneId: string
): Result<ZonedDateTime, string> =>
  temporalZoned(epochSeconds, nanoseconds, temporalZoneOf(timeZoneId).orReturn())

/**
 * The moment `epochSeconds` and `nanoseconds` after the epoch in the zone
 * `z`, or a `RangeError` outside Temporal's range.
 */
const temporalZoned = (
  epochSeconds: i64,
  nanoseconds: i64,
  z: TemporalZone
): Result<ZonedDateTime, string> => {
  const span: TemporalSpan = temporalSpan(epochSeconds, nanoseconds).orReturn()
  const seconds: i64 = span.seconds
  if (!temporalInstantInRange(seconds, toI64(span.nanos))) {
    return Err(temporalRangeText("ZonedDateTime: the instant is outside Temporal's range"))
  }
  const offset: i64 = z.offsetAt(seconds)
  const local: i64 = temporalAdd(seconds, offset).orReturn()
  const epochDay: i64 = temporalFloorDiv(local, TEMPORAL_SECONDS_PER_DAY)
  const date: PlainDate = temporalDateOfEpochDay(epochDay).orReturn()
  const offsetNanoseconds: i64 = temporalMul(temporalMul(offset, 1000000).orReturn(), 1000).orReturn()
  let hoursInDay: f64 = 24
  if (z.tzif !== null) {
    const start: i64 = temporalDayStart(z, epochDay).orReturn()
    const end: i64 = temporalDayStart(z, temporalAdd(epochDay, 1).orReturn()).orReturn()
    hoursInDay = toF64(temporalSub(end, start).orReturn()) / 3600
  }
  return Ok(
    new ZonedDateTime(
      TemporalSeal.Checked,
      z,
      seconds,
      span.nanos,
      offset,
      offsetNanoseconds,
      local,
      date,
      hoursInDay
    )
  )
}

/** No zoned date-time: the `null` a query answers when there is none. */
const temporalNoZonedDateTime = (): ZonedDateTime | null => null

/**
 * A moment in a time zone: `Temporal.ZonedDateTime` in the ISO 8601
 * calendar. The zone is `UTC`, a fixed offset such as `+05:30`, or an IANA
 * name such as `America/New_York` read from the zoneinfo directory
 * (`$TZDIR`, else `/usr/share/zoneinfo`). A `wasm32` or `--deterministic`
 * build reaches an IANA zone only with `--embed-tzdata`, which compiles the
 * database into the program. Every field is Temporal's getter of the same name.
 */
export class ZonedDateTime {
  /** The zone's id: `UTC`, `±HH:MM`, or an IANA name such as `America/New_York`. */
  readonly timeZoneId: string
  /** The offset from UTC in effect, as `+05:30`, with `:SS` when it has seconds. */
  readonly offset: string
  /** The offset from UTC in effect, in nanoseconds east. */
  readonly offsetNanoseconds: i64
  /** Milliseconds since 1970-01-01T00:00:00Z, rounded toward negative infinity. */
  readonly epochMilliseconds: f64
  /** How many hours the day of this moment lasts in its zone: 24, or 23 or 25 across a change, or a fraction. */
  readonly hoursInDay: f64
  /** @internal Whole seconds since the epoch, rounded down; not part of Temporal. */
  readonly epochSeconds: i64
  /** @internal The nanoseconds past `epochSeconds`, 0 to 999,999,999; not part of Temporal. */
  readonly nanosecondOfSecond: i32
  /** @internal The wall-clock days since 1970-01-01; not part of Temporal. */
  readonly epochDay: i64
  /** @internal Wall-clock nanoseconds since midnight; not part of Temporal. */
  readonly nanoOfDay: i64
  /** The month as Temporal codes it: `M01` to `M12`. */
  readonly monthCode: string
  /** The calendar, always `iso8601`. */
  readonly calendarId: string
  /** The year. */
  readonly year: i32
  /** The month, 1 to 12. */
  readonly month: i32
  /** The day of the month, from 1. */
  readonly day: i32
  /** The weekday, 1 for Monday to 7 for Sunday. */
  readonly dayOfWeek: i32
  /** The day of the year, 1 for 1 January. */
  readonly dayOfYear: i32
  /** The ISO week number, 1 to 53. */
  readonly weekOfYear: i32
  /** The year the ISO week belongs to. */
  readonly yearOfWeek: i32
  /** Days in a week: 7. */
  readonly daysInWeek: i32
  /** Days in this date's month. */
  readonly daysInMonth: i32
  /** Days in this date's year: 365 or 366. */
  readonly daysInYear: i32
  /** Months in a year: 12. */
  readonly monthsInYear: i32
  /** The hour, 0 to 23. */
  readonly hour: i32
  /** The minute, 0 to 59. */
  readonly minute: i32
  /** The second, 0 to 59. */
  readonly second: i32
  /** The millisecond, 0 to 999. */
  readonly millisecond: i32
  /** The microsecond, 0 to 999. */
  readonly microsecond: i32
  /** The nanosecond, 0 to 999. */
  readonly nanosecond: i32
  /** Whether this date's year is a leap year. */
  readonly inLeapYear: boolean
  /** @internal The zone; not part of Temporal. */
  readonly zone: TemporalZone

  /**
   * @internal The moment `seconds` and `nanos` after the epoch in the zone
   * `z`, which `temporalZoned` has checked, with what it read of the zone.
   *
   * @param _seal what only this module can name
   * @param z the zone
   * @param seconds whole seconds since the epoch, in Temporal's range
   * @param nanos the nanoseconds past them, 0 to 999,999,999
   * @param offset the zone's offset at the moment, in seconds
   * @param offsetNanoseconds `offset` in nanoseconds
   * @param local `seconds` plus `offset`
   * @param date the date of `local`
   * @param hoursInDay the hours in that day in the zone
   */
  constructor(
    _seal: TemporalSeal,
    z: TemporalZone,
    seconds: i64,
    nanos: i32,
    offset: i64,
    offsetNanoseconds: i64,
    local: i64,
    date: PlainDate,
    hoursInDay: f64
  ) {
    const epochDay: i64 = date.epochDay
    const secondOfDay: i64 = toI64(temporalModSmall(local, 86400))
    const out: u8[] = new Array<u8>(16)
    this.zone = z
    this.timeZoneId = z.id
    this.offset = temporalText(out, temporalPutOffset(out, 0, offset, true))
    this.offsetNanoseconds = offsetNanoseconds
    this.epochSeconds = seconds
    this.nanosecondOfSecond = nanos
    this.epochMilliseconds = toF64(seconds) * 1000 + toF64(nanos / 1000000)
    this.epochDay = epochDay
    this.nanoOfDay = secondOfDay * 1000000000 + toI64(nanos)
    this.year = date.year
    this.month = date.month
    this.day = date.day
    this.monthCode = date.monthCode
    this.calendarId = date.calendarId
    this.dayOfWeek = date.dayOfWeek
    this.dayOfYear = date.dayOfYear
    this.weekOfYear = date.weekOfYear
    this.yearOfWeek = date.yearOfWeek
    this.daysInWeek = date.daysInWeek
    this.daysInMonth = date.daysInMonth
    this.daysInYear = date.daysInYear
    this.monthsInYear = date.monthsInYear
    this.inLeapYear = date.inLeapYear
    const minutes: i64 = toI64(secondOfDay / 60)
    this.hour = toI32(minutes / 60)
    this.minute = toI32(minutes % 60)
    this.second = toI32(secondOfDay % 60)
    const sub: i32 = nanos
    this.millisecond = toI32(sub / 1000000)
    this.microsecond = toI32(sub / 1000) % 1000
    this.nanosecond = sub % 1000
    this.hoursInDay = hoursInDay
  }

  /**
   * Temporal's `epochNanoseconds` as an `i64`, which a JavaScript host sees as
   * the same `bigint`: the nanoseconds since 1970-01-01T00:00:00Z. Not part of
   * Temporal. It holds the moments from 1677-09-21T00:12:43.145224192Z to
   * 2262-04-11T23:47:16.854775807Z, and answers `Err` with the `RangeError` text outside
   * them.
   *
   * @returns the nanoseconds since the epoch
   */
  epochNanosecondsI64(): Result<i64, string> {
    return Ok(temporalEpochNanosI64(this.epochSeconds, this.nanosecondOfSecond, "ZonedDateTime").orReturn())
  }

  /**
   * The moment as Temporal writes it: the wall-clock date-time, the offset
   * rounded to the minute, and the zone, as
   * `2024-03-10T03:00:00-04:00[America/New_York]`.
   *
   * @returns the RFC 9557 form
   */
  toString(): string {
    return `${this.toPlainDateTime().toString()}${temporalOffsetText(temporalOffsetToMinute(this.offsetNanoseconds))}[${this.timeZoneId}]`
  }

  /**
   * The same string as `toString`.
   *
   * @returns the RFC 9557 form
   */
  toJSON(): string {
    return this.toString()
  }

  /**
   * The same string as `toString`: this module formats for no locale.
   *
   * @returns the ISO 8601 form
   */
  toLocaleString(): string {
    return this.toString()
  }

  /**
   * Whether `other` is the same instant in a zone of the same id.
   *
   * @param other the moment to compare with
   * @returns whether the two are equal
   */
  equals(other: ZonedDateTime): boolean {
    return (
      this.epochSeconds === other.epochSeconds &&
      this.nanosecondOfSecond === other.nanosecondOfSecond &&
      this.timeZoneId === other.timeZoneId
    )
  }

  /**
   * This moment moved by `duration`: the years, months, weeks and days move
   * the wall-clock date, with the day constrained to the new month, and the
   * time is found again in the zone (a skipped time moves forward by the
   * gap, a repeated one takes the earlier); then the hours and smaller units
   * move the exact time. Answers `Err` with the `RangeError` text outside Temporal's range.
   *
   * @param duration how far to move
   * @returns the new moment
   */
  add(duration: Duration): Result<ZonedDateTime, string> {
    let seconds: i64 = this.epochSeconds
    if (duration.years !== 0 || duration.months !== 0 || duration.weeks !== 0 || duration.days !== 0) {
      const epochDay: i64 = temporalMovedEpochDay(
        this.year,
        this.month,
        this.day,
        this.epochDay,
        duration.years,
        duration.months,
        temporalPlus(temporalTimes(duration.weeks, 7), duration.days)
      )
      if (!temporalDayInRange(epochDay)) {
        return Err(temporalDayRangeText(epochDay))
      }
      const local: i64 = temporalAdd(
        temporalMul(epochDay, 86400).orReturn(),
        toI64(this.nanoOfDay / TEMPORAL_NS_PER_SECOND)
      ).orReturn()
      seconds = temporalResolveLocal(this.zone, local, TEMPORAL_COMPATIBLE).orReturn()
    }
    const span: TemporalSpan = temporalSpanOfDuration(duration, false).orReturn()
    return temporalZoned(
      temporalAdd(seconds, span.seconds).orReturn(),
      toI64(this.nanosecondOfSecond) + toI64(span.nanos),
      this.zone
    )
  }

  /**
   * This moment moved back by `duration`: `add` of its negation.
   *
   * @param duration how far to move back
   * @returns the new moment
   */
  subtract(duration: Duration): Result<ZonedDateTime, string> {
    return Ok(this.add(duration.negated()).orReturn())
  }

  /**
   * The exact time from this moment to `other` in hours and smaller units
   * (Temporal's default `largestUnit: "hour"`), every field with one sign.
   *
   * @param other the later moment
   * @param options the largest and smallest unit, increment and rounding mode; a day or larger needs both in one zone
   * @returns the difference
   */
  until(other: ZonedDateTime, options: DifferenceOptions | null = null): Result<Duration, string> {
    if (options === null) {
      return Ok(temporalBalance(temporalZonedSpan(this, other).orReturn(), TEMPORAL_UNIT_HOUR).orReturn())
    }
    return temporalZonedDifference("ZonedDateTime.until", this, other, options, false)
  }

  /**
   * The exact time from `other` to this moment: `other.until(this)` without
   * options, and with them the difference to `other` rounded with the mode's
   * ceiling and floor swapped, then negated, as Temporal's `since` reads them.
   *
   * @param other the earlier moment
   * @param options the largest and smallest unit, increment and rounding mode; a day or larger needs both in one zone
   * @returns the difference
   */
  since(other: ZonedDateTime, options: DifferenceOptions | null = null): Result<Duration, string> {
    if (options === null) {
      return Ok(temporalBalance(temporalZonedSpan(other, this).orReturn(), TEMPORAL_UNIT_HOUR).orReturn())
    }
    return temporalZonedDifference("ZonedDateTime.since", this, other, options, true)
  }

  /**
   * This moment rounded to `roundingIncrement` of `smallestUnit`, a day at
   * most. A day rounds by 1 alone, between the instants the day starts and
   * the next one does, so a day the zone shortens or lengthens rounds by its
   * own length; a smaller unit rounds the wall-clock time and resolves it
   * with this moment's offset where the zone still offers it, else as
   * `compatible`.
   *
   * @param options the unit, increment and rounding mode
   * @returns the rounded moment
   */
  round(options: RoundOptions): Result<ZonedDateTime, string> {
    const what: string = "ZonedDateTime.round"
    const inc: i32 = options.roundingIncrement!
    temporalCheckIncrement(what, inc, 0, false).orReturn()
    const mode: i32 = temporalParseMode(what, options.roundingMode!).orReturn()
    const unit: i32 = temporalRoundingUnit(what, options, TEMPORAL_UNIT_DAY).orReturn()
    const umode: i32 = temporalUnsignedMode(mode, false)
    if (unit === TEMPORAL_UNIT_DAY) {
      temporalCheckIncrement(what, inc, 1, true).orReturn()
      const start: i64 = temporalDayStart(this.zone, this.epochDay).orReturn()
      const end: i64 = temporalDayStart(this.zone, temporalAdd(this.epochDay, 1).orReturn()).orReturn()
      // The day may be 23 or 25 hours long, so the answer is its start or its
      // end: the progress into it against what is left decides which.
      const progress: i64 = temporalAdd(
        temporalMul(
          temporalMul(temporalSub(this.epochSeconds, start).orReturn(), 1000000).orReturn(),
          1000
        ).orReturn(),
        toI64(this.nanosecondOfSecond)
      ).orReturn()
      const left: i64 = temporalSub(
        temporalMul(temporalMul(temporalSub(end, start).orReturn(), 1000000).orReturn(), 1000).orReturn(),
        progress
      ).orReturn()
      const cmp: i32 = temporalCompareI64(progress, left)
      const away: boolean = temporalRoundsAway(umode, progress !== 0, cmp, false)
      return Ok(temporalZoned(away ? end : start, 0, this.zone).orReturn())
    }
    temporalCheckIncrement(what, inc, temporalMaxIncrement(unit), false).orReturn()
    const r: TemporalSpan = temporalRoundUnsigned(
      temporalSpan(0, this.nanoOfDay).orReturn(),
      temporalIncrementNanos(unit, inc).orReturn(),
      umode
    ).orReturn()
    const local: i64 = temporalAdd(temporalMul(this.epochDay, 86400).orReturn(), r.seconds).orReturn()
    let seconds: i64 = temporalResolveLocal(this.zone, local, TEMPORAL_COMPATIBLE).orReturn()
    for (const o of this.zone.candidates(local)) {
      if (temporalMul(temporalMul(o, 1000000).orReturn(), 1000).orReturn() === this.offsetNanoseconds) {
        seconds = temporalSub(local, o).orReturn()
      }
    }
    return temporalZoned(seconds, toI64(r.nanos), this.zone)
  }

  /**
   * The same instant in another zone. Answers `Err` with the `RangeError` text on an id
   * that is not a zone.
   *
   * @param timeZoneId `UTC`, an offset such as `+05:30`, or an IANA name
   * @returns the moment in that zone
   */
  withTimeZone(timeZoneId: string): Result<ZonedDateTime, string> {
    return Ok(zonedDateTimeOf(this.epochSeconds, toI64(this.nanosecondOfSecond), timeZoneId).orReturn())
  }

  /**
   * The first instant of this moment's day in its zone: midnight, or, when
   * the zone skips midnight that day, the instant it skips it.
   *
   * @returns the start of the day
   */
  startOfDay(): Result<ZonedDateTime, string> {
    return temporalZoned(temporalDayStart(this.zone, this.epochDay).orReturn(), 0, this.zone)
  }

  /**
   * The next or the previous instant the zone's offset changes, strictly
   * after or before this one. Answers `Err` with the `RangeError` text on another
   * direction.
   *
   * @param direction `next` or `previous`
   * @returns the transition, or `null` for a fixed offset or when there is none
   */
  getTimeZoneTransition(direction: string): Result<ZonedDateTime | null, string> {
    const next: boolean = direction === "next"
    if (!next && direction !== "previous") {
      return Err(temporalRangeText(`ZonedDateTime: "${direction}" is not a direction`))
    }
    const z: TzifZone | null = this.zone.tzif
    if (z === null) {
      return Ok(temporalNoZonedDateTime())
    }
    let when: i64 = 0
    if (next) {
      when = z.nextTransition(this.epochSeconds)
      if (when <= this.epochSeconds) {
        return Ok(temporalNoZonedDateTime())
      }
    } else {
      const from: i64 =
        this.nanosecondOfSecond > 0 ? this.epochSeconds : temporalSub(this.epochSeconds, 1).orReturn()
      when = z.previousTransition(from)
      if (!z.changesAt(when) || when < TEMPORAL_MIN_EPOCH_SECOND) {
        return Ok(temporalNoZonedDateTime())
      }
    }
    return Ok(temporalZoned(when, 0, this.zone).orReturn())
  }

  /**
   * The instant, without its zone.
   *
   * @returns the instant
   */
  toInstant(): Instant {
    return new Instant(TemporalSeal.Checked, this.epochSeconds, this.nanosecondOfSecond)
  }

  /**
   * The wall-clock date.
   *
   * @returns the date
   */
  toPlainDate(): PlainDate {
    return new PlainDate(TemporalSeal.Checked, this.year, this.month, this.day, this.epochDay)
  }

  /**
   * The wall-clock time.
   *
   * @returns the time
   */
  toPlainTime(): PlainTime {
    return new PlainTime(
      TemporalSeal.Checked,
      this.hour,
      this.minute,
      this.second,
      this.millisecond,
      this.microsecond,
      this.nanosecond
    )
  }

  /**
   * The wall-clock date and time.
   *
   * @returns the date-time
   */
  toPlainDateTime(): PlainDateTime {
    // An offset is under a day, so the local time is never the first midnight
    // a date-time refuses.
    return new PlainDateTime(
      TemporalSeal.Checked,
      this.toPlainDate(),
      this.hour,
      this.minute,
      this.second,
      this.millisecond,
      this.microsecond,
      this.nanosecond
    )
  }
}

/** `±HH:MM` (with `:SS` when it has seconds) for an offset of `seconds` east. */
const temporalOffsetText = (seconds: i64): string => {
  const out: u8[] = new Array<u8>(16)
  return temporalText(out, temporalPutOffset(out, 0, seconds, true))
}

/**
 * Temporal's DifferenceZonedDateTime: the calendar difference from `a` to
 * `b`, in units up to `largest`, a day at least, the date part ending on the
 * last day whose wall-clock time of `a` does not pass `b`.
 */
const temporalZonedDiff = (
  a: ZonedDateTime,
  b: ZonedDateTime,
  largest: i32
): Result<TemporalDiff, string> => {
  const exact: TemporalSpan = temporalZonedSpan(a, b).orReturn()
  const sign: i32 = exact.sign()
  if (sign === 0) {
    return Ok(new TemporalDiff(0, 0, 0, 0, temporalZeroSpan()))
  }
  if (a.epochDay === b.epochDay) {
    return Ok(new TemporalDiff(0, 0, 0, 0, exact))
  }
  // Step back from `b`'s date until `a`'s wall-clock time on it does not
  // pass `b`: at most twice going forward, once going back.
  const timeSign: i32 = temporalSign(temporalSub(b.nanoOfDay, a.nanoOfDay).orReturn())
  let correction: i64 = timeSign !== 0 && timeSign !== sign ? 1 : 0
  let rest: TemporalSpan | null = temporalZonedRest(a, b, correction, sign).orReturn()
  if (rest === null) {
    correction = temporalAdd(correction, 1).orReturn()
    rest = temporalZonedRest(a, b, correction, sign).orReturn()
  }
  if (rest === null && sign > 0 && correction < 2) {
    correction = 2
    rest = temporalZonedRest(a, b, correction, sign).orReturn()
  }
  const day: i64 = (
    sign > 0 ? temporalSub(b.epochDay, correction) : temporalAdd(b.epochDay, correction)
  ).orReturn()
  const time: TemporalSpan = rest ?? temporalZeroSpan()
  const date: TemporalDiff = temporalDateUntil(
    a.epochDay,
    day,
    largest > TEMPORAL_UNIT_DAY ? largest : TEMPORAL_UNIT_DAY
  ).orReturn()
  return Ok(new TemporalDiff(date.years, date.months, date.weeks, date.days, time))
}

/**
 * The time from `a`'s wall-clock time on the day `correction` days before
 * `b`'s date (after it when `sign` is negative) to `b`, or null when it runs
 * against `sign`.
 */
const temporalZonedRest = (
  a: ZonedDateTime,
  b: ZonedDateTime,
  correction: i64,
  sign: i32
): Result<TemporalSpan | null, string> => {
  const day: i64 = (
    sign > 0 ? temporalSub(b.epochDay, correction) : temporalAdd(b.epochDay, correction)
  ).orReturn()
  const left: TemporalSpan = temporalLocalEpoch(a.zone, day, a.nanoOfDay).orReturn()
  const rest: TemporalSpan = temporalSpan(
    temporalSub(b.epochSeconds, left.seconds).orReturn(),
    toI64(b.nanosecondOfSecond)
  )
    .orReturn()
    .plus(temporalSpan(0, toI64(0) - toI64(left.nanos)).orReturn())
    .orReturn()
  const past: i32 = rest.sign()
  if (past !== 0 && past !== sign) {
    const none: TemporalSpan | null = null
    return Ok(none)
  }
  return Ok(rest)
}

/**
 * A zoned difference with options (Temporal's DifferenceTemporalZonedDateTime):
 * an exact time for units below a day, else the calendar difference in one
 * zone, rounded against it, then negated for `since`.
 */
const temporalZonedDifference = (
  what: string,
  a: ZonedDateTime,
  b: ZonedDateTime,
  options: DifferenceOptions,
  since: boolean
): Result<Duration, string> => {
  const s: TemporalSettings = temporalDifferenceSettings(
    what,
    options,
    since,
    TEMPORAL_UNIT_NANOSECOND,
    TEMPORAL_UNIT_YEAR,
    TEMPORAL_UNIT_HOUR,
    TEMPORAL_UNIT_NANOSECOND
  ).orReturn()
  if (s.largest < TEMPORAL_UNIT_DAY) {
    return Ok(temporalTimeDifference(temporalZonedSpan(a, b).orReturn(), s, since).orReturn())
  }
  if (a.timeZoneId !== b.timeZoneId) {
    return Err(
      temporalRangeText(`${what}: a largestUnit of a day or more needs both moments in one time zone`)
    )
  }
  const exact: TemporalDiff = temporalZonedDiff(a, b, s.largest).orReturn()
  const d: TemporalDiff = s.rounds()
    ? temporalRoundRelative(
        exact,
        new TemporalSpan(b.epochSeconds, toI64(b.nanosecondOfSecond)),
        a.epochDay,
        a.nanoOfDay,
        a.zone,
        s
      ).orReturn()
    : exact
  const out: Duration = d.toDuration(TEMPORAL_UNIT_HOUR).orReturn()
  return Ok(since ? out.negated() : out)
}

/** The span from `a` to `b`. */
const temporalZonedSpan = (a: ZonedDateTime, b: ZonedDateTime): Result<TemporalSpan, string> =>
  temporalSpan(
    temporalSub(b.epochSeconds, a.epochSeconds).orReturn(),
    toI64(b.nanosecondOfSecond) - toI64(a.nanosecondOfSecond)
  )

/**
 * The instant, in whole seconds, the reader's wall-clock time stands for:
 * the exact instant for `Z`, the candidate the numeric offset names (to the
 * minute when the string's offset is whole minutes), the start of the day
 * for a date alone, and `compatible` with neither. `TEMPORAL_NO_INSTANT`
 * when the offset is not one the zone has there.
 */
const temporalResolveRead = (r: TemporalReader, zone: TemporalZone, epochDay: i64): Result<i64, string> => {
  if (!r.hasTime) {
    return Ok(temporalDayStart(zone, epochDay).orReturn())
  }
  const local: i64 = temporalAdd(
    temporalMul(epochDay, 86400).orReturn(),
    toI64(r.hour) * 3600 + toI64(r.minute) * 60 + toI64(r.second)
  ).orReturn()
  if (r.utc) {
    return Ok(local)
  }
  if (!r.hasOffset) {
    return Ok(temporalResolveLocal(zone, local, TEMPORAL_COMPATIBLE).orReturn())
  }
  const wholeMinutes: boolean = r.offsetNanos % 60000000000 === 0
  for (const o of zone.candidates(local)) {
    const nanos: i64 = temporalMul(temporalMul(o, 1000000).orReturn(), 1000).orReturn()
    const exact: boolean = nanos === r.offsetNanos
    const rounded: boolean =
      wholeMinutes &&
      temporalMul(temporalMul(temporalOffsetToMinute(nanos), 1000000).orReturn(), 1000).orReturn() ===
        r.offsetNanos
    if (exact || rounded) {
      return temporalSub(local, o)
    }
  }
  return Ok(TEMPORAL_NO_INSTANT)
}

/**
 * `Temporal.ZonedDateTime.from(text)` with its default options: the moment
 * an RFC 9557 string names. It must carry a bracketed zone; a numeric offset
 * must be one the zone has at that wall-clock time (`offset: "reject"`), a
 * `Z` names the exact instant, and with neither a skipped time moves forward
 * by the gap and a repeated one takes the earlier (`disambiguation:
 * "compatible"`). A date alone is the start of that day. Answers `Err` with the
 * `RangeError` text on anything else.
 *
 * @param text such as `2024-03-10T02:30:00[America/New_York]`
 * @returns the moment
 */
export const zonedDateTimeFrom = (text: string): Result<ZonedDateTime, string> => {
  const z: ZonedDateTime | null = temporalZonedDateTimeParse(text).orReturn()
  if (z === null) {
    return Err(temporalRangeText(`ZonedDateTime: cannot parse "${text}"`))
  }
  return Ok(z)
}

/**
 * `zonedDateTimeFrom`, answering `null` instead of `Err` on a string it
 * refuses. Not part of Temporal.
 *
 * @param text the string to parse
 * @returns the moment, or `null`
 */
export const zonedDateTimeFromOrNull = (text: string): ZonedDateTime | null => {
  const parsed: Result<ZonedDateTime | null, string> = temporalZonedDateTimeParse(text)
  if (!parsed.ok) {
    return null
  }
  return parsed.value
}

/** `zonedDateTimeFromOrNull`'s parse, whose checked sums answer a `RangeError` text where they overflow. */
const temporalZonedDateTimeParse = (text: string): Result<ZonedDateTime | null, string> => {
  const r: TemporalReader = temporalReadDateTime(text)
  if (!r.ok || r.zoneEnd === 0 || !r.isoCalendar || !temporalReadInRange(r, false)) {
    return Ok(temporalNoZonedDateTime())
  }
  const zone: TemporalZone | null = temporalZoneFor(text.substring(r.zoneStart, r.zoneEnd))
  if (zone === null) {
    return Ok(temporalNoZonedDateTime())
  }
  const seconds: i64 = temporalResolveRead(
    r,
    zone,
    temporalEpochDay(r.year, r.month, r.day).orReturn()
  ).orReturn()
  const nanos: i64 = r.hasTime ? toI64(r.fraction) : 0
  const offsetNanos: i64 = !r.utc && r.hasOffset ? r.offsetNanos : 0
  const exact: i64 = temporalSub(nanos, temporalFloorMod(offsetNanos, TEMPORAL_NS_PER_SECOND)).orReturn()
  const exactSeconds: i64 = temporalAdd(seconds, temporalFloorDiv(exact, TEMPORAL_NS_PER_SECOND)).orReturn()
  const exactNanos: i64 = temporalFloorMod(exact, TEMPORAL_NS_PER_SECOND)
  if (seconds === TEMPORAL_NO_INSTANT || !temporalInstantInRange(exactSeconds, exactNanos)) {
    return Ok(temporalNoZonedDateTime())
  }
  return Ok(temporalZoned(exactSeconds, exactNanos, zone).orReturn())
}

/**
 * `Temporal.ZonedDateTime.compare(a, b)`: -1, 0 or 1 as `a`'s instant is
 * before, the same as, or after `b`'s; the zones are not compared.
 *
 * @param a the first moment
 * @param b the second moment
 * @returns the order of the two
 */
export const zonedDateTimeCompare = (a: ZonedDateTime, b: ZonedDateTime): i32 => {
  const bySecond: i32 = temporalOrder(a.epochSeconds, b.epochSeconds)
  return bySecond !== 0 ? bySecond : temporalOrder(toI64(a.nanosecondOfSecond), toI64(b.nanosecondOfSecond))
}

// ---------------------------------------------------------------------------
// Temporal.Now in a zone: the local zone is `$TZ`, then the `/etc/localtime`
// link, then UTC; a value that does not name a loadable zone falls through.
// ---------------------------------------------------------------------------

/**
 * The zone a local-zone source names: `UTC` or an IANA name `temporalZoneFor`
 * loads, or `null`. An offset is refused because POSIX reads `$TZ=+05` as five
 * hours west, the opposite of Temporal's `+05:00`.
 */
const temporalLocalNamed = (id: string): TemporalZone | null => {
  if (id.length === 0) {
    return null
  }
  const first: i32 = temporalCharAt(id, 0)
  if (first === 43 || first === 45) {
    return null
  }
  return temporalZoneFor(id)
}

/**
 * The local zone: `$TZ` as `Name` or `:Name`, then the zone the
 * `/etc/localtime` link resolves to under a `zoneinfo/` directory, then UTC.
 * A path, a POSIX rule with a rule part or an unknown name in `$TZ` falls
 * through, so `$TZ` never names a file outside the zoneinfo directory.
 */
const temporalLocalZone = (): TemporalZone => {
  const tz: string | null = getenv("TZ")
  if (tz !== null) {
    const colon: boolean = tz.length > 0 && temporalCharAt(tz, 0) === 58
    const zone: TemporalZone | null = temporalLocalNamed(colon ? tz.substring(1) : tz)
    if (zone !== null) {
      return zone
    }
  }
  const link: string = realpathSync("/etc/localtime").unwrapOr("")
  if (link.length > 0) {
    // The last `/zoneinfo/` in the path. `indexOf` answers -1 or a start
    // inside `link`, which bounds `next + 1`; the name is what follows the
    // match's 10 bytes.
    const length: i32 = toI32(link.length)
    let at: i32 = -1
    let next: i32 = toI32(link.indexOf("/zoneinfo/"))
    while (next >= 0 && next < length) {
      at = next
      next = toI32(link.indexOf("/zoneinfo/", next + 1))
    }
    if (at >= 0) {
      const zone: TemporalZone | null = temporalLocalNamed(link.substring(at).substring(10))
      if (zone !== null) {
        return zone
      }
    }
  }
  return new TemporalZone("UTC", 0, null)
}

/**
 * `Temporal.Now.timeZoneId()`: the local time zone: `$TZ` when that is `UTC`
 * or a zone name with a file (`America/New_York`, `:America/New_York`, or a
 * bare `EST5EDT`), then the zone `/etc/localtime` links to inside a
 * `zoneinfo/` directory, then `UTC`. A `$TZ` that is a path, an offset, a
 * POSIX rule with a rule part (`EST5EDT,M3.2.0,M11.1.0`) or a name with no
 * zone file falls through to the next source. Capabilities: env and fs.read.
 *
 * @returns the zone's id, its case as the zoneinfo directory spells it
 */
export const nowTimeZoneId = (): string => temporalLocalZone().id

/** The zone `id` names, or the local zone when `id` is empty; answers `Err` with the `RangeError` text on any other id that is not a zone. */
const temporalNowZone = (id: string): Result<TemporalZone, string> =>
  Ok(id.length === 0 ? temporalLocalZone() : temporalZoneOf(id).orReturn())

/**
 * `Temporal.Now.zonedDateTimeISO(timeZoneId)`: the wall clock now in a zone.
 * Leaving the zone out, or passing `""`, means the local zone
 * (`nowTimeZoneId`). Answers `Err` with the `RangeError` text on an id that is not a zone.
 * Capabilities: clock, env and fs.read.
 *
 * @param timeZoneId `UTC`, an offset such as `+05:30`, an IANA name, or `""` for the local zone
 * @returns the current moment in the zone
 */
export const nowZonedDateTimeISO = (timeZoneId: string = ""): Result<ZonedDateTime, string> => {
  const zone: TemporalZone = temporalNowZone(timeZoneId).orReturn()
  const ns: i64 = wallClockNanos()
  return Ok(
    temporalZoned(
      temporalFloorDiv(ns, TEMPORAL_NS_PER_SECOND),
      temporalFloorMod(ns, TEMPORAL_NS_PER_SECOND),
      zone
    ).orReturn()
  )
}

/**
 * `Temporal.Now.plainDateTimeISO(timeZoneId)`: the wall-clock date and time
 * now in a zone, the local zone when it is left out or `""`. Answers `Err` with the
 * `RangeError` text on an id that is not a zone. Capabilities: clock, env and fs.read.
 *
 * @param timeZoneId `UTC`, an offset such as `+05:30`, an IANA name, or `""` for the local zone
 * @returns the current date and time in the zone
 */
export const nowPlainDateTimeISO = (timeZoneId: string = ""): Result<PlainDateTime, string> =>
  Ok(nowZonedDateTimeISO(timeZoneId).orReturn().toPlainDateTime())

/**
 * `Temporal.Now.plainDateISO(timeZoneId)`: today's date in a zone, the local
 * zone when it is left out or `""`. Answers `Err` with the `RangeError` text on an id that
 * is not a zone. Capabilities: clock, env and fs.read.
 *
 * @param timeZoneId `UTC`, an offset such as `+05:30`, an IANA name, or `""` for the local zone
 * @returns the current date in the zone
 */
export const nowPlainDateISO = (timeZoneId: string = ""): Result<PlainDate, string> =>
  Ok(nowZonedDateTimeISO(timeZoneId).orReturn().toPlainDate())

/**
 * `Temporal.Now.plainTimeISO(timeZoneId)`: the wall-clock time now in a
 * zone, the local zone when it is left out or `""`. Answers `Err` with the
 * `RangeError` text on an id that is not a zone. Capabilities: clock, env and fs.read.
 *
 * @param timeZoneId `UTC`, an offset such as `+05:30`, an IANA name, or `""` for the local zone
 * @returns the current time of day in the zone
 */
export const nowPlainTimeISO = (timeZoneId: string = ""): Result<PlainTime, string> =>
  Ok(nowZonedDateTimeISO(timeZoneId).orReturn().toPlainTime())
