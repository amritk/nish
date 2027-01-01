// WP68 S8 (docs/wp68-shared-libraries.md §16): every module that grows a byte
// buffer, driven through its public API with inputs that grow it. Each case
// starts from a fresh parser, decoder, buffer or handler, so each round grows
// from the first size; bench/http1-request/ mostly takes `http1Reserve`'s early
// return and the other modules had no bench that grew a buffer at all.
//
//   build/nish bench/wp68-grow.ts --allow-panics --link build/wp68-grow --profile speed
//   taskset -c 2 build/wp68-grow
//
// For each case it prints the least time of the rounds and the length the
// buffer ended at, which is its peak: no buffer here ever shrinks. It calls the
// shipped modules and imports nothing a base commit lacks, so
// `node bench/wp68-grow.mjs --base <nish>` builds this same source against
// two trees and interleaves them. The program exits 1 when a case does not
// read back what it was fed.
//
// Not reported: the peak of `ServeExchange.pending`, serve.ts's buffer for the
// part of an answer that does not fit the connection's output. The class is
// private, so no peak of it was measured. The `serve_body` case grows it, and
// tests/link/wp68_grow holds the rule that sizes it, not the buffer.
import { readable, spawn, writable } from "nish:async"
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
} from "nish:net"
import { monotonicNanos } from "nish:process"
import { Region, enterWith, free, regionWith } from "nish:region"
import { tryCopyBytes } from "nish/bytes"
import { HandlerLimits, HttpHandler, HttpRequest } from "nish/net/handler"
import {
  HTTP1_BODY,
  HTTP1_END,
  HTTP1_ERROR,
  HTTP1_HEAD,
  HTTP1_NEED_MORE,
  Http1Parser,
} from "nish/net/http1-codec"
import { Http1ResponseParser } from "nish/net/http1-client-codec"
import { quicPushCrypto, quicPushPadding } from "nish/net/quic-frame"
import { Router, RouterLimits } from "nish/net/router"
import { Request, Response, ServeLimits, ServeStats, serveOn } from "nish/net/serve"
import { WS_MESSAGE, WS_OP_BINARY, WS_OP_CONTINUATION, WsDecoder, websocketFrame } from "nish/net/websocket"
import { least } from "./wp68-report"

const ROUNDS: i32 = 9
/** Passes a round for the cases with no socket. */
const PASSES: i32 = 200
/** Requests a round for the two loopback cases, each on a fresh record where the module allows it. */
const LOOPBACK: i32 = 8
const PIECE: i32 = 1000
const BIG_BODY: i32 = 300000

/** One case: its name, its least time, and the peaks of the buffers it grew. */
class Case {
  name: string
  best: i64 = -1
  peak: i32 = 0
  second: i32 = 0
  failed: boolean = false

  constructor(name: string) {
    this.name = name
  }

  /** Keeps the larger of each peak seen. */
  grew(peak: i32, second: i32): void {
    this.peak = peak > this.peak ? peak : this.peak
    this.second = second > this.second ? second : this.second
  }
}

const ascii = (text: string): u8[] => {
  const out: u8[] = new Array<u8>(text.length)
  for (let i: i32 = 0; i < text.length && i < out.length; i += 1) {
    out[i] = toU8(text.charCodeAt(i))
  }
  return out
}

/** `n` bytes that are not all alike. */
const filler = (n: i32): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i += 1) {
    out.push(toU8(97 + (i % 26)))
  }
  return out
}

/** `start`, then forty field lines of about 200 bytes, then `last` and the empty line. */
const longHead = (start: string, last: string): u8[] => {
  const parts: string[] = [start]
  const word: string = "0123456789abcdefghijklmnopqrstuvwxyz"
  const value: string = `${word}${word}${word}${word}${word}`
  for (let i: i32 = 0; i < 40; i += 1) {
    parts.push(`x-field-${i}: ${value}\r\n`)
  }
  parts.push(`${last}\r\n\r\n`)
  return ascii(parts.join(""))
}

/** `a`, then `b`. */
const joined = (a: u8[], b: u8[]): u8[] => {
  const out: u8[] = new Array<u8>(a.length + b.length)
  tryCopyBytes(out, 0, a, 0, a.length)
  tryCopyBytes(out, a.length, b, 0, b.length)
  return out
}

