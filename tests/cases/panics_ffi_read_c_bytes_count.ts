// WP99 S3: the count of `readCBytes(p, n)` is the new array's length, checked
// as `new Array`'s is, so a negative one is an `array-length` panic, exit 1.
// `counted` cannot prove `n` and keeps the check, `guarded` proves it with an
// `if` and has none, and a literal has no site at all. `writeCBytes` takes its
// count from the array, so `stored` has no site either.
import { readCBytes, writeCBytes } from "nish:unsafe";

declare function bytesPtr(): CPtr

export const counted = (n: i32): i32 => readCBytes(bytesPtr(), n).length;

export const guarded = (n: i32): i32 => {
  if (n < 0) {
    return -1;
  }
  return readCBytes(bytesPtr(), n).length;
};

export const literal = (): i32 => readCBytes(bytesPtr(), 4).length;

export const stored = (xs: readonly u8[]): i32 => {
  writeCBytes(bytesPtr(), xs);
  return xs.length;
};

export const run = (): i32 => stored([1, 2]);
