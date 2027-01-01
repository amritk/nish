// `http` is a link to `pkg_http`, which the root resolves too, so one directory
// has two grants. The one under the name the program imports is the one used.
import { fetchText } from "http";

// Never dials: the program has no arguments, so the exit code is 0.
export const main = (): i32 => (process.argv.length > 99 ? fetchText(1) : 0);
