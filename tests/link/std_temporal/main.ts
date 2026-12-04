// `nish/temporal` against TC39 Temporal: each case of vectors.ts, answered by
// the module and printed as `case => answer`. expected.out is checked by the
// link loop against this program and by `check.mjs` against Node's own
// `Temporal`, wherever Node has one, so a line is the specification's answer
// and not only this module's.
import {
  AssignOptions,
  DifferenceOptions,
  Duration,
  durationCompare,
  durationFrom,
  durationFromOrNull,
  instantCompare,
  instantFrom,
  instantFromEpochMilliseconds,
  instantFromOrNull,
  PlainDate,
  PlainDateLike,
  PlainDateTime,
  PlainDateTimeLike,
  PlainMonthDay,
  plainMonthDayFrom,
  plainMonthDayFromOrNull,
  plainDateCompare,
  plainDateFrom,
  plainDateFromOrNull,
  plainDateTimeCompare,
  plainDateTimeFrom,
  plainDateTimeFromOrNull,
  PlainTime,
  PlainTimeLike,
  plainTimeCompare,
  plainTimeFrom,
  plainTimeFromOrNull,
  PlainYearMonth,
  plainYearMonthCompare,
  plainYearMonthFrom,
  plainYearMonthFromOrNull,
  RoundOptions,
} from "nish/temporal"
import { temporalVectors } from "./vectors"

/** The fields of a date, in the order check.mjs writes them. */
const dateFields = (d: PlainDate): string =>
  `${d.year} ${d.month} ${d.day} ${d.monthCode} ${d.dayOfWeek} ${d.dayOfYear} ${d.weekOfYear} ${d.yearOfWeek} ${d.daysInMonth} ${d.daysInYear} ${d.inLeapYear}`

/** The fields of a duration, in the order check.mjs writes them. */
const durationFields = (d: Duration): string =>
  `${d.years} ${d.months} ${d.weeks} ${d.days} ${d.hours} ${d.minutes} ${d.seconds} ${d.milliseconds} ${d.microseconds} ${d.nanoseconds} ${d.sign} ${d.blank}`

/** The fields of a year-month, in the order check.mjs writes them. */
const yearMonthFields = (ym: PlainYearMonth): string =>
  `${ym.year} ${ym.month} ${ym.monthCode} ${ym.daysInMonth} ${ym.daysInYear} ${ym.monthsInYear} ${ym.inLeapYear} ${ym.calendarId}`

/** `a` as the type `kind` names, written by its `toLocaleString`. */
const locale = (kind: string, a: string): string => {
  if (kind === "date") {
    return plainDateFrom(a).toLocaleString()
  }
  if (kind === "time") {
    return plainTimeFrom(a).toLocaleString()
  }
  if (kind === "datetime") {
    return plainDateTimeFrom(a).toLocaleString()
  }
  if (kind === "duration") {
    return durationFrom(a).toLocaleString()
  }
  if (kind === "instant") {
    return instantFrom(a).toLocaleString()
  }
  if (kind === "ym") {
    return plainYearMonthFrom(a).toLocaleString()
  }
  if (kind === "md") {
    return plainMonthDayFrom(a).toLocaleString()
  }
  return `unknown type ${kind}`
}

/** A parse's answer: the value's string, or `RangeError` when it was refused. */
const parsed = (text: string | null): string => (text === null ? "RangeError" : text)

/** The value `key` has in the options `c`, written `key=value,key=value`, or `fallback`. */
const opt = (c: string, key: string, fallback: string): string => {
  let rest: string = c
  while (rest.length > 0) {
    const comma: i32 = toI32(rest.indexOf(","))
    const item: string = comma < 0 ? rest : rest.substring(0, comma)
    const eq: i32 = toI32(item.indexOf("="))
    if (eq >= 0 && item.substring(0, eq) === key) {
      return item.substring(eq + 1, toI32(item.length))
    }
    rest = comma < 0 ? "" : rest.substring(comma + 1, toI32(rest.length))
  }
  return fallback
}

/** The whole-number field `key` of `c`, or the module's "absent" sentinel. */
const field = (c: string, key: string): i32 => {
  const text: string = opt(c, key, "")
  return text.length === 0 ? -2147483648 : parseInt(text)
}

/** The difference options `c` spells, or `null` (none) when it is empty. */
const difference = (c: string): DifferenceOptions | null =>
  c.length === 0
    ? null
    : {
        largestUnit: opt(c, "largestUnit", "auto"),
        smallestUnit: opt(c, "smallestUnit", ""),
        roundingIncrement: parseInt(opt(c, "roundingIncrement", "1")),
        roundingMode: opt(c, "roundingMode", "trunc"),
      }

