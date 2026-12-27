// The header blocks `nish/net/http2` keeps from one response to the next
// (`HpackRepeat`, `docs/security/http2.md`):
//
//   1. `HpackRepeat` itself: which fields it holds, what `cut`, `stop` and
//      `forget` leave, and its two caps.
//   2. One connection answering a run of requests, each answer compared byte
//      for byte with the one a new connection gives to the same request: a
//      block repeated, changed at each place it can change, refused, and
//      following a table size update.
//
// The checks live here so that `tests/link/net_hpack_repeat_f64` runs every
// one again under `--number-mode f64`.
import { H2_INVALID, Http2Config } from "nish/net/http2";
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame";
import { httpFieldBytes } from "nish/net/http-fields";
import { HpackRepeat } from "nish/net/hpack";
import { uncheckedGet } from "nish:unsafe";
import { Suite } from "nish/testing";
import { toHex } from "../crypto_x509/hex";
import { Client, ZERO, filler, getOf, namesOf, textAt, valuesOf } from "../net_http2/peer";
import { range } from "../net_tls_record_common/bytes";

/** A string of `n` filler bytes. */
const letters = (n: i32): string => textAt(filler(n), ZERO, n);

/** Appends one stand-in byte for the encoding of `name: value`, and keeps the field. */
const put = (kept: HpackRepeat, name: string, value: string): void => {
  kept.block.push(toU8(1));
  kept.keep(httpFieldBytes(name), httpFieldBytes(value));
};

const holds = (kept: HpackRepeat, i: u32, name: string, value: string): boolean =>
  kept.holds(i, httpFieldBytes(name), httpFieldBytes(value));

/**
 * Whether the first `n` bytes of an emptied array's storage are zero. The
 * storage outlives the bytes, and only an unchecked read reaches past the length.
 */
const zeroed = (emptied: u8[], n: i32): boolean => {
  for (let k: i32 = 0; k < n; k++) {
    if (toI32(uncheckedGet(emptied, k)) !== 0) {
      return false;
    }
  }
  return n > 0;
};

/** What `c` has to send, as hex, taken as a carrier takes it. */
const sent = (c: Client): string => {
  c.conn.wantsWrite();
  const out: u8[] = range(c.conn.output, c.conn.outputStart, c.conn.outputEnd);
  c.conn.consume(c.conn.outputEnd - c.conn.outputStart);
  return toHex(out);
};

/** One request and its answer. */
class Step {
  date: string;
  fields: string[];
  /** The trailers, or none. */
  trailers: string[];
  /** The status to answer, or 0 for none: the request itself is refused. */
  status: i32;
  /** What the client sets its table size to first, or -1. */
  table: i32 = -1;

  constructor(status: i32, date: string, fields: string[], trailers: string[]) {
    this.status = status;
    this.date = date;
    this.fields = fields;
    this.trailers = trailers;
  }
}

/** A connection that reads nothing by itself, so that `sent` sees every byte. */
const quiet = (): Client => {
  const config = new Http2Config();
  config.maxHeaderListSize = 400;
  const c = new Client(config);
  c.open();
  c.reading = false;
  return c;
};

/** Takes `step` on stream `id` of `c`, and answers what `c` sent for it. */
const take = (c: Client, id: i32, step: Step): string => {
  if (step.table >= 0) {
    c.wire.settings([1], [toI64(step.table)]);
    c.send();
    sent(c);
  }
  c.conn.date = httpFieldBytes(step.date);
  const request: string[] = getOf("/");
  if (step.status === 0) {
    request.push("long");
    request.push(letters(500));
  }
  c.wire.headers(id, request, H2_FLAG_END_STREAM);
  c.send();
  if (step.status > 0) {
    const trailed: boolean = step.trailers.length > 0;
    const head: i32 = c.conn.respond(id, step.status, namesOf(step.fields), valuesOf(step.fields), !trailed);
    const tail: i32 = trailed ? c.conn.writeTrailers(id, namesOf(step.trailers), valuesOf(step.trailers)) : ZERO;
    if (head !== 0 || tail !== 0) {
      return `refused ${head} ${tail}`;
    }
  }
  return sent(c);
};

