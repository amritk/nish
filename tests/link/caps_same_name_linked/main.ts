// The root grants `net` to `pkg_http`, a link to a workspace package, and
// `pkg_app` loads it by its real directory: one package, and the grant is its.
import { fetchPage } from "pkg_app";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchPage(1) : 0);
