// WP99 S3: under `--deny ffi` a `readCBytes` is refused through the
// `declare function` its `CPtr` came from, the only place a program gets one.
import { readCBytes } from "nish:unsafe";

declare function here(): CPtr;

export const main = (): i32 => readCBytes(here(), 4).length;
