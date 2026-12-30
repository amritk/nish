// The native leg of tests/gfx/noise.ts: it prints `report` for 5 frames, for
// tests/gfx/checks/noise.js to read. A page module may not print, so this
// entry is apart from the game's. It answers runApp's status when that is not
// 0: `GFX_EXIT_NO_ADAPTER` when no GPU adapter answers, which the check reads
// as a skip.
import { report, status } from "./noise"

/** Runs 5 frames and prints the program's answers and the shader's. */
export const main = (): i32 => {
  const text = report(5)
  if (status() !== 0) {
    return status()
  }
  console.log(text)
  return 0
}
