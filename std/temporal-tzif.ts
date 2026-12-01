/**
 * `nish/temporal-tzif` — a time zone read from a TZif file (RFC 9636): the
 * offset from UTC at an instant, the instants where it changes, and the
 * offsets a wall-clock time can stand for.
 *
 *     import { TzifZone, tzifLoad } from "nish/temporal-tzif";
 *
 *     export const main = (): i32 => {
 *       const zone: TzifZone | null = tzifLoad("America/New_York");
 *       if (zone === null) return 1;
 *       console.log(`${zone.offsetAt(1710054000)}`);   // -14400: EDT
 *       return 0;
 *     };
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
 * most 256 local time types, transitions must rise strictly, every index must
 * name a type or a designation that exists, every offset must be inside
 * RFC 9636's (-25 h, 26 h), and a footer the POSIX rule grammar does not
 * accept refuses the whole file: `tzifParse` answers `null`, never a partial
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

const TZIF_MAX_TYPES: i32 = 256
const TZIF_MAX_FOOTER: i32 = 255
const TZIF_MAX_ID: i32 = 255
const TZIF_MIN_UTOFF: i64 = -89999
const TZIF_MAX_UTOFF: i64 = 93599
const TZIF_MIN_SECOND: i64 = -8640000000000
const TZIF_MAX_SECOND: i64 = 8640000000000
const TZIF_DAY: i64 = 86400
// Wider than any offset a zone may have (RFC 9636 §3.2: under 26 h).
const TZIF_WINDOW: i64 = 93600

/** `a / b` rounded toward negative infinity, for `b > 0`. */
const tzifFloorDiv = (a: i64, b: i64): i64 => {
  const q: i64 = a / b
  return a % b < 0 ? q - 1 : q
}

/** Whether `y` is a leap year in the proleptic Gregorian calendar. */
const tzifIsLeap = (y: i64): boolean => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0

/** The days from 1970-01-01 to `y`-`m`-`d` (Hinnant's `days_from_civil`). */
const tzifDaysFromCivil = (year: i64, m: i64, d: i64): i64 => {
  const y: i64 = m <= 2 ? year - 1 : year
  const era: i64 = tzifFloorDiv(y, 400)
  const yoe: i64 = y - era * 400
  const mp: i64 = m > 2 ? m - 3 : m + 9
  const doy: i64 = (153 * mp + 2) / 5 + d - 1
  const doe: i64 = yoe * 365 + yoe / 4 - yoe / 100 + doy
  return era * 146097 + doe - 719468
}

/** The year the epoch day `days` falls in (Hinnant's `civil_from_days`). */
const tzifYearOfDays = (days: i64): i64 => {
  const z: i64 = days + 719468
  const era: i64 = tzifFloorDiv(z, 146097)
  const doe: i64 = z - era * 146097
  const yoe: i64 = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365
  const doy: i64 = doe - (365 * yoe + yoe / 4 - yoe / 100)
  const mp: i64 = (5 * doy + 2) / 153
  return yoe + era * 400 + (mp >= 10 ? 1 : 0)
}

/** The days in month `m` of year `y`. */
const tzifMonthDays = (y: i64, m: i64): i64 => {
  if (m === 2) {
    return tzifIsLeap(y) ? 29 : 28
  }
  return m === 4 || m === 6 || m === 9 || m === 11 ? 30 : 31
}

/** `t` clamped to Temporal's range of instants. */
const tzifClamp = (t: i64): i64 =>
  t < TZIF_MIN_SECOND ? TZIF_MIN_SECOND : t > TZIF_MAX_SECOND ? TZIF_MAX_SECOND : t

/**
 * One date of a POSIX TZ rule (RFC 9636 §3.3, POSIX `TZ`'s `date[/time]`):
 * `Jn`, `n` or `Mm.w.d`, and the local time of day it takes effect.
 */
