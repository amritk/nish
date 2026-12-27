// The native leg of tests/gfx/bloom.ts, for tests/gfx/checks/bloom.js. With
// no argument it draws the case a page draws; with `CASE_NUMBERS` of them it
// draws the case they are, in the order tests/gfx/bloom.ts names them. It
// prints `counts`, `created`, and every pixel's 16-bit number, one a line. It
// answers runApp's status when that is not 0: `GFX_EXIT_NO_ADAPTER` when no
// GPU adapter answers, which the check reads as a skip.
import { argv } from "nish:process"
import { CASE, CASE_NUMBERS, counts, created, report, startCase, status } from "./bloom"

/** Draws one case and prints it. */
export const main = (): i32 => {
  const args = argv
  startCase()
  if (toI32(args.length) > CASE_NUMBERS) {
    for (let i: i32 = 0; i < CASE_NUMBERS && i + 1 < toI32(args.length); i++) {
      CASE[i] = parseFloat(args[i + 1])
    }
  }
  const pixels: u8[] = report()
  if (status() !== 0) {
    return status()
  }
  console.log(counts())
  console.log(created())
  for (let at: i32 = 0; at < toI32(pixels.length) - 3; at += 4) {
    console.log(toI32(pixels[at]) * 256 + toI32(pixels[at + 1]))
  }
  return 0
}
