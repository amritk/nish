// See report.ts.
import { report, shouted } from "./report"

export const main = (): i32 => {
  console.log(report("nish"))
  console.log(shouted("nish"))
  return 0
}
