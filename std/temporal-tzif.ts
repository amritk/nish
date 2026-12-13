/**
 * `nish/temporal-tzif` — a time zone read from a TZif file (RFC 9636): the
 * offset from UTC at an instant, the instants where it changes, and the
 * offsets a wall-clock time can stand for.
 *
 *     import { TzifZone, tzifParse } from "nish/temporal-tzif";
 *
 *     export const main = (): i32 => {
 *       const bytes: Result<u8[], i32> = readBytesSync("/usr/share/zoneinfo/America/New_York");
 *       if (bytes.isErr()) return 1;
 *       const zone: TzifZone | null = tzifParse(bytes.value);
 *       if (zone === null) return 1;
 *       console.log(`${zone.offsetAt(1710054000)}`);   // -14400: EDT
 *       return 0;
 *     };
 *
 * The module reads no file and no environment, so it builds for `wasm32` too;
 * `nish/temporal-tzif-load`'s `tzifLoad` finds a zone by its id under the
 * system's zoneinfo directory.
 *
 * **What is read.** `tzifParse` takes the bytes of a version 1, 2, 3 or 4
 * TZif file. In a version 2 or later file it skips the version 1 block, as
 * RFC 9636 §4 says a reader should, and reads the 64-bit block and its footer,
 * a POSIX TZ string (§3.3) that gives the offset after the last transition.
 * Leap-second records are checked and then set aside: the times here are POSIX
 * seconds, as Temporal's are.
 *
 * **It fails closed.** Every count in the header is checked against the bytes
 * left before anything is read, the file is at most `TZIF_MAX_BYTES` and has at
 * most 256 local time types, transitions must rise strictly from no earlier
 * than -2^59, every index must name a type or a designation that exists,
 * every offset must be inside RFC 9636's (-25 h, 26 h), and a footer the POSIX
 * rule grammar does not accept refuses the whole file: `tzifParse` answers `null`, never a partial
 * zone. The record is `docs/security/temporal-tz.md`.
 *
 * **Instants are seconds**, clamped to Temporal's range of ±10^8 days
 * (±8640000000000 s) before they are looked up.
 *
 * **Private helpers carry the module's name** because they share the
 * importing program's flat symbol namespace (`docs/wp26-stdlib.md` §3e).
 */

/** The largest TZif file `tzifParse` reads, in bytes: 1 MiB. */
export const TZIF_MAX_BYTES: i32 = 1048576

const TZIF_MAX_FOOTER: i32 = 255
const TZIF_MIN_UTOFF: i64 = -89999
const TZIF_MAX_UTOFF: i64 = 93599
const TZIF_MIN_SECOND: i64 = -8640000000000
// The earliest transition time RFC 9636 §3.2 allows: -2^59.
const TZIF_MIN_TIME: i64 = -536870912 * 1073741824
const TZIF_MAX_SECOND: i64 = 8640000000000
// Wider than any offset a zone may have (RFC 9636 §3.2: under 26 h).
const TZIF_WINDOW: i64 = 93600

// Every sum below is one the compiler proves cannot overflow and every index
// one it proves in range: a value from a field, a parameter or a call is first
// narrowed by a test against literal bounds, which the callers' own ranges
// keep from ever being true. An instant is at most twice Temporal's range from
// zero, so `tzifAdd` and `tzifSub` never reach their fallback.

/** `a + b`; both are within ±4 × 10^15 wherever it is called, so under 2^62. */
const tzifAdd = (a: i64, b: i64): i64 => {
  // A shift left and back leaves an operand under 2^62 as it is, and two such
  // operands sum without overflow (`temporalAdd`'s fast path).
  if ((a << 1) >> 1 === a && (b << 1) >> 1 === b) {
    return ((a << 1) >> 1) + ((b << 1) >> 1)
  }
  return a
}

/** `a - b`; both are within ±4 × 10^15 wherever it is called, so under 2^62. */
const tzifSub = (a: i64, b: i64): i64 => {
  if ((a << 1) >> 1 === a && (b << 1) >> 1 === b) {
    return ((a << 1) >> 1) - ((b << 1) >> 1)
  }
  return a
}

/** `xs[i]`, or 0 when `i` is outside `xs`. */
const tzifAt = (xs: i64[], i: i32): i64 => (i >= 0 && i < toI32(xs.length) ? xs[i] : 0)

/** `t` clamped to Temporal's range of instants. */
const tzifClamp = (t: i64): i64 => {
  if (t < TZIF_MIN_SECOND) {
    return TZIF_MIN_SECOND
  }
  if (t > TZIF_MAX_SECOND) {
    return TZIF_MAX_SECOND
  }
  return t
}

// Days count from 400,000 years (1,000 eras of 146,097 days) before
// 0000-03-01, and years from 400,000 years before 0, so every term below is
// nonnegative and the divisions need no floor. Day 146,816,468 is
// 1970-01-01: those eras' days plus the 719,468 from 0000-03-01. Temporal's
// instants fall between days 45,000,000 and 248,000,000 and its years between
// 126,000 and 674,000 here, so the tests that narrow them are never false.

/** Whether shifted year `ys` is a leap year; 400,000 is a multiple of 400. */
const tzifIsLeap = (ys: i32): boolean => (ys % 4 === 0 && ys % 100 !== 0) || ys % 400 === 0

/** The shifted day of the first of March-based year `y`'s month `mp`, 0 being March (Hinnant's `days_from_civil`). */
const tzifDayCore = (y: i32, mp: i32): integer<0, 300000000> => {
  const yy: integer<0, 800000> = y >= 0 && y <= 800000 ? y : 0
  const mm: integer<0, 11> = mp >= 0 && mp <= 11 ? mp : 0
  const eraRaw: i32 = yy / 400
  const yoeRaw: i32 = yy % 400
  // Never false, here and in the functions below: the narrowing only tells
  // the compiler what the division already guarantees.
  const era: integer<0, 2000> = eraRaw >= 0 && eraRaw <= 2000 ? eraRaw : 0
  const yoe: integer<0, 399> = yoeRaw >= 0 && yoeRaw <= 399 ? yoeRaw : 0
  const day: i32 = era * 146097 + yoe * 365 + yoe / 4 - yoe / 100 + (153 * mm + 2) / 5
  return day >= 0 && day <= 300000000 ? day : 0
}

