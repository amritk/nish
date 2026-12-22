// --deny-panics drops the `readCBytes` count check only for a constant that is
// not negative: a negative one is still checked, and so refused.
import { readCBytes } from "nish:unsafe";

declare function bytesPtr(): CPtr

const M: i32 = -1;

export const take = (): i32 => readCBytes(bytesPtr(), M).length;
