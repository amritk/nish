// `feed`, `writeData` and `received` are given windows by the program. One
// outside its buffer is refused with the connection as it was: `feed` and
// `writeData` answer `H2_INVALID` and `received`, whose count is a carrier's
// `netRead`, answers `false`. The same connection then takes the right call.
import { H2_INVALID, H2_NEED_MORE, Http2Config, Http2Connection } from "nish/net/http2";
import { httpFieldBytes } from "nish/net/http-fields";

export const main = (): i32 => {
  const last: i32 = 2147483647;
  const preface = httpFieldBytes("PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n");
  const conn = new Http2Connection(new Http2Config());
  const offs: i32[] = [-1, 0, 1, 25, last];
  const lens: i32[] = [24, -1, 24, 0, last];
  for (let k: i32 = 0; k < offs.length; k++) {
    const fed = conn.feed(preface, offs[k], lens[k]);
    const sent = conn.writeData(1, preface, offs[k], lens[k], true);
    console.log(`[${offs[k]}, +${lens[k]}): feed ${fed === H2_INVALID}, writeData ${sent === H2_INVALID}, held ${conn.inputEnd}`);
  }

  const room = conn.inputTail();
  console.log(`received -1: ${conn.received(-1)}, held ${conn.inputEnd}`);
  console.log(`received a byte past the room: ${conn.received(room + 1)}, held ${conn.inputEnd}`);
  console.log(`received the last i32: ${conn.received(last)}, held ${conn.inputEnd}`);
  console.log(`received none: ${conn.received(0)}, held ${conn.inputEnd}`);

  console.log(`feed the preface: ${conn.feed(preface, 0, 24)}, wants more ${conn.next() === H2_NEED_MORE}`);
  return 0;
};
