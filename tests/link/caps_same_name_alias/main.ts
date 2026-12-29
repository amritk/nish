// `http` and `pkg_app`'s own `pkg_http` are links to one directory. The root
// grants it by the name it resolves, and the grant covers it under either.
import { fetchPage } from "pkg_app";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchPage(1) : 0);
