// WP51 #3361: a function reference passed to `go` arrives in go's one
// instance per reference set as the set's tag, and `go` hands it on to
// `parallelMap`, which runs its function on other threads and takes only a
// top-level function or an arrow named at the call. Passed straight to
// `parallelMap` (`reject_fnarg_ref_parallel`) it is refused the same way.
import { parallelMap } from "nish/threads";
type F = (x: i32) => i32;
const double = (x: i32): i32 => x * 2;
const go = (f: (x: i32) => i32, xs: i32[]): i32 => parallelMap(xs, f).length;
export const main = (): i32 => {
  const h: F = double;
  return go(h, [1, 2]);
};
