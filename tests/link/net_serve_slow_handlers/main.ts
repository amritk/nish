// A pass of `serveOn` whose handlers hold the thread for longer than each
// timeout (SERVE-21). The server stamps many connections from one reading of
// the clock, and a reading taken before a slow handler ran is as old as that
// handler was slow: a timeout counted from it has run out before the client
// could act. Each case but the last makes one pass longer than one timeout,
// then acts well inside that timeout as the client sees it. The last reads the
// `Date` of answers a slow handler set seconds apart.
//
// Every wait is bounded: a connection the server closes ends its read, and
// one it neither answers nor closes is closed by `idleTimeout`.
import { readable, sleep, spawn } from "nish:async"
import { NET_UNIX_STREAM, netClose, netLocalPort, netRead, netWrite, tcpListen, unixSocketPair } from "nish:net"
import { monotonicNanos } from "nish:process"
import { Router, RouterLimits } from "nish/net/router"
import { Request, Response, ServeLimits, ServeStats, refuse, serveOn } from "nish/net/serve"
import { Conn, dial, hangUp, headerOf, readResponse, sendText } from "../net_serve/client"

const BIG: i32 = 8388608

/** Holds the thread for `ms`, as a handler that computes does: a `sleep` would let the loop turn. */
const busy = (ms: i32): void => {
  const end: i64 = monotonicNanos() + toI64(ms) * toI64(1000000)
  while (monotonicNanos() < end) {
    // The clock is the work.
  }
};

/** A body of `n` bytes, for a power of two. */
const filler = (n: i32): string => {
  let s: string = "x"
  while (toI32(s.length) < n) {
    s = s + s
  }
  return s
};

const handle = async (req: Request): Promise<Response> => {
  if (req.route === 0) {
    return new Response(200).text("quick")
  }
  if (req.route === 1) {
    busy(1300)
    return new Response(200).text("slow")
  }
  if (req.route === 2) {
    busy(2300)
    return new Response(200).text("slower than the lingering close")
  }
  if (req.route === 3) {
    busy(1300)
    return new Response(200).text(filler(65536))
  }
  if (req.route === 4) {
    busy(1300)
    return new Response(200).text(filler(BIG))
  }
  if (req.route === 5) {
    busy(1300)
    return new Response(200).text(filler(32768))
  }
  return refuse(req)
};

const get = (path: string): string => `GET ${path} HTTP/1.1\r\nhost: t\r\n\r\n`;

/** `idleTimeout` counts from the answer's send, not from before its handler ran. */
const idle = async (port: i32): Promise<void> => {
  const c: Conn = new Conn(8192)
  await dial(c, port)
  await sendText(c, get("/slow"))
  const a: string = await readResponse(c)
  await sleep(100)
  await sendText(c, get("/quick"))
  const b: string = await readResponse(c)
  console.log(`idle: ${a}, then 100 ms later ${b}`)
  hangUp(c)
};

/** Reads one response of `BIG` bytes a little at a time, so its send is still going when the next turns look at the clock. */
const body = async (port: i32): Promise<void> => {
  const c: Conn = new Conn(65536)
  await dial(c, port)
  await sendText(c, get("/huge"))
  let got: i32 = 0
  let waited: boolean = false
  while (got < BIG) {
    const n: i32 = netRead(c.fd, c.buf, 0, toI32(c.buf.length))
    if (n === -11) {
      await readable(c.fd)
      continue
    }
    if (n <= 0) {
      break
    }
    got += n
    if (!waited) {
      waited = true
      await sleep(100)
    }
  }
  console.log(`body: read whole ${got >= BIG}`)
  hangUp(c)
};

/** The refusal's lingering close still reads what the client sends after it. */
const linger = async (port: i32): Promise<void> => {
  const c: Conn = new Conn(8192)
  await dial(c, port)
  await sendText(c, `${get("/slower")}BAD\r\n\r\n`)
  const a: string = await readResponse(c)
  const b: string = await readResponse(c)
  const more: u8[] = [120]
  let open: boolean = true
  for (let i: i32 = 0; i < 3; i++) {
    await sleep(100)
    // The first write to a closed socket is taken and answered by a reset;
    // the next one fails.
    if (netWrite(c.fd, more, 0, 1) !== 1) {
      open = false
    }
  }
  console.log(`linger: ${a}, then ${b.substring(0, 3)}, still read 300 ms later ${open}`)
  hangUp(c)
};

/**
 * `headTimeout` of a head pipelined behind a held write counts from that
 * write's send. `/big` does not fit the output buffer, so it is sent before
 * the next head is begun; behind an answer that fits, even one over half the
 * buffer, the head still counts from before the handler ran (SERVE-22, open).
 */