/** The shifted day of the first of month `m` (1 is January) in shifted year `ys`. */
const tzifDayOfMonth = (ys: i32, m: i32): integer<0, 300000000> => {
  const y: integer<0, 800000> = ys >= 0 && ys <= 800000 ? ys : 0
  const mm: integer<0, 12> = m >= 0 && m <= 12 ? m : 0
  return mm <= 2 ? tzifDayCore(y - 1, mm + 9) : tzifDayCore(y, mm - 3)
}

/** The shifted year shifted day `z` falls in (Hinnant's `civil_from_days`). */
const tzifYearOfDay = (z: i32): integer<0, 800000> => {
  const zz: integer<0, 300000000> = z >= 0 && z <= 300000000 ? z : 0
  const eraRaw: i32 = zz / 146097
  const doeRaw: i32 = zz % 146097
  const era: integer<0, 2054> = eraRaw >= 0 && eraRaw <= 2054 ? eraRaw : 0
  const doe: integer<0, 146096> = doeRaw >= 0 && doeRaw <= 146096 ? doeRaw : 0
  const yoeRaw: i32 = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365
  const yoe: integer<0, 399> = yoeRaw >= 0 && yoeRaw <= 399 ? yoeRaw : 0
  const doyRaw: i32 = doe - (365 * yoe + yoe / 4 - yoe / 100)
  const doy: integer<0, 365> = doyRaw >= 0 && doyRaw <= 365 ? doyRaw : 0
  const carry: integer<0, 1> = (5 * doy + 2) / 153 >= 10 ? 1 : 0
  const y: i32 = era * 400 + yoe + carry
  return y >= 0 && y <= 800000 ? y : 0
}

/** The shifted day instant `t` falls in. */
const tzifDayOfInstant = (t: i64): integer<0, 300000000> => {
  if (t < -8726400000000 || t > 8726400000000) {
    return 0
  }
  // Truncating division, then one day back for a negative remainder: the floor.
  const q: i64 = t / 86400
  const back: integer<0, 1> = t % 86400 < 0 ? 1 : 0
  const days: i32 = toI32(q)
  if (days < -101000000 || days > 101000000) {
    return 0
  }
  const day: i32 = days + 146816468 - back
  return day >= 0 && day <= 300000000 ? day : 0
}

/** The days in month `m` of shifted year `ys`. */
const tzifMonthDays = (ys: i32, m: i32): integer<28, 31> => {
  if (m === 2) {
    return tzifIsLeap(ys) ? 29 : 28
  }
  return m === 4 || m === 6 || m === 9 || m === 11 ? 30 : 31
}

/**
 * One date of a POSIX TZ rule (RFC 9636 §3.3, POSIX `TZ`'s `date[/time]`):
 * `Jn`, `n` or `Mm.w.d`, and the local time of day it takes effect.
 */
class TzifRuleDate {
  /** 0 for `Jn`, 1 for `n`, 2 for `Mm.w.d`. */
  kind: i32
  /** `n` for `Jn` and `n`, the month `m` for `Mm.w.d`. */
  a: i32
  /** The week `w` of `Mm.w.d` (5 is the last). */
  w: i32
  /** The weekday `d` of `Mm.w.d` (0 is Sunday). */
  d: i32
  /**
   * The local time of day, in seconds, plus 604,799 (167:59:59, the most a
   * version 3 time may be either side of midnight), so it is never negative.
   */
  time: i64

  /**
   * A rule date.
   * @param kind 0 for `Jn`, 1 for `n`, 2 for `Mm.w.d`.
   * @param a `n`, or the month.
   * @param w The week.
   * @param d The weekday.
   * @param time The local time of day, in seconds, plus 604,799.
   */
  constructor(kind: i32, a: i32, w: i32, d: i32, time: i64) {
    this.kind = kind
    this.a = a
    this.w = w
    this.d = d
    this.time = time
  }
}

/**
 * The shifted day in shifted year `ys` that rule date `r` names. The parser
 * keeps `n` within 0..365, the month within 1..12, the week within 1..5 and
 * the weekday within 0..6.
 */
const tzifRuleDay = (r: TzifRuleDate, ys: i32): integer<0, 300001000> => {
  const ra: i32 = r.a
  const a: integer<0, 365> = ra >= 0 && ra <= 365 ? ra : 0
  const jan1: integer<0, 300000000> = tzifDayOfMonth(ys, 1)
  if (r.kind === 0) {
    // `Jn` counts 1..365 and never names 29 February.
    const leapDay: integer<0, 1> = a >= 60 && tzifIsLeap(ys) ? 1 : 0
    const julian: i32 = jan1 + a - 1 + leapDay
    return julian >= 0 && julian <= 300001000 ? julian : 0
  }
  if (r.kind === 1) {
    const zero: i32 = jan1 + a
    return zero >= 0 && zero <= 300001000 ? zero : 0
  }
  const rw: i32 = r.w
  const rd: i32 = r.d
  const m: integer<0, 12> = ra >= 0 && ra <= 12 ? ra : 0
  const w: integer<0, 5> = rw >= 0 && rw <= 5 ? rw : 0
  const d: integer<0, 6> = rd >= 0 && rd <= 6 ? rd : 0
  const first: integer<0, 300000000> = tzifDayOfMonth(ys, m)
  // Day 146,816,468, 1970-01-01, was a Thursday, weekday 4.
  const wd: i32 = (first + 3) % 7
  const weekday: integer<0, 6> = wd >= 0 && wd <= 6 ? wd : 0
  const nthRaw: i32 = ((d - weekday + 7) % 7) + w * 7 - 7
  // The parser keeps the week at least 1, so this is never false either.
  const nth: integer<0, 34> = nthRaw >= 0 && nthRaw <= 34 ? nthRaw : 0
  const back: integer<0, 7> = nth >= tzifMonthDays(ys, m) ? 7 : 0
  const day: i32 = first + nth - back
  return day >= 0 && day <= 300001000 ? day : 0
}

