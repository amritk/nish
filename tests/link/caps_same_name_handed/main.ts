// The root calls a function of the shared module that `pkg_http` hands it. The
// grant holds `pkg_http` to one directory, and the read is the root's own.
import { measurer } from "pkg_http";
import { pick } from "./packages/shared/src/index";

const size = (path: string): i32 => {
  const f = measurer();
  return f(path);
};

// Never reads: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? size("own.txt") | pick(1) : 0);