/** One masked binary message of `payload`, cut into frames of `each` bytes. */
const masked = (payload: u8[], each: i32): u8[] => {
  let out: u8[] = []
  const key: u8[] = [0x11, 0x22, 0x33, 0x44]
  const size: i32 = toI32(payload.length)
  for (let at: i32 = 0; at < size; at += each) {
    const len: i32 = size - at < each ? size - at : each
    const op: i32 = at === 0 ? WS_OP_BINARY : WS_OP_CONTINUATION
    const frame: u8[] | null = websocketFrame(at + len === size, op, payload, at, len, key)
    if (frame === null) {
      return []
    }
    out = joined(out, frame)
  }
  return out
}

/** What one pass answers: the peaks of its two buffers, and how much it read back. */
class Grown {
  peak: i32
  second: i32
  got: i32

  constructor(peak: i32, second: i32, got: i32) {
    this.peak = peak
    this.second = second
    this.got = got
  }
}

/**
 * Copies the next piece of `wire` into `into`, as a socket read would: a region
 * keeps no memory from outside it, and a parser may keep what it is fed. The
 * answer is the piece's length.
 */
const piece = (into: u8[], wire: u8[], at: i32): i32 => {
  const left: i32 = toI32(wire.length) - at
  const room: i32 = toI32(into.length)
  const len: i32 = left < room ? left : room
  return tryCopyBytes(into, 0, wire, at, len) ? len : 0
}

/** An 8 KB request head fed in pieces, each parsed as it lands: the head buffer grows, the input compacts. */
const serverHead = (wire: u8[]): Grown => {
  const p = new Http1Parser(8192, 65536, 100, 1 << 20)
  const size: i32 = toI32(wire.length)
  const into: u8[] = new Array<u8>(PIECE)
  let heads: i32 = 0
  for (let at: i32 = 0; at < size; at += PIECE) {
    p.feed(into, 0, piece(into, wire, at))
    if (p.next() === HTTP1_HEAD) {
      heads += 1
    }
  }
  return new Grown(toI32(p.buf.length), toI32(p.head.length), heads)
}

/** The same head fed whole before it is parsed: the input buffer grows, piece by piece. */
const serverInput = (wire: u8[]): Grown => {
  const p = new Http1Parser(8192, 65536, 100, 1 << 20)
  const size: i32 = toI32(wire.length)
  const into: u8[] = new Array<u8>(PIECE)
  for (let at: i32 = 0; at < size; at += PIECE) {
    p.feed(into, 0, piece(into, wire, at))
  }
  const heads: i32 = p.next() === HTTP1_HEAD ? 1 : 0
  return new Grown(toI32(p.buf.length), toI32(p.head.length), heads)
}

/** A response: its head parsed a piece at a time, then the rest of its body, fed whole before it is read. */
const clientResponse = (wire: u8[]): Grown => {
  const p = new Http1ResponseParser(8192, 65536, 100, toI64(1 << 24), 8192)
  p.expect(false, false)
  const size: i32 = toI32(wire.length)
  const small: u8[] = new Array<u8>(PIECE)
  const large: u8[] = new Array<u8>(16384)
  let at: i32 = 0
  let heads: i32 = 0
  while (at < size && heads === 0) {
    const len: i32 = piece(small, wire, at)
    p.feed(small, 0, len)
    at += len
    heads = p.next() === HTTP1_HEAD ? 1 : 0
  }
  while (at < size) {
    const len: i32 = piece(large, wire, at)
    p.feed(large, 0, len)
    at += len
  }
  let read: i32 = 0
  let event: i32 = p.next()
  while (event !== HTTP1_NEED_MORE && event !== HTTP1_ERROR && event !== HTTP1_END) {
    if (event === HTTP1_BODY) {
      read += p.bodyLen
    }
    event = p.next()
  }
  return new Grown(toI32(p.buf.length), toI32(p.head.length), read)
}

/** `wire` through a fresh decoder in pieces of 4 KB: the length of the one message that comes back. */
const decoded = (wire: u8[]): Grown => {
  const d = new WsDecoder(true, 1 << 20)
  const size: i32 = toI32(wire.length)
  const into: u8[] = new Array<u8>(4096)
  let got: i32 = -1
  for (let at: i32 = 0; at < size; at += 4096) {
    d.feed(into, 0, piece(into, wire, at))
    if (d.next() === WS_MESSAGE) {
      got = d.dataLen
    }
  }
  return new Grown(toI32(d.buf.length), toI32(d.message.length), got)
}

