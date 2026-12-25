// The root calls a method of an instance `pkg_http` hands it. The method is in
// a module of `pkg_http`, a linked package, so it needs the root's grant (NL2576).
import { connect } from "pkg_http";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? connect(1).dial() : 0);
