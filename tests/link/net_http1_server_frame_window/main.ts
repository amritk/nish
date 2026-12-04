// `Http1Connection.sendFrame` with a window outside its buffer answers
// `H1_INVALID`, before it looks at the slot's state.
// Each window trips one test of `off < 0 || len < 0 || off > L || len > L - off`
// on its own where it can: `off > L` with `len >= 0` also trips the last, and
// i32's largest `off` is one a sum `off + len` would wrap on.
import { H1_INVALID, Http1Config, Http1Connection } from "nish/net/http1-server";
import { WS_OP_BINARY } from "nish/net/websocket";

const refuse = (conn: Http1Connection, data: u8[], off: i32, len: i32, why: string): void => {
  const got: i32 = conn.sendFrame(true, WS_OP_BINARY, data, off, len);
  console.log(`sending a frame from ${len} bytes at ${off} of a 3-byte array (${why}): answer ${got}, H1_INVALID ${got === H1_INVALID}`);
};

export const main = (): i32 => {
  const conn = new Http1Connection(new Http1Config());
  const data: u8[] = [71, 69, 84];
  refuse(conn, data, 2, 2, "runs past the end");
  refuse(conn, data, -1, 1, "starts before the array");
  refuse(conn, data, 0, -1, "has a negative length");
  refuse(conn, data, 4, 0, "starts past the end");
  refuse(conn, data, 2147483647, 1, "starts at i32's largest value");
  return 0;
};
