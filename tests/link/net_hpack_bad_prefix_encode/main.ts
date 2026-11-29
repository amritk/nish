// A §5.1 prefix is 1 to 8 bits, and the program picks it, so `hpackEncodeInteger`
// panics on any other width, and on a negative value. A constant `9` breaks
// that contract at compile time, so the call is refused with NL2828
// (docs/LANGUAGE.md, "Contracts a call must meet").
import { hpackEncodeInteger } from "nish/net/hpack";

export const main = (): i32 => {
  const out: u8[] = [];
  hpackEncodeInteger(out, 0, 8, 5);
  console.log(`an 8-bit prefix: ${toI32(out.length)} byte`);
  hpackEncodeInteger(out, 0, 9, 5);
  console.log(`unreachable: ${toI32(out.length)} bytes`);
  return 0;
};
