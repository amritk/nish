// `hpackDecodeInteger` refuses a prefix outside 1 to 8 bits as
// `hpackEncodeInteger` does: the width is the program's, not the peer's, so the
// answer is HPACK_ERR_ARGUMENT (-11), and the cursor has not moved.
import { HpackCursor, hpackDecodeInteger } from "nish/net/hpack";

export const main = (): i32 => {
  // Read from an array, so the compiler does not know the value when it builds the call.
  const hidden: i32[] = [0, 9];
  const block: u8[] = [0, 1];
  const c = new HpackCursor(block, 0, 2);
  console.log(`a 1-bit prefix: ${hpackDecodeInteger(c, 1)}`);
  console.log(`a 0-bit prefix: ${hpackDecodeInteger(c, hidden[0])}`);
  console.log(`a 9-bit prefix: ${hpackDecodeInteger(c, hidden[1])}`);
  console.log(`the next byte: ${hpackDecodeInteger(c, 8)}`);
  return 0;
};
