// A method given a property bag where the subset takes a Temporal.Duration.
export const main = (): void => {
  const d = Temporal.PlainDate.from("2024-02-29")
  if (d.ok) {
    console.log(d.value.add({ days: 1 }).toString())
  }
}
