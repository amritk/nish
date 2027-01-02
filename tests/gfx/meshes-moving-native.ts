// The native leg of tests/gfx/meshes-moving.ts: it prints `report` for 2
// frames, or 100 with `--long`, then the GPU buffers the run made, for
// tests/gfx/checks/meshes.js to compare. A page module may not print or read
// argv, so this entry is apart from the scene's. It answers runApp's status
// when that is not 0: `GFX_EXIT_NO_ADAPTER` when no GPU adapter answers,
// which the check reads as a skip.
import { buffers, report, status } from "./meshes-moving"
import { argv } from "nish:process"

/** Runs the frames its argument asks for, and prints the counts, the grid and the buffers. */
export const main = (): i32 => {
  const args = argv
  const frames: i32 = toI32(args.length) > 1 && args[1] === "--long" ? toI32(100) : toI32(2)
  const text = report(frames)
  if (status() !== 0) {
    return status()
  }
  console.log(text)
  console.log(`buffers ${buffers()}`)
  return 0
}
