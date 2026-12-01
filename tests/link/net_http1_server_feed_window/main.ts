// `Http1Connection.feed` with a window outside its buffer answers `H1_INVALID`
// and takes nothing, rather than reading a short read: a carrier's off-by-one
// would otherwise become a request nobody sent. The same connection then takes
// a whole request fed through a window inside the buffer, so no refusal ended it.
// Each window trips one test of `off < 0 || len < 0 || off > L || len > L - off`
// on its own where it can: `off > L` with `len >= 0` also trips the last, and
// i32's largest `off` is one a sum `off + len` would wrap on.
import { H1_INVALID, H1_REQUEST, Http1Config, Http1Connection } from "nish/net/http1-server";

const refuse = (conn: Http1Connection, data: u8[], off: i32, len: i32, why: string): void => {
  const got: i32 = conn.feed(data, off, len);
  console.log(`feeding ${len} bytes at ${off} of a 3-byte array (${why}): answer ${got}, H1_INVALID ${got === H1_INVALID}`);
};

export const main = (): i32 => {
  const conn = new Http1Connection(new Http1Config());
  const data: u8[] = [71, 69, 84];
  refuse(conn, data, 2, 2, "runs past the end");
  refuse(conn, data, -1, 1, "starts before the array");
  refuse(conn, data, 0, -1, "has a negative length");
  refuse(conn, data, 4, 0, "starts past the end");
  refuse(conn, data, 2147483647, 1, "starts at i32's largest value");
  const head: u8[] = [71, 69, 84, 32, 47, 32, 72, 84, 84, 80, 47, 49, 46, 49, 13, 10, 72, 111, 115, 116, 58, 32, 120, 13, 10, 13, 10];
  const took: i32 = conn.feed(head, 0, toI32(head.length));
  console.log(`fed a whole request: took ${took} of ${head.length}`);
  console.log(`next is a request: ${conn.next() === H1_REQUEST}`);
  return 0;
};