class TzifRuleDate {
  /** 0 for `Jn`, 1 for `n`, 2 for `Mm.w.d`. */
  kind: i32
  /** `n` for `Jn` and `n`, the month `m` for `Mm.w.d`. */
  a: i64
  /** The week `w` of `Mm.w.d` (5 is the last). */
  w: i64
  /** The weekday `d` of `Mm.w.d` (0 is Sunday). */
  d: i64
  /** The local time of day, in seconds; may be negative or past a day in version 3. */
  time: i64

  /**
   * A rule date.
   * @param kind 0 for `Jn`, 1 for `n`, 2 for `Mm.w.d`.
   * @param a `n`, or the month.
   * @param w The week.
   * @param d The weekday.
   * @param time The local time of day, in seconds.
   */
  constructor(kind: i32, a: i64, w: i64, d: i64, time: i64) {
    this.kind = kind
    this.a = a
    this.w = w
    this.d = d
    this.time = time
  }
}

/** The epoch day in year `y` that rule date `r` names. */
const tzifRuleDay = (r: TzifRuleDate, y: i64): i64 => {
  const jan1: i64 = tzifDaysFromCivil(y, 1, 1)
  if (r.kind === 0) {
    return jan1 + r.a - 1 + (r.a >= 60 && tzifIsLeap(y) ? 1 : 0)
  }
  if (r.kind === 1) {
    return jan1 + r.a
  }
  const first: i64 = tzifDaysFromCivil(y, r.a, 1)
  // 1970-01-01 was a Thursday, weekday 4.
  const weekday: i64 = (((first + 4) % 7) + 7) % 7
  let day: i64 = first + ((r.d - weekday + 7) % 7) + (r.w - 1) * 7
  const last: i64 = first + tzifMonthDays(y, r.a) - 1
  while (day > last) {
    day -= 7
  }
  return day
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

/** The UTC instant daylight time starts in year `y`. */
const tzifRuleStart = (rule: TzifRule, y: i64): i64 =>
  tzifRuleDay(rule.start, y) * TZIF_DAY + rule.start.time - rule.stdOff

/** The UTC instant daylight time ends in year `y`. */
const tzifRuleEnd = (rule: TzifRule, y: i64): i64 =>
  tzifRuleDay(rule.end, y) * TZIF_DAY + rule.end.time - rule.dstOff

/**
 * Whether daylight time is in effect at `t`: the last start or end at or
 * before it, over the year around it, decides. A year whose start and end are
 * one instant has no daylight time; one whose end is the next year's start
 * (`J365/25` against `0/0`) is daylight time all year.
 */
const tzifRuleIsDst = (rule: TzifRule, t: i64): boolean => {
  const y: i64 = tzifYearOfDays(tzifFloorDiv(t, TZIF_DAY))
  let best: i64 = TZIF_MIN_SECOND * 2
  let dst: boolean = false
  for (let yy: i64 = y - 1; yy <= y + 1; yy += 1) {
    const s: i64 = tzifRuleStart(rule, yy)
    const e: i64 = tzifRuleEnd(rule, yy)
    if (s !== e) {
      if (s <= t && s >= best) {
        best = s
        dst = true
      }
      if (e <= t && e > best) {
        best = e
        dst = false
      }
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
const tzifPeek = (c: TzifCursor): i32 => (c.at < toI32(c.text.length) ? toI32(c.text[c.at]) : 0)

/** Whether `b` is an ASCII letter. */
const tzifIsAlpha = (b: i32): boolean => (b >= 65 && b <= 90) || (b >= 97 && b <= 122)

/** Whether `b` is an ASCII digit. */
const tzifIsDigit = (b: i32): boolean => b >= 48 && b <= 57

/** Reads a designation, `<...>` or three or more letters: whether there was one. */
const tzifReadName = (c: TzifCursor): boolean => {
  const from: i32 = c.at
  if (tzifPeek(c) === 60) {
    c.at += 1
    const inner: i32 = c.at
    let b: i32 = tzifPeek(c)
    while (tzifIsAlpha(b) || tzifIsDigit(b) || b === 43 || b === 45) {
      c.at += 1
      b = tzifPeek(c)
    }
    if (b !== 62 || c.at - inner < 3) {
      return false
    }
    c.at += 1
    return true
  }
  while (tzifIsAlpha(tzifPeek(c))) {
    c.at += 1
  }
  return c.at - from >= 3
}

/** Reads one to `most` digits as a number, or -1 when there is none. */
const tzifReadNumber = (c: TzifCursor, most: i32): i64 => {
  let n: i64 = 0
  let count: i32 = 0
  while (count < most && tzifIsDigit(tzifPeek(c))) {
    n = n * 10 + toI64(tzifPeek(c) - 48)
    c.at += 1
    count += 1
  }
  return count === 0 ? -1 : n
}

/**
 * Reads `hh[:mm[:ss]]` with hours at most `maxHours`, as seconds, or -1 when
 * it is malformed.
 */
const tzifReadClock = (c: TzifCursor, maxHours: i64): i64 => {
  const h: i64 = tzifReadNumber(c, 3)
  if (h < 0 || h > maxHours) {
    return -1
  }
  let s: i64 = h * 3600
  for (let part: i64 = 60; part >= 1 && tzifPeek(c) === 58; part = part / 60) {
    c.at += 1
    const v: i64 = tzifReadNumber(c, 2)
    if (v < 0 || v > 59) {
      return -1
    }
    s += v * part
  }
  return s
}

/** Reads a sign, answering -1 for `-`, 1 for `+` or none. */
const tzifReadSign = (c: TzifCursor): i64 => {
  const b: i32 = tzifPeek(c)
  if (b === 45) {
    c.at += 1
    return -1
  }
  if (b === 43) {
    c.at += 1
  }
  return 1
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
  const sign: i64 = tzifReadSign(c)
  const s: i64 = tzifReadClock(c, 24)
  return s < 0 ? TZIF_MAX_UTOFF + 1 : -sign * s
}

/** Reads `date[/time]`, or answers `null` when it is malformed. */
const tzifReadRuleDate = (c: TzifCursor): TzifRuleDate | null => {
  let kind: i32 = 1
  let a: i64 = 0
  let w: i64 = 0
  let d: i64 = 0
  const b: i32 = tzifPeek(c)
  if (b === 74) {
    c.at += 1
    kind = 0
    a = tzifReadNumber(c, 3)
    if (a < 1 || a > 365) {
      return null
    }
  } else if (b === 77) {
    c.at += 1
    kind = 2
    a = tzifReadNumber(c, 2)
    if (a < 1 || a > 12 || tzifPeek(c) !== 46) {
      return null
    }
    c.at += 1
    w = tzifReadNumber(c, 1)
    if (w < 1 || w > 5 || tzifPeek(c) !== 46) {
      return null
    }
    c.at += 1
    d = tzifReadNumber(c, 1)
    if (d < 0 || d > 6) {
      return null
    }
  } else {
    a = tzifReadNumber(c, 3)
    if (a < 0 || a > 365) {
      return null
    }
  }
  let time: i64 = 7200
  if (tzifPeek(c) === 47) {
    c.at += 1
    // RFC 9636 §3.3.1: version 3 lets the hours run -167..167.
    const v3: boolean = c.version >= 3
    const sign: i64 = v3 ? tzifReadSign(c) : 1
    const s: i64 = tzifReadClock(c, v3 ? 167 : 24)
    if (s < 0) {
      return null
    }
    time = sign * s
  }
  return new TzifRuleDate(kind, a, w, d, time)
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
  if (stdOff < TZIF_MIN_UTOFF || stdOff > TZIF_MAX_UTOFF) {
    return null
  }
  const none: TzifRuleDate = new TzifRuleDate(1, 0, 0, 0, 0)
  if (c.at === toI32(text.length)) {
    return new TzifRule(stdOff, stdOff, false, none, none)
  }
  if (!tzifReadName(c)) {
    return null
  }
  let dstOff: i64 = stdOff + 3600
  if (tzifAtClock(c)) {
    dstOff = tzifReadOffset(c)
  }
  if (dstOff < TZIF_MIN_UTOFF || dstOff > TZIF_MAX_UTOFF || tzifPeek(c) !== 44) {
    return null
  }
  c.at += 1
  const start: TzifRuleDate | null = tzifReadRuleDate(c)
  if (start === null || tzifPeek(c) !== 44) {
    return null
  }
  c.at += 1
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
  // A start or end can leave the offset as it was (a year whose dates meet,
  // or daylight time all year); sixteen events, eight years, pass any run of
  // those a rule can make, and bound the loop.
  for (let step: i32 = 0; step < 16; step += 1) {
    const y: i64 = tzifYearOfDays(tzifFloorDiv(at, TZIF_DAY))
    let best: i64 = at
    for (let yy: i64 = y - 1; yy <= y + 1; yy += 1) {
      const s: i64 = tzifRuleStart(rule, yy)
      const e: i64 = tzifRuleEnd(rule, yy)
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
    if (tzifRuleOffset(rule, best) !== tzifRuleOffset(rule, best - 1)) {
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
  /** The file's version: 1, 2, 3 or 4. */
  version: i32
  /** The transition instants, in POSIX seconds, rising strictly. */
  times: i64[]
  /** The offset from UTC, in seconds east, from each transition on. */
  offsets: i64[]
  /** The offset before the first transition: local time type 0's. */
  initial: i64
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
    let lo: i32 = 0
    let hi: i32 = toI32(this.times.length)
    // times[0..lo) <= t < times[hi..)
    while (lo < hi) {
      const mid: i32 = lo + (hi - lo) / 2
      if (this.times[mid] <= t) {
        lo = mid + 1
      } else {
        hi = mid
      }
    }
    return lo
  }

  /**
   * The offset from UTC at instant `t`.
   * @param t POSIX seconds, clamped to Temporal's range.
   * @returns The offset, in seconds east of UTC (-18000 for UTC-5).
   */
  offsetAt(t: i64): i64 {
    const at: i64 = tzifClamp(t)
    const n: i32 = toI32(this.times.length)
    const k: i32 = this.countUpTo(at)
    const rule: TzifRule | null = this.rule
    if (k === n && rule !== null) {
      return tzifRuleOffset(rule, at)
    }
    return k === 0 ? this.initial : this.offsets[k - 1]
  }

  /**
   * Whether the offset changes at transition instant `when`.
   * @param when A transition's instant.
   * @returns Whether `offsetAt(when - 1)` and `offsetAt(when)` differ.
   */
  changesAt(when: i64): boolean {
    return this.offsetAt(when) !== this.offsetAt(when - 1)
  }

  /**
   * The first instant after `t` at which the offset changes.
   * @param t POSIX seconds, clamped to Temporal's range.
   * @returns The instant, or the clamped `t` itself when the offset never
   * changes after it.
   */
  nextTransition(t: i64): i64 {
    const at: i64 = tzifClamp(t)
    const n: i32 = toI32(this.times.length)
    for (let i: i32 = this.countUpTo(at); i < n; i += 1) {
      if (this.changesAt(this.times[i])) {
        return this.times[i]
      }
    }
    const rule: TzifRule | null = this.rule
    if (rule === null) {
      return at
    }
    const from: i64 = n > 0 && this.times[n - 1] > at ? this.times[n - 1] : at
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
    const n: i32 = toI32(this.times.length)
    const rule: TzifRule | null = this.rule
    if (rule !== null && (n === 0 || at > this.times[n - 1])) {
      const back: i64 = tzifRuleChange(rule, at + 1, false)
      if (back !== at + 1 && back >= TZIF_MIN_SECOND && (n === 0 || back > this.times[n - 1])) {
        return back
      }
    }
    for (let i: i32 = this.countUpTo(at) - 1; i >= 0; i -= 1) {
      if (this.changesAt(this.times[i])) {
        return this.times[i]
      }
    }
    return at
  }

  /**
   * The offsets a wall-clock time can stand for: none in a gap, two in a
   * fold, one otherwise.
   * @param local The wall-clock time as seconds since 1970-01-01T00:00 local.
   * @returns Each offset `o` with `offsetAt(local - o) === o`, in the order of
   * the instants `local - o`.
   */
  candidates(local: i64): i64[] {
    const out: i64[] = []
    const hi: i64 = tzifClamp(local + TZIF_WINDOW)
    let from: i64 = tzifClamp(local - TZIF_WINDOW)
    // One pass per stretch of constant offset: a stretch holds at most one
    // instant `local - o` for its `o`, and the window's changes bound the loop.
    while (from <= hi) {
      const o: i64 = this.offsetAt(from)
      const next: i64 = this.nextTransition(from)
      const until: i64 = next > from && next <= hi ? next - 1 : hi
      const instant: i64 = local - o
      if (instant >= from && instant <= until) {
        out.push(o)
      }
      from = until + 1
    }
    return out
  }
}

/** A big-endian u32 at `b[at]`. */
const tzifBe32 = (b: u8[], at: i32): u32 =>
  (toU32(b[at]) << 24) | (toU32(b[at + 1]) << 16) | (toU32(b[at + 2]) << 8) | toU32(b[at + 3])

/** A big-endian signed 32-bit integer at `b[at]`. */
const tzifBeI32 = (b: u8[], at: i32): i64 => {
  const u: i64 = toI64(tzifBe32(b, at))
  return u >= 2147483648 ? u - 4294967296 : u
}

/** A big-endian signed 64-bit integer at `b[at]`. */
const tzifBeI64 = (b: u8[], at: i32): i64 => {
  const hi: u64 = toU64(tzifBe32(b, at))
  const lo: u64 = toU64(tzifBe32(b, at + 4))
  return toI64((hi << 32) | lo)
}

/** A TZif header's six counts, and where its data block starts. */
class TzifHeader {
  /** The UT/local indicator count. */
  isutcnt: i64
  /** The standard/wall indicator count. */
  isstdcnt: i64
  /** The leap-second record count. */
  leapcnt: i64
  /** The transition count. */
  timecnt: i64
  /** The local time type count. */
  typecnt: i64
  /** The designation bytes' count. */
  charcnt: i64
  /** The offset of the data block. */
  data: i32
  /** The length of the data block for `timeSize`-byte times. */
  length: i64

  /**
   * The header at `b[at]`.
   * @param b The file.
   * @param at The header's offset.
   * @param timeSize 4 for the version 1 block, 8 for the version 2 one.
   */
  constructor(b: u8[], at: i32, timeSize: i64) {
    this.isutcnt = toI64(tzifBe32(b, at + 20))
    this.isstdcnt = toI64(tzifBe32(b, at + 24))
    this.leapcnt = toI64(tzifBe32(b, at + 28))
    this.timecnt = toI64(tzifBe32(b, at + 32))
    this.typecnt = toI64(tzifBe32(b, at + 36))
    this.charcnt = toI64(tzifBe32(b, at + 40))
    this.data = at + 44
    this.length =
      this.timecnt * (timeSize + 1) +
      this.typecnt * 6 +
      this.charcnt +
      this.leapcnt * (timeSize + 4) +
      this.isstdcnt +
      this.isutcnt
  }
}

/**
 * The header at `b[at]`, or `null` when there is no room for it, its magic or
 * version is wrong, or its counts break RFC 9636 §3.1 or run past the file.
 */
const tzifReadHeader = (b: u8[], at: i32, timeSize: i64): TzifHeader | null => {
  if (toI64(at) + 44 > toI64(b.length)) {
    return null
  }
  if (b[at] !== toU8(84) || b[at + 1] !== toU8(90) || b[at + 2] !== toU8(105) || b[at + 3] !== toU8(102)) {
    return null
  }
  const v: u8 = b[at + 4]
  if (v !== toU8(0) && v !== toU8(50) && v !== toU8(51) && v !== toU8(52)) {
    return null
  }
  const h: TzifHeader = new TzifHeader(b, at, timeSize)
  if (h.typecnt < 1 || h.typecnt > toI64(TZIF_MAX_TYPES) || h.charcnt < 1) {
    return null
  }
  if ((h.isutcnt !== 0 && h.isutcnt !== h.typecnt) || (h.isstdcnt !== 0 && h.isstdcnt !== h.typecnt)) {
    return null
  }
  // Each count is under 2^32, so the length fits an i64 and is checked
  // against what is left before any of it is read.
  if (toI64(h.data) + h.length > toI64(b.length)) {
    return null
  }
  return h
}

/** The version byte at `b[at]` as 1..4. */
const tzifVersion = (b: u8[], at: i32): i32 => (b[at + 4] === toU8(0) ? 1 : toI32(b[at + 4]) - 48)

/**
 * Reads the data block of header `h`, with the version 2 file's `rule`, or
 * answers `null` when any of it breaks RFC 9636 §3.2.
 */
const tzifReadData = (
  b: u8[],
  h: TzifHeader,
  timeSize: i32,
  version: i32,
  rule: TzifRule | null
): TzifZone | null => {
  const timecnt: i32 = toI32(h.timecnt)
  const typecnt: i32 = toI32(h.typecnt)
  const charcnt: i32 = toI32(h.charcnt)
  const leapcnt: i32 = toI32(h.leapcnt)
  let p: i32 = h.data
  const times: i64[] = new Array<i64>(timecnt)
  for (let i: i32 = 0; i < timecnt; i += 1) {
    times[i] = timeSize === 4 ? tzifBeI32(b, p) : tzifBeI64(b, p)
    if (i > 0 && times[i] <= times[i - 1]) {
      return null
    }
    p += timeSize
  }
  const index: i32 = p
  p += timecnt
  const typeOff: i64[] = new Array<i64>(typecnt)
  const types: i32 = p
  for (let i: i32 = 0; i < typecnt; i += 1) {
    const off: i64 = tzifBeI32(b, p)
    const dst: u8 = b[p + 4]
    const idx: i32 = toI32(b[p + 5])
    if (
      off < TZIF_MIN_UTOFF ||
      off > TZIF_MAX_UTOFF ||
      (dst !== toU8(0) && dst !== toU8(1)) ||
      idx >= charcnt
    ) {
      return null
    }
    typeOff[i] = off
    p += 6
  }
  const chars: i32 = p
  if (b[chars + charcnt - 1] !== toU8(0)) {
    return null
  }
  p += charcnt
  for (let i: i32 = 0; i < typecnt; i += 1) {
    // The designation runs to a NUL inside the block; the last byte is one.
    const idx: i32 = toI32(b[types + i * 6 + 5])
    if (idx > charcnt - 1) {
      return null
    }
  }
  let prevCorr: i64 = 0
  let prevOcc: i64 = 0
  for (let i: i32 = 0; i < leapcnt; i += 1) {
    const occ: i64 = timeSize === 4 ? tzifBeI32(b, p) : tzifBeI64(b, p)
    const corr: i64 = tzifBeI32(b, p + timeSize)
    if (i === 0) {
      if (occ < 0 || (version < 4 && corr !== 1 && corr !== -1)) {
        return null
      }
    } else {
      const diff: i64 = corr - prevCorr
      const expiry: boolean = version >= 4 && i === leapcnt - 1 && diff === 0
      if (occ <= prevOcc || (diff !== 1 && diff !== -1 && !expiry)) {
        return null
      }
    }
    prevCorr = corr
    prevOcc = occ
    p += timeSize + 4
  }
  const isstd: i32 = p
  p += toI32(h.isstdcnt)
  for (let i: i32 = 0; i < toI32(h.isutcnt); i += 1) {
    const ut: u8 = b[p + i]
    const st: u8 = b[isstd + i]
    if (ut > toU8(1) || (ut === toU8(1) && st !== toU8(1))) {
      return null
    }
  }
  for (let i: i32 = 0; i < toI32(h.isstdcnt); i += 1) {
    if (b[isstd + i] > toU8(1)) {
      return null
    }
  }
  const offsets: i64[] = new Array<i64>(timecnt)
  for (let i: i32 = 0; i < timecnt; i += 1) {
    const t: i32 = toI32(b[index + i])
    if (t >= typecnt) {
      return null
    }
    offsets[i] = typeOff[t]
  }
  return new TzifZone(version, times, offsets, typeOff[0], rule)
}

/**
 * Parses a TZif file (RFC 9636): version 1, 2, 3 or 4.
 * @param bytes The file's bytes, at most `TZIF_MAX_BYTES`.
 * @returns The zone, or `null` when the file is longer than the cap or breaks
 * any rule of RFC 9636 §3 this module checks (the module's doc lists them).
 */
export const tzifParse = (bytes: u8[]): TzifZone | null => {
  if (toI64(bytes.length) > toI64(TZIF_MAX_BYTES)) {
    return null
  }
  const v1: TzifHeader | null = tzifReadHeader(bytes, 0, 4)
  if (v1 === null) {
    return null
  }
  const version: i32 = tzifVersion(bytes, 0)
  if (version === 1) {
    return tzifReadData(bytes, v1, 4, 1, null)
  }
  const at: i32 = toI32(toI64(v1.data) + v1.length)
  const v2: TzifHeader | null = tzifReadHeader(bytes, at, 8)
  if (v2 === null || tzifVersion(bytes, at) !== version) {
    return null
  }
  // The footer: a newline, the POSIX TZ string, a newline, and the file's end.
  const f: i32 = toI32(toI64(v2.data) + v2.length)
  const n: i32 = toI32(bytes.length)
  if (
    f >= n ||
    bytes[f] !== toU8(10) ||
    bytes[n - 1] !== toU8(10) ||
    n - f - 2 > TZIF_MAX_FOOTER ||
    n - f < 2
  ) {
    return null
  }
  const text: u8[] = new Array<u8>(n - f - 2)
  for (let i: i32 = 0; i < n - f - 2; i += 1) {
    const c: u8 = bytes[f + 1 + i]
    if (c === toU8(10) || c === toU8(0)) {
      return null
    }
    text[i] = c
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

/**
 * The file a zone id names under the zoneinfo directory: `$TZDIR`, or
 * `/usr/share/zoneinfo` when it is unset.
 * @param id A zone id such as `America/New_York`.
 * @returns The path, or `null` when the id is empty, longer than 255 bytes,
 * starts or ends with `/`, or has an empty, `.` or `..` component, or a byte
 * outside `A-Z a-z 0-9 _ + - . /`.
 */
export const tzifPathFor = (id: string): string | null => {
  const n: i32 = toI32(id.length)
  if (n === 0 || n > TZIF_MAX_ID) {
    return null
  }
  let start: i32 = 0
  for (let i: i32 = 0; i <= n; i += 1) {
    const b: i32 = i < n ? id.charCodeAt(i) : 47
    if (b === 47) {
      const len: i32 = i - start
      const dots: boolean =
        len <= 2 && (len === 0 || id.charCodeAt(start) === 46) && (len < 2 || id.charCodeAt(start + 1) === 46)
      if (dots) {
        return null
      }
      start = i + 1
    } else if (!tzifIsAlpha(b) && !tzifIsDigit(b) && b !== 95 && b !== 43 && b !== 45 && b !== 46) {
      return null
    }
  }
  const dir: string | null = getenv("TZDIR")
  return `${dir === null || dir.length === 0 ? "/usr/share/zoneinfo" : dir}/${id}`
}

/**
 * Reads and parses the TZif file for a zone id (`tzifPathFor`'s path).
 * @param id A zone id such as `America/New_York`.
 * @returns The zone, or `null` when the id is refused, the file cannot be
 * read, or `tzifParse` refuses it.
 */
export const tzifLoad = (id: string): TzifZone | null => {
  const path: string | null = tzifPathFor(id)
  if (path === null) {
    return null
  }
  const bytes: u8[] | null = readFileBytesSync(path)
  if (bytes === null) {
    return null
  }
  return tzifParse(bytes)
}
