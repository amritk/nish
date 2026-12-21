// `indexOfByte` keeps no unproven panic site: each lane-wise load in
// `std/bytes.ts` sits behind a length test `src/analysis/bounds.ts` proves, and every
// index and sum in it is bounded, so this caller builds with `--deny-panics`
// (`args`) and needs no opt-out. It searches a line of NDJSON for its newline
// and its commas, through both the lane loop and the scalar tail.
import { indexOfByte } from "nish/bytes";

export const main = (): i32 => {
  // `{"a":1,"b":2,"c":[3,4]}` and a newline, 25 bytes: one block of sixteen
  // and a tail of nine.
  const line: u8[] = [123, 34, 97, 34, 58, 49, 44, 34, 98, 34, 58, 50, 44, 34, 99, 34, 58, 91, 51, 44, 52, 93, 125, 10, 0];
  const newline: u8 = toU8(10);
  const comma: u8 = toU8(44);
  console.log(indexOfByte(line, newline, 0, toI32(line.length)));
  console.log(indexOfByte(line, comma, 0, toI32(line.length)));
  console.log(indexOfByte(line, comma, 7, toI32(line.length)));
  console.log(indexOfByte(line, comma, 13, toI32(line.length)));
  console.log(indexOfByte(line, comma, 20, toI32(line.length)));
  console.log(indexOfByte(line, newline, 0, 23));
  return 0;
};
