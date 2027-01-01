// `nish/net/sse`'s `SseParser`. The cases are written from the event-stream
// section of the WHATWG HTML standard, one or more for each of its rules.
//
// Every stream is read four ways: whole, in two pieces cut at each offset, one
// byte at a time, and with each piece in an array the parser's caller
// overwrites once `feed` returns. The four must answer the same transcript,
// so a rule that only holds when a line arrives in one piece fails its case.
//
// A transcript is a line per event, `type|data|last event id|retry`, with LF
// written as `\n`, and then the code the stream ended with.
import { Suite } from "nish/testing";
import { httpFieldBytes } from "nish/net/http-fields";
import { SSE_ERR_EVENT_TOO_LARGE, SSE_ERR_LINE_TOO_LONG, SSE_EVENT, SSE_NEED_MORE, SseLimits, SseParser } from "nish/net/sse";

/** `a + b`, or `most` when that is less. */
const upTo = (a: i32, b: i32, most: i32): i32 => {
  const sum: i64 = toI64(a) + toI64(b);
  return sum < toI64(most) ? toI32(sum) : most;
};

/** `bytes[from .. from + length)` as text, an LF, CR or NUL as an escape. */
const textOf = (bytes: readonly u8[], from: i32, length: i32): string => {
  const parts: string[] = [];
  let left: i32 = length;
  for (let i: i32 = from; i >= 0 && left > 0 && i < toI32(bytes.length); i += 1) {
    const c: i32 = toI32(bytes[i]);
    parts.push(c === 10 ? "\\n" : c === 13 ? "\\r" : c === 0 ? "\\0" : String.fromCharCode(c));
    left -= 1;
  }
  return parts.join("");
};

/** The last event id, and `none` while the stream has given none. */
const idOf = (p: SseParser): string => p.lastEventId() ?? "none";

/** The event `p` just answered. */
const eventOf = (p: SseParser): string =>
  `${textOf(p.buffer(), p.eventStart, p.eventLength)}|${textOf(p.buffer(), p.dataStart, p.dataLength)}|${p.lastEventId() ?? ""}|${p.retry}`;

/** Gives `p` the bytes `stream[from .. to)` as the module's comment says to, adding each event to `out`. */
const give = (p: SseParser, stream: u8[], from: i32, to: i32, out: string[]): void => {
  const piece: u8[] = [];
  for (let i: i32 = from; i >= 0 && i < to && i < toI32(stream.length); i += 1) {
    piece.push(stream[i]);
  }
  const n: i32 = toI32(piece.length);
  let off: i32 = 0;
  while (off >= 0 && off < n) {
    const took: i32 = p.feed(piece, off, n - off);
    // What was taken is gone from the caller's array before the event is read.
    const next: i32 = upTo(off, took, n);
    for (let i: i32 = off; i >= 0 && i < next && i < toI32(piece.length); i += 1) {
      piece[i] = 63;
    }
    off = next;
    const code: i32 = p.next();
    if (code === SSE_EVENT) {
      out.push(eventOf(p));
    } else if (code < 0) {
      return;
    } else if (took <= 0) {
      out.push("stuck: nothing taken and nothing answered");
      return;
    }
  }
};

/** Ends `p`, and answers the transcript with the last code added. */
const finish = (p: SseParser, out: string[]): string => {
  const ended: i32 = p.end();
  const code: i32 = p.next();
  out.push(ended === code ? `${code}` : `end answered ${ended} and next ${code}`);
  return out.join(" ");
};

/** `stream` read in two pieces, the second from `at`. */
const cutAt = (stream: u8[], at: i32, limits: SseLimits): string => {
  const p: SseParser = new SseParser(limits);
  const out: string[] = [];
  give(p, stream, 0, at, out);
  give(p, stream, at, toI32(stream.length), out);
  return finish(p, out);
};

/** `stream` read whole. */
const whole = (stream: u8[], limits: SseLimits): string => cutAt(stream, 0, limits);

