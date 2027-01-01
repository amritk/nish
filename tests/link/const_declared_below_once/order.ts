// `FIRST` folds `SECOND` before `EARLIEST` is reached, so the first reader of
// `LAST` to fold is not the first in the file. The error names `EARLIEST`:
// above that line is as far up as `LAST` has to go. The import gives `LAST` a
// second name in its own module, which is no second error.
import { LAST as AGAIN } from "./order"
export const FIRST: i32 = SECOND
export const EARLIEST: i32 = AGAIN
const SECOND: i32 = LAST + 1
export const LAST: i32 = 7

// No order fixes a cycle, so it is reported as one and not as a late read.
const CHICKEN: i32 = EGG
const EGG: i32 = CHICKEN
