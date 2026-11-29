// `--deny-misuse` (misuse_denied.args, beside `--deny-panics`) refuses a
// `misuse` call as it would a `panic`: the site is no longer allowed, so the
// default no-panic rule gives NL2457 at the call.
import { misuse } from "nish:panic";

export const pick = (mode: i32): i32 => {
  if (mode === 0) return 10;
  misuse("pick: mode is 0");
};
