// `HttpServerLimits.minEvents` and `maxWaitUs` through `HttpServer`. It is not
// a `main.ts`, so the generic link runner does not run it; tests/run.js's
// `net_ring` section builds it and runs each mode.
//
// `minzero` and `waitus`: a server with `minEvents` 0 or `maxWaitUs`
// 1,000,001 is refused, and `whyRefused` names the limit, its value and its
// range.
//
// `plain` and `batch`: an `HttpServer` on a ring listener with the default
// limits (`plain`) or with `minEvents` 64 and `maxWaitUs` 300,000 (`batch`)
// answers `CLIENTS` keep-alive connections, each one `GET /`, and prints the
// answer every client read. The first request arrives alone: `plain` must
// take it in under 200 ms, and `batch`, whose window cannot fill with 64 pairs
// and whose bound is 300 ms, must hold the turn that takes it for at least
// 250 ms and under 1,500 ms, so a gate removed, or a bound ignored or
// widened, fails it. The answers must all be one byte string, and the section
// compares the line of `plain` with the line of `batch`.
//
// `queued`: with requests already queued, the next wait must not hold its turn
// for the window (under 150 ms).
//
// Exit 2 says the kernel refused rings.
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { Http1Config } from "nish/net/http1-server"
import { Router, RouterLimits } from "nish/net/router"
import { bare } from "../net_http_server/taken"
import {
  NET_LISTEN_RING,
  netAddress,
  netClose,
  netLocalPort,
  netRead,
  netRingState,
  netWrite,
  tcpConnect,
  tcpListenFlags,
} from "nish:net"

/** The connections: the first alone, then the rest together. */
const CLIENTS: i32 = 16
/** What `netRead` answers when nothing has arrived. */
const WOULD_BLOCK: i32 = -11
/** The longest the program waits for anything, in nanoseconds: 30 s. */
const PATIENCE: i64 = 30000000000
/** One `GET /`. */
const REQUEST: string = "GET / HTTP/1.1\r\nHost: t\r\n\r\n"
const NANOS_PER_MS: i64 = 1000000

class Client {
  fd: i32 = -1
  sent: boolean = false
  got: string = ""
  done: boolean = false
}

/** `text` as bytes: ASCII only. */
const bytes = (text: string): u8[] => {
  const out: u8[] = new Array<u8>(toI32(text.length))
  for (let k: i32 = 0; k < toI32(out.length); k++) {
    out[k] = toU8(text.charCodeAt(k))
  }
  return out
}

/** `text` with its CR and LF spelled, so one line holds an answer. */
const spelled = (text: string): string => {
  let out: string = ""
  for (let k: i32 = 0; k < toI32(text.length); k++) {
    const ch: i32 = toI32(text.charCodeAt(k))
    out = ch === 13 ? out + "\\r" : ch === 10 ? out + "\\n" : out + text.substring(k, k + 1)
  }
  return out
}

/** `text` without its `Date` header's value, which moves with the clock. */
const undated = (text: string): string => {
  const at: i32 = text.indexOf("Date: ")
  const end: i32 = at < 0 ? -1 : text.indexOf("\r\n", at)
  return at < 0 || end < 0 ? text : text.substring(0, at) + text.substring(end)
}

/** Sends `c`'s request once its socket takes it, and reads what has come. */
const step = (c: Client, request: u8[], buf: u8[]): void => {
  if (!c.sent) {
    c.sent = netWrite(c.fd, request, 0, toI32(request.length)) === toI32(request.length)
    return
  }
  if (c.done) {
    return
  }
  const n: i32 = netRead(c.fd, buf, 0, toI32(buf.length))
  if (n > 0) {
    for (let k: i32 = 0; k < n; k++) {
      c.got = c.got + String.fromCharCode(toI32(buf[k]))
    }
    c.done = c.got.indexOf("\r\n\r\n") >= 0
  } else if (n !== WOULD_BLOCK) {
    c.done = true
  }
}

