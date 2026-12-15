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
const locale = (kind: string, a: string): Result<string, string> => {
  if (kind === "date") {
    return Ok(plainDateFrom(a).orReturn().toLocaleString())
  }
  if (kind === "time") {
    return Ok(plainTimeFrom(a).orReturn().toLocaleString())
  }
  if (kind === "datetime") {
    return Ok(plainDateTimeFrom(a).orReturn().toLocaleString())
  }
  if (kind === "duration") {
    return Ok(durationFrom(a).orReturn().toLocaleString())
  }
  if (kind === "instant") {
    return Ok(instantFrom(a).orReturn().toLocaleString())
  }
  if (kind === "ym") {
    return Ok(plainYearMonthFrom(a).orReturn().toLocaleString())
  }
  if (kind === "md") {
    return Ok(plainMonthDayFrom(a).orReturn().toLocaleString())
  }
  return Ok(`unknown type ${kind}`)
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
const answer = (op: string, a: string, b: string, c: string): Result<string, string> => {
  if (op === "date") {
    const d: PlainDate | null = plainDateFromOrNull(a)
    return Ok(parsed(d === null ? null : d.toString()))
  }
  if (op === "date.fields") {
    return Ok(dateFields(plainDateFrom(a).orReturn()))
  }
  if (op === "date.add") {
    return Ok(plainDateFrom(a).orReturn().add(durationFrom(b).orReturn()).orReturn().toString())
  }
  if (op === "date.subtract") {
    return Ok(plainDateFrom(a).orReturn().subtract(durationFrom(b).orReturn()).orReturn().toString())
  }
  if (op === "date.until") {
    return Ok(plainDateFrom(a).orReturn().until(plainDateFrom(b).orReturn(), difference(c)).orReturn().toString())
  }
  if (op === "date.since") {
    return Ok(plainDateFrom(a).orReturn().since(plainDateFrom(b).orReturn(), difference(c)).orReturn().toString())
  }
  if (op === "date.compare") {
    return Ok(`${plainDateCompare(plainDateFrom(a).orReturn(), plainDateFrom(b).orReturn())}`)
  }
  if (op === "time") {
    const t: PlainTime | null = plainTimeFromOrNull(a)
    return Ok(parsed(t === null ? null : t.toString()))
  }
  if (op === "time.add") {
    return Ok(plainTimeFrom(a).orReturn().add(durationFrom(b).orReturn()).orReturn().toString())
  }
  if (op === "time.subtract") {
    return Ok(plainTimeFrom(a).orReturn().subtract(durationFrom(b).orReturn()).orReturn().toString())
  }
  if (op === "time.until") {
    return Ok(plainTimeFrom(a).orReturn().until(plainTimeFrom(b).orReturn(), difference(c)).orReturn().toString())
  }
  if (op === "time.since") {
    return Ok(plainTimeFrom(a).orReturn().since(plainTimeFrom(b).orReturn(), difference(c)).orReturn().toString())
  }
  if (op === "time.compare") {
    return Ok(`${plainTimeCompare(plainTimeFrom(a).orReturn(), plainTimeFrom(b).orReturn())}`)
  }
  if (op === "datetime") {
    const dt: PlainDateTime | null = plainDateTimeFromOrNull(a)
    return Ok(parsed(dt === null ? null : dt.toString()))
  }
  if (op === "datetime.add") {
    return Ok(plainDateTimeFrom(a).orReturn().add(durationFrom(b).orReturn()).orReturn().toString())
  }
  if (op === "datetime.subtract") {
    return Ok(plainDateTimeFrom(a).orReturn().subtract(durationFrom(b).orReturn()).orReturn().toString())
  }
  if (op === "datetime.until") {
    return Ok(plainDateTimeFrom(a).orReturn().until(plainDateTimeFrom(b).orReturn(), difference(c)).orReturn().toString())
  }
  if (op === "datetime.since") {
    return Ok(plainDateTimeFrom(a).orReturn().since(plainDateTimeFrom(b).orReturn(), difference(c)).orReturn().toString())
  }
  if (op === "datetime.compare") {
    return Ok(`${plainDateTimeCompare(plainDateTimeFrom(a).orReturn(), plainDateTimeFrom(b).orReturn())}`)
  }
  if (op === "duration") {
    const d: Duration | null = durationFromOrNull(a)
    return Ok(parsed(d === null ? null : d.toString()))
  }
  if (op === "duration.fields") {
    return Ok(durationFields(durationFrom(a).orReturn()))
  }
  if (op === "duration.add") {
    return Ok(durationFrom(a).orReturn().add(durationFrom(b).orReturn()).orReturn().toString())
  }
  if (op === "duration.subtract") {
    return Ok(durationFrom(a).orReturn().subtract(durationFrom(b).orReturn()).orReturn().toString())
  }
  if (op === "duration.negated") {
    return Ok(durationFrom(a).orReturn().negated().toString())
  }
  if (op === "duration.abs") {
    return Ok(durationFrom(a).orReturn().abs().toString())
  }
  if (op === "duration.compare") {
    return Ok(`${durationCompare(durationFrom(a).orReturn(), durationFrom(b).orReturn()).orReturn()}`)
  }
  if (op === "instant") {
    const i = instantFromOrNull(a)
    return Ok(parsed(i === null ? null : i.toString()))
  }
  if (op === "instant.ms") {
    const i = instantFromEpochMilliseconds(Number(a)).orReturn()
    return Ok(`${i.toString()} ${i.epochMilliseconds}`)
  }
  if (op === "instant.epochMilliseconds") {
    return Ok(`${instantFrom(a).orReturn().epochMilliseconds}`)
  }
  if (op === "instant.epochNanoseconds") {
    return Ok(`${instantFrom(a).orReturn().epochNanosecondsI64().orReturn()}`)
  }
  if (op === "instant.add") {
    return Ok(instantFrom(a).orReturn().add(durationFrom(b).orReturn()).orReturn().toString())
  }
  if (op === "instant.subtract") {
    return Ok(instantFrom(a).orReturn().subtract(durationFrom(b).orReturn()).orReturn().toString())
  }
  if (op === "instant.until") {
    return Ok(instantFrom(a).orReturn().until(instantFrom(b).orReturn(), difference(c)).orReturn().toString())
  }
  if (op === "instant.since") {
    return Ok(instantFrom(a).orReturn().since(instantFrom(b).orReturn(), difference(c)).orReturn().toString())
  }
  if (op === "instant.compare") {
    return Ok(`${instantCompare(instantFrom(a).orReturn(), instantFrom(b).orReturn())}`)
  }
  if (op === "time.round") {
    return Ok(plainTimeFrom(a).orReturn().round(rounding(b)).orReturn().toString())
  }
  if (op === "datetime.round") {
    return Ok(plainDateTimeFrom(a).orReturn().round(rounding(b)).orReturn().toString())
  }
  if (op === "instant.round") {
    return Ok(instantFrom(a).orReturn().round(rounding(b)).orReturn().toString())
  }
  if (op === "duration.round") {
    return Ok(durationFrom(a).orReturn().round(rounding(b)).orReturn().toString())
  }
  if (op === "duration.total") {
    return Ok(`${durationFrom(a).orReturn().total({ unit: opt(b, "unit", "") }).orReturn()}`)
  }
  if (op === "date.with") {
    const fields: PlainDateLike = { year: field(b, "year"), month: field(b, "month"), day: field(b, "day") }
    return Ok(plainDateFrom(a).orReturn().with(fields, assign(c)).orReturn().toString())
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
    return Ok(plainTimeFrom(a).orReturn().with(fields, assign(c)).orReturn().toString())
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
    return Ok(plainDateTimeFrom(a).orReturn().with(fields, assign(c)).orReturn().toString())
  }
  if (op === "ym") {
    const ym: PlainYearMonth | null = plainYearMonthFromOrNull(a)
    return Ok(parsed(ym === null ? null : ym.toString()))
  }
  if (op === "ym.fields") {
    return Ok(yearMonthFields(plainYearMonthFrom(a).orReturn()))
  }
  if (op === "ym.add") {
    return Ok(plainYearMonthFrom(a).orReturn().add(durationFrom(b).orReturn()).orReturn().toString())
  }
  if (op === "ym.subtract") {
    return Ok(plainYearMonthFrom(a).orReturn().subtract(durationFrom(b).orReturn()).orReturn().toString())
  }
  if (op === "ym.until") {
    return Ok(plainYearMonthFrom(a).orReturn().until(plainYearMonthFrom(b).orReturn(), difference(c)).orReturn().toString())
  }
  if (op === "ym.since") {
    return Ok(plainYearMonthFrom(a).orReturn().since(plainYearMonthFrom(b).orReturn(), difference(c)).orReturn().toString())
  }
  if (op === "ym.compare") {
    return Ok(`${plainYearMonthCompare(plainYearMonthFrom(a).orReturn(), plainYearMonthFrom(b).orReturn())}`)
  }
  if (op === "ym.toPlainDate") {
    return Ok(plainYearMonthFrom(a).orReturn().toPlainDate(parseInt(b)).orReturn().toString())
  }
  if (op === "md") {
    const md: PlainMonthDay | null = plainMonthDayFromOrNull(a)
    return Ok(parsed(md === null ? null : md.toString()))
  }
  if (op === "md.fields") {
    const md: PlainMonthDay = plainMonthDayFrom(a).orReturn()
    return Ok(`${md.monthCode} ${md.day} ${md.calendarId}`)
  }
  if (op === "md.equals") {
    return Ok(`${plainMonthDayFrom(a).orReturn().equals(plainMonthDayFrom(b).orReturn())}`)
  }
  if (op === "md.toPlainDate") {
    return Ok(plainMonthDayFrom(a).orReturn().toPlainDate(parseInt(b)).orReturn().toString())
  }
  if (op === "locale") {
    return Ok(locale(a, b).orReturn())
  }
  return Ok(`unknown operation ${op}`)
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
    const said = answer(op, a, b, c)
    console.log(`${line} => ${said.ok ? said.value : said.error}`)
  }
  return 0
}