/** `stream` read a byte at a time. */
const byBytes = (stream: u8[], limits: SseLimits): string => {
  const p: SseParser = new SseParser(limits);
  const out: string[] = [];
  for (let i: i32 = 0; i < toI32(stream.length); i += 1) {
    give(p, stream, i, i + 1, out);
  }
  return finish(p, out);
};

/** The transcript every way of cutting `stream` gives, or which one differs from the whole. */
const readBytes = (stream: u8[], limits: SseLimits): string => {
  const want: string = whole(stream, limits);
  // A cut at either end is the whole.
  for (let at: i32 = 1; at < toI32(stream.length); at += 1) {
    const got: string = cutAt(stream, at, limits);
    if (got !== want) {
      return `cut at ${at}: ${got}; whole: ${want}`;
    }
  }
  const got: string = byBytes(stream, limits);
  return got === want ? want : `by bytes: ${got}; whole: ${want}`;
};

/** Limits small enough that a case's parsers cost little. */
const limitsOf = (line: i32, event: i32): SseLimits => {
  const limits: SseLimits = new SseLimits();
  limits.maxLineBytes = line;
  limits.maxEventBytes = event;
  return limits;
};

/** `text` read every way, with room for any case here. */
const read = (text: string): string => readBytes(httpFieldBytes(text), limitsOf(256, 256));

/** `text` read every way under the two caps. */
const limited = (text: string, line: i32, event: i32): string => readBytes(httpFieldBytes(text), limitsOf(line, event));

/** `head` and then the bytes of `text`. */
const after = (head: u8[], text: string): u8[] => {
  const out: u8[] = [];
  for (const b of head) {
    out.push(b);
  }
  for (const b of httpFieldBytes(text)) {
    out.push(b);
  }
  return out;
};

/** `n` copies of `s`. */
const repeat = (s: string, n: i32): string => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < n; i += 1) {
    parts.push(s);
  }
  return parts.join("");
};

/** How many bytes a parser with these caps takes of an endless `text` before it refuses, or -1 if it never does. */
const takenOf = (text: string, line: i32, event: i32): i32 => {
  const p: SseParser = new SseParser(limitsOf(line, event));
  const piece: u8[] = httpFieldBytes(text);
  const size: i32 = toI32(p.buffer().length);
  let total: i32 = 0;
  for (let round: i32 = 0; round < 4096; round += 1) {
    total = upTo(total, p.feed(piece, 0, toI32(piece.length)), 2147483647);
    if (p.next() < 0) {
      return toI32(p.buffer().length) === size ? total : -2;
    }
  }
  return -1;
};

const framing = (t: Suite): void => {
  t.eqStr("an event of one data line", read("data: hello\n\n"), "|hello||-1 0");
  t.eqStr("an empty stream", read(""), "0");
  t.eqStr("LF, CR and CR LF each end a line", read("data:a\ndata:b\rdata:c\r\ndata:d\n\n"), "|a\\nb\\nc\\nd||-1 0");
  t.eqStr("CR LF CR LF is one empty line", read("data:a\r\n\r\ndata:b\r\n\r\n"), "|a||-1 |b||-1 0");
  t.eqStr("CR CR ends an event", read("data:a\r\rdata:b\r\r"), "|a||-1 |b||-1 0");
  t.eqStr("LF CR is two endings", read("data:a\n\rdata:b\n\r"), "|a||-1 |b||-1 0");
  t.eqStr("many empty lines are one event's end", read("\n\r\n\rdata:a\n\n\n\r\r\n\n"), "|a||-1 0");
  t.eqStr("an event the stream ends inside is dropped", read("data:a\n\ndata:b\n"), "|a||-1 0");
  t.eqStr("a line the stream ends inside is dropped", read("data:a\n\ndata:b"), "|a||-1 0");
  t.eqStr("an id and type in a dropped event do not count", read("id:1\ndata:a\n\nid:2\nevent:x\n"), "|a|1|-1 0");
};

