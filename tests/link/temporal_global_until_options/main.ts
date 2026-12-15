// The global's methods take Temporal's option bags: `until` and `since`
// balance into the largest unit asked for and round to the smallest, `round`
// and `total` take their unit, and `with` changes only the fields it names.
const run = (): Result<void, string> => {
  const a = Temporal.PlainDate.from("2024-01-01").orReturn()
  const b = Temporal.PlainDate.from("2024-03-01").orReturn()
  console.log(a.until(b, { largestUnit: "month" }).orReturn().toString())
  console.log(a.until(b).orReturn().toString())
  console.log(a.with({ day: 15 }).orReturn().toString())
  console.log(b.since(a, { largestUnit: "week" }).orReturn().toString())

  const t = Temporal.PlainTime.from("13:47:31").orReturn()
  console.log(t.round({ smallestUnit: "minute" }).orReturn().toString())
  console.log(t.with({ second: 0 }).orReturn().toString())
  const u = Temporal.PlainTime.from("15:00:00").orReturn()
  console.log(t.until(u, { smallestUnit: "minute", roundingMode: "ceil" }).orReturn().toString())

  const dt = Temporal.PlainDateTime.from("2024-01-31T23:59:59.5").orReturn()
  console.log(dt.round({ smallestUnit: "second" }).orReturn().toString())
  console.log(dt.with({ month: 2 }, { overflow: "constrain" }).orReturn().toString())

  const i = Temporal.Instant.from("2024-01-15T09:05:00Z").orReturn()
  const j = Temporal.Instant.from("2024-01-16T10:06:01.5Z").orReturn()
  console.log(i.until(j, { largestUnit: "hour", smallestUnit: "second", roundingMode: "halfExpand" }).orReturn().toString())
  console.log(j.round({ smallestUnit: "hour" }).orReturn().toString())

  console.log(Temporal.Duration.from("PT1H30M").orReturn().total({ unit: "minute" }).orReturn())
  console.log(Temporal.Duration.from("PT1H29M30S").orReturn().round({ smallestUnit: "hour" }).orReturn().toString())
  return Ok()
}

export const main = (): void => {
  const done = run()
  if (!done.ok) {
    console.log(done.error)
  }
}
