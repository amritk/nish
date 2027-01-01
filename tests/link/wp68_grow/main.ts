// The byte-buffer grow (`nish/atoms/grow`, `nish/molecules/grow`) beside the
// growth policy each `std/net` module carried before it, kept here as it stood
// there: every size each answered, then the bytes and the lengths of a buffer
// grown step by step in each module this program can reach without a socket.
// tests/link/wp68_grow_net holds the two that need one.
import { growDoubled, growToFit } from "nish/atoms/grow";
import { growBytes } from "nish/molecules/grow";
import { Http1ResponseParser } from "nish/net/http1-client-codec";
import { Http1Parser } from "nish/net/http1-codec";
import { WS_MESSAGE, WS_NEED_MORE, WS_OP_BINARY, WS_OP_CONTINUATION, WsDecoder, websocketFrame } from "nish/net/websocket";
import { Suite } from "nish/testing";

const ONE_GIB: i32 = 1073741824;
const MOST: i32 = 2147483647;

// --- The policies as they stood ----------------------------------------------

/** `handlerGrown` (std/net/handler.ts): a request's head, spans and body. */
const handlerGrown = (have: i32, need: i32): i32 => {
  let size: i32 = have < 64 ? 64 : have;
  while (size < need && size < ONE_GIB) {
    size = size + size;
  }
  return size < need ? need : size;
};

/** `serveGrown` (std/net/serve.ts): a request's body, and `ServeExchange.pending`. */
const serveGrown = (have: i32, need: i32): i32 => {
  let size: i32 = have < 64 ? 64 : have;
  while (size < need) {
    if (size < 0 || size > 1073741823) {
      break;
    }
    size = size * 2;
  }
  return size < need ? need : size;
};

/** The loop of `http1Reserve` and `http1HeadGrow` (std/net/http1-codec.ts), and of the client's two. */
const http1Doubled = (have: i32, need: i32, first: i32): i32 => {
  let size: u32 = toU32(have < first ? first : have);
  while (size < toU32(need)) {
    size = size * 2;
  }
  return toI32(size);
};

/** `websocketReserve`'s (std/net/websocket.ts), for a `need` past `have`. */
const websocketInput = (have: i32, need: i32): i32 => {
  const size: i32 = have > 1073741823 ? MOST : have * 2;
  return size < need ? need : size;
};

/** `websocketMessageRoom`'s. */
const websocketMessage = (have: i32, need: i32): i32 => {
  let size: i64 = toI64(have) * toI64(2);
  if (size < toI64(need)) {
    size = toI64(need);
  }
  return size > toI64(MOST) ? MOST : toI32(size);
};

/** Lengths around every power of two an `i32` holds, zero and the greatest. */
const lengths = (): i32[] => {
  const out: i32[] = [0, 1, 1000, 1500, 100000, 300000, MOST - 1, MOST];
  for (let bit: i32 = 2; bit < 31; bit += 1) {
    const power: i32 = 1 << bit;
    out.push(power - 1);
    out.push(power);
    out.push(power + 1);
  }
  return out;
};

const policies = (t: Suite): void => {
  const sizes: i32[] = lengths();
  let handler: i32 = 0;
  let serve: i32 = 0;
  let input: i32 = 0;
  let head: i32 = 0;
  let decoder: i32 = 0;
  let message: i32 = 0;
  let asked: i32 = 0;
  for (const have of sizes) {
    for (const need of sizes) {
      if (need <= have) {
        continue;
      }
      asked += 1;
      handler += growDoubled(have, need, 64) === handlerGrown(have, need) ? 0 : 1;
      serve += growDoubled(have, need, 64) === serveGrown(have, need) ? 0 : 1;
      decoder += growToFit(have, need) === websocketInput(have, need) ? 0 : 1;
      message += growToFit(have, need) === websocketMessage(have, need) ? 0 : 1;
      // Both HTTP/1.1 parsers refuse more than 2^30 bytes before they grow.
      if (need <= ONE_GIB) {
        input += growDoubled(have, need, 1024) === http1Doubled(have, need, 1024) ? 0 : 1;
        head += growDoubled(have, need, 256) === http1Doubled(have, need, 256) ? 0 : 1;
      }
    }
  }
  t.eqI32("pairs of lengths asked", asked, 4465);
  t.eqI32("handler.ts: sizes that moved", handler, 0);
  t.eqI32("serve.ts, `pending` included: sizes that moved", serve, 0);
  t.eqI32("both http1 inputs: sizes that moved", input, 0);
  t.eqI32("both http1 heads: sizes that moved", head, 0);
  t.eqI32("websocket.ts input: sizes that moved", decoder, 0);
  t.eqI32("websocket.ts message: sizes that moved", message, 0);

  // Answers no module asks for, which must still be sizes.
  t.eqI32("doubled: enough already", growDoubled(300, 200, 64), 300);
  t.eqI32("doubled: nothing needed", growDoubled(0, 0, 64), 64);
  t.eqI32("doubled: no first size", growDoubled(0, 100, 0), 100);
  t.eqI32("doubled: a negative length", growDoubled(-5, 100, -9), 100);
  t.eqI32("to fit: a negative length", growToFit(-5, 100), 100);
  t.eqI32("to fit: the least length", growToFit(-2147483648, 1), 1);
  t.eqI32("to fit: a length whose double wraps", growToFit(-2147483647, 1), 1);
};

