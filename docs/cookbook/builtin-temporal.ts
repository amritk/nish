const nextDay = (d: Temporal.PlainDate): Result<Temporal.PlainDate, string> =>
  d.add(Temporal.Duration.from("P1D").orReturn())

export const leapDay = (): Result<Temporal.PlainDate, string> =>
  nextDay(Temporal.PlainDate.from("2024-02-28").orReturn())
