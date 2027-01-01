// The rewrite WP103 S2 asks of a caller: before it a bounded wait answered a
// boolean, and `if (ready)` compiled. The answer is a `WaitOutcome` now, and the
// message names the comparison to write (NL2957).
import { readableWithin } from "nish:async"

export const main = async (): Promise<i32> => {
  const ready = await readableWithin(0, 5)
  if (ready) {
    console.log("ready")
  }
  return 0
};
