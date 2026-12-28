// The native leg of tests/gfx/picture.ts: it prints `report` for 3 frames, for
// tests/gfx/checks/picture.js to compare. A page module may not print, so
// this entry is apart from the game's. It answers runApp's status when that
// is not 0: `GFX_EXIT_NO_ADAPTER` when no GPU adapter answers, which the
// check reads as a skip.
import { report, status } from "./picture"

/** Runs 3 frames and prints the counts and the grid. */
export const main = (): i32 => {
  const text = report(3)
  if (status() !== 0) {
    return status()
  }
  console.log(text)
  return 0
}
