// An unlisted module: the same `misuse` here is outside the scope
// `--allow-panics` narrows to, so `--deny-misuse` leaves it alone.
import { misuse } from "nish:panic";

export const pickFree = (mode: i32): i32 => {
  if (mode === 0) return 20;
  misuse("pickFree: mode is 0");
};
