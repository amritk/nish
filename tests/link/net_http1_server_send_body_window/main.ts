// `Http1Connection.sendBody` with a window outside its buffer answers
// `H1_INVALID`, before it looks at the socket or the response: a body sent
// from the wrong bytes would leak whatever lies past them.
import { H1_INVALID, Http1Config, Http1Connection } from "nish/net/http1-server";

export const main = (): i32 => {
  const conn = new Http1Connection(new Http1Config());
  const body: u8[] = [104, 105];
  const off: i32 = 1;
  const len: i32 = 5;
  console.log("sending bytes 1 to 6 of a 2-byte array");
  const got: i32 = conn.sendBody(body, off, len);
  console.log(`answer ${got}, H1_INVALID ${got === H1_INVALID}`);
  return 0;
};
