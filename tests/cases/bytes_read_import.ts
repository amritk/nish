// WP34 N2: `readBytesSync` is exported by `nish:fs` beside the other file
// reads, and the import renames the builtin rather than adding one.
import { readBytesSync as bytesOf } from "nish:fs";

export const test = (): number => {
  const read = bytesOf("tests/cases/bytes_read.bin");
  if (read.isErr()) {
    return -1;
  }
  const bytes = read.value;
  return toI32(bytes[3]) + toI32(bytes[4]);
};
