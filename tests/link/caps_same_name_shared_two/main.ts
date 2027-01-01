// `pkg_app` is granted `net` and dials through a module that is in no package.
// `pkg_http` is granted nothing and uses the same module without dialling.
import { fetchPage } from "pkg_app";
import { size } from "pkg_http";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchPage(size(1)) : 0);
