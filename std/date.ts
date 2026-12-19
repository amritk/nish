/**
 * `std/date` — the JavaScript `Date` of the compatibility dialect.
 *
 * Under `--compat` with the `date` feature, a program that names `Date` as a
 * class (`new Date(ms)`, a `Date` annotation) or calls `Date.UTC` is given
 * this module without an import, as `Map` is given `nish/collections`: `Date`
 * is the class below and `Date.UTC` is `dateUTC`. `new Date()` reads the wall
 * clock through `Date.now()`, which stays the builtin it is in every dialect.
 * A module that declares its own `Date` keeps it.
 *
 * It is the UTC half of the JavaScript `Date`: a time value, the milliseconds
 * since 1970-01-01T00:00:00Z or `NaN` for an invalid date, read through the
 * `getUTC...` methods and written as ISO 8601 text. Every answer is the one
 * Node gives, down to the edge cases: a time value past ±8.64 × 10^15
 * milliseconds is invalid, a fraction is truncated toward zero, a two-digit
 * year passed to `Date.UTC` means the 1900s, and a month past 11 carries into
 * the year. The local-time methods (`getHours`, `toString`, ...) read a time
 * zone and `new Date(string)` parses one, so those are refused by the
 * checker, naming the UTC method or the constructor this module has.
 *
 * The calendar is Howard Hinnant's `days_from_civil` and `civil_from_days`
 * ("chrono-Compatible Low-Level Date Algorithms"), which its author donated
 * to the public domain, in `f64` arithmetic on whole numbers below 2^53, as
 * `std/failure.ts` writes its times. The year and month bounds of `Date.UTC`
 * are V8's (±1,000,000 years, ±10,000,000 months), outside which it answers
 * `NaN` without computing a day.
 */

/** The milliseconds in one day. */
const DATE_MS_PER_DAY: f64 = 86400000

/** The largest time value magnitude a `Date` holds: 100,000,000 days. */
const DATE_MAX_TIME: f64 = 8640000000000000

/** Not a number: the time value of an invalid date. */
const DATE_NAN: f64 = 0.0 / 0.0

/** Whether `x` is neither `NaN` nor an infinity. */
const dateFinite = (x: f64): boolean => x - x === 0

/**
 * The time value `time` names, as ECMAScript's TimeClip makes it: `NaN` past
 * ±8.64 × 10^15 or for `NaN`, else truncated toward zero, with `-0` as `0`.
 */
const dateTimeClip = (time: f64): f64 => {
  if (!(time >= -DATE_MAX_TIME && time <= DATE_MAX_TIME)) {
    return DATE_NAN
  }
  return Math.trunc(time) + 0
}

/** The days from 1970-01-01 to the first of `month` (1 to 12) of `year`. */
const dateDaysFromCivil = (year: f64, month: f64): f64 => {
  const y: f64 = month <= 2 ? year - 1 : year
  const era: f64 = Math.floor(y / 400)
  const yearOfEra: f64 = y - era * 400
  const marchMonth: f64 = month > 2 ? month - 3 : month + 9
  const dayOfYear: f64 = Math.floor((153 * marchMonth + 2) / 5)
  const dayOfEra: f64 = yearOfEra * 365 + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100) + dayOfYear
  // From 0000-03-01 to 1970-01-01 is 719,468 days.
  return era * 146097 + dayOfEra - 719468
}

/**
 * ECMAScript's MakeDay, with V8's bounds: the day number of `date` in
 * `month` of `year`, each truncated, a month outside 0 to 11 carrying into
 * the year; `NaN` for a year past ±1,000,000, a month past ±10,000,000 or a
 * date that is not finite.
 */
const dateMakeDay = (year: f64, month: f64, date: f64): f64 => {
  if (
    !(year >= -1000000 && year <= 1000000) ||
    !(month >= -10000000 && month <= 10000000) ||
    !dateFinite(date)
  ) {
    return DATE_NAN
  }
  const whole: f64 = Math.trunc(month)
  let y: f64 = Math.trunc(year) + Math.trunc(whole / 12)
  let m: f64 = whole - Math.trunc(whole / 12) * 12
  if (m < 0) {
    m = m + 12
    y = y - 1
  }
  return dateDaysFromCivil(y, m + 1) - 1 + Math.trunc(date)
}

/** ECMAScript's MakeTime: the milliseconds of the truncated fields, `NaN` if one is not finite. */
const dateMakeTime = (hours: f64, minutes: f64, seconds: f64, ms: f64): f64 => {
  if (!dateFinite(hours) || !dateFinite(minutes) || !dateFinite(seconds) || !dateFinite(ms)) {
    return DATE_NAN
  }
  return (
    Math.trunc(hours) * 3600000 + Math.trunc(minutes) * 60000 + Math.trunc(seconds) * 1000 + Math.trunc(ms)
  )
}

