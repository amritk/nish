// `nish/temporal`'s date arithmetic builds under `--deny-panics`: `add`,
// `subtract`, `until` and `since` on `PlainDate` reach no unproven site, and a
// result past the calendar's range, or an option `until` and `since` refuse,
// is an `Err` carrying Temporal's `RangeError` text rather than a panic. A site the prover stops discharging
// refuses the build, which fails this case before its output is compared.
import {
  DifferenceOptions,
  Duration,
  durationFrom,
  PlainDate,
  plainDateFrom,
} from "nish/temporal"

const date = (label: string, r: Result<PlainDate, string>): void => {
  console.log(r.ok ? `${label} => ok ${r.value.toString()}` : `${label} => err ${r.error}`)
}

const span = (label: string, r: Result<Duration, string>): void => {
  console.log(r.ok ? `${label} => ok ${r.value.toString()}` : `${label} => err ${r.error}`)
}

const run = (): Result<void, string> => {
  const due: PlainDate = plainDateFrom("2024-01-31").orReturn()
  const month: Duration = durationFrom("P1M").orReturn()
  const day: Duration = durationFrom("P1D").orReturn()
  date("2024-01-31 + P1M", due.add(month))
  date("2024-01-31 - P1M", due.subtract(month))
  const last: PlainDate = plainDateFrom("+275760-09-13").orReturn()
  const first: PlainDate = plainDateFrom("-271821-04-19").orReturn()
  date("+275760-09-13 + P1D", last.add(day))
  date("-271821-04-19 - P1D", first.subtract(day))
  const later: PlainDate = plainDateFrom("2025-03-01").orReturn()
  span("2024-01-31 until 2025-03-01", due.until(later))
  span("2024-01-31 since 2025-03-01", due.since(later))
  span("first until last", first.until(last))
  const hours: DifferenceOptions = { smallestUnit: "hour" }
  span("2024-01-31 until 2025-03-01 by the hour", due.until(later, hours))
  const none: DifferenceOptions = { roundingIncrement: 0 }
  span("2024-01-31 since 2025-03-01 by 0 days", due.since(later, none))
  return Ok()
}

export const main = (): i32 => {
  const r = run()
  if (!r.ok) {
    console.log(`unexpected ${r.error}`)
  }
  return 0
};
