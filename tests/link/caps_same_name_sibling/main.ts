// `pkg_http` loads a package beside it by a relative import. That is not the
// root package's code, so it is held to what `pkg_http` is granted (NL2576).
import { connect } from "pkg_http";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? connect(1).dial() : 0);
