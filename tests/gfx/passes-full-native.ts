// The native leg of tests/gfx/passes-full.ts: it prints `report` for 4
// frames, for tests/gfx/checks/passes.js to read. A page module may not
// print, so this entry is apart from the game's. It answers runApp's status
// when that is not 0: `GFX_EXIT_NO_ADAPTER` when no GPU adapter answers,
// which the check reads as a skip.
import { report, status } from "./passes-full"

/** Runs 4 frames and prints the counts and the last frame's colour. */
export const main = (): i32 => {
  const text = report(4)
  if (status() !== 0) {
    return status()
  }
  console.log(text)
  return 0
}
