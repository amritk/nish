// The lockfile's `pkg_http` row is for the package the root resolves, so the
// nested one is refused what that row records (NL2577).
import { fetchPage } from "pkg_app";
import { fetchText } from "pkg_http";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchPage(1) + fetchText(1) : 0);
