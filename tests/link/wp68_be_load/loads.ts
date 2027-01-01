// `getU32BE` at values with the top bit set and clear, at an array's first and
// last offsets. `tests/run.js` runs this module under Node too ("wp68_be_load"):
// there `<<` gives a value with bit 31 set a sign, which the load's `>>> 0`
// takes back, so both runs print these lines.
import { getU32BE } from "nish/bytes";

/** Prints the big-endian u32 at every offset of an array whose bytes set and clear bit 31. */
export const loads = (): i32 => {
  const b: u8[] = [255, 1, 2, 3, 128, 0, 0, 0, 127, 255, 255, 255, 255, 255, 255];
  for (let i: i32 = 0; i <= toI32(b.length) - 4; i += 1) {
    console.log(`be ${i} ${getU32BE(b, i)}`);
  }
  return 0;
};
