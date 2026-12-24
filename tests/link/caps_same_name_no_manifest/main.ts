// The root's grant covers its own `node_modules/pkg_http`, which has no
// `package.json`.
import { fetchText } from "./node_modules/pkg_http/src/index";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchText(1) : 0);