const marks = (t: Suite): void => {
  const mark: u8[] = [0xef, 0xbb, 0xbf];
  const limits: SseLimits = limitsOf(64, 64);
  t.eqStr("a byte order mark at the start is skipped", readBytes(after(mark, "data:a\n\n"), limits), "|a||-1 0");
  const twice: u8[] = [0xef, 0xbb, 0xbf, 0xef, 0xbb, 0xbf];
  t.eqStr("only one is", readBytes(after(twice, "data:a\n\ndata:b\n\n"), limits), "|b||-1 0");
  t.eqStr("part of one is the start of a line", readBytes(after([0xef, 0xbb], "data:a\ndata:b\n\n"), limits), "|b||-1 0");
  t.eqStr("part of one with a line's end after it is a line", readBytes(after([0xef], "\ndata:b\n\n"), limits), "|b||-1 0");
  const later: u8[] = httpFieldBytes("data:a\n\n");
  for (const b of mark) {
    later.push(b);
  }
  t.eqStr("a mark later in the stream is not skipped", readBytes(after(later, "data:b\n\n"), limits), "|a||-1 0");
  t.eqStr("a mark does not count toward its line", readBytes(after(mark, "data:a\n\n"), limitsOf(6, 64)), "|a||-1 0");
  t.eqStr("part of a mark of maxLineBytes is a line", readBytes(after([0xef], "\n"), limitsOf(1, 64)), "0");
  t.eqStr("refused: part of a mark past the line cap", readBytes(after([0xef, 0xbb], "\n"), limitsOf(1, 64)), "-1");
};

const fields = (t: Suite): void => {
  t.eqStr("a line that starts with a colon is a comment", read(": ping\n:\n:data:x\ndata:a\n\n"), "|a||-1 0");
  t.eqStr("comments alone are no event", read(": ping\n\n: ping\n\n"), "0");
  t.eqStr("one space after the colon is dropped", read("data:a\ndata: b\ndata:  c\ndata:\td\n\n"), "|a\\nb\\n c\\n\td||-1 0");
  t.eqStr("a colon in a value stays", read("data: a: b\n\n"), "|a: b||-1 0");
  t.eqStr("data lines join with LF, with none at the end", read("data:a\ndata:\ndata:b\ndata:\n\n"), "|a\\n\\nb\\n||-1 0");
  t.eqStr("a field with no colon has an empty value", read("data\n\ndata\ndata\n\ndata:"), "|||-1 |\\n||-1 0");
  t.eqStr("an event with no data line is not dispatched", read("event:x\n\ndata:a\n\n"), "|a||-1 0");
  t.eqStr("event names the type of its own event", read("event: add\ndata:a\n\ndata:b\n\n"), "add|a||-1 |b||-1 0");
  t.eqStr("the last event line counts", read("event:first\nevent:x\ndata:a\n\nevent:y\nevent\ndata:b\n\n"), "x|a||-1 |b||-1 0");
  t.eqStr(
    "an unknown field, or a known one in another case, is ignored",
    read("dat:a\ndatum:a\ndatas:a\nData:a\n data:a\ndata :a\nretryy:1\neventful:x\nidx:9\ndata:b\n\n"),
    "|b||-1 0",
  );
  t.eqStr("a NUL in a name makes another field", readBytes(after([0], "data:a\ndata:b\n\n"), limitsOf(64, 64)), "|b||-1 0");
  // The eight last bytes of this name are how the parser packs the name `data`.
  t.eqStr("a long name that ends as a known one", readBytes(after([120, 0, 0, 0, 1], "data:a\ndata:b\n\n"), limitsOf(64, 64)), "|b||-1 0");
  // `é` as Latin-1 and an unfinished UTF-8 sequence, neither of them UTF-8.
  const p: SseParser = new SseParser(limitsOf(64, 64));
  const raw: u8[] = [100, 97, 116, 97, 58, 233, 0, 195, 10, 10];
  p.feed(raw, 0, 10);
  t.eqI32("bytes that are not UTF-8 are an event", p.next(), SSE_EVENT);
  const held: readonly u8[] = p.buffer();
  const at: i32 = p.dataStart;
  t.ok("and are answered as sent", p.dataLength === 3 && at === 0 && held.length > 2 && held[0] === 233 && held[1] === 0 && held[2] === 195);
};

