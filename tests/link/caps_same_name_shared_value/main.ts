// `pkg_http` hands out a function of a module that is in no package and never
// calls it. Naming it is what charges the package (NL2576).
import { dialer } from "pkg_http";
import { pick } from "./packages/shared/src/index";

const open = (port: i32): i32 => {
  const f = dialer();
  return f(port);
};

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? open(pick(1)) : 0);
