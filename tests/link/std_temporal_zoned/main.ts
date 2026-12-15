// `nish/temporal`'s ZonedDateTime against TC39 Temporal: each case of
// vectors.ts, answered by the module and printed as `case => answer`.
// expected.out is checked by the link loop against this program, by
// tests/run.js again with TZDIR set to the vendored zoneinfo/, and by
// `check.mjs` against Node's own `Temporal`, wherever Node has one.
import {
  DifferenceOptions,
  instantFrom,
  plainDateFrom,
  plainDateTimeFrom,
  RoundOptions,
  ZonedDateTime,
  durationFrom,
  zonedDateTimeCompare,
  zonedDateTimeFrom,
  zonedDateTimeFromOrNull,
} from "nish/temporal"
import { zonedVectors } from "./vectors"

/** The fields of a moment, in the order check.mjs writes them. */
const zonedFields = (z: ZonedDateTime): string =>
  `${z.year} ${z.month} ${z.day} ${z.hour} ${z.minute} ${z.second} ${z.millisecond} ${z.microsecond} ${z.nanosecond} ${z.dayOfWeek} ${z.dayOfYear} ${z.weekOfYear} ${z.offset} ${z.offsetNanoseconds} ${z.epochMilliseconds} ${z.hoursInDay} ${z.timeZoneId}`

/** A transition's answer: the moment's string, or `null` when there is none. */
const transition = (z: ZonedDateTime | null): string => (z === null ? "null" : z.toString())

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
  roundingIncrement: parseInt(opt(c, "roundingIncrement", "1")),
  roundingMode: opt(c, "roundingMode", "halfExpand"),
})

/** What the case `op` answers for its arguments `a` and `b` and its options `c`. */
const answer = (op: string, a: string, b: string, c: string): Result<string, string> => {
  if (op === "zdt") {
    const z: ZonedDateTime | null = zonedDateTimeFromOrNull(a)
    return Ok(z === null ? "RangeError" : z.toString())
  }
  if (op === "zdt.locale") {
    return Ok(zonedDateTimeFrom(a).orReturn().toLocaleString())
  }
  if (op === "zdt.fields") {
    return Ok(zonedFields(zonedDateTimeFrom(a).orReturn()))
  }
  if (op === "zdt.hoursInDay") {
    return Ok(`${zonedDateTimeFrom(a).orReturn().hoursInDay}`)
  }
  if (op === "zdt.startOfDay") {
    return Ok(zonedDateTimeFrom(a).orReturn().startOfDay().orReturn().toString())
  }
  if (op === "zdt.next") {
    return Ok(transition(zonedDateTimeFrom(a).orReturn().getTimeZoneTransition("next").orReturn()))
  }
  if (op === "zdt.previous") {
    return Ok(transition(zonedDateTimeFrom(a).orReturn().getTimeZoneTransition("previous").orReturn()))
  }
  if (op === "zdt.add") {
    return Ok(zonedDateTimeFrom(a).orReturn().add(durationFrom(b).orReturn()).orReturn().toString())
  }
  if (op === "zdt.subtract") {
    return Ok(zonedDateTimeFrom(a).orReturn().subtract(durationFrom(b).orReturn()).orReturn().toString())
  }
  if (op === "zdt.until") {
    return Ok(zonedDateTimeFrom(a).orReturn().until(zonedDateTimeFrom(b).orReturn(), difference(c)).orReturn().toString())
  }
  if (op === "zdt.since") {
    return Ok(zonedDateTimeFrom(a).orReturn().since(zonedDateTimeFrom(b).orReturn(), difference(c)).orReturn().toString())
  }
  if (op === "zdt.compare") {
    return Ok(`${zonedDateTimeCompare(zonedDateTimeFrom(a).orReturn(), zonedDateTimeFrom(b).orReturn())}`)
  }
  if (op === "zdt.equals") {
    return Ok(`${zonedDateTimeFrom(a).orReturn().equals(zonedDateTimeFrom(b).orReturn())}`)
  }
  if (op === "zdt.withTimeZone") {
    return Ok(zonedDateTimeFrom(a).orReturn().withTimeZone(b).orReturn().toString())
  }
  if (op === "zdt.toInstant") {
    return Ok(zonedDateTimeFrom(a).orReturn().toInstant().toString())
  }
  if (op === "zdt.epochNanoseconds") {
    return Ok(`${zonedDateTimeFrom(a).orReturn().epochNanosecondsI64().orReturn()}`)
  }
  if (op === "zdt.toPlainDateTime") {
    return Ok(zonedDateTimeFrom(a).orReturn().toPlainDateTime().toString())
  }
  if (op === "instant.zoned") {
    return Ok(instantFrom(a).orReturn().toZonedDateTimeISO(b).orReturn().toString())
  }
  if (op === "date.zoned") {
    return Ok(plainDateFrom(a).orReturn().toZonedDateTime(b).orReturn().toString())
  }
  if (op === "datetime.zoned") {
    return Ok(plainDateTimeFrom(a).orReturn().toZonedDateTime(b).orReturn().toString())
  }
  if (op === "zdt.round") {
    return Ok(zonedDateTimeFrom(a).orReturn().round(rounding(b)).orReturn().toString())
  }
  return Ok(`unknown operation ${op}`)
}

export const main = (): i32 => {
  const cases: string[] = zonedVectors()
  for (const line of cases) {
    const first: i32 = toI32(line.indexOf("|"))
    if (!(first >= 0 && first <= line.length)) {
      console.log(`${line} => malformed case`)
      continue
    }
    const op: string = line.substring(0, first)
    const rest: string = line.substring(first + 1, toI32(line.length))
    const second: i32 = toI32(rest.indexOf("|"))
    let a: string = rest
    let b: string = ""
    let c: string = ""
    if (second >= 0 && second <= rest.length) {
      a = rest.substring(0, second)
      b = rest.substring(second + 1, toI32(rest.length))
      const third: i32 = toI32(b.indexOf("|"))
      if (third >= 0 && third <= b.length) {
        c = b.substring(third + 1, toI32(b.length))
        b = b.substring(0, third)
      }
    }
    const said = answer(op, a, b, c)
    console.log(`${line} => ${said.ok ? said.value : said.error}`)
  }
  return 0
}