const ids = (t: Suite): void => {
  t.eqStr("an id lasts until another", read("id: 1\ndata:a\n\ndata:b\n\nid:22\ndata:c\n\n"), "|a|1|-1 |b|1|-1 |c|22|-1 0");
  t.eqStr("an empty id clears it", read("id:1\ndata:a\n\nid\ndata:b\n\nid:2\ndata:c\n\nid:\ndata:d\n\n"), "|a|1|-1 |b||-1 |c|2|-1 |d||-1 0");
  t.eqStr("the last id line of an event counts", read("id:1\nid:2\ndata:a\n\n"), "|a|2|-1 0");
  t.eqStr("an id counts in an event with no data", read("id:7\n\ndata:a\n\n"), "|a|7|-1 0");
  const nul: u8[] = httpFieldBytes("id:1\nid:2");
  nul.push(0);
  t.eqStr("an id that holds a NUL is ignored", readBytes(after(nul, "3\ndata:a\n\n"), limitsOf(64, 64)), "|a|1|-1 0");
  t.eqStr("and the next id is not", readBytes(after(nul, "3\nid:4\ndata:a\n\n"), limitsOf(64, 64)), "|a|4|-1 0");
  const p: SseParser = new SseParser(limitsOf(64, 64));
  const some: u8[] = httpFieldBytes("id:5\ndata:a\n");
  p.feed(some, 0, toI32(some.length));
  t.eqStr("an id waits for its event's end", idOf(p), "none");
  p.end();
  t.eqStr("and is dropped with the event", idOf(p), "none");
  const cleared: SseParser = new SseParser(limitsOf(64, 64));
  const blank: u8[] = httpFieldBytes("id\n\n");
  cleared.feed(blank, 0, toI32(blank.length));
  t.eqStr("an id cleared by an empty one is not none", idOf(cleared), "");
};

const retries = (t: Suite): void => {
  t.eqStr("retry sets the reconnection time", read("retry: 1500\ndata:a\n\n"), "|a||1500 0");
  t.eqStr("a retry lasts until another", read("retry:10\ndata:a\n\ndata:b\n\nretry:0\ndata:c\n\n"), "|a||10 |b||10 |c||0 0");
  t.eqStr("a retry counts at its line's end", read("retry:7\n\ndata:a\n\n"), "|a||7 0");
  t.eqStr("leading zeros are digits", read("retry:0000000000000000000012\ndata:a\n\n"), "|a||12 0");
  t.eqStr(
    "a retry that is not digits alone is ignored",
    read("retry:5\nretry:1x\nretry:-1\nretry:+1\nretry:1.5\nretry:  1\nretry:1 \nretry:x1\nretry:/\nretry::\ndata:a\n\n"),
    "|a||5 0",
  );
  t.eqStr("an empty retry is ignored", read("retry:5\nretry:\nretry\nretry: \ndata:a\n\n"), "|a||5 0");
  t.eqStr("2147483647 is the largest retry", read("retry:2147483647\ndata:a\n\n"), "|a||2147483647 0");
  t.eqStr("2147483648 is ignored", read("retry:5\nretry:2147483648\ndata:a\n\n"), "|a||5 0");
  t.eqStr("a digit after the overflow starts no new number", read("retry:5\nretry:21474836481\ndata:a\n\n"), "|a||5 0");
  t.eqStr("a value of 40 digits is ignored", read(`retry:5\nretry:${repeat("9", 40)}\ndata:a\n\n`), "|a||5 0");
  t.eqStr("and the next retry is not", read("retry:x\nretry:6\ndata:a\n\n"), "|a||6 0");
  t.eqStr("4294967296 is not 0", read("retry:4294967296\ndata:a\n\n"), "|a||-1 0");
  t.eqStr("4294967297 is not 1", read("retry:4294967297\ndata:a\n\n"), "|a||-1 0");
};

