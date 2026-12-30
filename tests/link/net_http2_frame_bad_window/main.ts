// A frame is read from a window the program chose. One that does not lie
// inside its buffer is answered, never read past: `http2ReadHeader` says
// `false`, as for a header not whole yet, and `http2ParseFrame` a frame-size
// error, each with the frame as it was.
import { H2_FRAME_SIZE_ERROR, Http2Frame, http2ParseFrame, http2ReadHeader } from "nish/net/http2-frame";

export const main = (): i32 => {
  const frame = new Http2Frame();
  // HEADERS, 4 bytes, stream 1, and the first byte of its payload.
  const bytes: u8[] = [0, 0, 4, 1, 0, 0, 0, 0, 1, 130];
  const last: i32 = 2147483647;
  const offs: i32[] = [0, -1, 1, 11, last, 0];
  const lens: i32[] = [11, 9, 10, 0, last, -1];
  for (let k: i32 = 0; k < offs.length; k++) {
    console.log(`read [${offs[k]}, +${lens[k]}): ${http2ReadHeader(frame, bytes, offs[k], lens[k])} type ${frame.type} length ${frame.length}`);
  }
  console.log(`read [0, +9): ${http2ReadHeader(frame, bytes, 0, 9)} type ${frame.type} length ${frame.length}`);

  // The header says 4 bytes and one is there.
  const starts: i32[] = [0, -1, 2, last];
  for (let k: i32 = 0; k < starts.length; k++) {
    const error = http2ParseFrame(frame, bytes, starts[k], 16384);
    console.log(`parse at ${starts[k]}: frame-size error ${error === H2_FRAME_SIZE_ERROR}, content ${frame.contentStart} +${frame.contentLength}`);
  }
  for (let k: i32 = 0; k < 3; k++) {
    bytes.push(132);
  }
  console.log(`parse whole: ${http2ParseFrame(frame, bytes, 0, 16384)}, content ${frame.contentStart} +${frame.contentLength}`);
  return 0;
};
