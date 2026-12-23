// Where `nish/net/http2` and `nish/net/http-server` put END_STREAM, in the
// default number mode. The connection's checks are in `checks.ts`, so that
// `tests/link/net_http2_end_stream_f64` runs the same ones under
// `--number-mode f64`; the server's are here, since its rig is written for the
// default mode alone.
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame";
import { Suite } from "nish/testing";
import { Wire, ZERO, getOf } from "../net_http2/peer";
import { Conn, FlushRig, Frames } from "../net_http_server_flush/rig";
import { connectionChecks } from "./checks";

/** The server: a body larger than the output, sent in one call. */
const serverChecks = (t: Suite): void => {
  const rig = new FlushRig(2, 4096);
  const conn = new Conn(rig.h2cPort);
  const frames = new Frames(conn);
  const wire = new Wire();
  const ids: i32[] = [];
  const values: i64[] = [];
  wire.preface();
  wire.settings(ids, values);
  wire.settingsAck();
  wire.headers(toI32(1), getOf("/"), H2_FLAG_END_STREAM);
  conn.say(wire.take());
  t.ok("a request over h2c", rig.hold(1));
  rig.answer(20000);
  for (let turn: i32 = 0; turn < 400 && frames.now(" end") === 0; turn++) {
    rig.step(5);
  }
  let bodies: i32 = 0;
  let empty: i32 = 0;
  let octets: i32 = 0;
  let last: string = "";
  for (const line of frames.log.frames) {
    if (line.startsWith("DATA 1 ")) {
      bodies = bodies + 1;
      empty = empty + (line.startsWith("DATA 1 0") ? 1 : 0);
      const rest: string = line.substring(7);
      const space: number = rest.indexOf(" ");
      octets = octets + toI32(parseInt(space < 0 ? rest : rest.substring(0, space)));
      last = line;
    }
  }
  t.ok("a body larger than the output takes several frames", bodies > 1);
  t.eqI32("which carry all of it", octets, 20000);
  t.eqI32("none of them empty", empty, ZERO);
  t.ok("and the last ends the stream", last.endsWith(" end"));
  t.eqI32("which it alone does", frames.now(" end"), 1);
  conn.close();
};

export const main = (): i32 => {
  const t = new Suite("http2 end stream");
  connectionChecks(t);
  serverChecks(t);
  return t.done();
};
