// A block is a window `(buf, off, len)` the program chose, so a window that
// does not lie inside its buffer is the program's mistake: `decode` answers
// HPACK_ERR_WINDOW (-10), reads nothing, and leaves the decoder as it was, so
// the next block decodes normally.
import { HpackDecoder } from "nish/net/hpack";

export const main = (): i32 => {
  const dec = new HpackDecoder(4096, 65536);
  const block: u8[] = [130, 132];
  const zero: i32 = 0;
  const three: i32 = 3;
  console.log(`a window of 2 bytes: ${dec.decode(block, 0, 2)}`);
  console.log(`a window of 3 bytes: ${dec.decode(block, zero, three)}`);
  console.log(`the 2 bytes again: ${dec.decode(block, 0, 2)}, ${dec.names.length} fields`);
  return 0;
};