/**
 * The UTC instant of rule date `r` in shifted year `ys`, whose local time runs
 * at offset `off`. The parser keeps the offset within the RFC's range.
 */
const tzifRuleInstant = (r: TzifRuleDate, ys: i32, off: i64): i64 => {
  const day: i64 = toI64(tzifRuleDay(r, ys))
  const rt: i64 = r.time
  const time: i64 = rt >= 0 && rt <= 1209598 ? rt : 0
  const shifted: i64 = off <= 93599 ? off + 89999 : 0
  const o: i64 = shifted >= 0 && shifted <= 183598 ? shifted : 0
  // 12,684,943,350,000 is day 146,816,468's 12,684,942,835,200 seconds, plus
  // the 604,799 added to the time, less the 89,999 added to the offset.
  if (day < 0 || day > 300001000 || time < 0 || time > 1209598 || o < 0 || o > 183598) {
    return 0
  }
  return day * 86400 + time - o - 12684943350000
}

/** A POSIX TZ string's rule (RFC 9636 §3.3): standard time, and daylight time between two dates. */
class TzifRule {
  /** The offset from UTC of standard time, in seconds east. */
  stdOff: i64
  /** The offset from UTC of daylight time, in seconds east. */
  dstOff: i64
  /** Whether the rule has daylight time at all. */
  hasDst: boolean
  /** Where daylight time starts each year, in standard time. */
  start: TzifRuleDate
  /** Where daylight time ends each year, in daylight time. */
  end: TzifRuleDate

  /**
   * A rule.
   * @param stdOff Standard time's offset, seconds east.
   * @param dstOff Daylight time's offset, seconds east.
   * @param hasDst Whether there is daylight time.
   * @param start Where daylight time starts.
   * @param end Where daylight time ends.
   */
  constructor(stdOff: i64, dstOff: i64, hasDst: boolean, start: TzifRuleDate, end: TzifRuleDate) {
    this.stdOff = stdOff
    this.dstOff = dstOff
    this.hasDst = hasDst
    this.start = start
    this.end = end
  }
}

/** The UTC instant daylight time starts in shifted year `ys`. */
const tzifRuleStart = (rule: TzifRule, ys: i32): i64 => tzifRuleInstant(rule.start, ys, rule.stdOff)

/** The UTC instant daylight time ends in shifted year `ys`. */
const tzifRuleEnd = (rule: TzifRule, ys: i32): i64 => tzifRuleInstant(rule.end, ys, rule.dstOff)

/**
 * Whether daylight time is in effect at `t`: the last start or end at or
 * before it decides. A date names a day of its year and a time up to 167
 * hours either side of it, so each year's events fall within ten days of
 * that year, and each kind of event moves later from one year to the next:
 * the five years from two before `t`'s year to two after hold the
 * last of each kind at or before `t` and the first after it, even when a
 * year's end spills past the next year's start. A year whose start and end are
 * one instant has no daylight time; one whose end is the next year's start
 * (`J365/25` against `0/0`) is daylight time all year.
 */
const tzifRuleIsDst = (rule: TzifRule, t: i64): boolean => {
  const ys: integer<0, 800000> = tzifYearOfDay(tzifDayOfInstant(t))
  let best: i64 = -9000000000000000
  let dst: boolean = false
  for (let k: i32 = 0; k < 5; k += 1) {
    const s: i64 = tzifRuleStart(rule, ys + k - 2)
    const e: i64 = tzifRuleEnd(rule, ys + k - 2)
    // A year whose two are one instant ends daylight time there, so each year
    // has an event and the window's answer never hangs on its width.
    if (s !== e && s <= t && s >= best) {
      best = s
      dst = true
    }
    if (e <= t && e > best) {
      best = e
      dst = false
    }
  }
  return dst
}

/** The offset rule `rule` gives at `t`. */
const tzifRuleOffset = (rule: TzifRule, t: i64): i64 => {
  if (!rule.hasDst) {
    return rule.stdOff
  }
  return tzifRuleIsDst(rule, t) ? rule.dstOff : rule.stdOff
}

/** A reader over the bytes of a footer string. */
class TzifCursor {
  /** The footer's bytes. */
  text: u8[]
  /** The next byte to read. */
  at: i32
  /** The version of the file it came from: 3 or later allows hours -167..167. */
  version: i32

  /**
   * A cursor at the start of `text`.
   * @param text The footer's bytes.
   * @param version The file's version.
   */
  constructor(text: u8[], version: i32) {
    this.text = text
    this.at = 0
    this.version = version
  }
}

/** The byte at the cursor, or 0 at the end. */
const tzifPeek = (c: TzifCursor): integer<0, 255> => {
  const at: i32 = c.at
  return at >= 0 && at < toI32(c.text.length) ? toI32(c.text[at]) : 0
}

/** Moves the cursor past one byte, unless it is at the end. */
const tzifStep = (c: TzifCursor): void => {
  const at: i32 = c.at
  if (at >= 0 && at < toI32(c.text.length)) {
    c.at = at + 1
  }
}

/** Whether `b` is an ASCII letter. */
const tzifIsAlpha = (b: i32): boolean => (b >= 65 && b <= 90) || (b >= 97 && b <= 122)

/** Whether `b` is an ASCII digit. */
const tzifIsDigit = (b: i32): boolean => b >= 48 && b <= 57

/** Steps over the bytes `quoted` allows (`<...>`'s inner ones, or letters), answering how many. */
const tzifSkipName = (c: TzifCursor, quoted: boolean): i32 => {
  let count: i32 = 0
  // A footer is at most 255 bytes, so the loop ends on a byte that stops it.
  for (let i: i32 = 0; i < 256; i += 1) {
    const b: i32 = tzifPeek(c)
    if (!(tzifIsAlpha(b) || (quoted && (tzifIsDigit(b) || b === 43 || b === 45)))) {
      return count
    }
    tzifStep(c)
    count = i + 1
  }
  return count
}