/**
 * The time value of a UTC date and time, as JavaScript's `Date.UTC` answers
 * it: each field is truncated toward zero, a field past its range carries
 * into the next (month 12 is January of the next year, hour 24 the next day),
 * a year from 0 to 99 means 1900 to 1999, and a result past ±8.64 × 10^15
 * milliseconds, or a field that is `NaN` or infinite, is `NaN`. Under the
 * `date` compatibility feature `Date.UTC(...)` calls it.
 *
 * @param year the year, 0 to 99 meaning 1900 to 1999
 * @param month the month from 0 (January) to 11, carried when outside it
 * @param day the day of the month, from 1
 * @param hours the hour of the day, from 0
 * @param minutes the minute of the hour
 * @param seconds the second of the minute
 * @param ms the millisecond of the second
 * @returns the milliseconds since 1970-01-01T00:00:00Z, or `NaN`
 */
export const dateUTC = (
  year: f64,
  month: f64 = 0,
  day: f64 = 1,
  hours: f64 = 0,
  minutes: f64 = 0,
  seconds: f64 = 0,
  ms: f64 = 0
): f64 => {
  let y: f64 = year
  const whole: f64 = Math.trunc(year)
  if (whole >= 0 && whole <= 99) {
    y = 1900 + whole
  }
  const dayNumber: f64 = dateMakeDay(y, month, day)
  const time: f64 = dateMakeTime(hours, minutes, seconds, ms)
  if (!dateFinite(dayNumber) || !dateFinite(time)) {
    return DATE_NAN
  }
  return dateTimeClip(dayNumber * DATE_MS_PER_DAY + time)
}

/** The civil fields of the day `days` after 1970-01-01, written into `out` as year, month (1 to 12) and day. */
const dateCivilFromDays = (days: f64, out: f64[]): void => {
  const z: f64 = days + 719468
  const era: f64 = Math.floor(z / 146097)
  const dayOfEra: f64 = z - era * 146097
  const yearOfEra: f64 = Math.floor(
    (dayOfEra - Math.floor(dayOfEra / 1460) + Math.floor(dayOfEra / 36524) - Math.floor(dayOfEra / 146096)) /
      365
  )
  const dayOfYear: f64 =
    dayOfEra - (365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100))
  // Months from March, each 30 or 31 days by the 153-day rule.
  const marchMonth: f64 = Math.floor((5 * dayOfYear + 2) / 153)
  const month: f64 = marchMonth < 10 ? marchMonth + 3 : marchMonth - 9
  out[0] = yearOfEra + era * 400 + (month <= 2 ? 1 : 0)
  out[1] = month
  out[2] = dayOfYear - Math.floor((153 * marchMonth + 2) / 5) + 1
}

/** One civil field of time value `time`: 0 the year, 1 the month from 1, 2 the day; `NaN` for `NaN`. */
const dateCivilField = (time: f64, field: i32): f64 => {
  if (!dateFinite(time)) {
    return DATE_NAN
  }
  const out: f64[] = [0, 0, 0]
  dateCivilFromDays(Math.floor(time / DATE_MS_PER_DAY), out)
  if (field === 0) {
    return out[0]
  }
  if (field === 1) {
    return out[1]
  }
  return out[2]
}

/** The milliseconds of time value `time` past its UTC midnight; `NaN` for `NaN`. */
const dateTimeInDay = (time: f64): f64 => time - Math.floor(time / DATE_MS_PER_DAY) * DATE_MS_PER_DAY

/**
 * `value`, a whole number from 0 below `10^width`, in decimal with leading
 * zeros to `width` digits: the digits of `10^width + value` after the first.
 */
const datePadded = (value: f64, width: i32): string => {
  let lead: f64 = 10
  let i: i32 = 1
  while (i < width) {
    lead = lead * 10
    i = i + 1
  }
  const text = `${toI32(value + lead)}`
  return text.substring(1)
}

/**
 * A point in time, as JavaScript's `Date` holds one: the milliseconds since
 * 1970-01-01T00:00:00Z, or `NaN` for an invalid date. Read through its UTC
 * methods; under the `date` compatibility feature the global `Date` is this
 * class.
 */
// biome-ignore lint/suspicious/noShadowRestrictedNames: this is the global `Date` the `date` compatibility feature binds
export class Date {
  /** @internal The time value: milliseconds since the epoch, or `NaN`. */
  timeValue: f64

  /**
   * The date `time` milliseconds after 1970-01-01T00:00:00Z, truncated
   * toward zero; invalid (`NaN`) past ±8.64 × 10^15 or for `NaN`.
   *
   * @param time milliseconds since the epoch
   */
  constructor(time: f64) {
    this.timeValue = dateTimeClip(time)
  }

