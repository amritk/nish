// A bound class's fields are checked, so it is built with its `of`, which
// returns a `Result`, never with `new`, which could only throw.
export const main = (): void => {
  const d = new Temporal.PlainDate(2023, 2, 29)
  console.log(d.toString())
}