// --- The bytes ----------------------------------------------------------------

/** `n` bytes whose cycle, 251, is no power of two, so a copy off by a buffer's length shows. */
const filler = (n: i32): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < n; i += 1) {
    out.push(toU8(i % 251));
  }
  return out;
};

/** `text`'s bytes, all ASCII. */
const ascii = (text: string): u8[] => {
  const out: u8[] = new Array<u8>(text.length);
  for (let i: i32 = 0; i < text.length && i < out.length; i += 1) {
    out[i] = toU8(text.charCodeAt(i));
  }
  return out;
};

/** Whether `buf[from .. from + n)` is `want[at .. at + n)`. */
const same = (buf: u8[], from: i32, want: u8[], at: i32, n: i32): boolean => {
  if (from < 0 || at < 0 || n < 0 || n > toI32(buf.length) - from || n > toI32(want.length) - at) {
    return false;
  }
  for (let i: i32 = 0; i < n; i += 1) {
    if (buf[from + i] !== want[at + i]) {
      return false;
    }
  }
  return true;
};

const shared = (t: Suite): void => {
  const old: u8[] = filler(200);
  const grown: u8[] = growBytes(old, 30, 170, 400);
  t.eqI32("growBytes: the length asked for", toI32(grown.length), 400);
  t.ok("growBytes: the bytes kept", same(grown, 0, old, 30, 170));
  t.ok("growBytes: zeros past them", same(grown, 170, new Array<u8>(230), 0, 230));
  t.ok("growBytes: `old` is not changed", same(old, 0, filler(200), 0, 200));
  t.eqI32("growBytes: nothing to keep", toI32(growBytes([], 0, 0, 64).length), 64);
  t.eqI32("growBytes: a window past `old`", toI32(growBytes(old, 30, 171, 400).length), 0);
  t.eqI32("growBytes: a window before `old`", toI32(growBytes(old, -1, 10, 400).length), 0);
  t.eqI32("growBytes: a negative count", toI32(growBytes(old, 0, -1, 400).length), 0);
  t.eqI32("growBytes: more to keep than room", toI32(growBytes(old, 0, 200, 199).length), 0);
  t.eqI32("growBytes: no room", toI32(growBytes(old, 0, 0, 0).length), 0);
  t.eqI32("growBytes: a negative length", toI32(growBytes(old, 0, 0, -1).length), 0);
};

/** The lengths a buffer has had, in order, each once. */
class Lengths {
  text: string = "";
  last: i32 = 0;

  see(buf: u8[]): void {
    const now: i32 = toI32(buf.length);
    if (now !== this.last) {
      this.text = this.text.length > 0 ? `${this.text} ${now}` : `${now}`;
      this.last = now;
    }
  }
}

/** `start`, then forty field lines of 200 bytes, then the empty line. */
const longHead = (start: string): u8[] => {
  const word: string = "0123456789abcdefghijklmnopqrstuvwxyz";
  const parts: string[] = [start];
  for (let i: i32 = 0; i < 40; i += 1) {
    parts.push(`x-field-${10 + i}: ${word}${word}${word}${word}${word}abcdef\r\n`);
  }
  parts.push("\r\n");
  return ascii(parts.join(""));
};

const STEP: i32 = 700;