const head = async (port: i32): Promise<void> => {
  const c: Conn = new Conn(131072)
  await dial(c, port)
  await sendText(c, `${get("/big")}GET /quick HTTP/1.1\r\nho`)
  const a: string = await readResponse(c)
  await sleep(100)
  await sendText(c, "st: t\r\n\r\n")
  const b: string = await readResponse(c)
  console.log(`head: ${a.length} characters, then 100 ms later ${b}`)
  hangUp(c)
};

/** The `Date` of the next response, which it reads whole. */
const readDate = async (c: Conn): Promise<string> => {
  // Moved to the front of the buffer first, the response starts there.
  const n: i32 = c.end - c.start
  for (let i: i32 = 0; i < n; i++) {
    c.buf[i] = c.buf[c.start + i]
  }
  c.start = 0
  c.end = n
  await readResponse(c)
  return headerOf(String.fromBytes(c.buf, 0, c.start), "date")
};

/**
 * One pass that answers 33 connections: a slow handler, 31 quick ones that
 * fill a batch, which is sent, and a slow one after it. The last answer is
 * sent on its own, and is neither idle nor dated from before the batch.
 */
const batch = async (port: i32): Promise<void> => {
  const all: Conn[] = []
  for (let i: i32 = 0; i < 33; i++) {
    const c: Conn = new Conn(131072)
    await dial(c, port)
    all.push(c)
  }
  // Every connection is accepted before the first request is written.
  await sleep(100)
  for (let i: i32 = 0; i < 33; i++) {
    await sendText(all[i], get(i === 0 ? "/slow" : i === 32 ? "/half" : "/quick"))
  }
  const first: string = await readDate(all[0])
  const last: string = await readDate(all[32])
  await sleep(100)
  await sendText(all[32], get("/quick"))
  const r: string = await readResponse(all[32])
  console.log(`batch: dated apart ${first.length === 29 && last.length === 29 && first !== last}, then 100 ms later ${r}`)
  for (let i: i32 = 0; i < 33; i++) {
    hangUp(all[i])
  }
};

/**
 * A burst whose first answer fills over half the output buffer, so it is sent
 * before the second request is taken: the second is dated after that send.
 */
const dates = async (port: i32): Promise<void> => {
  const c: Conn = new Conn(131072)
  await dial(c, port)
  await sendText(c, `${get("/half")}${get("/half")}`)
  const first: string = await readDate(c)
  const second: string = await readDate(c)
  console.log(`dates: apart ${first.length === 29 && second.length === 29 && first !== second}`)
  hangUp(c)
};

const client = async (which: i32, port: i32, doneFd: i32): Promise<void> => {
  if (which === 0) {
    await idle(port)
  } else if (which === 1) {
    await body(port)
  } else if (which === 2) {
    await linger(port)
  } else if (which === 3) {
    await head(port)
  } else if (which === 4) {
    await batch(port)
  } else {
    await dates(port)
  }
  // The server stops at its `maxRequests`th answer, which a case that lost
  // its connection has not reached: this asks until it does.
  const last: Conn = new Conn(8192)
  let up: boolean = await dial(last, port)
  while (up) {
    await sendText(last, get("/quick"))
    await readResponse(last)
    hangUp(last)
    up = await dial(last, port)
  }
  const one: u8[] = [1]
  netWrite(doneFd, one, 0, 1)
};

/** Serves one case with its own limits, so only the timeout it is about can close its connection. */
const round = async (which: i32): Promise<void> => {
  const router: Router = new Router(new RouterLimits())
  router.add("GET", "/quick")
  router.add("GET", "/slow")
  router.add("GET", "/slower")
  router.add("GET", "/big")
  router.add("GET", "/huge")
  router.add("GET", "/half")
  const limits: ServeLimits = new ServeLimits()
  limits.inFlight = 40
  limits.responseBytes = which === 1 ? BIG : 65536
  limits.maxRequests = which === 4 ? 36 : 4
  limits.idleTimeout = which < 2 || which === 4 ? 1000 : 10000
  limits.headTimeout = which === 3 ? 1000 : 10000
  const listener: i32 = tcpListen("127.0.0.1", 0, 16)
  const port: i32 = netLocalPort(listener)
  const stats: ServeStats = new ServeStats()
  const fds: i32[] = [0, 0]
  unixSocketPair(NET_UNIX_STREAM, fds)
  spawn(client(which, port, fds[1]))
  await serveOn(listener, router, limits, handle, stats)
  netClose(listener)
  await readable(fds[0])
  const got: u8[] = [0]
  netRead(fds[0], got, 0, 1)
  netClose(fds[0])
  netClose(fds[1])
};

export const main = async (): Promise<i32> => {
  for (let which: i32 = 0; which < 6; which++) {
    await round(which)
  }
  return 0
};
