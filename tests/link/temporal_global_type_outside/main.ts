// A dotted type the subset does not bind.
const show = (x: Temporal.Foo): string => x.toString()

export const main = (): void => {
  console.log(show(Temporal.PlainDate.from("2024-02-29")))
}
