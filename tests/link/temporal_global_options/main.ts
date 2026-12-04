// A `from` with an options bag is outside the subset the global binds.
export const main = (): void => {
  const d = Temporal.PlainDate.from("2024-02-30", { overflow: "reject" })
  console.log(d.toString())
}