/** A 1200-byte datagram's frames: a CRYPTO frame, then PADDING to the end. */
const quicDatagram = (data: u8[]): Grown => {
  const out: u8[] = []
  const pushed: boolean = quicPushCrypto(out, 0, data, 0, 600)
  quicPushPadding(out, 1200 - toI32(out.length))
  return new Grown(toI32(out.length), 0, pushed ? 1 : 0)
}

/** Copies a pass's three numbers out of its region. */
const readOut = (g: Grown, out: i32[]): i32 => {
  out[0] = g.peak
  out[1] = g.second
  out[2] = g.got
  return 0
}

/** A region holding what one pass of the case numbered `which` answered. */
const passed = (which: i32, wire: u8[]): Region<Grown> => {
  if (which === 0) {
    return regionWith(wire, serverHead)
  }
  if (which === 1) {
    return regionWith(wire, serverInput)
  }
  if (which === 2) {
    return regionWith(wire, clientResponse)
  }
  return which === 5 ? regionWith(wire, quicDatagram) : regionWith(wire, decoded)
}

/** `size` bytes of request: a POST of `body` to `/up`. */
const post = (body: u8[]): u8[] => {
  const head: u8[] = ascii(`POST /up HTTP/1.1\r\nhost: t\r\ncontent-length: ${body.length}\r\n\r\n`)
  return joined(head, body)
}

/** A socket connecting to the loopback `port`; a write answers -11 until it has. */
const connecting = (port: i32): i32 => {
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", port)
  return tcpConnect(addr)
}

/** `LOOPBACK` requests, each on a handler of its own, so its record's body starts empty. */
const handlerBody = (c: Case, wire: u8[]): void => {
  const type: u8[] = ascii("text/plain")
  for (let k: i32 = 0; k < LOOPBACK; k += 1) {
    const router = new Router(new RouterLimits())
    router.add("POST", "/up")
    const limits = new HandlerLimits()
    limits.slots = 4
    limits.http.maxBody = 1 << 20
    const listener: i32 = tcpListen("127.0.0.1", 0, 4)
    const h = new HttpHandler(limits, listener, router)
    const fd: i32 = connecting(netLocalPort(listener))
    const size: i32 = toI32(wire.length)
    const patience: i64 = 10000000000
    const deadline: i64 = monotonicNanos() + patience
    let at: i32 = 0
    let body: i32 = -1
    while (body < 0 && monotonicNanos() < deadline) {
      const n: i32 = at < size ? netWrite(fd, wire, at, size - at) : 0
      at += n > 0 ? n : 0
      h.wait(toI32(1))
      const r: HttpRequest | null = h.take()
      if (r !== null) {
        body = r.bodyLength
        c.grew(toI32(r.body.length), toI32(r.head.length))
        h.send(r, 200, type, type, toI32(0), toI32(type.length))
      }
    }
    c.failed = c.failed || body !== BIG_BODY
    netClose(fd)
    netClose(listener)
  }
}

/** Sends `wire` and reads the answer to its end, then the next request; says so on `doneFd`. */
const serveClient = async (port: i32, wire: u8[], answer: i32, doneFd: i32): Promise<void> => {
  const into: u8[] = new Array<u8>(65536)
  for (let k: i32 = 0; k < LOOPBACK; k += 1) {
    const fd: i32 = connecting(port)
    await writable(fd)
    if (connectResult(fd) !== 0) {
      panic("connect failed")
    }
    let at: i32 = 0
    while (at < toI32(wire.length)) {
      const n: i32 = netWrite(fd, wire, at, toI32(wire.length) - at)
      if (n > 0) {
        at += n
      } else {
        await writable(fd)
      }
    }
    let got: i32 = 0
    while (got < answer) {
      const n: i32 = netRead(fd, into, 0, 65536)
      if (n > 0) {
        got += n
      } else if (n === -11) {
        await readable(fd)
      } else {
        panic("the answer ended early")
      }
    }
    netClose(fd)
  }
  netWrite(doneFd, into, 0, 1)
}