/** The checks of `HpackRepeat` alone. */
const keptChecks = (t: Suite): void => {
  const kept = new HpackRepeat();
  t.ok("a new one holds nothing", !holds(kept, 0, "", ""));
  put(kept, "a", "1");
  put(kept, "bc", "23");
  put(kept, "d", "");
  t.ok("it holds each field at its place", holds(kept, 0, "a", "1") && holds(kept, 1, "bc", "23") && holds(kept, 2, "d", ""));
  t.ok("and nothing past the last", !holds(kept, 3, "", ""));
  t.ok("not at another place", !holds(kept, 1, "a", "1"));
  t.ok("not with another value of the same length", !holds(kept, 1, "bc", "24"));
  t.ok("not with another name of the same length", !holds(kept, 1, "bd", "23"));
  t.ok("not with the octets split elsewhere", !holds(kept, 1, "b", "c23") && !holds(kept, 1, "bc2", "3"));
  kept.cut(1);
  t.ok("cut leaves the first field and its bytes", holds(kept, 0, "a", "1") && !holds(kept, 1, "bc", "23") && kept.block.length === 1);
  put(kept, "e", "5");
  kept.stop();
  put(kept, "f", "6");
  t.ok("nothing is kept after stop, and its bytes stay", holds(kept, 1, "e", "5") && !holds(kept, 2, "f", "6") && kept.block.length === 3);
  kept.cut(9);
  put(kept, "g", "7");
  t.ok("until a cut, which drops the bytes past the fields kept", holds(kept, 2, "g", "7") && kept.block.length === 3);
  kept.forget();
  put(kept, "h", "8");
  t.ok("forget keeps the bytes and no field", !holds(kept, 0, "a", "1") && !holds(kept, 0, "h", "8") && kept.block.length === 4);
  kept.cut(0);
  t.ok("cut to none empties it", kept.block.length === 0);

  for (let k: i32 = 0; k < 65; k++) {
    put(kept, "n", "v");
  }
  t.ok("the 64th field is kept and the 65th is not", holds(kept, 63, "n", "v") && !holds(kept, 64, "n", "v"));
  kept.cut(0);
  put(kept, "n", letters(1023));
  put(kept, "", "");
  put(kept, "", "x");
  put(kept, "", "");
  t.ok("1,024 octets are kept, the next is not, nor any field after it", holds(kept, 1, "", "") && !holds(kept, 2, "", "x") && !holds(kept, 2, "", ""));
};

