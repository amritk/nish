// letters.ts was written for aarch64 Linux, where a plain C `char` is
// unsigned and next_letter takes a `u8`. An x86-64 Linux or Apple arm64 build
// is LP64 too, but its `char` is signed, so the build refuses the module
// rather than extend the argument the wrong way (WP99 S2).
import { FIRST_LETTER } from "./letters"

export const main = (): i32 => {
  return FIRST_LETTER
};
