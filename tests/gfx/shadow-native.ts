// The native leg of tests/gfx/shadow-scene.ts: it prints `report` of the
// window argv names, 0 with none, for 3 frames, or for 600 with `--long`
// after it, for tests/gfx/checks/shadow.js to compare. A page module may not
// print or read argv, so this entry is apart from the game's. It answers
// runApp's status when that is not 0: `GFX_EXIT_NO_ADAPTER` when no GPU
// adapter answers, which the check reads as a skip.
import { report, runs, status } from "./shadow-scene"
import { argv } from "nish:process"

/** Runs the frames argv asks for and prints the counts and the grid. */
export const main = (): i32 => {
  const args = argv
  const window: string = toI32(args.length) > 1 ? args[1] : "0"
  const long = toI32(args.length) > 2 && args[2] === "--long"
  runs(window === "2" ? 2 : window === "1" ? 1 : 0)
  const text = report(long ? 600 : 3)
  if (status() !== 0) {
    return status()
  }
  console.log(text)
  return 0
}
