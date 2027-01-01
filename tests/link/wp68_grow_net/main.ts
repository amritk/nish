// The two `std/net` buffers that grow only behind a socket: a request's body in
// `HttpHandler` and in `serve`, and the part of an answer the connection's
// output had no room for (`ServeExchange.pending`). Each is a 300000-byte
// request over loopback, whose bytes have to come back as they were sent. The
// lengths the buffers end at are the ones the modules' own grow functions
// reached before `nish/molecules/grow`; tests/link/wp68_grow has the rest.
import { readable, spawn, writable } from "nish:async";
import {
  NET_UNIX_STREAM,
  connectResult,
  netAddress,
  netClose,
  netLocalPort,
  netRead,
  netWrite,
  tcpConnect,
  tcpListen,
  unixSocketPair,
} from "nish:net";
import { monotonicNanos } from "nish:process";
import { tryCopyBytes } from "nish/bytes";
import { HandlerLimits, HttpHandler, HttpRequest } from "nish/net/handler";
import { Router, RouterLimits } from "nish/net/router";
import { Request, Response, ServeLimits, ServeStats, serveOn } from "nish/net/serve";
import { Suite } from "nish/testing";

const BODY: i32 = 300000;

/** What the client and the server saw, for the checks after both are done. */
class Seen {
  bodyRoom: i32 = 0;
  bodyKept: boolean = false;
  /** Longer than the answer with its head, so a read never runs short of room. */
  answer: u8[] = new Array<u8>(BODY + 4096);
  answered: i32 = 0;
}

/** `text` as bytes on the end of `out`. */
const push = (out: u8[], text: string): void => {
  for (let i: i32 = 0; i < text.length; i += 1) {
    out.push(toU8(text.charCodeAt(i)));
  }
};

/** Byte `i` of the body: 251 is prime, so no shift by a power of two hides. */
const bodyByte = (i: i32): u8 => {
  return toU8(i % 251);
};

/** Whether `bytes[from ..]` starts with the whole body. */
const isBody = (bytes: u8[], from: i32): boolean => {
  if (from < 0 || toI32(bytes.length) - from < BODY) {
    return false;
  }
  for (let i: i32 = 0; i < BODY; i += 1) {
    if (bytes[from + i] !== bodyByte(i)) {
      return false;
    }
  }
  return true;
};

/** A POST of the body to `/up`. */
const upload = (): u8[] => {
  const out: u8[] = [];
  push(out, `POST /up HTTP/1.1\r\nhost: t\r\nconnection: close\r\ncontent-length: ${BODY}\r\n\r\n`);
  for (let i: i32 = 0; i < BODY; i += 1) {
    out.push(bodyByte(i));
  }
  return out;
};

const routes = (): Router => {
  const router = new Router(new RouterLimits());
  router.add("POST", "/up");
  return router;
};

const connecting = (port: i32): i32 => {
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", port);
  return tcpConnect(addr);
};

const handled = (t: Suite, wire: u8[]): void => {
  const limits = new HandlerLimits();
  limits.slots = 4;
  limits.http.maxBody = 1 << 20;
  const listener: i32 = tcpListen("127.0.0.1", 0, 4);
  const h = new HttpHandler(limits, listener, routes());
  const fd: i32 = connecting(netLocalPort(listener));
  const size: i32 = toI32(wire.length);
  const patience: i64 = 30000000000;
  const deadline: i64 = monotonicNanos() + patience;
  let at: i32 = 0;
  let taken: HttpRequest | null = null;
  while (taken === null && monotonicNanos() < deadline) {
    const n: i32 = at < size ? netWrite(fd, wire, at, size - at) : 0;
    at += n > 0 ? n : 0;
    h.wait(toI32(1));
    taken = h.take();
  }
  t.ok("handler: the request arrived", taken !== null);
  if (taken !== null) {
    t.eqI32("handler: the body is whole", taken.bodyLength, BODY);
    t.eqI32("handler: the length of `body`", toI32(taken.body.length), 524288);
    t.ok("handler: the bytes of `body`", isBody(taken.body, 0));
  }
  netClose(fd);
  netClose(listener);
};

/** Sends `wire`, reads until the server closes, and says so on `doneFd`. */
const client = async (port: i32, wire: u8[], seen: Seen, doneFd: i32): Promise<void> => {
  const fd: i32 = connecting(port);
  await writable(fd);
  const size: i32 = connectResult(fd) === 0 ? toI32(wire.length) : 0;
  let at: i32 = 0;
  while (at < size) {
    const n: i32 = netWrite(fd, wire, at, size - at);
    if (n > 0) {
      at += n;
    } else if (n === -11) {
      await writable(fd);
    } else {
      break;
    }
  }
  while (at > 0) {
    const room: i32 = toI32(seen.answer.length) - seen.answered;
    const n: i32 = netRead(fd, seen.answer, seen.answered, room);
    if (n === -11) {
      await readable(fd);
      continue;
    }
    if (n <= 0) {
      break;
    }
    seen.answered += n;
  }
  netClose(fd);
  netWrite(doneFd, wire, 0, 1);
};

const served = async (t: Suite, wire: u8[]): Promise<void> => {
  const limits = new ServeLimits();
  limits.connections = 4;
  limits.inFlight = 4;
  limits.maxRequests = 1;
  limits.responseBytes = BODY;
  const listener: i32 = tcpListen("127.0.0.1", 0, 4);
  const done: i32[] = [0, 0];
  unixSocketPair(NET_UNIX_STREAM, done);
  const seen = new Seen();
  spawn(client(netLocalPort(listener), wire, seen, done[1]));
  await serveOn(
    listener,
    routes(),
    limits,
    async (req: Request): Promise<Response> => {
      const raw: HttpRequest = req.raw;
      seen.bodyRoom = toI32(raw.body.length);
      seen.bodyKept = raw.bodyLength === BODY && isBody(raw.body, 0);
      const back: u8[] = new Array<u8>(BODY);
      tryCopyBytes(back, 0, raw.body, 0, BODY);
      return new Response(200).bytes("text/plain", back, 0, BODY);
    },
    new ServeStats()
  );
  await readable(done[0]);
  t.eqI32("serve: the length of `body`", seen.bodyRoom, 524288);
  t.ok("serve: the bytes of `body`", seen.bodyKept);
  t.ok("serve: the answer, most of it held back in `pending`", isBody(seen.answer, seen.answered - BODY));
  netClose(done[0]);
  netClose(done[1]);
  netClose(listener);
};

export const main = async (): Promise<i32> => {
  const t = new Suite("wp68 grow net");
  const wire: u8[] = upload();
  handled(t, wire);
  await served(t, wire);
  return t.done();
};
