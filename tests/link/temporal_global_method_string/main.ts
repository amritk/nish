// A string where Temporal would parse a duration: the subset takes a `Temporal.Duration`.
export const main = (): void => {
  const d = Temporal.PlainDate.from("2024-02-29")
  if (d.ok) {
    console.log(d.value.add("P1D").toString())
  }
}
