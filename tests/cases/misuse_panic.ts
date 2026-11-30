// `misuse` from `nish:panic` lowers exactly like `panic`: the message and a
// newline on stderr, then exit 1, with the same IR. `pick` takes a mode its
// callers fix in their own code, so the call is a `misuse` site the default
// no-panic rule allows (`misuse_panic.panics` lists it `allowed`).
// `misuse_panic.c` runs `wrong` in a child and prints its message and exit
// status.
import { misuse } from "nish:panic";

const pick = (mode: i32): i32 => {
  if (mode === 0) return 10;
  if (mode === 1) return 20;
  misuse("pick: mode is 0 or 1");
};

export const test = (): i32 => pick(0) + pick(1);

export const wrong = (): i32 => pick(2);