  /**
   * The time value.
   *
   * @returns the milliseconds since the epoch, or `NaN` for an invalid date
   */
  getTime(): f64 {
    return this.timeValue
  }

  /**
   * The time value, as `getTime` answers it.
   *
   * @returns the milliseconds since the epoch, or `NaN` for an invalid date
   */
  valueOf(): f64 {
    return this.timeValue
  }

  /**
   * Set the time value, clipped as the constructor clips it.
   *
   * @param time milliseconds since the epoch
   * @returns the time value it now holds
   */
  setTime(time: f64): f64 {
    this.timeValue = dateTimeClip(time)
    return this.timeValue
  }

  /**
   * The year in UTC, negative before year 0.
   *
   * @returns the year, or `NaN` for an invalid date
   */
  getUTCFullYear(): f64 {
    return dateCivilField(this.timeValue, 0)
  }

  /**
   * The month in UTC, from 0 (January) to 11.
   *
   * @returns the month, or `NaN` for an invalid date
   */
  getUTCMonth(): f64 {
    return dateCivilField(this.timeValue, 1) - 1
  }

  /**
   * The day of the month in UTC, from 1.
   *
   * @returns the day, or `NaN` for an invalid date
   */
  getUTCDate(): f64 {
    return dateCivilField(this.timeValue, 2)
  }

  /**
   * The day of the week in UTC, from 0 (Sunday) to 6.
   *
   * @returns the weekday, or `NaN` for an invalid date
   */
  getUTCDay(): f64 {
    // 1970-01-01 was a Thursday, day 4.
    const shifted: f64 = Math.floor(this.timeValue / DATE_MS_PER_DAY) + 4
    return shifted - Math.floor(shifted / 7) * 7
  }

  /**
   * The hour in UTC, from 0 to 23.
   *
   * @returns the hour, or `NaN` for an invalid date
   */
  getUTCHours(): f64 {
    return Math.floor(dateTimeInDay(this.timeValue) / 3600000)
  }

  /**
   * The minute of the hour in UTC, from 0 to 59.
   *
   * @returns the minute, or `NaN` for an invalid date
   */
  getUTCMinutes(): f64 {
    const inDay: f64 = dateTimeInDay(this.timeValue)
    return Math.floor(inDay / 60000) - Math.floor(inDay / 3600000) * 60
  }

  /**
   * The second of the minute in UTC, from 0 to 59.
   *
   * @returns the second, or `NaN` for an invalid date
   */
  getUTCSeconds(): f64 {
    const inDay: f64 = dateTimeInDay(this.timeValue)
    return Math.floor(inDay / 1000) - Math.floor(inDay / 60000) * 60
  }

  /**
   * The millisecond of the second, from 0 to 999.
   *
   * @returns the millisecond, or `NaN` for an invalid date
   */
  getUTCMilliseconds(): f64 {
    const inDay: f64 = dateTimeInDay(this.timeValue)
    return inDay - Math.floor(inDay / 1000) * 1000
  }

  /**
   * The date as ISO 8601 text in UTC, `2024-02-29T13:05:00.000Z`, as
   * JavaScript writes it: a year outside 0 to 9999 is six digits after a
   * sign, `+010000` or `-000001`. JavaScript throws `RangeError: Invalid
   * time value` for an invalid date; this answers `Invalid Date`, the text
   * JavaScript's `String(d)` gives it, so a program that must tell the two
   * apart checks `isNaN(d.getTime())` first.
   *
   * @returns the ISO 8601 text, or `Invalid Date`
   */
  toISOString(): string {
    const time: f64 = this.timeValue
    if (!dateFinite(time)) {
      return "Invalid Date"
    }
    const out: f64[] = [0, 0, 0]
    dateCivilFromDays(Math.floor(time / DATE_MS_PER_DAY), out)
    const year: f64 = out[0]
    let yearText = ""
    if (year >= 0 && year <= 9999) {
      yearText = datePadded(year, 4)
    } else if (year < 0) {
      yearText = `-${datePadded(-year, 6)}`
    } else {
      yearText = `+${datePadded(year, 6)}`
    }
    const inDay: f64 = dateTimeInDay(time)
    const hour: f64 = Math.floor(inDay / 3600000)
    const minute: f64 = Math.floor(inDay / 60000) - hour * 60
    const second: f64 = Math.floor(inDay / 1000) - Math.floor(inDay / 60000) * 60
    const milli: f64 = inDay - Math.floor(inDay / 1000) * 1000
    return `${yearText}-${datePadded(out[1], 2)}-${datePadded(out[2], 2)}T${datePadded(hour, 2)}:${datePadded(minute, 2)}:${datePadded(second, 2)}.${datePadded(milli, 3)}Z`
  }
}
