// The root grants `net` to `pkg_http`, which is the one it resolves. `pkg_app`
// loads another package of that name by a relative import, and that one is
// refused (NL2576), naming both directories.
import { fetchPage } from "pkg_app";
import { fetchText } from "pkg_http";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchPage(1) + fetchText(1) : 0);
