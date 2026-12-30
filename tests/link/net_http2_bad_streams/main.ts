// A `maxStreams` below 1 makes a refused connection, and one that allocates no
// stream: its count sizes nothing once the config is found wrong.
import { H2_ERROR, H2_NEED_MORE, Http2Config, Http2Connection } from "nish/net/http2";
import { httpFieldBytes } from "nish/net/http-fields";

/** What a connection says for itself: why it is refused, the last event, its error code and what it holds. */
const report = (what: string, conn: Http2Connection): void => {
  const event = conn.next();
  const word = event === H2_ERROR ? "H2_ERROR" : event === H2_NEED_MORE ? "H2_NEED_MORE" : "another event";
  console.log(`${what}: [${conn.whyRefused()}] next ${word}, error ${conn.errorCode}, output ${conn.outputEnd}, streams ${conn.streams.length}`);
};

export const main = (): i32 => {
  const preface = httpFieldBytes("PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n");
  const good = new Http2Connection(new Http2Config());
  console.log(`the defaults make a connection: [${good.whyRefused()}] wants to write ${good.wantsWrite()}`);

  const config = new Http2Config();
  config.maxStreams = -1;
  const bad = new Http2Connection(config);
  report("made", bad);
  console.log(`takes ${bad.feed(preface, 0, 24)} bytes, room ${bad.inputTail()}, wants to write ${bad.wantsWrite()}, done ${bad.isDone()}`);
  report("fed", bad);
  bad.restart();
  report("restarted", bad);
  return 0;
};
