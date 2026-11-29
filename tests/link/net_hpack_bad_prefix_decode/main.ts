// `hpackDecodeInteger` refuses a prefix outside 1 to 8 bits as
// `hpackEncodeInteger` does, by panicking: the width is the program's, not
// the peer's. A constant `0` breaks that contract at compile time, so the
// call is refused with NL2828 (docs/LANGUAGE.md, "Contracts a call must
// meet").
import { HpackCursor, hpackDecodeInteger } from "nish/net/hpack";

export const main = (): i32 => {
  const block: u8[] = [0, 1];
  const c = new HpackCursor(block, 0, 2);
  console.log(`a 1-bit prefix: ${hpackDecodeInteger(c, 1)}`);
  console.log(`unreachable: ${hpackDecodeInteger(c, 0)}`);
  return 0;
};
