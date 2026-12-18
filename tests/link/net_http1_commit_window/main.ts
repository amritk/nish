// `Http1Parser.commitInput` takes only bytes inside the room `reserveInput`
// made: a count past the buffer's free tail, or a negative one, answers false
// and leaves the parser as it was, where taking it would move the input's end
// past the buffer. Bytes written into the window and committed parse as fed
// ones do, and a request read in two windows, the second after the first was
// consumed, parses whole.
import { HTTP1_END, HTTP1_HEAD, HTTP1_NEED_MORE, Http1Parser } from "nish/net/http1-codec";

const write = (p: Http1Parser, text: string, at: i32): i32 => {
  const bytes: u8[] = p.inputBytes();
  let i: i32 = 0;
  while (i < text.length) {
    bytes[at + i] = toU8(text.charCodeAt(i));
    i = i + 1;
  }
  return i;
};

export const main = (): i32 => {
  const p: Http1Parser = new Http1Parser(64, 512, 16, 1024);
  console.log(`nothing asked: ${p.reserveInput(0)}`);
  const room: i32 = p.reserveInput(10);
  console.log(`room for 10: ${room}, buffer ${p.inputBytes().length}`);
  const at: i32 = p.inputEnd();
  const n: i32 = write(p, "GET /a HTTP/1.1\r\nHost: x\r\n\r\n".substring(0, room), at);
  const tail: i32 = toI32(p.inputBytes().length) - p.inputEnd();
  console.log(`past the tail refused: ${!p.commitInput(tail + 1)}, buffered ${p.buffered()}`);
  console.log(`negative refused: ${!p.commitInput(-1)}, buffered ${p.buffered()}`);
  console.log(`committed: ${p.commitInput(n)}, buffered ${p.buffered()}, event ${p.next() === HTTP1_NEED_MORE ? "need more" : "other"}`);
  const rest: string = "GET /a HTTP/1.1\r\nHost: x\r\n\r\n".substring(n);
  const second: i32 = p.reserveInput(toI32(rest.length));
  const m: i32 = write(p, rest, p.inputEnd());
  console.log(`room for ${rest.length}: ${second}, committed: ${p.commitInput(m)}`);
  console.log(`head: ${p.next() === HTTP1_HEAD}, target ${p.target}, end: ${p.next() === HTTP1_END}`);
  return 0;
};