/** The served run: `batched` sets the two limits. */
const serve = (batched: boolean): i32 => {
  const listener: i32 = tcpListenFlags("127.0.0.1", 0, 1024, NET_LISTEN_RING)
  const state: i32 = netRingState()
  if (listener < 0 || state < 0) {
    console.log(`rings refused: ${state}`)
    return 2
  }
  const limits = new HttpServerLimits()
  if (batched) {
    limits.minEvents = 64
    limits.maxWaitUs = 300000
  }
  const router = new Router(new RouterLimits())
  const ROOT: i32 = router.add("GET", "/")
  const server = new HttpServer(limits, router)
  const port: i32 = netLocalPort(listener)
  server.listenHttp1(listener, new Http1Config(), 64)
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", port)
  const request: u8[] = bytes(REQUEST)
  const buf: u8[] = new Array<u8>(4096)
  const clients: Client[] = []
  const deadline: i64 = monotonicNanos() + PATIENCE

  // The first request alone: how long until the server holds it.
  const first = new Client()
  first.fd = tcpConnect(addr)
  clients.push(first)
  while (!first.sent && monotonicNanos() < deadline) {
    step(first, request, buf)
  }
  const began: i64 = monotonicNanos()
  let answered: i32 = 0
  let held: i64 = -1
  while (held < 0 && monotonicNanos() < deadline) {
    server.wait(2000)
    if (server.ready()) {
      held = (monotonicNanos() - began) / NANOS_PER_MS
    }
  }
  if (held < 0) {
    console.log("the first request never reached the server")
    return 1
  }
  if (!batched && held >= 200) {
    console.log(`plain: the first request took ${held} ms to reach the server`)
    return 1
  }
  if (batched && (held < 250 || held >= 1500)) {
    console.log(`batch: the first request reached the server in ${held} ms, not within the window of 300 ms`)
    return 1
  }

  // The rest together, and every one answered.
  for (let k: i32 = 1; k < CLIENTS; k++) {
    const c = new Client()
    c.fd = tcpConnect(addr)
    clients.push(c)
  }
  while (answered < CLIENTS && monotonicNanos() < deadline) {
    server.wait(50)
    while (server.ready()) {
      const r: HttpServerRequest | null = server.take()
      if (r === null) {
        break
      }
      if (r.route === ROOT) {
        server.empty(r, 200)
        answered += 1
      } else {
        server.refuse(r)
      }
    }
    for (const c of clients) {
      step(c, request, buf)
    }
  }
  let pending: boolean = true
  while (pending && monotonicNanos() < deadline) {
    server.wait(50)
    pending = false
    for (const c of clients) {
      step(c, request, buf)
      pending = pending || !c.done
    }
  }
  for (const c of clients) {
    netClose(c.fd)
  }
  let same: boolean = true
  for (const c of clients) {
    same = same && c.done && undated(c.got) === undated(clients[0].got)
  }
  if (answered < CLIENTS || !same) {
    console.log(`${answered} of ${CLIENTS} answered, answers identical: ${same}`)
    return 1
  }
  console.log(`served ${CLIENTS}: ${spelled(clients[0].got)}`)
  return 0
}

/**
 * `queued`: `minEvents` 64 and `maxWaitUs` 300,000, with requests already
 * queued (`take` leaves some), then one new request: the next `wait` has
 * work in hand (timeout 0), so it must not hold its turn for the window
 * (the guide's "never holds"), and returns in under 150 ms.
 */
const queued = (): i32 => {
  const listener: i32 = tcpListenFlags("127.0.0.1", 0, 1024, NET_LISTEN_RING)
  const state: i32 = netRingState()
  if (listener < 0 || state < 0) {
    console.log(`rings refused: ${state}`)
    return 2
  }
  const limits = new HttpServerLimits()
  limits.minEvents = 64
  limits.maxWaitUs = 300000
  const router = new Router(new RouterLimits())
  const ROOT: i32 = router.add("GET", "/")
  const server = new HttpServer(limits, router)
  const port: i32 = netLocalPort(listener)
  server.listenHttp1(listener, new Http1Config(), 64)
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", port)
  const request: u8[] = bytes(REQUEST)
  const buf: u8[] = new Array<u8>(4096)
  const clients: Client[] = []
  const deadline: i64 = monotonicNanos() + PATIENCE
  for (let k: i32 = 0; k < 4; k++) {
    const c = new Client()
    c.fd = tcpConnect(addr)
    clients.push(c)
  }
  // Send all four, then wait until the server holds more than one.
  let stage: i32 = 0
  while (stage === 0 && monotonicNanos() < deadline) {
    for (const c of clients) {
      step(c, request, buf)
    }
    server.wait(50)
    stage = server.ready() ? 1 : 0
  }
  if (stage === 0) {
    console.log("no request reached the server")
    return 1
  }
  // Let the rest land, taking none, so more than one is queued.
  const settle: i64 = monotonicNanos() + 100 * NANOS_PER_MS
  while (monotonicNanos() < settle) {
    server.wait(0)
  }
  const one: HttpServerRequest | null = server.take()
  if (one === null) {
    console.log("setup: no request to take")
    return 1
  }
  if (one.route === ROOT) {
    server.empty(one, 200)
  } else {
    server.refuse(one)
  }
  if (!server.ready()) {
    console.log("setup: no request is left queued after one take")
    return 1
  }
  // One new request, then a wait with work already queued.
  const fresh = new Client()
  fresh.fd = tcpConnect(addr)
  clients.push(fresh)
  const lull: i64 = monotonicNanos() + 30 * NANOS_PER_MS
  while (monotonicNanos() < lull) {
    step(fresh, request, buf)
  }
  const began: i64 = monotonicNanos()
  server.wait(2000)
  const took: i64 = (monotonicNanos() - began) / NANOS_PER_MS
  if (took >= 150) {
    console.log(`queued: a wait with requests already queued took ${took} ms`)
    return 1
  }
  console.log("queued: a wait with requests queued did not hold its turn")
  return 0
}

export const main = (): i32 => {
  const mode: string = process.argv.length >= 2 ? process.argv[1] : "plain"
  if (mode === "minzero") {
    const limits = new HttpServerLimits()
    limits.minEvents = 0
    console.log(bare(limits).whyRefused())
  } else if (mode === "waitus") {
    const limits = new HttpServerLimits()
    limits.maxWaitUs = 1000001
    console.log(bare(limits).whyRefused())
  } else if (mode === "queued") {
    return queued()
  } else {
    return serve(mode === "batch")
  }
  return 0
}