const caps = (t: Suite): void => {
  t.eqStr("a line of maxLineBytes", limited("data:a\n\ndata:123\n\n", 8, 64), "|a||-1 |123||-1 0");
  t.eqStr("refused: a data line one byte longer", limited("data:a\n\ndata:1234\n\n", 8, 64), "|a||-1 -1");
  t.eqStr("refused: a comment one byte longer", limited(":1234567\ndata:a\n\n:12345678\n", 8, 64), "|a||-1 -1");
  t.eqStr("refused: a name one byte longer", limited("abcdefghi", 8, 64), "-1");
  t.eqStr("refused: an id line one byte longer", limited("id:123456", 8, 64), "-1");
  t.eqStr("an event of maxEventBytes", limited("data:1234\ndata:567\n\n", 64, 8), "|1234\\n567||-1 0");
  t.eqStr("refused: an event one byte larger", limited("data:1234\ndata:5678\n\n", 64, 8), "-2");
  t.eqStr("refused: the LF that joins one line more", limited("data:12345678\ndata\n\n", 64, 8), "-2");
  t.eqStr("a type and data of maxEventBytes together", limited("event:123\ndata:45678\n\n", 64, 8), "123|45678||-1 0");
  t.eqStr("refused: a type and data one byte larger", limited("event:123\ndata:456789\n\n", 64, 8), "-2");
  t.eqStr("refused: data and a type one byte larger", limited("data:456789\nevent:123\n\n", 64, 8), "-2");
  t.eqStr("refused: a joining LF that a type leaves no room for", limited("data:12345\nevent:123\ndata\n\n", 64, 8), "-2");
  t.eqStr("a type that replaces another gives its bytes back", limited("event:12345678\nevent:1\ndata:4567890\n\n", 64, 8), "1|4567890||-1 0");
  t.eqStr("each event has the whole cap", limited(repeat("data:12345678\n\n", 3), 64, 8), "|12345678||-1 |12345678||-1 |12345678||-1 0");
  t.eqStr("an event not dispatched gives its bytes back", limited("event:12345678\n\ndata:12345678\n\n", 64, 8), "|12345678||-1 0");
  t.eqStr("caps of 0 take empty lines", limited("\n\r\n\n", 0, 0), "0");
  t.eqStr("refused: a byte with caps of 0", limited("\n:", 0, 0), "-1");
  t.eqStr("a cap below 0 is 0", limited("\n:", -5, -5), "-1");
  t.eqStr("and takes empty lines", limited("\n\r\n\n", -5, -5), "0");
  t.eqStr("refused: data with an event cap of 0", limited("data\n\ndata:a", 64, 0), "|||-1 -2");
  t.eqI32("an endless line stops at the cap", takenOf("aaaaaaaaaa", 1000, 4096), 1000);
  // 455 lines hold 4,094 bytes with their LFs, and the next has room for its own LF and one byte.
  t.eqI32("an endless event stops at the cap", takenOf("data:12345678\n", 1000, 4096), 6376);
  t.eqI32("an endless run of comments is not refused", takenOf(": ping\n", 1000, 4096), -1);
  const limits: SseLimits = new SseLimits();
  const line: string = whole(httpFieldBytes(repeat("a", 65536)), limits);
  t.eqStr("65,536 bytes of one line with the default limits", line, "0");
  t.eqStr("refused: 65,537", whole(httpFieldBytes(repeat("a", 65537)), limits), "-1");
  // 1,024 lines of 1,024 bytes with the LFs that join them, the last without one.
  const data: string = repeat(`data:${repeat("x", 1023)}\n`, 1024);
  const large: SseParser = new SseParser(limits);
  const bytes: u8[] = httpFieldBytes(`${data}data\n\n`);
  t.eqI32("1,048,576 bytes of data with the default limits", large.feed(bytes, 0, toI32(bytes.length)), toI32(bytes.length));
  t.ok("is one event", large.next() === SSE_EVENT && large.dataLength === 1048576);
  const larger: SseParser = new SseParser(limits);
  const more: u8[] = httpFieldBytes(`${data}data:x\n\n`);
  larger.feed(more, 0, toI32(more.length));
  t.eqI32("refused: 1,048,577", larger.next(), SSE_ERR_EVENT_TOO_LARGE);
};

