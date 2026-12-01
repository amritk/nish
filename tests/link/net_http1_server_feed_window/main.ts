// `Http1Connection.feed` with a window outside its buffer answers `H1_INVALID`
// and takes nothing, rather than reading a short read: a carrier's off-by-one
// would otherwise become a request nobody sent. The same connection then takes
// a whole request fed through a window inside the buffer.
import { H1_INVALID, H1_REQUEST, Http1Config, Http1Connection } from "nish/net/http1-server";

export const main = (): i32 => {
  const conn = new Http1Connection(new Http1Config());
  const data: u8[] = [71, 69, 84];
  const off: i32 = 2;
  const len: i32 = 2;
  console.log("feeding bytes 2 to 4 of a 3-byte array");
  const bad: i32 = conn.feed(data, off, len);
  console.log(`answer ${bad}, H1_INVALID ${bad === H1_INVALID}`);
  const head: u8[] = [71, 69, 84, 32, 47, 32, 72, 84, 84, 80, 47, 49, 46, 49, 13, 10, 72, 111, 115, 116, 58, 32, 120, 13, 10, 13, 10];
  const took: i32 = conn.feed(head, 0, toI32(head.length));
  console.log(`fed a whole request: took ${took} of ${head.length}`);
  console.log(`next is a request: ${conn.next() === H1_REQUEST}`);
  return 0;
};
