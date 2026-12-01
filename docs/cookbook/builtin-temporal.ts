const nextDay = (d: Temporal.PlainDate): Temporal.PlainDate => d.add(Temporal.Duration.from("P1D"))

export const leapDay = (): Temporal.PlainDate => nextDay(Temporal.PlainDate.from("2024-02-28"))
