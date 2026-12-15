// `until` given an argument past the other value and its options bag.
export const main = (): void => {
  const a = Temporal.PlainDate.from("2024-01-01")
  const b = Temporal.PlainDate.from("2024-03-01")
  if (a.ok && b.ok) {
    console.log(a.value.until(b.value, { largestUnit: "day" }, 1).toString())
  }
}
