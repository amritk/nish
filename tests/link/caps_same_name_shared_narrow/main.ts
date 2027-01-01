// The root grants `pkg_http` one address, and the module that names another is
// in no package. What `pkg_http` uses of it is held to the grant (NL2594).
import { fetchText } from "pkg_http";
import { pick } from "./packages/shared/src/index";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchText(pick(1)) : 0);
