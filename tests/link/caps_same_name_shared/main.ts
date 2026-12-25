// `pkg_http` uses one function of a module that is in no package, and the root
// another, which dials. `pkg_http` is charged only for the one it names.
import { size } from "pkg_http";
import { dial } from "./packages/shared/src/index";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? dial(size(1)) : 0);
