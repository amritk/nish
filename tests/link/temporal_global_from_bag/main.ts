// `from` given a property bag: the subset parses one ISO 8601 string.
export const main = (): void => {
  const d = Temporal.PlainDate.from({ year: 2024, month: 1, day: 1 })
  console.log(d.toString())
}
