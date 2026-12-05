// `WsDecoder.feed` with a window outside its buffer is the program's mistake:
// it decodes nothing, fails the decoder, and `next` answers WS_ERROR with
// close code 1011 (an internal error) rather than decoding a short read.
import { WS_ERROR, WsDecoder } from "nish/net/websocket";

export const main = (): i32 => {
  const d: WsDecoder = new WsDecoder(true, 1024);
  const data: u8[] = [129, 0];
  const off: i32 = 0;
  const len: i32 = 3;
  console.log("feeding 3 bytes of a 2-byte array");
  d.feed(data, off, len);
  const ev: i32 = d.next();
  console.log(`next: ${ev === WS_ERROR ? "WS_ERROR" : "something else"}, close code ${d.closeCode}`);
  return 0;
};
