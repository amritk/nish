// The native leg of tests/gfx/passes-write.ts: it prints `report` for 4
// frames, or 600 with `--long`, for tests/gfx/checks/write.js to compare. A page
// module may not print or read argv, so this entry is apart from the
// game's. It answers runApp's status when that is not 0:
// `GFX_EXIT_NO_ADAPTER` when no GPU adapter answers, which the check reads
// as a skip.
import { report, status } from "./passes-write"
import { argv } from "nish:process"

/** Runs 4 frames, or 600 with `--long`, and prints the counts, the creation counts and the grid. */
export const main = (): i32 => {
  const args = argv
  const frames: i32 = toI32(args.length) > 1 && args[1] === "--long" ? toI32(600) : toI32(4)
  const text = report(frames)
  if (status() !== 0) {
    return status()
  }
  console.log(text)
  return 0
}
