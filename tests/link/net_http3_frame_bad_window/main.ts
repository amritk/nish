// A frame header, a SETTINGS payload and an ID payload are each read from a
// window `(buf, off, len)` the program chose, so a window that does not lie
// inside its buffer is the program's mistake, answered without a read and
// without the panic `h3CheckWindow` gave it: `h3ReadFrameHeader` answers -1,
// distinct from 0 for a header cut off; `h3ReadSettings` answers
// H3_INTERNAL_ERROR with the settings reset; and `h3ReadIdPayload` answers -1
// (its H3_FRAME_NONE). Without their guards the first two answer otherwise (0,
// a header cut off; a failure other than H3_INTERNAL_ERROR). The varint reader
// under `h3ReadIdPayload` refuses such a window too, so for it this pins the
// answer, and with `h3CheckWindow` back in any of the three this does not compile.
import {
  Http3FrameHeader,
  Http3Settings,
  H3_INTERNAL_ERROR,
  h3ReadFrameHeader,
  h3ReadIdPayload,
  h3ReadSettings,
} from "nish/net/http3-frame";

export const main = (): i32 => {
  const h = new Http3FrameHeader();
  const bytes: u8[] = [7, 1, 4];
  const one: i32 = 1;
  const three: i32 = 3;
  console.log(`a window of 3 bytes: ${h3ReadFrameHeader(h, bytes, 0, 3)} ${h.type}`);
  console.log(`a window past the end: ${h3ReadFrameHeader(h, bytes, one, three)}`);
  console.log(`the same window again, inside: ${h3ReadFrameHeader(h, bytes, 0, three)} ${h.type}`);

  // MAX_FIELD_SECTION_SIZE (0x06) of 16,384, its value the four-byte varint 0x80004000.
  const s = new Http3Settings();
  const settings: u8[] = [0x06, 0x80, 0x00, 0x40, 0x00];
  const five: i32 = 5;
  const six: i32 = 6;
  console.log(`settings, a window of 5 bytes: ${h3ReadSettings(s, settings, 0, five)} ${s.maxFieldSectionSize}`);
  const bad: i64 = h3ReadSettings(s, settings, 0, six);
  console.log(`settings, a window past the end: ${bad === H3_INTERNAL_ERROR} ${s.maxFieldSectionSize} ${s.seen}`);
  console.log(`settings, the same window again, inside: ${h3ReadSettings(s, settings, 0, five)} ${s.maxFieldSectionSize}`);

  // 0x40 opens a two-byte varint, so a window of 2 over one byte reads past it.
  const id: u8[] = [0x40, 0x07];
  const two: i32 = 2;
  console.log(`an ID, a window of 2 bytes: ${h3ReadIdPayload(id, 0, two)}`);
  const cut: u8[] = [0x40];
  console.log(`an ID, a window past the end: ${h3ReadIdPayload(cut, 0, two)}`);
  console.log(`an ID, the same window again, inside: ${h3ReadIdPayload(id, 0, two)}`);
  return 0;
};
