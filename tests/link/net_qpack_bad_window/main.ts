// A field section is a window `(buf, off, len)` the program chose, so a window
// that does not lie inside its buffer is the program's mistake: `decode`
// answers QPACK_BAD_WINDOW (-2), reads nothing, and the answer does not stick.
import { QpackDecoder } from "nish/net/qpack";

export const main = (): i32 => {
  const limit: i32 = 4096;
  const dec = new QpackDecoder(limit);
  const section: u8[] = [0, 0];
  const start: i32 = 0;
  const whole: i32 = 2;
  const past: i32 = 3;
  console.log(`a window of 2 bytes: ${dec.decode(section, start, whole)}`);
  console.log(`a window of 3 bytes: ${dec.decode(section, start, past)}`);
  console.log(`the 2 bytes again: ${dec.decode(section, start, whole)}`);
  return 0;
};
