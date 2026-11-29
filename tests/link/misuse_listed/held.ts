// The listed module: under `--allow-panics` only `held.ts` is held to no
// panic, so `--deny-misuse` refuses this `misuse` (NL2457) and no other.
import { misuse } from "nish:panic";

export const pickHeld = (mode: i32): i32 => {
  if (mode === 0) return 10;
  misuse("pickHeld: mode is 0");
};
