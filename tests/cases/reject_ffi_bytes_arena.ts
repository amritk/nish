// WP99 S3: a `readCBytes` copy made inside a `using a = arena()` block is the
// block's allocation, as a `readCString` copy is (`reject_ffi_owned_string_arena`),
// so a local declared outside the block cannot keep it.
import { readCBytes } from "nish:unsafe";

declare function here(): CPtr;

export const main = (): i32 => {
  let kept: u8[] = [];
  {
    using a = arena();
    kept = readCBytes(here(), 4);
  }
  return kept.length;
};
