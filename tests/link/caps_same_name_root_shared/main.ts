// `pkg_http` loads a module of the root package by a relative import. The
// module is the root's own code, which needs no grant.
import { connect } from "pkg_http";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? connect(1).dial() : 0);
