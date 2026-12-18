// `Http1Parser.commitInput` takes only bytes inside the room `reserveInput`
// made: a count past the buffer's free tail, or a negative one, answers false
// and leaves the parser as it was, where taking it would move the input's end
// past the buffer. Bytes written into the window and committed parse as fed
// ones do, and a request read in two windows, the second after the first was
// consumed, parses whole.
//
// Then one `Http1Server` slot over the loopback: a request that fills the
// connection's first input buffer exactly is read in place, and the read
// that follows goes to the scratch, so the buffer does not grow for bytes
// the socket never had. Every wait is bounded at two seconds.
import { netAddress, netClose, netLocalPort, netWrite, tcpConnect, tcpListen } from "nish:net";
import { HTTP1_END, HTTP1_HEAD, HTTP1_NEED_MORE, Http1Parser } from "nish/net/http1-codec";
import { H1_REQUEST, Http1Config, Http1Server } from "nish/net/http1-server";
import { ready } from "../net_write2/wait";

const write = (p: Http1Parser, text: string, at: i32): i32 => {
  const bytes: u8[] = p.inputBytes();
  if (at < 0 || at > toI32(bytes.length)) {
    return 0;
  }
  let i: i32 = 0;
  let j: i32 = at;
  while (i < text.length && j < toI32(bytes.length)) {
    bytes[j] = toU8(text.charCodeAt(i));
    i = i + 1;
    j = j + 1;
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
  const end: i32 = p.inputEnd();
  const size: i32 = toI32(p.inputBytes().length);
  const tail: i32 = end >= 0 && end < size ? size - end : 0;
  const past: i32 = tail < 1 << 20 ? tail + 1 : 1 << 20;
  console.log(`free tail: ${tail}, past it refused: ${!p.commitInput(past)}, buffered ${p.buffered()}`);
  console.log(`negative refused: ${!p.commitInput(-1)}, buffered ${p.buffered()}`);
  console.log(`committed: ${p.commitInput(n)}, buffered ${p.buffered()}, event ${p.next() === HTTP1_NEED_MORE ? "need more" : "other"}`);
  const rest: string = "GET /a HTTP/1.1\r\nHost: x\r\n\r\n".substring(n);
  const second: i32 = p.reserveInput(toI32(rest.length));
  const m: i32 = write(p, rest, p.inputEnd());
  console.log(`room for ${rest.length}: ${second}, committed: ${p.commitInput(m)}`);
  console.log(`head: ${p.next() === HTTP1_HEAD}, target ${p.target}, end: ${p.next() === HTTP1_END}`);
  exactFill();
  return 0;
};

/** A GET of exactly `size` bytes, padded with an `X-Pad` field. */
const paddedGet = (size: i32): u8[] => {
  const head: string = "GET /full HTTP/1.1\r\nHost: x\r\nX-Pad: ";
  const tail: string = "\r\n\r\n";
  const out: u8[] = [];
  for (let k: i32 = 0; k < toI32(head.length); k++) {
    out.push(toU8(head.charCodeAt(k)));
  }
  while (toI32(out.length) < size - toI32(tail.length)) {
    out.push(toU8(97));
  }
  for (let k: i32 = 0; k < toI32(tail.length); k++) {
    out.push(toU8(tail.charCodeAt(k)));
  }
  return out;
};

const exactFill = (): void => {
  const listener: i32 = tcpListen("127.0.0.1", 0, 4);
  const server: Http1Server = new Http1Server(new Http1Config(), listener, 1);
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", netLocalPort(listener));
  const client: i32 = tcpConnect(addr);
  const slot: i32 = ready(listener, 1) ? server.accept() : -1;
  if (slot < 0 || !ready(client, 2)) {
    console.log("exact fill: the loopback pair did not come up");
    return;
  }
  const request: u8[] = paddedGet(1024);
  const sent: i32 = netWrite(client, request, 0, toI32(request.length));
  if (ready(server.fd(slot), 1)) {
    server.readable(slot);
  }
  const buffer: i32 = toI32(server.connection(slot).parser.inputBytes().length);
  console.log(`exact fill: sent ${sent}, input buffer ${buffer}, request: ${server.next(slot) === H1_REQUEST}`);
  netClose(client);
  server.close(slot);
  netClose(listener);
};