/** Feeds `wire` before a line of it is read: the input buffer grows with every byte live. */
const serverInput = (t: Suite, wire: u8[]): void => {
  const p = new Http1Parser(8192, 65536, 100, 1 << 20);
  const seen = new Lengths();
  let kept: boolean = true;
  for (let at: i32 = 0; at < toI32(wire.length); at += STEP) {
    const left: i32 = toI32(wire.length) - at;
    p.feed(wire, at, left < STEP ? left : STEP);
    seen.see(p.buf);
    kept = kept && same(p.buf, p.start, wire, 0, p.end - p.start);
  }
  t.eqStr("Http1Parser.buf: its lengths", seen.text, "1024 2048 4096 8192");
  t.ok("Http1Parser.buf: its bytes after each growth", kept && p.end - p.start === toI32(wire.length));
};

/** Parses `wire` as it lands: the head grows, and the input drops what was read. */
const serverHead = (t: Suite, wire: u8[]): void => {
  const p = new Http1Parser(8192, 65536, 100, 1 << 20);
  const input = new Lengths();
  const head = new Lengths();
  // The head keeps the request line without its CRLF, then the fields as sent.
  const line: i32 = 15;
  let kept: boolean = true;
  for (let at: i32 = 0; at < toI32(wire.length); at += STEP) {
    const left: i32 = toI32(wire.length) - at;
    p.feed(wire, at, left < STEP ? left : STEP);
    p.next();
    input.see(p.buf);
    head.see(p.head);
    const fields: i32 = p.headLength < line ? 0 : p.headLength - line;
    kept = kept && same(p.head, 0, wire, 0, p.headLength - fields) && same(p.head, line, wire, line + 2, fields);
  }
  t.eqStr("Http1Parser.buf: read as it lands", input.text, "1024");
  t.eqStr("Http1Parser.head: its lengths", head.text, "1024 2048 4096 8192");
  t.ok("Http1Parser.head: its bytes after each growth", kept && p.headLength === toI32(wire.length) - 2);
};

/** A window that starts past 0 when the buffer grows: the bytes before it are left behind. */
const serverWindow = (t: Suite): void => {
  const p = new Http1Parser(8192, 65536, 100, 1 << 20);
  const first: u8[] = ascii("GET / HTTP/1.1\r\nhost: a\r\n\r\n");
  const body: u8[] = filler(3000);
  p.feed(first, 0, toI32(first.length));
  p.feed(body, 0, 900);
  p.next();
  const from: i32 = p.start;
  p.feed(body, 900, 2100);
  t.ok("Http1Parser.buf: a window past the start", from > 0 && p.start === 0);
  t.ok("Http1Parser.buf: that window's bytes", p.end === 3000 && same(p.buf, 0, body, 0, 3000));
  t.eqI32("Http1Parser.buf: that window's buffer", toI32(p.buf.length), 4096);
};

const client = (t: Suite, wire: u8[]): void => {
  const whole = new Http1ResponseParser(8192, 65536, 100, toI64(1 << 24), 8192);
  const p = new Http1ResponseParser(8192, 65536, 100, toI64(1 << 24), 8192);
  whole.expect(false, false);
  p.expect(false, false);
  const input = new Lengths();
  const head = new Lengths();
  let kept: boolean = true;
  for (let at: i32 = 0; at < toI32(wire.length); at += STEP) {
    const left: i32 = toI32(wire.length) - at;
    const n: i32 = left < STEP ? left : STEP;
    whole.feed(wire, at, n);
    input.see(whole.buf);
    kept = kept && same(whole.buf, whole.start, wire, 0, whole.end - whole.start);
    p.feed(wire, at, n);
    p.next();
    head.see(p.head);
  }
  t.eqStr("Http1ResponseParser.buf: its lengths", input.text, "1024 2048 4096 8192");
  t.ok("Http1ResponseParser.buf: its bytes after each growth", kept && whole.end === toI32(wire.length));
  t.eqStr("Http1ResponseParser.head: its lengths", head.text, "1024 2048 4096 8192");
  // The head keeps the reason phrase, then each name and value with nothing between.
  const parts: string[] = ["OK"];
  for (let i: i32 = 0; i < p.names.length && i < p.values.length; i += 1) {
    parts.push(p.names[i]);
    parts.push(p.values[i]);
  }
  const want: u8[] = ascii(parts.join(""));
  t.eqI32("Http1ResponseParser.head: its fields", toI32(parts.length), 81);
  t.ok("Http1ResponseParser.head: its bytes after each growth", same(p.head, 0, want, 0, toI32(want.length)));
};