export const repeatChecks = (): i32 => {
  const t = new Suite("hpack repeat");
  keptChecks(t);

  const monday: string = "Mon, 21 Dec 2026 10:00:00 GMT";
  const later: string = "Mon, 21 Dec 2026 10:00:01 GMT";
  const none: string[] = [];
  const plain: string[] = ["content-type", "text/plain", "content-length", "12"];
  const grown: string[] = ["content-type", "text/plain", "content-length", "12", "x-more", "yes"];
  const longer: string[] = ["content-type", "text/plain", "content-length", "13"];
  const cookie: string[] = ["content-type", "text/plain", "set-cookie", "id=1", "x-after", "1"];
  const cookie2: string[] = ["content-type", "text/plain", "set-cookie", "id=2", "x-after", "1"];
  const uncooked: string[] = ["content-type", "text/plain", "x-after", "1"];
  const dated: string[] = ["date", later, "content-type", "text/plain"];
  const ok: string[] = ["grpc-status", "0"];
  const bad: string[] = ["grpc-status", "13", "grpc-message", "no"];
  const many: string[] = [];
  for (let k: i32 = 0; k < 70; k++) {
    many.push(`x-${k}`);
    many.push(letters(k));
  }

  const names: string[] = [];
  const steps: Step[] = [];
  const add = (name: string, step: Step): void => {
    names.push(name);
    steps.push(step);
  };
  add("the first block", new Step(200, monday, plain, none));
  add("the same again", new Step(200, monday, plain, none));
  add("another date", new Step(200, later, plain, none));
  add("another last value", new Step(200, later, longer, none));
  add("one field more", new Step(200, later, grown, none));
  add("one field fewer", new Step(200, later, plain, none));
  add("another status", new Step(404, later, plain, none));
  add("a status the static table holds by name alone", new Step(418, later, plain, none));
  add("no date", new Step(418, "", plain, none));
  add("the program's own date", new Step(200, monday, dated, none));
  add("a cookie, which is never kept", new Step(200, monday, cookie, none));
  add("the same cookie", new Step(200, monday, cookie, none));
  add("another cookie", new Step(200, monday, cookie2, none));
  add("the fields around the cookie without it", new Step(200, monday, uncooked, none));
  add("trailers", new Step(200, monday, plain, ok));
  add("the same head and trailers", new Step(200, monday, plain, ok));
  add("other trailers", new Step(200, monday, plain, bad));
  add("the first trailers again", new Step(200, monday, plain, ok));
  add("a request refused with 431", new Step(0, monday, none, none));
  add("and again", new Step(0, monday, none, none));
  add("a block after it", new Step(200, monday, plain, none));
  add("a block past both caps", new Step(200, monday, many, none));
  add("the same", new Step(200, monday, many, none));
  add("a short one after it", new Step(200, monday, plain, none));
  const resized = new Step(200, monday, plain, none);
  resized.table = 0;
  add("a repeated block that owes a table size update", resized);
  add("the block after it, which owes none", new Step(200, monday, plain, none));
  const again = new Step(0, monday, none, none);
  again.table = 100;
  add("a 431 that owes one", again);
  add("the 431 after it", new Step(0, monday, none, none));

  const c: Client = quiet();
  let id: i32 = 1;
  let answered: i32 = 0;
  for (let k: i32 = 0; k < toI32(steps.length) && k < toI32(names.length); k++) {
    const got: string = take(c, id, steps[k]);
    t.eqStr(names[k], got, take(quiet(), id, steps[k]));
    answered = got.startsWith("0") ? answered + 1 : answered;
    id = id + 2;
  }
  t.ok(`all ${steps.length} were answered with a frame`, answered === toI32(steps.length));

  // What passed the outgoing check once is not checked again; what differs is.
  c.wire.headers(id, getOf("/"), H2_FLAG_END_STREAM);
  c.wire.headers(id + 2, getOf("/"), H2_FLAG_END_STREAM);
  c.send();
  t.ok("the block about to be repeated is sent", c.conn.respond(id, 200, namesOf(plain), valuesOf(plain), true) === 0);
  sent(c);
  id = id + 2;
  const ending: u8[][] = namesOf(plain);
  const ended: u8[][] = valuesOf(plain);
  ending.push(httpFieldBytes("x-more"));
  ended.push(httpFieldBytes("a\r\nb: c"));
  t.ok("a bad field after a repeated block is refused", c.conn.respond(id, 200, ending, ended, true) === H2_INVALID);
  const uneven: u8[][] = namesOf(plain);
  uneven.push(httpFieldBytes("x-more"));
  t.ok("a repeated block with a name too many is refused", c.conn.respond(id, 200, uneven, valuesOf(plain), true) === H2_INVALID);
  const over: u8[][] = valuesOf(plain);
  over.push(httpFieldBytes("yes"));
  t.ok("and with a value too many", c.conn.respond(id, 200, namesOf(plain), over, true) === H2_INVALID);
  const split: string[] = ["content-type", "text/plain", "content-length", "12", "x-more", "a\r\nb"];
  t.ok("and one that adds a value with a line break", c.conn.respond(id, 200, namesOf(split), valuesOf(split), true) === H2_INVALID);
  const step = new Step(200, monday, plain, none);
  c.conn.respond(id, 200, namesOf(plain), valuesOf(plain), true);
  t.eqStr("the refusals left the next block as it was", sent(c), take(quiet(), id, step));
  // Every answer above is the same bytes whether the block was repeated or made
  // again. So this one marks the kept block, and keeps a field that no program
  // could have sent: the mark goes out, and the field is not checked.
  const marked: Client = quiet();
  take(marked, 1, step);
  const kept: HpackRepeat = marked.conn.headBlock;
  const size: i32 = toI32(kept.block.length);
  t.ok("a block is kept to be marked", size > 0);
  kept.block.push(toU8(90));
  kept.keep(httpFieldBytes("x-more"), httpFieldBytes("a\r\nb"));
  marked.wire.headers(3, getOf("/"), H2_FLAG_END_STREAM);
  marked.send();
  t.ok("a field in the kept block is not checked again", marked.conn.respond(3, 200, namesOf(split), valuesOf(split), true) === 0);
  t.ok("and the kept bytes are what goes out", sent(marked).endsWith("5a") && toI32(kept.block.length) === size + 1);
  // The trailers and the 431 are repeated from their kept blocks too.
  const trailing: Client = quiet();
  take(trailing, 1, new Step(200, monday, plain, ok));
  const tail: HpackRepeat = trailing.conn.trailerBlock;
  tail.block.push(toU8(90));
  tail.keep(httpFieldBytes("x-more"), httpFieldBytes("a\r\nb"));
  t.ok("kept trailers go out as they are", take(trailing, 3, new Step(200, monday, plain, ["grpc-status", "0", "x-more", "a\r\nb"])).endsWith("5a"));
  const refusing: Client = quiet();
  const refusal = new Step(0, monday, none, none);
  take(refusing, 1, refusal);
  const refused: HpackRepeat = refusing.conn.headBlock;
  const last: i32 = toI32(refused.block.length) - 1;
  if (last >= 0 && last < toI32(refused.block.length)) {
    refused.block[last] = 90;
  }
  t.ok("and so does a kept 431", take(refusing, 3, refusal).endsWith("5a"));
  // Nor do the bytes say what is kept: a sensitive field ends it, whichever of
  // the four it is, so its value is never compared with a later one.
  const secrets: string[] = ["authorization", "proxy-authorization", "cookie", "set-cookie"];
  for (const secret of secrets) {
    const guarded: Client = quiet();
    const fields: string[] = ["content-type", "text/plain", secret, "id=1", "x-after", "1"];
    take(guarded, 1, new Step(200, monday, fields, none));
    const held: HpackRepeat = guarded.conn.headBlock;
    t.ok(`the field before ${secret} is kept`, holds(held, 2, "content-type", "text/plain"));
    t.ok(`${secret} is not`, !holds(held, 3, secret, "id=1"));
    t.ok("nor the field after it", !holds(held, 3, "x-after", "1") && !holds(held, 4, "x-after", "1"));
  }
  // Nothing one peer was answered with stays for the next.
  id = id + 2;
  c.wire.headers(id, getOf("/"), H2_FLAG_END_STREAM);
  c.send();
  c.conn.respond(id, 200, namesOf(plain), valuesOf(plain), false);
  c.conn.writeTrailers(id, namesOf(ok), valuesOf(ok));
  const headSize: i32 = toI32(c.conn.headBlock.block.length);
  const trailerSize: i32 = toI32(c.conn.trailerBlock.block.length);
  t.ok("an open connection keeps its last head and trailers", headSize > 0 && trailerSize > 0);
  c.conn.drop();
  t.ok("a closed one keeps no head", toI32(c.conn.headBlock.block.length) === 0);
  t.ok("nor trailers", toI32(c.conn.trailerBlock.block.length) === 0);
  t.ok("and the storage both were in is zeroed", zeroed(c.conn.headBlock.block, headSize) && zeroed(c.conn.trailerBlock.block, trailerSize));
  c.conn.restart();
  c.open();
  sent(c);
  t.eqStr("a restarted connection's first block", take(c, 1, step), take(quiet(), 1, step));
  return t.done();
};
