// `pkg_app` imports `pkg_http` by name and finds the one nested in it. The
// root's grant is for the `pkg_http` beside it, so the nested one is refused.
import { fetchPage } from "pkg_app";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchPage(1) : 0);
