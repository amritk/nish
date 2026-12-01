// A frame header is read from a window `(buf, off, len)` the program chose, so
// a window that does not lie inside its buffer is the program's mistake: it
// answers -1, distinct from 0 for a header cut off, and reads nothing.
import { Http3FrameHeader, h3ReadFrameHeader } from "nish/net/http3-frame";

export const main = (): i32 => {
  const h = new Http3FrameHeader();
  const bytes: u8[] = [7, 1, 4];
  const one: i32 = 1;
  const three: i32 = 3;
  console.log(`a window of 3 bytes: ${h3ReadFrameHeader(h, bytes, 0, 3)} ${h.type}`);
  console.log(`a window past the end: ${h3ReadFrameHeader(h, bytes, one, three)}`);
  console.log(`the same window again, inside: ${h3ReadFrameHeader(h, bytes, 0, three)} ${h.type}`);
  return 0;
};
