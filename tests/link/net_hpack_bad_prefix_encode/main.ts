// A §5.1 prefix is 1 to 8 bits and an HPACK integer is never negative. Both are
// the program's choice, so `hpackEncodeInteger` answers false for anything else
// and appends nothing.
import { hpackEncodeInteger } from "nish/net/hpack";

export const main = (): i32 => {
  // Read from an array, so the compiler does not know the value when it builds the call.
  const hidden: i32[] = [9, 0, -1];
  const out: u8[] = [];
  const good = hpackEncodeInteger(out, 0, 8, 5);
  console.log(`an 8-bit prefix: ${good}, ${toI32(out.length)} byte`);
  const wide = hpackEncodeInteger(out, 0, hidden[0], 5);
  console.log(`a 9-bit prefix: ${wide}, ${toI32(out.length)} byte`);
  const none = hpackEncodeInteger(out, 0, hidden[1], 5);
  console.log(`a 0-bit prefix: ${none}, ${toI32(out.length)} byte`);
  const negative = hpackEncodeInteger(out, 0, 8, hidden[2]);
  console.log(`a value of -1: ${negative}, ${toI32(out.length)} byte`);
  return 0;
};
