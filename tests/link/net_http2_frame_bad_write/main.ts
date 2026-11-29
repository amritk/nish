// A writer refuses to write a frame its reader must refuse, and the frames
// only a program can get wrong — DATA on stream 0, which no peer may accept
// (RFC 9113 §6.1) — are the program's mistake, so it panics. A constant
// stream 0 breaks `http2WriteData`'s contract at compile time, so the call is
// refused with NL2828 (docs/LANGUAGE.md, "Contracts a call must meet").
import { http2WriteData } from "nish/net/http2-frame";

export const main = (): i32 => {
  const out: u8[] = new Array<u8>(32);
  const body: u8[] = [104, 105];
  console.log(`DATA on stream 1 ends at ${http2WriteData(out, 0, 1, body, 0, 2, 1, -1)}`);
  console.log(`unreachable: ${http2WriteData(out, 0, 0, body, 0, 2, 1, -1)}`);
  return 0;
};
