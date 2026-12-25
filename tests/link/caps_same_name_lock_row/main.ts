// A second package of a name has a lockfile row of its own, keyed by its
// directory, and the program compiles under it.
import { fetchPage } from "pkg_app";
import { fetchText } from "pkg_http";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchPage(1) + fetchText(1) : 0);
