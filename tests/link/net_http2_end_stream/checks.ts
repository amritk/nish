// Where `nish/net/http2` puts END_STREAM when a body's end is told after its
// last byte (`docs/security/http2.md`).
//
// `Http2Connection.writeData` with nothing left to send marks the DATA frame
// still waiting in the output, and sends an empty one when that frame has begun
// to leave, or is not the newest one.
//
// The checks live here so that `tests/link/net_http2_end_stream_f64` runs
// every one again under `--number-mode f64`.
import { H2_AGAIN, H2_CLOSED, H2_INVALID, Http2Config, Http2Connection } from "nish/net/http2";
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame";
import { httpFieldBytes } from "nish/net/http-fields";
import { Suite } from "nish/testing";
import { Client, ZERO, filler, getOf, namesOf, textAt, valuesOf } from "../net_http2/peer";

/** A client whose GETs on streams 1 up to `last` have each been answered with a head and no body yet. */
const answering = (last: i32, outputSize: i32): Client => {
  const config = new Http2Config();
  const head: string[] = ["content-type", "text/plain"];
  if (outputSize > 0) {
    config.outputSize = outputSize;
  }
  const c = new Client(config);
  c.open();
  for (let id: i32 = 1; id <= last; id = id + 2) {
    c.wire.headers(id, getOf("/"), H2_FLAG_END_STREAM);
    c.send();
    c.conn.respond(id, toI32(200), namesOf(head), valuesOf(head), false);
  }
  c.takeEvents();
  c.takeFrames();
  return c;
};

/** Writes `text` on stream `id`, ending it with `end`; what `writeData` answered. */
const write = (c: Client, id: i32, text: string, end: boolean): i32 => {
  const bytes: u8[] = httpFieldBytes(text);
  return c.conn.writeData(id, bytes, ZERO, toI32(bytes.length), end);
};

/** Takes `n` bytes of the output, as a carrier whose write was short does. */
const part = (c: Client, n: i32): void => {
  const conn: Http2Connection = c.conn;
  c.log.push(conn.output, conn.outputStart, n);
  conn.consume(n);
};

/** The connection alone: which frame carries the end. */
export const connectionChecks = (t: Suite): void => {
  const a: Client = answering(1, 0);
  write(a, 1, "body", false);
  t.eqI32("an end after the last byte is taken", write(a, 1, "", true), ZERO);
  t.eqStr("and goes on the DATA frame still waiting", a.takeFrames(), 'DATA 1 4 "body" end');
  t.eqI32("the stream has ended", write(a, 1, "more", true), H2_CLOSED);

  const b: Client = answering(1, 0);
  write(b, 1, "one", false);
  write(b, 1, "two", false);
  write(b, 1, "", true);
  t.eqStr("of two waiting, on the last", b.takeFrames(), 'DATA 1 3 "one"; DATA 1 3 "two" end');

  const d: Client = answering(1, 0);
  write(d, 1, "body", false);
  t.eqStr("a frame already sent does not carry it", d.takeFrames(), 'DATA 1 4 "body"');
  write(d, 1, "", true);
  t.eqStr("so an empty one does", d.takeFrames(), 'DATA 1 0 "" end');

  // The first byte, the flags, the whole header, and all but the last byte.
  for (const n of [toI32(1), toI32(5), toI32(9), toI32(12)]) {
    const e: Client = answering(1, 0);
    write(e, 1, "body", false);
    part(e, n);
    write(e, 1, "", true);
    t.eqStr(`a frame with ${n} bytes sent does not either`, e.takeFrames(), 'DATA 1 4 "body"; DATA 1 0 "" end');
  }

  // Part of the frame before it, and all of that frame.
  for (const n of [toI32(5), toI32(12)]) {
    const f: Client = answering(1, 0);
    write(f, 1, "one", false);
    write(f, 1, "two", false);
    part(f, n);
    write(f, 1, "", true);
    t.eqStr(`${n} bytes sent of the frame before leave the last one to carry it`, f.takeFrames(), 'DATA 1 3 "one"; DATA 1 3 "two" end');
  }

  const g: Client = answering(3, 0);
  write(g, 1, "one", false);
  write(g, 3, "three", false);
  write(g, 1, "", true);
  t.eqStr("another stream's frame after it", g.takeFrames(), 'DATA 1 3 "one"; DATA 3 5 "three"; DATA 1 0 "" end');
  write(g, 3, "", true);
  t.eqStr("and that stream ends on its own", g.takeFrames(), 'DATA 3 0 "" end');

  const h: Client = answering(1, 0);
  h.reading = false;
  write(h, 1, "body", false);
  h.wire.ping("6162636465666768");
  h.send();
  write(h, 1, "", true);
  t.eqStr("a PING answered after it", h.takeFrames(), 'DATA 1 4 "body"; PING ack 6162636465666768; DATA 1 0 "" end');

  const k: Client = answering(1, 0);
  write(k, 1, "body", false);
  k.conn.writeTrailers(toI32(1), namesOf(["grpc-status", "0"]), valuesOf(["grpc-status", "0"]));
  t.eqStr("trailers carry it themselves", k.takeFrames(), 'DATA 1 4 "body"; HEADERS 1 end grpc-status=0');

  // Trailers no output can hold are refused after taking a new output with no frame in it to mark.
  const j: Client = answering(1, toI32(1024));
  write(j, 1, "body", false);
  j.takeFrames();
  const long: string[] = ["grpc-message", textAt(filler(toI32(2000)), ZERO, toI32(2000))];
  t.eqI32("trailers larger than the output are refused", j.conn.writeTrailers(toI32(1), namesOf(long), valuesOf(long)), H2_INVALID);
  write(j, 1, "", true);
  t.eqStr("and an end instead of them is sent", j.takeFrames(), 'DATA 1 0 "" end');

  // A write that finds no room moves what is unsent to the front of the output: a frame that moved is not marked.
  const m: Client = answering(1, toI32(4096));
  const large: u8[] = filler(toI32(8192));
  let sent: i32 = 0;
  let took: i32 = 0;
  while (took !== H2_AGAIN) {
    sent = sent + took;
    took = m.conn.writeData(toI32(1), large, sent, toI32(8192) - sent, false);
  }
  part(m, toI32(5));
  t.eqI32("five bytes sent leave no room for a frame", m.conn.writeData(toI32(1), large, sent, toI32(8192) - sent, false), H2_AGAIN);
  t.eqI32("nor for an empty one", write(m, 1, "", true), H2_AGAIN);
  const queued: string = m.takeFrames();
  t.ok("what was waiting is whole, and ends nothing", queued.startsWith("DATA 1 ") && queued.indexOf(" end") < 0 && queued.indexOf("frame ") < 0);
  t.eqI32("the end is taken once it is sent", write(m, 1, "", true), ZERO);
  t.eqStr("in an empty frame", m.takeFrames(), 'DATA 1 0 "" end');
};
