// The caps of an `Http2Connection` are the program's, fixed at start-up. A cap
// RFC 9113 does not allow, here a SETTINGS_MAX_FRAME_SIZE below the 16,384
// every endpoint must accept (§6.5.2), makes a refused connection: `whyRefused`
// names the cap, and the connection has failed with INTERNAL_ERROR (2) before
// its first byte, sends nothing, and stays so through `feed` and `restart`.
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
  config.maxFrameSize = 1024;
  const bad = new Http2Connection(config);
  report("made", bad);
  console.log(`takes ${bad.feed(preface, 0, 24)} bytes, room ${bad.inputTail()}, wants to write ${bad.wantsWrite()}, done ${bad.isDone()}`);
  report("fed", bad);
  bad.restart();
  report("restarted", bad);
  return 0;
};
