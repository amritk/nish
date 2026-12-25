// The package the root resolves keeps the lockfile row of the plain name when a
// second package has the name too.
import { fetchPage } from "pkg_app";
import { fetchText } from "pkg_http";

export const main = (): i32 => (fetchPage(1) + fetchText(1) === 2 ? 0 : 1);
