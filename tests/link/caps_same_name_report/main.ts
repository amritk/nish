// Two packages of one name, one granted `net` and one that reaches nothing: the
// program compiles, and the report has a row for each.
import { fetchPage } from "pkg_app";
import { fetchText } from "pkg_http";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchPage(1) + fetchText(1) : 0);
