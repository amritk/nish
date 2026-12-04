// A program that uses PlainDate alone reaches no capability: pinned so a
// later change to nish/temporal cannot widen a plain-date program's grant.
import { PlainDate, plainDateFrom } from "nish/temporal"

export const main = (): i32 => {
  const date: PlainDate = plainDateFrom("2024-02-28")
  console.log(date.add(plainDateFrom("2024-03-01").since(date)).toString())
  return 0
}
