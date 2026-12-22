// --deny-panics refuses `readCBytes(p, n)` of an `i32` nothing proves
// non-negative, and names the guard that would.
import { readCBytes } from "nish:unsafe";

declare function bytesPtr(): CPtr

export const take = (n: i32): i32 => readCBytes(bytesPtr(), n).length;
