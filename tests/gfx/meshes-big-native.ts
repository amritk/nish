// The native leg of tests/gfx/meshes-big.ts: it prints `report` for
// tests/gfx/checks/meshes.js to compare. A page module may not print, so this
// entry is apart from the scene's. It answers runApp's status when that is
// not 0: `GFX_EXIT_NO_ADAPTER` when no GPU adapter answers, which the check
// reads as a skip.
import { report, status } from "./meshes-big"

/** Runs 3 frames and prints the counts and the grid. */
export const main = (): i32 => {
  const text = report()
  if (status() !== 0) {
    return status()
  }
  console.log(text)
  return 0
}
