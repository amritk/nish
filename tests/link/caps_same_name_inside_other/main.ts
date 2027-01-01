// `pkg_app` loads a file inside `pkg_http` by a relative import, and `pkg_http`
// hands the same file's function out. The file is `pkg_http`'s own (NL2576).
import { size } from "pkg_app";
import { dialer } from "pkg_http";

const open = (port: i32): i32 => {
  const f = dialer();
  return f(port);
};

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? open(size(1)) : 0);
