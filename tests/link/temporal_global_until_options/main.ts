// The global's methods take Temporal's option bags: `until` and `since`
// balance into the largest unit asked for and round to the smallest, `round`
// and `total` take their unit, and `with` changes only the fields it names.
export const main = (): void => {
  const a = Temporal.PlainDate.from("2024-01-01")
  const b = Temporal.PlainDate.from("2024-03-01")
  console.log(a.until(b, { largestUnit: "month" }).toString())
  console.log(a.until(b).toString())
  console.log(a.with({ day: 15 }).toString())
  console.log(b.since(a, { largestUnit: "week" }).toString())

  const t = Temporal.PlainTime.from("13:47:31")
  console.log(t.round({ smallestUnit: "minute" }).toString())
  console.log(t.with({ second: 0 }).toString())
  const u = Temporal.PlainTime.from("15:00:00")
  console.log(t.until(u, { smallestUnit: "minute", roundingMode: "ceil" }).toString())

  const dt = Temporal.PlainDateTime.from("2024-01-31T23:59:59.5")
  console.log(dt.round({ smallestUnit: "second" }).toString())
  console.log(dt.with({ month: 2 }, { overflow: "constrain" }).toString())

  const i = Temporal.Instant.from("2024-01-15T09:05:00Z")
  const j = Temporal.Instant.from("2024-01-16T10:06:01.5Z")
  console.log(i.until(j, { largestUnit: "hour", smallestUnit: "second", roundingMode: "halfExpand" }).toString())
  console.log(j.round({ smallestUnit: "hour" }).toString())

  console.log(Temporal.Duration.from("PT1H30M").total({ unit: "minute" }))
  console.log(Temporal.Duration.from("PT1H29M30S").round({ smallestUnit: "hour" }).toString())
}
