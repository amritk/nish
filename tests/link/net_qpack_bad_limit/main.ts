// A negative field-section limit is taken as 0, the smallest limit there is:
// the constructor does not panic, and the decoder holds a limit of 0 bytes,
// under which only a section with no fields fits.
import { QpackDecoder } from "nish/net/qpack";

export const main = (): i32 => {
  const zero: i32 = 0;
  const empty = new QpackDecoder(zero);
  console.log(`a limit of ${empty.maxFieldSectionSize} bytes`);
  const negative: i32 = -1;
  const bad = new QpackDecoder(negative);
  console.log(`a limit of ${bad.maxFieldSectionSize} bytes from -1`);
  return 0;
};
