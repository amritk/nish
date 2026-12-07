// The global `Temporal`, bound to nish/temporal with no import: each static
// call and dotted type below is the module's. A call that can fail returns a
// `Result` whose error is the `RangeError` text where Node's Temporal throws,
// so only the calls that cannot fail are in this program's twin,
// tests/differential/corpus/temporal_global.ts, which the emit-ts differential runs.

/** A dotted type in a parameter: `Temporal.PlainDate` is the module's class. */
const nextDay = (d: Temporal.PlainDate): Result<Temporal.PlainDate, string> =>
  d.add(Temporal.Duration.from("P1D").orReturn())

const run = (): Result<void, string> => {
  const leap = Temporal.PlainDate.from("2024-02-29").orReturn()
  console.log(leap.toString())
  console.log(nextDay(leap).orReturn().toString())
  // Through the global, `of` is given every field: its defaults are the import's.
  const t = Temporal.PlainTime.of(13, 5, 0, 0, 0, 0).orReturn()
  console.log(t.toString())
  const d: Temporal.Duration = Temporal.Duration.from("P1D").orReturn()
  console.log(d.toString())
  console.log(`${d.days}`)
  const now = Temporal.Now.instant()
  console.log(`${Temporal.Instant.compare(now, Temporal.Instant.fromEpochMilliseconds(0).orReturn())}`)
  let dt: Temporal.PlainDateTime = Temporal.PlainDateTime.from("2024-12-31T23:59:30").orReturn()
  console.log(dt.toString())
  dt = Temporal.PlainDateTime.of(2025, 1, 1, 0, 0, 0, 0, 0, 0).orReturn()
  console.log(dt.toString())
  console.log(`${Temporal.PlainDate.compare(leap, Temporal.PlainDate.from("2024-03-01").orReturn())}`)
  console.log(leap.until(Temporal.PlainDate.from("2025-02-28").orReturn()).orReturn().toString())
  console.log(`${Temporal.PlainTime.compare(t, Temporal.PlainTime.from("13:05:00").orReturn())}`)
  console.log(`${Temporal.Duration.compare(d, Temporal.Duration.from("PT24H").orReturn()).orReturn()}`)
  // A field out of range is the `Err`, not a throw.
  const notLeap = Temporal.PlainDate.of(2023, 2, 29)
  console.log(notLeap.ok ? notLeap.value.toString() : notLeap.error)
  return Ok()
}

export const main = (): void => {
  const done = run()
  if (!done.ok) {
    console.log(done.error)
  }
}