/** Reads a designation, `<...>` or three or more letters: whether there was one. */
const tzifReadName = (c: TzifCursor): boolean => {
  if (tzifPeek(c) !== 60) {
    return tzifSkipName(c, false) >= 3
  }
  tzifStep(c)
  if (tzifSkipName(c, true) < 3 || tzifPeek(c) !== 62) {
    return false
  }
  tzifStep(c)
  return true
}

/**
 * Reads `least` to `most` (at most 3) digits as a number, or -1 when there
 * are fewer than `least`.
 */
const tzifReadNumber = (c: TzifCursor, least: i32, most: i32): i64 => {
  let n: i32 = 0
  let digits: i32 = 0
  for (let i: i32 = 0; i < most && i < 3; i += 1) {
    const b: i32 = tzifPeek(c)
    if (b < 48 || b > 57) {
      break
    }
    tzifStep(c)
    const v: integer<0, 99> = n >= 0 && n <= 99 ? n : 0
    const k: i32 = b - 48
    const d: integer<0, 9> = k >= 0 && k <= 9 ? k : 0
    n = v * 10 + d
    digits += 1
  }
  return digits < least ? -1 : toI64(n)
}

/**
 * Reads `hh[:mm[:ss]]` with hours at most `maxHours` (at most 167), as
 * seconds, or -1 when it is malformed.
 */
const tzifReadClock = (c: TzifCursor, maxHours: i64): i64 => {
  // POSIX hours are one or two digits; RFC 9636 §3.3.1 lets a rule's time
  // reach 167, three. Minutes and seconds are always two.
  const h: i64 = tzifReadNumber(c, 1, maxHours > 99 ? 3 : 2)
  if (h < 0 || h > maxHours || h > 167) {
    return -1
  }
  if (tzifPeek(c) !== 58) {
    return h * 3600
  }
  tzifStep(c)
  const m: i64 = tzifReadNumber(c, 2, 2)
  if (m < 0 || m > 59) {
    return -1
  }
  if (tzifPeek(c) !== 58) {
    return h * 3600 + m * 60
  }
  tzifStep(c)
  const s: i64 = tzifReadNumber(c, 2, 2)
  if (s < 0 || s > 59) {
    return -1
  }
  return h * 3600 + m * 60 + s
}

/** Reads a sign: whether it was `-`. */
const tzifReadMinus = (c: TzifCursor): boolean => {
  const b: i32 = tzifPeek(c)
  if (b === 45 || b === 43) {
    tzifStep(c)
  }
  return b === 45
}

/** Whether the cursor stands on the start of a signed clock: a sign or a digit. */
const tzifAtClock = (c: TzifCursor): boolean => {
  const b: i32 = tzifPeek(c)
  return b === 43 || b === 45 || tzifIsDigit(b)
}

/**
 * Reads a POSIX offset, `[+-]hh[:mm[:ss]]` with hours 0..24, as seconds east
 * of UTC (POSIX counts west, so the sign turns), or a value past
 * `TZIF_MAX_UTOFF` when it is malformed.
 */
const tzifReadOffset = (c: TzifCursor): i64 => {
  const minus: boolean = tzifReadMinus(c)
  const s: i64 = tzifReadClock(c, 24)
  if (s < 0 || s > 89999) {
    return TZIF_MAX_UTOFF + 1
  }
  return minus ? s : 0 - s
}

/** Reads `date[/time]`, or answers `null` when it is malformed. */
const tzifReadRuleDate = (c: TzifCursor): TzifRuleDate | null => {
  let kind: i32 = 1
  let a: i64 = 0
  let w: i64 = 0
  let d: i64 = 0
  const b: i32 = tzifPeek(c)
  if (b === 74) {
    tzifStep(c)
    kind = 0
    a = tzifReadNumber(c, 1, 3)
    if (a < 1 || a > 365) {
      return null
    }
  } else if (b === 77) {
    tzifStep(c)
    kind = 2
    a = tzifReadNumber(c, 1, 2)
    if (a < 1 || a > 12 || tzifPeek(c) !== 46) {
      return null
    }
    tzifStep(c)
    w = tzifReadNumber(c, 1, 1)
    if (w < 1 || w > 5 || tzifPeek(c) !== 46) {
      return null
    }
    tzifStep(c)
    d = tzifReadNumber(c, 1, 1)
    if (d < 0 || d > 6) {
      return null
    }
  } else {
    a = tzifReadNumber(c, 1, 3)
    if (a < 0 || a > 365) {
      return null
    }
  }
  const at: TzifRuleDate = new TzifRuleDate(kind, toI32(a), toI32(w), toI32(d), 611999)
  if (tzifPeek(c) !== 47) {
    // The default time is 02:00:00, 7,200 seconds.
    return at
  }
  tzifStep(c)
  // RFC 9636 §3.3.1: version 3 lets the hours run -167..167.
  const v3: boolean = c.version >= 3
  const minus: boolean = v3 && tzifReadMinus(c)
  const s: i64 = tzifReadClock(c, v3 ? 167 : 24)
  if (s < 0 || s > 604799) {
    return null
  }
  at.time = minus ? 604799 - s : 604799 + s
  return at
}

/**
 * Parses a footer's POSIX TZ string (RFC 9636 §3.3), or answers `null` when
 * it is malformed, when its offsets fall outside the range a TZif offset may
 * have, or when it names daylight time with no rule for when it applies.
 */
const tzifParseRule = (text: u8[], version: i32): TzifRule | null => {
  const c: TzifCursor = new TzifCursor(text, version)
  if (!tzifReadName(c) || !tzifAtClock(c)) {
    return null
  }
  const stdOff: i64 = tzifReadOffset(c)
  if (stdOff < TZIF_MIN_UTOFF || stdOff > 93599) {
    return null
  }
  const none: TzifRuleDate = new TzifRuleDate(1, 0, 0, 0, 0)
  if (c.at === toI32(text.length)) {
    return new TzifRule(stdOff, stdOff, false, none, none)
  }
  if (!tzifReadName(c)) {
    return null
  }
  const dstOff: i64 = tzifAtClock(c) ? tzifReadOffset(c) : stdOff + 3600
  if (dstOff < TZIF_MIN_UTOFF || dstOff > TZIF_MAX_UTOFF || tzifPeek(c) !== 44) {
    return null
  }
  tzifStep(c)
  const start: TzifRuleDate | null = tzifReadRuleDate(c)
  if (start === null || tzifPeek(c) !== 44) {
    return null
  }
  tzifStep(c)
  const end: TzifRuleDate | null = tzifReadRuleDate(c)
  if (end === null || c.at !== toI32(text.length)) {
    return null
  }
  return new TzifRule(stdOff, dstOff, true, start, end)
}

