// A property bag where the subset takes a `Temporal.Duration`, in a program
// where another module keeps a private `PlainDate`: the message is still
// Temporal's own.
import { year } from "./own"

export const main = (): void => {
  const d = Temporal.PlainDate.from("2024-02-29")
  if (d.ok) {
    console.log(`${d.value.add({ days: 1 }).toString()} ${year()}`)
  }
}