/** `serverWindow` for the client: the head is read and dropped, then the body outgrows the buffer. */
const clientWindow = (t: Suite): void => {
  const p = new Http1ResponseParser(8192, 65536, 100, toI64(1 << 24), 8192);
  p.expect(false, false);
  const first: u8[] = ascii("HTTP/1.1 200 OK\r\ncontent-length: 3000\r\n\r\n");
  const body: u8[] = filler(3000);
  p.feed(first, 0, toI32(first.length));
  p.feed(body, 0, 900);
  p.next();
  const from: i32 = p.start;
  p.feed(body, 900, 2100);
  t.ok("Http1ResponseParser.buf: a window past the start", from > 0 && p.start === 0);
  t.ok("Http1ResponseParser.buf: that window's bytes", p.end === 3000 && same(p.buf, 0, body, 0, 3000));
  t.eqI32("Http1ResponseParser.buf: that window's buffer", toI32(p.buf.length), 4096);
};

/** `payload` as masked frames of `each` bytes, decoded in steps of `STEP`. */
const decoded = (t: Suite, name: string, payload: u8[], each: i32, wantInput: string, wantMessage: string): void => {
  const d = new WsDecoder(true, 1 << 20);
  const key: u8[] = [0x11, 0x22, 0x33, 0x44];
  const input = new Lengths();
  const message = new Lengths();
  const size: i32 = toI32(payload.length);
  let event: i32 = WS_NEED_MORE;
  for (let at: i32 = 0; at < size; at += each) {
    const len: i32 = size - at < each ? size - at : each;
    const op: i32 = at === 0 ? WS_OP_BINARY : WS_OP_CONTINUATION;
    const frame: u8[] | null = websocketFrame(at + len === size, op, payload, at, len, key);
    if (frame === null) {
      t.ok(`WsDecoder, ${name}: a frame`, false);
      return;
    }
    for (let from: i32 = 0; from < toI32(frame.length); from += STEP) {
      const left: i32 = toI32(frame.length) - from;
      d.feed(frame, from, left < STEP ? left : STEP);
      input.see(d.buf);
      event = d.next();
      message.see(d.message);
    }
  }
  t.eqStr(`WsDecoder.buf, ${name}: its lengths`, input.text, wantInput);
  t.eqStr(`WsDecoder.message, ${name}: its lengths`, message.text, wantMessage);
  t.ok(`WsDecoder, ${name}: the message's bytes`, event === WS_MESSAGE && d.dataLen === size && same(d.data, 0, payload, 0, size));
};

/**
 * 9000 bytes fed and none read, so the decoder's input grows and keeps them,
 * each piece larger than the first size: the buffer is made to fit it.
 */
const decoderInput = (t: Suite, payload: u8[]): void => {
  const d = new WsDecoder(true, 1 << 20);
  const seen = new Lengths();
  let kept: boolean = true;
  for (let at: i32 = 0; at < 9000; at += 3000) {
    d.feed(payload, at, 3000);
    seen.see(d.buf);
    kept = kept && same(d.buf, d.start, payload, 0, at + 3000);
  }
  t.eqStr("WsDecoder.buf, unread: its lengths", seen.text, "3000 6000 12000");
  t.ok("WsDecoder.buf, unread: its bytes after each growth", kept);
};

export const main = (): i32 => {
  const t = new Suite("wp68 grow");
  policies(t);
  shared(t);
  const request: u8[] = longHead("GET /a HTTP/1.1\r\nhost: t\r\n");
  serverInput(t, request);
  serverHead(t, request);
  serverWindow(t);
  client(t, longHead("HTTP/1.1 200 OK\r\n"));
  clientWindow(t);
  const payload: u8[] = filler(9000);
  decoded(t, "one frame", payload, 9000, "1024 2048 4096 8192 16384", "256 9000");
  decoded(t, "in parts", payload, 1000, "1024", "256 1000 2000 4000 8000 16000");
  // Frames that never fill the buffer, so it grows with room left in it.
  decoded(t, "in small parts", payload, 100, "1024", "256 512 1024 2048 4096 8192 16384");
  decoderInput(t, payload);
  return t.done();
};
