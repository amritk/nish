// WP99 S3: under `--deny ffi` a `writeCBytes` is refused through the
// `declare function` its `CPtr` came from, the only place a program gets one.
import { writeCBytes } from "nish:unsafe";

declare function here(): CPtr;

export const main = (): i32 => {
  writeCBytes(here(), [1, 2]);
  return 0;
};
