// The native leg of tests/gfx/shapes.ts: it prints `report` for 3 frames, for
// tests/gfx/checks/shapes.js to compare. `--long` draws 600 frames, and
// `--flip <n>` winds triangle `n` of every shape the other way, or every triangle
// when `n` is -2. A page module
// may not print or read argv, so this entry is apart from the game's. It
// answers runApp's status when that is not 0: `GFX_EXIT_NO_ADAPTER` when no
// GPU adapter answers, which the check reads as a skip.
import { report, status } from "./shapes"
import { argv } from "nish:process"

/** Runs 3 frames, or 600 with `--long`, and prints the counts, the holes and the grid. */
export const main = (): i32 => {
  const args = argv
  const asked = toI32(args.length) > 1 ? args[1] : ""
  const frames: i32 = asked === "--long" ? toI32(600) : toI32(3)
  const flipped: i32 = asked === "--flip" && toI32(args.length) > 2 ? parseInt(args[2]) : toI32(-1)
  const text = report(frames, flipped)
  if (status() !== 0) {
    return status()
  }
  console.log(text)
  return 0
}
