// The root grants `net` to a name it resolves to no package itself, so the
// grant covers nothing, the nested `pkg_http` included.
import { fetchPage } from "pkg_app";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchPage(1) : 0);