/** Answers with the body it was sent, which is longer than the output: `body` and `pending` both grow. */
const serveBody = async (c: Case, wire: u8[]): Promise<void> => {
  const router = new Router(new RouterLimits())
  router.add("POST", "/up")
  const limits = new ServeLimits()
  limits.connections = 4
  limits.inFlight = 4
  limits.maxRequests = LOOPBACK
  limits.responseBytes = BIG_BODY
  limits.idleTimeout = 5000
  const listener: i32 = tcpListen("127.0.0.1", 0, 4)
  const fds: i32[] = [0, 0]
  unixSocketPair(NET_UNIX_STREAM, fds)
  const stats = new ServeStats()
  const seen: i32[] = [0, 0, 0]
  spawn(serveClient(netLocalPort(listener), wire, BIG_BODY, fds[1]))
  await serveOn(
    listener,
    router,
    limits,
    // biome-ignore lint/suspicious/useAwait: `serveOn` takes an async handler, and this answer waits on nothing
    async (req: Request): Promise<Response> => {
      const raw: HttpRequest = req.raw
      seen[0] = toI32(raw.body.length)
      seen[1] = toI32(raw.head.length)
      seen[2] += raw.bodyLength === BIG_BODY ? 1 : 0
      const back: u8[] = new Array<u8>(BIG_BODY)
      seen[2] += tryCopyBytes(back, 0, raw.body, 0, BIG_BODY) ? 1 : 0
      return new Response(200).bytes("text/plain", back, 0, BIG_BODY)
    },
    stats
  )
  await readable(fds[0])
  c.failed = c.failed || seen[2] !== 2 * LOOPBACK
  c.grew(seen[0], seen[1])
  netClose(fds[0])
  netClose(fds[1])
  netClose(listener)
}

export const main = async (): Promise<i32> => {
  const requestHead: u8[] = longHead("GET /a HTTP/1.1\r\nhost: t\r\n", "x-last: 1")
  const body: u8[] = filler(BIG_BODY)
  const responseHead: u8[] = longHead("HTTP/1.1 200 OK\r\n", `content-length: ${BIG_BODY}`)
  const response: u8[] = joined(responseHead, body)
  const upload: u8[] = post(body)
  const message: u8[] = filler(100000)
  const wires: u8[][] = [
    requestHead,
    requestHead,
    response,
    masked(message, 100000),
    masked(message, 3000),
    message,
    upload,
    upload,
  ]
  // What each pass has to read back: one head, a body, a message, or one frame.
  const wanted: i32[] = [1, 1, BIG_BODY, 100000, 100000, 1]
  const cases: Case[] = [
    new Case("http1_head"),
    new Case("http1_input"),
    new Case("client_response"),
    new Case("websocket_whole"),
    new Case("websocket_parts"),
    new Case("quic_datagram"),
    new Case("handler_body"),
    new Case("serve_body"),
  ]
  const out: i32[] = [0, 0, 0]
  for (let round: i32 = 0; round < ROUNDS; round += 1) {
    for (let k: i32 = 0; k < 8; k += 1) {
      // The first case moves with the round, so no case always runs cold.
      const which: i32 = (k + round) % 8
      if (which < 0 || which >= cases.length || which >= wires.length) {
        return 1
      }
      const c: Case = cases[which]
      const wire: u8[] = wires[which]
      const want: i32 = which < wanted.length ? wanted[which] : 0
      const from: i64 = monotonicNanos()
      if (which === 6) {
        handlerBody(c, wire)
      } else if (which === 7) {
        await serveBody(c, wire)
      } else {
        for (let pass: i32 = 0; pass < PASSES; pass += 1) {
          const r: Region<Grown> = passed(which, wire)
          enterWith(r, out, readOut)
          free(r)
          c.grew(out[0], out[1])
          c.failed = c.failed || out[2] !== want
        }
      }
      c.best = least(c.best, monotonicNanos() - from)
    }
  }
  let failed: i32 = 0
  for (const c of cases) {
    console.log(`${c.name}: ${toF64(c.best) / 1000.0} us, peaks ${c.peak} and ${c.second} bytes`)
    if (c.failed) {
      console.log(`${c.name}: did NOT read back what it was fed`)
      failed = 1
    }
  }
  return failed
}
