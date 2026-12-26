// The methods of a `Dyn<I>` may take and return classes and interfaces that
// this module does not import: it reads their layouts, and calls through a
// `Dyn` one of them returns.
import { shape } from "./shapes"

export const main = (): void => {
  const square = shape(true)
  const dot = shape(false)
  console.log(square.label().size)
  console.log(dot.label().size)
  for (const label of square.labels()) {
    console.log(label.size)
  }
  const nested = square.nested(true)
  console.log(nested === null ? 0 : nested.size)
  console.log(dot.nested(true) === null)
  console.log(square.scaled({ by: 5 }))
  console.log(dot.scaled({ by: 5 }))
  console.log(square.tone().pitch())
}