/** The rounding options `c` spells. */
const rounding = (c: string): RoundOptions => ({
  smallestUnit: opt(c, "smallestUnit", ""),
  largestUnit: opt(c, "largestUnit", ""),
  roundingIncrement: parseInt(opt(c, "roundingIncrement", "1")),
  roundingMode: opt(c, "roundingMode", "halfExpand"),
})

/** The assignment options `c` spells. */
const assign = (c: string): AssignOptions => ({ overflow: opt(c, "overflow", "constrain") })

/** What the case `op` answers for its arguments `a` and `b` and its options `c`. */
const answer = (op: string, a: string, b: string, c: string): string => {
  if (op === "date") {
    const d: PlainDate | null = plainDateFromOrNull(a)
    return parsed(d === null ? null : d.toString())
  }
  if (op === "date.fields") {
    return dateFields(plainDateFrom(a))
  }
  if (op === "date.add") {
    return plainDateFrom(a).add(durationFrom(b)).toString()
  }
  if (op === "date.subtract") {
    return plainDateFrom(a).subtract(durationFrom(b)).toString()
  }
  if (op === "date.until") {
    return plainDateFrom(a).until(plainDateFrom(b), difference(c)).toString()
  }
  if (op === "date.since") {
    return plainDateFrom(a).since(plainDateFrom(b), difference(c)).toString()
  }
  if (op === "date.compare") {
    return `${plainDateCompare(plainDateFrom(a), plainDateFrom(b))}`
  }
  if (op === "time") {
    const t: PlainTime | null = plainTimeFromOrNull(a)
    return parsed(t === null ? null : t.toString())
  }
  if (op === "time.add") {
    return plainTimeFrom(a).add(durationFrom(b)).toString()
  }
  if (op === "time.subtract") {
    return plainTimeFrom(a).subtract(durationFrom(b)).toString()
  }
  if (op === "time.until") {
    return plainTimeFrom(a).until(plainTimeFrom(b), difference(c)).toString()
  }
  if (op === "time.since") {
    return plainTimeFrom(a).since(plainTimeFrom(b), difference(c)).toString()
  }
  if (op === "time.compare") {
    return `${plainTimeCompare(plainTimeFrom(a), plainTimeFrom(b))}`
  }
  if (op === "datetime") {
    const dt: PlainDateTime | null = plainDateTimeFromOrNull(a)
    return parsed(dt === null ? null : dt.toString())
  }
  if (op === "datetime.add") {
    return plainDateTimeFrom(a).add(durationFrom(b)).toString()
  }
  if (op === "datetime.subtract") {
    return plainDateTimeFrom(a).subtract(durationFrom(b)).toString()
  }
  if (op === "datetime.until") {
    return plainDateTimeFrom(a).until(plainDateTimeFrom(b), difference(c)).toString()
  }
  if (op === "datetime.since") {
    return plainDateTimeFrom(a).since(plainDateTimeFrom(b), difference(c)).toString()
  }
  if (op === "datetime.compare") {
    return `${plainDateTimeCompare(plainDateTimeFrom(a), plainDateTimeFrom(b))}`
  }
  if (op === "duration") {
    const d: Duration | null = durationFromOrNull(a)
    return parsed(d === null ? null : d.toString())
  }
  if (op === "duration.fields") {
    return durationFields(durationFrom(a))
  }
  if (op === "duration.add") {
    return durationFrom(a).add(durationFrom(b)).toString()
  }
  if (op === "duration.subtract") {
    return durationFrom(a).subtract(durationFrom(b)).toString()
  }
  if (op === "duration.negated") {
    return durationFrom(a).negated().toString()
  }
  if (op === "duration.abs") {
    return durationFrom(a).abs().toString()
  }
  if (op === "duration.compare") {
    return `${durationCompare(durationFrom(a), durationFrom(b))}`
  }
  if (op === "instant") {
    const i = instantFromOrNull(a)
    return parsed(i === null ? null : i.toString())
  }
  if (op === "instant.ms") {
    const i = instantFromEpochMilliseconds(Number(a))
    return `${i.toString()} ${i.epochMilliseconds}`
  }
  if (op === "instant.epochMilliseconds") {
    return `${instantFrom(a).epochMilliseconds}`
  }
  if (op === "instant.epochNanoseconds") {
    return `${instantFrom(a).epochNanosecondsI64()}`
  }
  if (op === "instant.add") {
    return instantFrom(a).add(durationFrom(b)).toString()
  }
  if (op === "instant.subtract") {
    return instantFrom(a).subtract(durationFrom(b)).toString()
  }
  if (op === "instant.until") {
    return instantFrom(a).until(instantFrom(b), difference(c)).toString()
  }
  if (op === "instant.since") {
    return instantFrom(a).since(instantFrom(b), difference(c)).toString()
  }
  if (op === "instant.compare") {
    return `${instantCompare(instantFrom(a), instantFrom(b))}`
  }
  if (op === "time.round") {
    return plainTimeFrom(a).round(rounding(b)).toString()
  }
  if (op === "datetime.round") {
    return plainDateTimeFrom(a).round(rounding(b)).toString()
  }
  if (op === "instant.round") {
    return instantFrom(a).round(rounding(b)).toString()
  }
  if (op === "duration.round") {
    return durationFrom(a).round(rounding(b)).toString()
  }
  if (op === "duration.total") {
    return `${durationFrom(a).total({ unit: opt(b, "unit", "") })}`
  }
  if (op === "date.with") {
    const fields: PlainDateLike = { year: field(b, "year"), month: field(b, "month"), day: field(b, "day") }
    return plainDateFrom(a).with(fields, assign(c)).toString()
  }
  if (op === "time.with") {
    const fields: PlainTimeLike = {
      hour: field(b, "hour"),
      minute: field(b, "minute"),
      second: field(b, "second"),
      millisecond: field(b, "millisecond"),
      microsecond: field(b, "microsecond"),
      nanosecond: field(b, "nanosecond"),
    }
    return plainTimeFrom(a).with(fields, assign(c)).toString()
  }
  if (op === "datetime.with") {
    const fields: PlainDateTimeLike = {
      year: field(b, "year"),
      month: field(b, "month"),
      day: field(b, "day"),
      hour: field(b, "hour"),
      minute: field(b, "minute"),
      second: field(b, "second"),
      millisecond: field(b, "millisecond"),
      microsecond: field(b, "microsecond"),
      nanosecond: field(b, "nanosecond"),
    }
    return plainDateTimeFrom(a).with(fields, assign(c)).toString()
  }
  if (op === "ym") {
    const ym: PlainYearMonth | null = plainYearMonthFromOrNull(a)
    return parsed(ym === null ? null : ym.toString())
  }
  if (op === "ym.fields") {
    return yearMonthFields(plainYearMonthFrom(a))
  }
  if (op === "ym.add") {
    return plainYearMonthFrom(a).add(durationFrom(b)).toString()
  }
  if (op === "ym.subtract") {
    return plainYearMonthFrom(a).subtract(durationFrom(b)).toString()
  }
  if (op === "ym.until") {
    return plainYearMonthFrom(a).until(plainYearMonthFrom(b), difference(c)).toString()
  }
  if (op === "ym.since") {
    return plainYearMonthFrom(a).since(plainYearMonthFrom(b), difference(c)).toString()
  }
  if (op === "ym.compare") {
    return `${plainYearMonthCompare(plainYearMonthFrom(a), plainYearMonthFrom(b))}`
  }
  if (op === "ym.toPlainDate") {
    return plainYearMonthFrom(a).toPlainDate(parseInt(b)).toString()
  }
  if (op === "md") {
    const md: PlainMonthDay | null = plainMonthDayFromOrNull(a)
    return parsed(md === null ? null : md.toString())
  }
  if (op === "md.fields") {
    const md: PlainMonthDay = plainMonthDayFrom(a)
    return `${md.monthCode} ${md.day} ${md.calendarId}`
  }
  if (op === "md.equals") {
    return `${plainMonthDayFrom(a).equals(plainMonthDayFrom(b))}`
  }
  if (op === "md.toPlainDate") {
    return plainMonthDayFrom(a).toPlainDate(parseInt(b)).toString()
  }
  if (op === "locale") {
    return locale(a, b)
  }
  return `unknown operation ${op}`
}

export const main = (): i32 => {
  const cases: string[] = temporalVectors()
  for (const line of cases) {
    const first: i32 = toI32(line.indexOf("|"))
    const rest: string = line.substring(first + 1, toI32(line.length))
    const second: i32 = toI32(rest.indexOf("|"))
    const op: string = line.substring(0, first)
    const a: string = second < 0 ? rest : rest.substring(0, second)
    const tail: string = second < 0 ? "" : rest.substring(second + 1, toI32(rest.length))
    const third: i32 = toI32(tail.indexOf("|"))
    const b: string = third < 0 ? tail : tail.substring(0, third)
    const c: string = third < 0 ? "" : tail.substring(third + 1, toI32(tail.length))
    console.log(`${line} => ${answer(op, a, b, c)}`)
  }
  return 0
}
