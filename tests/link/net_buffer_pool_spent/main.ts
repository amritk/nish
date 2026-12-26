// What each borrower of a `std/net` pool does when the pool has no buffer
// left to lend. The checks are in checks.ts.
import { spentChecks } from "./checks";

export const main = (): i32 => spentChecks();