const calls = (t: Suite): void => {
  const p: SseParser = new SseParser(limitsOf(16, 16));
  const b: u8[] = httpFieldBytes("event:x\ndata:ab\n\ndata:c\n\n");
  const n: i32 = toI32(b.length);
  t.eqI32("next before any byte", p.next(), SSE_NEED_MORE);
  t.eqI32("a window that starts below 0", p.feed(b, -1, 1), 0);
  t.eqI32("a window of negative length", p.feed(b, 0, -1), 0);
  t.eqI32("a window that starts past the array", p.feed(b, 26, 0), 0);
  t.eqI32("a window that ends past the array", p.feed(b, 1, n), 0);
  t.eqI32("a window whose end passes 2^31", p.feed(b, 1, 2147483647), 0);
  t.eqI32("no bytes", p.feed(b, n, 0), 0);
  t.eqI32("feed stops at an event's end", p.feed(b, 0, n), 17);
  t.eqI32("feed takes nothing while an event waits", p.feed(b, 17, n - 17), 0);
  t.eqI32("next answers the event", p.next(), SSE_EVENT);
  t.eqStr("whose ranges are its type and data", eventOf(p), "x|ab||-1");
  t.eqI32("once", p.next(), SSE_NEED_MORE);
  t.ok("and the ranges are then empty", p.eventStart === 0 && p.eventLength === 0 && p.dataStart === 0 && p.dataLength === 0);
  t.eqI32("feed takes the rest", p.feed(b, 17, n - 17), 8);
  t.eqI32("end keeps an event that waits", p.end(), SSE_NEED_MORE);
  t.eqI32("for next to answer", p.next(), SSE_EVENT);
  t.eqStr("as it was", eventOf(p), "|c||-1");
  t.eqI32("feed takes nothing after end", p.feed(b, 0, n), 0);

  const long: SseParser = new SseParser(limitsOf(8, 16));
  const bad: u8[] = httpFieldBytes("data:a\n\n123456789\ndata:b\n\n");
  long.feed(bad, 0, 8);
  t.eqI32("an event before the refused line", long.next(), SSE_EVENT);
  t.eqI32("feed takes the bytes before the one refused", long.feed(bad, 8, toI32(bad.length) - 8), 8);
  t.eqI32("next answers the code", long.next(), SSE_ERR_LINE_TOO_LONG);
  t.eqI32("and again", long.next(), SSE_ERR_LINE_TOO_LONG);
  t.eqI32("feed takes nothing once refused", long.feed(bad, 18, 8), 0);
  t.eqI32("and end answers the code", long.end(), SSE_ERR_LINE_TOO_LONG);
  const mark: SseParser = new SseParser(limitsOf(0, 0));
  t.eqI32("nor the line ending after part of a mark refused", mark.feed(after([0xef], "\n"), 0, 2), 1);

  // The LF that joins a second data line is refused at that line's `:`.
  const joined: SseParser = new SseParser(limitsOf(64, 8));
  t.eqI32("nor the colon whose LF was refused", joined.feed(httpFieldBytes("data:12345678\ndata:"), 0, 19), 18);

  // The limits are read once, by the constructor.
  const limits: SseLimits = limitsOf(8, 16);
  const kept: SseParser = new SseParser(limits);
  limits.maxLineBytes = 64;
  kept.feed(bad, 8, 10);
  t.eqI32("a limit changed later changes nothing", kept.next(), SSE_ERR_LINE_TOO_LONG);
};

export const main = (): i32 => {
  const t: Suite = new Suite("net_sse");
  framing(t);
  marks(t);
  fields(t);
  ids(t);
  retries(t);
  caps(t);
  calls(t);
  return t.done();
};
