// The new failing returns of `nish/temporal`'s factories and Result-answering
// calls: each refusal below is the `RangeError` text Temporal throws, and each
// sits beside the nearest value its guard accepts, so removing a guard turns
// an `err` line into an `ok` line (or a panic) and the expected output fails.
import {
  Duration,
  durationCompare,
  durationOf,
  Instant,
  instantFromEpochMilliseconds,
  instantOf,
  PlainDateTime,
  plainDateTimeOf,
  PlainTime,
  plainTimeOf,
  ZonedDateTime,
  zonedDateTimeOf,
} from "nish/temporal"

const time = (label: string, r: Result<PlainTime, string>): void => {
  console.log(r.ok ? `${label} => ok ${r.value.toString()}` : `${label} => err ${r.error}`)
}

const dateTime = (label: string, r: Result<PlainDateTime, string>): void => {
  console.log(r.ok ? `${label} => ok ${r.value.toString()}` : `${label} => err ${r.error}`)
}

const instant = (label: string, r: Result<Instant, string>): void => {
  console.log(r.ok ? `${label} => ok ${r.value.toString()}` : `${label} => err ${r.error}`)
}

const zoned = (label: string, r: Result<ZonedDateTime, string>): void => {
  console.log(r.ok ? `${label} => ok ${r.value.toString()}` : `${label} => err ${r.error}`)
}

const duration = (label: string, r: Result<Duration, string>): void => {
  console.log(r.ok ? `${label} => ok ${r.value.toString()}` : `${label} => err ${r.error}`)
}

const order = (label: string, r: Result<i32, string>): void => {
  console.log(r.ok ? `${label} => ok ${r.value}` : `${label} => err ${r.error}`)
}

/** The comparisons, whose operands are built first. */
const compares = (): Result<void, string> => {
  const year: Duration = durationOf(1).orReturn()
  const month: Duration = durationOf(0, 1).orReturn()
  const day: Duration = durationOf(0, 0, 0, 1).orReturn()
  const hours: Duration = durationOf(0, 0, 0, 0, 25).orReturn()
  order("compare(P1Y, P1M)", durationCompare(year, month))
  order("compare(P1Y, P1Y)", durationCompare(year, year))
  order("compare(P1D, PT25H)", durationCompare(day, hours))
  return Ok()
}

export const main = (): i32 => {
  time("plainTimeOf(23, 59)", plainTimeOf(23, 59))
  time("plainTimeOf(24)", plainTimeOf(24))
  time("plainTimeOf(0, 0, 0, 0, 0, 1000)", plainTimeOf(0, 0, 0, 0, 0, 1000))
  dateTime("plainDateTimeOf(-271821, 4, 19)", plainDateTimeOf(-271821, 4, 19))
  dateTime("plainDateTimeOf(-271821, 4, 19, 0, 0, 0, 0, 0, 1)", plainDateTimeOf(-271821, 4, 19, 0, 0, 0, 0, 0, 1))
  dateTime("plainDateTimeOf(2024, 2, 29, 24)", plainDateTimeOf(2024, 2, 29, 24))
  instant("instantOf(8640000000000, 0)", instantOf(8640000000000, 0))
  instant("instantOf(8640000000000, 1)", instantOf(8640000000000, 1))
  instant("instantOf(-8640000000000, -1)", instantOf(-8640000000000, -1))
  zoned('zonedDateTimeOf(0, 0, "UTC")', zonedDateTimeOf(0, 0, "UTC"))
  zoned('zonedDateTimeOf(0, 0, "Not/AZone")', zonedDateTimeOf(0, 0, "Not/AZone"))
  zoned('zonedDateTimeOf(0, 0, "")', zonedDateTimeOf(0, 0, ""))
  zoned('zonedDateTimeOf(8640000000001, 0, "UTC")', zonedDateTimeOf(8640000000001, 0, "UTC"))
  instant("fromEpochMilliseconds(8.64e15)", instantFromEpochMilliseconds(8.64e15))
  instant("fromEpochMilliseconds(8640000000000001)", instantFromEpochMilliseconds(8640000000000001))
  instant("fromEpochMilliseconds(-8640000000000001)", instantFromEpochMilliseconds(-8640000000000001))
  instant("fromEpochMilliseconds(1.5)", instantFromEpochMilliseconds(1.5))
  instant("fromEpochMilliseconds(Math.sqrt(-1))", instantFromEpochMilliseconds(Math.sqrt(-1)))
  duration("durationOf(1, 2)", durationOf(1, 2))
  duration("durationOf(1, -1)", durationOf(1, -1))
  duration("durationOf(0, 0, 0, 1, -1)", durationOf(0, 0, 0, 1, -1))
  duration("durationOf(4294967295)", durationOf(4294967295))
  duration("durationOf(4294967296)", durationOf(4294967296))
  duration("durationOf(0, 0, -4294967296)", durationOf(0, 0, -4294967296))
  duration("durationOf(0, 0, 0, 0, 0, 0, 9007199254740992)", durationOf(0, 0, 0, 0, 0, 0, 9007199254740992))
  duration("durationOf(0, 0, 0, 200000000000000)", durationOf(0, 0, 0, 200000000000000))
  duration("durationOf(0, 0, 0, 104249991374, 7)", durationOf(0, 0, 0, 104249991374, 7))
  duration("durationOf(0, 0, 0, 104249991374, 8)", durationOf(0, 0, 0, 104249991374, 8))
  const done = compares()
  if (!done.ok) {
    console.log(`unexpected ${done.error}`)
  }
  return 0
}
