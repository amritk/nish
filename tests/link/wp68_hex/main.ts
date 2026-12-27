// `nish/atoms/hex` beside the comparison chain its callers each carried before
// it, kept here as it stood in `std/net/http1-codec.ts` (every other copy gave
// the same answers in another order or spelling): every byte, every UTF-16
// code unit a string can hold, and the codes outside both that a caller's
// "no byte here" answer can be.
import { hexCodeValue, hexValue } from "nish/atoms/hex";
import { http1HexValue } from "nish/net/http1-codec";
import { Suite } from "nish/testing";

const chain = (c: i32): i32 => {
  if (c >= 48 && c <= 57) {
    return c - 48;
  }
  if (c >= 97 && c <= 102) {
    return c - 87;
  }
  if (c >= 65 && c <= 70) {
    return c - 55;
  }
  return -1;
};

/** The answer of a search that found no code: one past the last it tried. */
const NONE: i32 = 65536;

export const main = (): i32 => {
  const t = new Suite("wp68 hex");

  let byteWrong: i32 = NONE;
  let codeWrong: i32 = NONE;
  let exportedWrong: i32 = NONE;
  for (let c: i32 = -256; c < 65536; c++) {
    const want: i32 = chain(c);
    if (c >= 0 && c < 256 && hexValue(toU8(c)) !== want) {
      byteWrong = c;
    }
    if (hexCodeValue(c) !== want) {
      codeWrong = c;
    }
    if (http1HexValue(c) !== want) {
      exportedWrong = c;
    }
  }
  t.eqI32("no byte hexValue answers otherwise than the chain", byteWrong, NONE);
  t.eqI32("no code hexCodeValue answers otherwise than the chain", codeWrong, NONE);
  t.eqI32("no code http1HexValue answers otherwise than the chain", exportedWrong, NONE);

  // What the chain itself answers, so the comparison above is with a decoder.
  t.eqI32("0", hexValue(48), 0);
  t.eqI32("9", hexValue(57), 9);
  t.eqI32("A", hexValue(65), 10);
  t.eqI32("f", hexValue(102), 15);
  t.eqI32("g", hexValue(103), -1);
  // Beyond the loop's range: a digit's code but for a high bit, and the ends.
  t.eqI32("a code 65536 past a letter", hexCodeValue(65536 + 97), -1);
  t.eqI32("the greatest code", hexCodeValue(2147483647), -1);
  t.eqI32("the least code", hexCodeValue(-2147483648), -1);
  return t.done();
};
