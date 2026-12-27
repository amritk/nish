// `pkg_app` has `net` and `pkg_http` has not. The file `pkg_app` reaches through
// a link is inside `pkg_http`, so it is that package's and is refused (NL2576).
import { fetchPage } from "pkg_app";
import { nextPort } from "pkg_http";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchPage(nextPort(1)) : 0);
