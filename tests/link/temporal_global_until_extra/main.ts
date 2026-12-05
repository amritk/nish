// `until` given an argument past the other value and its options bag.
export const main = (): void => {
  const a = Temporal.PlainDate.from("2024-01-01")
  const b = Temporal.PlainDate.from("2024-03-01")
  console.log(a.until(b, { largestUnit: "day" }, 1).toString())
}