/**
 * The next instant after `t` (or, with `forward` false, the last one at or
 * before `t - 1`) where `rule` changes the offset, or `t` when there is none.
 */
const tzifRuleChange = (rule: TzifRule, t: i64, forward: boolean): i64 => {
  if (!rule.hasDst || rule.stdOff === rule.dstOff) {
    return t
  }
  let at: i64 = t
  // Events can leave the offset as it was for decades (`M2.5.0` meets `M2.4.0`
  // but in a February of five Sundays); any three years' leap days and weekdays
  // come back within 40, so 100 events, two a year, reach a change if any.
  for (let step: i32 = 0; step < 100; step += 1) {
    const ys: integer<0, 800000> = tzifYearOfDay(tzifDayOfInstant(at))
    let best: i64 = at
    // The same five years as `tzifRuleIsDst`'s.
    for (let k: i32 = 0; k < 5; k += 1) {
      const s: i64 = tzifRuleStart(rule, ys + k - 2)
      const e: i64 = tzifRuleEnd(rule, ys + k - 2)
      if (forward) {
        best = s > at && (best === at || s < best) ? s : best
        best = e > at && (best === at || e < best) ? e : best
      } else {
        best = s < at && (best === at || s > best) ? s : best
        best = e < at && (best === at || e > best) ? e : best
      }
    }
    if (best === at) {
      return t
    }
    if (tzifRuleOffset(rule, best) !== tzifRuleOffset(rule, tzifSub(best, 1))) {
      return best
    }
    at = best
  }
  return t
}

/**
 * A time zone read from a TZif file: its transitions, the offset in effect
 * after each, and the rule from its footer for the instants after the last.
 */
export class TzifZone {
  /** The offset before the first transition: local time type 0's. */
  initial: i64
  /** The file's version: 1, 2, 3 or 4. */
  version: i32
  /** The transition instants, in POSIX seconds, rising strictly. */
  times: i64[]
  /** The offset from UTC, in seconds east, from each transition on. */
  offsets: i64[]
  /** The footer's rule, or `null` when the footer is empty or the file is version 1. */
  rule: TzifRule | null

  /**
   * A zone.
   * @param version The file's version.
   * @param times The transition instants.
   * @param offsets The offset after each transition.
   * @param initial The offset before the first transition.
   * @param rule The footer's rule.
   */
  constructor(version: i32, times: i64[], offsets: i64[], initial: i64, rule: TzifRule | null) {
    this.version = version
    this.times = times
    this.offsets = offsets
    this.initial = initial
    this.rule = rule
  }

  /**
   * How many transitions are at or before `t`.
   * @param t POSIX seconds.
   * @returns The count, 0 to the number of transitions.
   */
  countUpTo(t: i64): i32 {
    return tzifCountUpTo(this.times, t)
  }

  /**
   * The offset from UTC at instant `t`.
   * @param t POSIX seconds, clamped to Temporal's range.
   * @returns The offset, in seconds east of UTC (-18000 for UTC-5).
   */
  offsetAt(t: i64): i64 {
    const at: i64 = tzifClamp(t)
    const k: integer<0, 1048576> = tzifCountUpTo(this.times, at)
    const rule: TzifRule | null = this.rule
    if (k === toI32(this.times.length) && rule !== null) {
      return tzifRuleOffset(rule, at)
    }
    return k === 0 ? this.initial : tzifAt(this.offsets, k - 1)
  }

  /**
   * Whether the offset changes at transition instant `when`.
   * @param when A transition's instant.
   * @returns Whether `offsetAt(when - 1)` and `offsetAt(when)` differ.
   */
  changesAt(when: i64): boolean {
    const at: i64 = tzifClamp(when)
    return this.offsetAt(at) !== this.offsetAt(tzifSub(at, 1))
  }

  /**
   * The first instant after `t` at which the offset changes.
   * @param t POSIX seconds, clamped to Temporal's range.
   * @returns The instant, or the clamped `t` itself when the offset never
   * changes after it.
   */
  nextTransition(t: i64): i64 {
    const at: i64 = tzifClamp(t)
    const n: integer<0, 1048576> = tzifCount(this.times)
    for (let i: i32 = tzifCountUpTo(this.times, at); i < n; i += 1) {
      const when: i64 = tzifAt(this.times, i)
      // `changesAt` clamps, so a transition past the range would answer for
      // the one at its end: no change after `at` is in range.
      if (when > TZIF_MAX_SECOND) {
        return at
      }
      if (this.changesAt(when)) {
        return when
      }
    }
    const rule: TzifRule | null = this.rule
    if (rule === null) {
      return at
    }
    const last: i64 = n > 0 ? tzifAt(this.times, n - 1) : at
    const from: i64 = last > at ? last : at
    const next: i64 = tzifRuleChange(rule, from, true)
    return next === from || next > TZIF_MAX_SECOND ? at : next
  }

  /**
   * The last instant at or before `t` at which the offset changed: where the
   * offset in effect at `t` began.
   * @param t POSIX seconds, clamped to Temporal's range.
   * @returns The instant, or the clamped `t` itself when the offset never
   * changed at or before it.
   */
  previousTransition(t: i64): i64 {
    const at: i64 = tzifClamp(t)
    const n: integer<0, 1048576> = tzifCount(this.times)
    const rule: TzifRule | null = this.rule
    const last: i64 = n > 0 ? tzifAt(this.times, n - 1) : TZIF_MIN_SECOND
    if (rule !== null && (n === 0 || at > last)) {
      const after: i64 = tzifAdd(at, 1)
      const back: i64 = tzifRuleChange(rule, after, false)
      if (back !== after && back >= TZIF_MIN_SECOND && (n === 0 || back > last)) {
        return back
      }
    }
    for (let i: i32 = tzifCountUpTo(this.times, at) - 1; i >= 0; i -= 1) {
      const when: i64 = tzifAt(this.times, i)
      if (this.changesAt(when)) {
        return when
      }
    }
    return at
  }

