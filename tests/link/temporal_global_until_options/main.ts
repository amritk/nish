// The global's methods take Temporal's option bags: `until` balances into the
// largest unit asked for, and `with` changes only the fields it names.
export const main = (): void => {
  const a = Temporal.PlainDate.from("2024-01-01")
  const b = Temporal.PlainDate.from("2024-03-01")
  console.log(a.until(b, { largestUnit: "month" }).toString())
  console.log(a.until(b).toString())
  console.log(a.with({ day: 15 }).toString())
}
