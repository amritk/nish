// The root has a `pkg_http` installed that the program never loads. The nested
// one is the only package of the name, so the plain row is its own.
import { fetchPage } from "pkg_app";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchPage(1) : 0);
