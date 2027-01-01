// `generic_class_clash` after a package: `p` loads first and body-instantiates
// its own `Box<i32>`, then `x.ts` and `y.ts` each declare a private `Box<T>`
// and do the same. WP57 S3d qualifies all three.
import { p } from "./node_modules/p/index";
import { fx } from "./x";
import { fy } from "./y";

export const main = (): i32 => p() + fx() + fy();
