// `until` given an options bag: the subset answers in Temporal's default units.
export const main = (): void => {
  const a = Temporal.PlainDate.from("2024-01-01")
  const b = Temporal.PlainDate.from("2024-03-01")
  console.log(a.until(b, { largestUnit: "day" }).toString())
}