  /**
   * The offsets a wall-clock time can stand for: none in a gap, two in a
   * fold, one otherwise. A file whose offset changes more than once within
   * 26 hours of `local` can give more: at most one more than its transitions
   * in `[local - 93600, local + 93600]`, the bound the fuzz target asserts.
   * @param local The wall-clock time as seconds since 1970-01-01T00:00 local.
   * @returns Each offset `o` with `offsetAt(local - o) === o`, in the order of
   * the instants `local - o`.
   */
  candidates(local: i64): i64[] {
    const out: i64[] = []
    const wall: i64 = tzifClamp(local)
    const hi: i64 = tzifClamp(tzifAdd(wall, TZIF_WINDOW))
    let from: i64 = tzifClamp(tzifSub(wall, TZIF_WINDOW))
    // One pass per stretch of constant offset: a stretch holds at most one
    // instant `local - o` for its `o`, and the window's changes bound the loop.
    while (from <= hi) {
      const o: i64 = this.offsetAt(from)
      const next: i64 = this.nextTransition(from)
      const until: i64 = next > from && next <= hi ? tzifSub(next, 1) : hi
      const instant: i64 = tzifSub(wall, o)
      if (instant >= from && instant <= until) {
        out.push(o)
      }
      from = tzifAdd(until, 1)
    }
    return out
  }
}

/** How many entries `xs` has; a zone has at most 1,048,576 transitions. */
const tzifCount = (xs: i64[]): integer<0, 1048576> => {
  const n: i32 = toI32(xs.length)
  return n >= 0 && n <= 1048576 ? n : 0
}

/** How many of rising `times` are at or before `t`. */
const tzifCountUpTo = (times: i64[], t: i64): integer<0, 1048576> => {
  let lo: integer<0, 1048576> = 0
  let hi: integer<0, 1048576> = tzifCount(times)
  // times[0..lo) <= t < times[hi..)
  while (lo < hi) {
    const mid: i32 = lo + (hi - lo) / 2
    const up: i32 = mid + 1
    if (tzifAt(times, mid) <= t) {
      lo = up >= 0 && up <= 1048576 ? up : 0
    } else {
      hi = mid >= 0 && mid <= 1048576 ? mid : 0
    }
  }
  return lo
}

/** The byte at `b[at]`, or 0 past either end. */
const tzifByte = (b: u8[], at: i32): integer<0, 255> => (at >= 0 && at < toI32(b.length) ? toI32(b[at]) : 0)

/** A big-endian u32 at `b[at]`. */
const tzifBe32 = (b: u8[], at: i32): u32 => {
  const p: integer<0, 1048576> = at >= 0 && at <= 1048576 ? at : 0
  return (
    (toU32(tzifByte(b, p)) << 24) |
    (toU32(tzifByte(b, p + 1)) << 16) |
    (toU32(tzifByte(b, p + 2)) << 8) |
    toU32(tzifByte(b, p + 3))
  )
}

/** A big-endian signed 32-bit integer at `b[at]`. */
const tzifBeI32 = (b: u8[], at: i32): i64 => {
  const u: i64 = toI64(tzifBe32(b, at))
  return u >= 2147483648 && u <= 4294967295 ? u - 4294967296 : u
}

/** A big-endian signed 64-bit integer at `b[at]`. */
const tzifBeI64 = (b: u8[], at: i32): i64 => {
  const p: integer<0, 1048576> = at >= 0 && at <= 1048576 ? at : 0
  const hi: u64 = toU64(tzifBe32(b, p))
  const lo: u64 = toU64(tzifBe32(b, p + 4))
  return toI64((hi << 32) | lo)
}

/** A big-endian signed time of `size` bytes, 4 or 8, at `b[at]`. */
const tzifTime = (b: u8[], at: i32, size: i32): i64 => (size === 4 ? tzifBeI32(b, at) : tzifBeI64(b, at))

/** A TZif header's six counts, and where its data block starts and ends. */
class TzifHeader {
  /** The UT/local indicator count. */
  isutcnt: i32
  /** The standard/wall indicator count. */
  isstdcnt: i32
  /** The leap-second record count. */
  leapcnt: i32
  /** The transition count. */
  timecnt: i32
  /** The local time type count. */
  typecnt: i32
  /** The designation bytes' count. */
  charcnt: i32
  /** The offset of the data block. */
  data: i32
  /** The offset just past the data block. */
  end: i32

  /**
   * A header; `tzifReadHeader` has checked every count.
   * @param isutcnt The UT/local indicator count.
   * @param isstdcnt The standard/wall indicator count.
   * @param leapcnt The leap-second record count.
   * @param timecnt The transition count.
   * @param typecnt The local time type count.
   * @param charcnt The designation bytes' count.
   * @param data The offset of the data block.
   * @param end The offset just past it.
   */
  constructor(
    isutcnt: i32,
    isstdcnt: i32,
    leapcnt: i32,
    timecnt: i32,
    typecnt: i32,
    charcnt: i32,
    data: i32,
    end: i32
  ) {
    this.isutcnt = isutcnt
    this.isstdcnt = isstdcnt
    this.leapcnt = leapcnt
    this.timecnt = timecnt
    this.typecnt = typecnt
    this.charcnt = charcnt
    this.data = data
    this.end = end
  }
}

/**
 * The header at `b[at]` for `timeSize`-byte times, or `null` when there is no
 * room for it, its magic or version is wrong, or its counts break RFC 9636
 * §3.1 or run past the file.
 */
