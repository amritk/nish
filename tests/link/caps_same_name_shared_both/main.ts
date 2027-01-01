// Two packages dial through one module that is in no package, and only
// `pkg_app` is granted `net`. The other is refused (NL2576).
import { fetchPage } from "pkg_app";
import { fetchText } from "pkg_http";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchPage(fetchText(1)) : 0);
