// WP99 S3: `readCBytes` takes a `CPtr`, which is never null, and an `i32`
// count, so a `u64` length from C is narrowed where the program can see it.
// `writeCBytes` takes a `u8[]` and no count, and is a statement.
import { readCBytes, writeCBytes } from "nish:unsafe";

declare function getcwd(buf: CPtr | null, size: u64): CPtr | null;
declare function here(): CPtr;

export const main = (): i32 => {
  const p = getcwd(null, 0);
  const size: u64 = 4;
  const unnarrowed = readCBytes(p, 4);
  const wide = readCBytes(here(), size);
  const uncounted = readCBytes(here());
  writeCBytes(p, unnarrowed);
  writeCBytes(here(), "text");
  writeCBytes(here(), [1.5]);
  writeCBytes(here(), wide, 4);
  const answer = writeCBytes(here(), uncounted);
  return 0;
};