const tzifReadHeader = (b: u8[], at: i32, timeSize: integer<4, 8>): TzifHeader | null => {
  const n: i32 = toI32(b.length)
  if (at < 0 || at > 1048576 || n < 0 || at + 44 > n) {
    return null
  }
  if (tzifByte(b, at) !== 84 || tzifByte(b, at + 1) !== 90 || tzifByte(b, at + 2) !== 105) {
    return null
  }
  const v: i32 = tzifByte(b, at + 4)
  if (tzifByte(b, at + 3) !== 102 || (v !== 0 && v !== 50 && v !== 51 && v !== 52)) {
    return null
  }
  const isut: integer<-1, 1048576> = tzifCountAt(b, at + 20)
  const isstd: integer<-1, 1048576> = tzifCountAt(b, at + 24)
  const leap: integer<-1, 1048576> = tzifCountAt(b, at + 28)
  const time: integer<-1, 1048576> = tzifCountAt(b, at + 32)
  const type: integer<-1, 1048576> = tzifCountAt(b, at + 36)
  const chars: integer<-1, 1048576> = tzifCountAt(b, at + 40)
  // A count past the file's size cannot fit in it.
  if (isut < 0 || isstd < 0 || leap < 0 || time < 0 || type < 0 || chars < 0) {
    return null
  }
  if (type < 1 || type > 256 || chars < 1) {
    return null
  }
  if ((isut !== 0 && isut !== type) || (isstd !== 0 && isstd !== type)) {
    return null
  }
  // Both indicator counts are 0 or `type`, at most 256 each.
  const length: i32 = time * (timeSize + 1) + type * 6 + chars + leap * (timeSize + 4) + isstd + isut
  const end: i32 = at + 44 + length
  if (end > n) {
    return null
  }
  return new TzifHeader(isut, isstd, leap, time, type, chars, at + 44, end)
}

/** The version byte at `b[at + 4]` as 1..4; `tzifReadHeader` has checked it. */
const tzifVersion = (b: u8[], at: i32): i32 => {
  if (at < 0 || at > 1048576) {
    return 0
  }
  const v: integer<0, 255> = tzifByte(b, at + 4)
  return v === 0 ? 1 : v - 48
}

/** The header count at `b[at]`, or -1 past 1,048,576. */
const tzifCountAt = (b: u8[], at: i32): integer<-1, 1048576> => {
  const count: i64 = toI64(tzifBe32(b, at))
  if (count > 1048576) {
    return -1
  }
  const c: i32 = toI32(count)
  return c >= 0 && c <= 1048576 ? c : -1
}

/**
 * Reads the data block of header `h`, with the version 2 file's `rule`, or
 * answers `null` when any of it breaks RFC 9636 §3.2.
 */
const tzifReadData = (
  b: u8[],
  h: TzifHeader,
  size: integer<4, 8>,
  version: i32,
  rule: TzifRule | null
): TzifZone | null => {
  const ht: i32 = h.timecnt
  const hy: i32 = h.typecnt
  const hc: i32 = h.charcnt
  const hl: i32 = h.leapcnt
  const hs: i32 = h.isstdcnt
  const hu: i32 = h.isutcnt
  const hd: i32 = h.data
  // tzifReadHeader checked these and that the block fits in the file, so the
  // narrowing never falls back.
  const timecnt: integer<0, 1048576> = ht >= 0 && ht <= 1048576 ? ht : 0
  const typecnt: integer<0, 256> = hy >= 0 && hy <= 256 ? hy : 0
  const charcnt: integer<0, 1048576> = hc >= 0 && hc <= 1048576 ? hc : 0
  const leapcnt: integer<0, 1048576> = hl >= 0 && hl <= 1048576 ? hl : 0
  const stdcnt: integer<0, 256> = hs >= 0 && hs <= 256 ? hs : 0
  const utcnt: integer<0, 256> = hu >= 0 && hu <= 256 ? hu : 0
  const data: integer<0, 1048576> = hd >= 0 && hd <= 1048576 ? hd : 0
  const index: i32 = data + timecnt * size
  const types: i32 = index + timecnt
  const chars: i32 = types + typecnt * 6
  const leaps: i32 = chars + charcnt
  const isstd: i32 = leaps + leapcnt * (size + 4)
  const isut: i32 = isstd + stdcnt
  const times: i64[] = []
  let prev: i64 = 0
  for (let i: i32 = 0; i < timecnt; i += 1) {
    const t: i64 = tzifTime(b, data + i * size, size)
    if (t < TZIF_MIN_TIME || (i > 0 && t <= prev)) {
      return null
    }
    times.push(t)
    prev = t
  }
  const typeOff: i64[] = []
  for (let i: i32 = 0; i < typecnt; i += 1) {
    const off: i64 = tzifBeI32(b, types + i * 6)
    const dst: i32 = tzifByte(b, types + i * 6 + 4)
    // The designation runs to a NUL inside the block; the last byte is one.
    const idx: i32 = tzifByte(b, types + i * 6 + 5)
    if (off < TZIF_MIN_UTOFF || off > TZIF_MAX_UTOFF || (dst !== 0 && dst !== 1) || idx >= charcnt) {
      return null
    }
    typeOff.push(off)
  }
  if (tzifByte(b, leaps - 1) !== 0) {
    return null
  }
  let prevCorr: i64 = 0
  let prevOcc: i64 = 0
  for (let i: i32 = 0; i < leapcnt; i += 1) {
    const at: i32 = leaps + i * (size + 4)
    const occ: i64 = tzifTime(b, at, size)
    const corr: i64 = tzifBeI32(b, at + size)
    if (i === 0) {
      if (occ < 0 || (version < 4 && corr !== 1 && corr !== -1)) {
        return null
      }
    } else {
      const diff: i64 = tzifSub(corr, prevCorr)
      const expiry: boolean = version >= 4 && i === leapcnt - 1 && diff === 0
      if (occ <= prevOcc || (diff !== 1 && diff !== -1 && !expiry)) {
        return null
      }
    }
    prevCorr = corr
    prevOcc = occ
  }
  for (let i: i32 = 0; i < stdcnt; i += 1) {
    if (tzifByte(b, isstd + i) > 1) {
      return null
    }
  }
  for (let i: i32 = 0; i < utcnt; i += 1) {
    const ut: i32 = tzifByte(b, isut + i)
    if (ut > 1 || (ut === 1 && (stdcnt === 0 || tzifByte(b, isstd + i) !== 1))) {
      return null
    }
  }
  const offsets: i64[] = []
  for (let i: i32 = 0; i < timecnt; i += 1) {
    const t: i32 = tzifByte(b, index + i)
    if (t >= typecnt) {
      return null
    }
    offsets.push(tzifAt(typeOff, t))
  }
  return new TzifZone(version, times, offsets, tzifAt(typeOff, 0), rule)
}

