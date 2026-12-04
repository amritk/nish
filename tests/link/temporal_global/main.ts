// The global `Temporal`, bound to nish/temporal with no import: each static
// call, `new` and dotted type below is the module's, and the same source runs
// under Node's own Temporal, printing these lines: its twin is
// tests/differential/corpus/temporal_global.ts, which the emit-ts differential runs.

/** A dotted type in a parameter: `Temporal.PlainDate` is the module's class. */
const nextDay = (d: Temporal.PlainDate): Temporal.PlainDate => d.add(Temporal.Duration.from("P1D"))

export const main = (): void => {
  const leap = Temporal.PlainDate.from("2024-02-29")
  console.log(leap.toString())
  console.log(nextDay(leap).toString())
  const t = new Temporal.PlainTime(13, 5)
  console.log(t.toString())
  const d: Temporal.Duration = Temporal.Duration.from("P1D")
  console.log(d.toString())
  console.log(`${d.days}`)
  const now = Temporal.Now.instant()
  console.log(`${Temporal.Instant.compare(now, Temporal.Instant.fromEpochMilliseconds(0))}`)
  let dt: Temporal.PlainDateTime = Temporal.PlainDateTime.from("2024-12-31T23:59:30")
  console.log(dt.toString())
  dt = new Temporal.PlainDateTime(2025, 1, 1, 0, 0, 0)
  console.log(dt.toString())
  console.log(`${Temporal.PlainDate.compare(leap, Temporal.PlainDate.from("2024-03-01"))}`)
  console.log(leap.until(Temporal.PlainDate.from("2025-02-28")).toString())
  console.log(`${Temporal.PlainTime.compare(t, Temporal.PlainTime.from("13:05:00"))}`)
  console.log(`${Temporal.Duration.compare(d, Temporal.Duration.from("PT24H"))}`)
}
