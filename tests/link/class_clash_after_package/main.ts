// Two modules of the program's own package each keep a private class `Base`,
// and a package `pa` declared one before either of them. A class name was
// program-wide, so `a.ts` clashed with `pa` and `b.ts` with `a.ts`; WP57 S3d
// qualifies each by its module.
import { p } from "./node_modules/pa/index";
import { fa } from "./a";
import { fb } from "./b";

export const main = (): i32 => p() + fa() + fb();
