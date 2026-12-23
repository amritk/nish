// The native leg of tests/gfx/shadow.ts: it prints `report` for 3 frames, or
// 600 with `--long`, and with `--window` for the window of 1 sample, for
// tests/gfx/checks/shadow.js to compare. A page module may not print or read
// argv, so this entry is apart from the game's. It answers runApp's status
// when that is not 0: `GFX_EXIT_NO_ADAPTER` when no GPU adapter answers,
// which the check reads as a skip.
import { report, runs, status } from "./shadow"
import { argv } from "nish:process"

/** Runs the frames argv asks for and prints the counts and the grid. */
export const main = (): i32 => {
  const args = argv
  const flag: string = toI32(args.length) > 1 ? args[1] : ""
  if (flag === "--window") {
    runs(1)
  }
  const text = report(flag === "--long" ? 600 : 3)
  if (status() !== 0) {
    return status()
  }
  console.log(text)
  return 0
}