/**
 * Parses a TZif file (RFC 9636): version 1, 2, 3 or 4.
 * @param bytes The file's bytes, at most `TZIF_MAX_BYTES`.
 * @returns The zone, or `null` when the file is longer than the cap or breaks
 * any rule of RFC 9636 §3 this module checks (the module's doc lists them).
 */
export const tzifParse = (bytes: u8[]): TzifZone | null => {
  const n: i32 = toI32(bytes.length)
  if (n < 0 || n > TZIF_MAX_BYTES) {
    return null
  }
  const v1: TzifHeader | null = tzifReadHeader(bytes, 0, 4)
  if (v1 === null) {
    return null
  }
  const version: i32 = tzifVersion(bytes, 0)
  if (version === 1) {
    // A version 1 file is its one block: a byte after it is not TZif.
    if (v1.end !== n) {
      return null
    }
    return tzifReadData(bytes, v1, 4, 1, null)
  }
  const v2: TzifHeader | null = tzifReadHeader(bytes, v1.end, 8)
  if (v2 === null || tzifVersion(bytes, v1.end) !== version) {
    return null
  }
  // The footer: a newline, the POSIX TZ string, a newline, and the file's end.
  const f: i32 = v2.end
  if (f < 0 || f > n - 2 || n - f - 2 > TZIF_MAX_FOOTER) {
    return null
  }
  if (tzifByte(bytes, f) !== 10 || tzifByte(bytes, n - 1) !== 10) {
    return null
  }
  const text: u8[] = []
  for (let i: i32 = f + 1; i < n - 1; i += 1) {
    const c: i32 = tzifByte(bytes, i)
    if (c === 10 || c === 0) {
      return null
    }
    text.push(toU8(c))
  }
  let rule: TzifRule | null = null
  if (toI32(text.length) > 0) {
    rule = tzifParseRule(text, version)
    if (rule === null) {
      return null
    }
  }
  return tzifReadData(bytes, v2, 8, version, rule)
}

// Flat entry points: a reader of the bytes alone, one call per question, for
// callers (and specs) that hold no `TzifZone`. Each parses the file again.

/**
 * What the flat entry points answer for a file `tzifParse` refuses, and
 * `tzifCandidateAt` for a `k` outside the candidates: -10^15, which no offset
 * and no clamped instant can be.
 */
export const TZIF_REFUSED: i64 = -1000000000000000

/**
 * Whether `bytes` is a TZif file `tzifParse` accepts.
 * @param bytes The file's bytes.
 * @returns `tzifParse(bytes) !== null`.
 */
export const tzifValid = (bytes: u8[]): boolean => tzifParse(bytes) !== null

/**
 * The offset from UTC at instant `t` in the zone `bytes` holds.
 * @param bytes The TZif file's bytes.
 * @param t POSIX seconds, clamped to Temporal's range.
 * @returns `TzifZone.offsetAt(t)`, in seconds east of UTC, or `TZIF_REFUSED` when
 * `tzifParse` refuses the file.
 */
export const tzifOffsetAt = (bytes: u8[], t: i64): i64 => {
  const zone: TzifZone | null = tzifParse(bytes)
  return zone === null ? TZIF_REFUSED : zone.offsetAt(t)
}

/**
 * The first instant after `t` at which the zone's offset changes.
 * @param bytes The TZif file's bytes.
 * @param t POSIX seconds, clamped to Temporal's range.
 * @returns `TzifZone.nextTransition(t)`, or `TZIF_REFUSED` when `tzifParse` refuses
 * the file.
 */
export const tzifNextTransition = (bytes: u8[], t: i64): i64 => {
  const zone: TzifZone | null = tzifParse(bytes)
  return zone === null ? TZIF_REFUSED : zone.nextTransition(t)
}

/**
 * The last instant at or before `t` at which the zone's offset changed.
 * @param bytes The TZif file's bytes.
 * @param t POSIX seconds, clamped to Temporal's range.
 * @returns `TzifZone.previousTransition(t)`, or `TZIF_REFUSED` when `tzifParse`
 * refuses the file.
 */
export const tzifPreviousTransition = (bytes: u8[], t: i64): i64 => {
  const zone: TzifZone | null = tzifParse(bytes)
  return zone === null ? TZIF_REFUSED : zone.previousTransition(t)
}

/**
 * How many offsets a wall-clock time can stand for in the zone.
 * @param bytes The TZif file's bytes.
 * @param local The wall-clock time as seconds since 1970-01-01T00:00 local.
 * @returns The length of `TzifZone.candidates(local)`, or -1 when
 * `tzifParse` refuses the file.
 */
export const tzifCandidateCount = (bytes: u8[], local: i64): i32 => {
  const zone: TzifZone | null = tzifParse(bytes)
  return zone === null ? -1 : toI32(zone.candidates(local).length)
}

/**
 * One offset a wall-clock time can stand for in the zone.
 * @param bytes The TZif file's bytes.
 * @param local The wall-clock time as seconds since 1970-01-01T00:00 local.
 * @param k Which candidate, from 0, in the order of `TzifZone.candidates`.
 * @returns `TzifZone.candidates(local)[k]`, or `TZIF_REFUSED` when `tzifParse`
 * refuses the file or `k` is outside the candidates.
 */
export const tzifCandidateAt = (bytes: u8[], local: i64, k: i32): i64 => {
  const zone: TzifZone | null = tzifParse(bytes)
  if (zone === null) {
    return TZIF_REFUSED
  }
  const all: i64[] = zone.candidates(local)
  if (k < 0 || k >= toI32(all.length)) {
    return TZIF_REFUSED
  }
  return tzifAt(all, k)
}
