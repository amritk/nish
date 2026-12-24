// NL3028 between two private classes: `nl3_residual/util.ts` and
// `nl3_residual_util.ts` each keep a `Node`, and both paths qualify it to one
// symbol, so the message names the symbol (WP57 S3d).
import { fromNested } from "./nl3_residual/util";
import { fromFlat } from "./nl3_residual_util";

export const main = (): i32 => fromNested() + fromFlat();
