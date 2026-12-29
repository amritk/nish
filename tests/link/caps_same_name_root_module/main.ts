// The root's own module dials, and the linked `pkg_http` does not.
import { portOf } from "pkg_http";
import { fetchText } from "./dial";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchText(portOf(1)) : 0);
