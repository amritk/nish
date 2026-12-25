// One file, reached under two packages that each link a library. Each needs its
// own grant (NL3061), whichever import is first.
import { two } from "./node_modules/pkg_b/src/index";
import { one } from "./node_modules/pkg_a/src/index";

export const main = (): i32 => (one(two(0)) === 3 ? 0 : 1);
