// The root grants `net` to `pkg_http`, a link to a workspace package whose
// source file is itself a link out of it: the file is still that package's.
import { fetchText } from "pkg_http";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchText(1) : 0);
