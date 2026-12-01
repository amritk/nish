// `new Error` takes a message and, optionally, `{ cause }` alone (NL2833,
// NL2834), and no type arguments (NL2835).
export const main = (): void => {
  const a = new Error()
  const b = new Error("read failed", { cause: "disk", code: 4 })
  const c = new Error<string>("read failed")
  console.log(a.message + b.message + c.message)
}
