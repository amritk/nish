// A writer writes no frame its reader must refuse. What only a program can get
// wrong — DATA on stream 0, which no peer may accept (RFC 9113 §6.1), a window
// outside its source, a field outside its range — answers -1 with the buffer
// as it was. Each call below differs from the good one of its writer in the
// argument its line names.
import {
  H2_FRAME_DATA,
  http2WriteContinuation,
  http2WriteData,
  http2WriteGoaway,
  http2WriteHeader,
  http2WriteHeaders,
  http2WritePing,
  http2WritePriority,
  http2WritePushPromise,
  http2WriteRstStream,
  http2WriteSettings,
  http2WriteWindowUpdate,
} from "nish/net/http2-frame";

const FILL: i32 = 170;

/** Prints what a call answered and whether it touched `out`, then refills it. */
const show = (what: string, answer: i32, out: u8[]): void => {
  let touched: i32 = 0;
  for (let k: i32 = 0; k < out.length; k++) {
    if (toI32(out[k]) !== FILL) {
      touched += 1;
    }
  }
  console.log(`${what}: ${answer}, ${touched === 0 ? "nothing written" : "written"}`);
  out.fill(toU8(FILL), 0, toI32(out.length));
};

export const main = (): i32 => {
  const last: i32 = 2147483647;
  const zero = toI64(0);
  const pastU32: i64 = 4294967296;
  const out: u8[] = new Array<u8>(400);
  out.fill(toU8(FILL), 0, 400);
  const src: u8[] = [1, 2, 3, 4, 5, 6, 7, 8];

  show("header", http2WriteHeader(out, 0, 4, H2_FRAME_DATA, 0, 1), out);
  show("header at -1", http2WriteHeader(out, -1, 4, H2_FRAME_DATA, 0, 1), out);
  show("header at the last i32", http2WriteHeader(out, last, 4, H2_FRAME_DATA, 0, 1), out);
  show("header of -1 bytes", http2WriteHeader(out, 0, -1, H2_FRAME_DATA, 0, 1), out);
  show("header on stream -1", http2WriteHeader(out, 0, 4, H2_FRAME_DATA, 0, -1), out);

  show("DATA", http2WriteData(out, 0, 1, src, 0, 8, 1, 255), out);
  show("DATA on stream 0", http2WriteData(out, 0, 0, src, 0, 8, 1, 255), out);
  show("DATA padded by 256", http2WriteData(out, 0, 1, src, 0, 8, 1, 256), out);
  show("DATA from -1", http2WriteData(out, 0, 1, src, -1, 8, 1, -1), out);
  show("DATA past its source", http2WriteData(out, 0, 1, src, 1, 8, 1, -1), out);
  show("DATA of -1 bytes", http2WriteData(out, 0, 1, src, 0, -1, 1, -1), out);

  show("HEADERS", http2WriteHeaders(out, 0, 1, src, 0, 8, 4, -1), out);
  show("HEADERS on stream 0", http2WriteHeaders(out, 0, 0, src, 0, 8, 4, -1), out);
  show("CONTINUATION", http2WriteContinuation(out, 0, 1, src, 0, 8, 4), out);
  show("CONTINUATION on stream 0", http2WriteContinuation(out, 0, 0, src, 0, 8, 4), out);

  show("PRIORITY", http2WritePriority(out, 0, 3, 1, true, 256), out);
  show("PRIORITY on stream 0", http2WritePriority(out, 0, 0, 1, true, 256), out);
  show("PRIORITY on itself", http2WritePriority(out, 0, 3, 3, true, 256), out);
  show("PRIORITY on stream -1", http2WritePriority(out, 0, 3, -1, true, 256), out);
  show("PRIORITY of weight 0", http2WritePriority(out, 0, 3, 1, true, 0), out);
  show("PRIORITY of weight 257", http2WritePriority(out, 0, 3, 1, true, 257), out);

  show("RST_STREAM", http2WriteRstStream(out, 0, 1, zero), out);
  show("RST_STREAM on stream 0", http2WriteRstStream(out, 0, 0, zero), out);

  // INITIAL_WINDOW_SIZE is 4 and MAX_FRAME_SIZE 5.
  show("SETTINGS", http2WriteSettings(out, 0, [4, 5], [toI64(65535), toI64(16384)]), out);
  show("SETTINGS short of a value", http2WriteSettings(out, 0, [4, 5], [toI64(65535)]), out);
  show("SETTINGS short of an identifier", http2WriteSettings(out, 0, [4], [toI64(65535), toI64(16384)]), out);
  show("SETTINGS of a refused value", http2WriteSettings(out, 0, [4, 5], [toI64(65535), toI64(1024)]), out);
  show("SETTINGS of identifier 65536", http2WriteSettings(out, 0, [65536], [zero]), out);
  show("SETTINGS of identifier -1", http2WriteSettings(out, 0, [-1], [zero]), out);
  show("SETTINGS of value -1", http2WriteSettings(out, 0, [1], [toI64(-1)]), out);
  show("SETTINGS of value 2^32", http2WriteSettings(out, 0, [1], [pastU32]), out);

  show("PUSH_PROMISE", http2WritePushPromise(out, 0, 1, 2, src, 0, 8, 4, -1), out);
  show("PUSH_PROMISE on stream 0", http2WritePushPromise(out, 0, 0, 2, src, 0, 8, 4, -1), out);
  show("PUSH_PROMISE of stream 0", http2WritePushPromise(out, 0, 1, 0, src, 0, 8, 4, -1), out);
  show("PUSH_PROMISE of stream -1", http2WritePushPromise(out, 0, 1, -1, src, 0, 8, 4, -1), out);

  show("PING", http2WritePing(out, 0, src, 0, false), out);
  show("PING past its source", http2WritePing(out, 0, src, 1, false), out);
  show("PING from -1", http2WritePing(out, 0, src, -1, false), out);

  show("GOAWAY", http2WriteGoaway(out, 0, 0, zero, src, 0, 8), out);
  show("GOAWAY of stream -1", http2WriteGoaway(out, 0, -1, zero, src, 0, 8), out);
  show("GOAWAY past its source", http2WriteGoaway(out, 0, 0, zero, src, 1, 8), out);
  show("GOAWAY of -1 bytes", http2WriteGoaway(out, 0, 0, zero, src, 0, -1), out);

  show("WINDOW_UPDATE", http2WriteWindowUpdate(out, 0, 0, 1), out);
  show("WINDOW_UPDATE by 0", http2WriteWindowUpdate(out, 0, 0, 0), out);

  // The 24-bit length: one byte past it, with room for the frame.
  const wide: u8[] = new Array<u8>(16777300);
  const long: u8[] = new Array<u8>(16777216);
  wide.fill(toU8(FILL), 0, toI32(wide.length));
  show("DATA of 2^24 bytes", http2WriteData(wide, 0, 1, long, 0, 16777216, 0, -1), wide);
  show("GOAWAY of 2^24 - 1 debug bytes", http2WriteGoaway(wide, 0, 0, zero, long, 0, 16777215), wide);
  show("DATA of 2^24 - 1 bytes", http2WriteData(wide, 0, 1, long, 0, 16777215, 0, -1), wide);
  return 0;
};
