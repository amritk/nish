// A program that uses PlainDate alone reaches no capability: pinned so a
// later change to nish/temporal cannot widen a plain-date program's grant.
import { PlainDate, plainDateFrom } from "nish/temporal"

/** Print the day after the 28th of February 2024. */
const run = (): Result<void, string> => {
  const date: PlainDate = plainDateFrom("2024-02-28").orReturn()
  console.log(date.add(plainDateFrom("2024-03-01").orReturn().since(date).orReturn()).orReturn().toString())
  return Ok()
}

export const main = (): i32 => (run().ok ? 0 : 1)
