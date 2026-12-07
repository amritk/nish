// The Results of `nish/temporal`: a date out of Temporal's range, a string
// that names no date and a sum past the range each answer the `Err` branch
// with the `RangeError` text Temporal throws, and the program still exits 0.
import { durationOf, PlainDate, plainDateFrom, plainDateOf } from "nish/temporal"

/** Print `r` as `ok <date>` or `err <reason>`. */
const show = (label: string, r: Result<PlainDate, string>): void => {
  if (r.ok) {
    console.log(`${label} => ok ${r.value.toString()}`)
  } else {
    console.log(`${label} => err ${r.error}`)
  }
}

/** The sums: one inside the range, two past it. */
const sums = (): Result<void, string> => {
  show("2024-01-31.add(P1M)", plainDateOf(2024, 1, 31).orReturn().add(durationOf(0, 1).orReturn()))
  show("+275760-09-13.add(P1D)", plainDateOf(275760, 9, 13).orReturn().add(durationOf(0, 0, 0, 1).orReturn()))
  show("2024-01-01.add(P4000000Y)", plainDateOf(2024, 1, 1).orReturn().add(durationOf(4000000).orReturn()))
  return Ok()
}

export const main = (): i32 => {
  show("plainDateOf(2024, 2, 29)", plainDateOf(2024, 2, 29))
  show("plainDateOf(2023, 2, 29)", plainDateOf(2023, 2, 29))
  show("plainDateOf(300000, 1, 1)", plainDateOf(300000, 1, 1))
  show("plainDateOf(-271821, 4, 18)", plainDateOf(-271821, 4, 18))
  show('plainDateFrom("2024-01-15")', plainDateFrom("2024-01-15"))
  show('plainDateFrom("2024-13-45")', plainDateFrom("2024-13-45"))
  show('plainDateFrom("not a date")', plainDateFrom("not a date"))
  show('plainDateFrom("+999999-01-01")', plainDateFrom("+999999-01-01"))
  show('plainDateFrom("-500000-01-01")', plainDateFrom("-500000-01-01"))
  const done = sums()
  if (!done.ok) {
    console.log(`unexpected ${done.error}`)
  }
  return 0
}
