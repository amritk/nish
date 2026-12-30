// `StaticLimits.maxWaitingBytes` in `nish/net/static`, on `HttpServer` over
// HTTP/1.1 and h2c and on `HttpHandler`:
//
//   1. Clients that read nothing are answered until their bodies reach the
//      limit, and 503 with no body after that, and the program grows by the
//      bodies it holds, not by the ones it was asked for. A file refused
//      is not read: the program does not grow by it.
//   2. A range counts its own length, to the byte; a HEAD and a 304 count
//      nothing and are answered at the limit.
//   3. A file longer than the limit is served whole while no other body
//      waits, and a second request for it is answered 503.
//   4. Every way a response ends gives its bytes back, and the next request
//      is answered: sent in full, the client gone, its HTTP/2 stream reset,
//      the connection ended by an error, nothing taken for the carrier's
//      `idleTimeout`, and `drain`.
//   5. A limit of 0 sends one body at a time, a negative one leaves the
//      directory empty, and two directories on one server share its count,
//      each with its own limit.
//   6. Over TLS, a client that goes on sending while it takes nothing of its
//      response is ended by `idleTimeout` too, and one that takes it slowly
//      for longer than that gets all of it.
import { netRead, netWrite } from "nish:net"
import { Secret, secret, wipe } from "nish:secret"
import { appendFileSync, mkdirSync, unlinkSync, writeFileSync } from "nish:fs"
import { STATIC_NOT_FOUND, StaticFiles, StaticLimits } from "nish/net/static"
import { Suite } from "nish/testing"
import { HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { H1_ALPN, Http1Config } from "nish/net/http1-server"
import { H1TlsClient } from "../net_http_server_h1_tls/client"
import { Rig } from "../net_http_server_h1_tls/rig"
import { rssKib } from "../net_http_server_h2c_lazy_mixed/peers"
import { leafPrivate } from "../net_tls_common/server"
import { PERIOD, SlowClient } from "./client"
import { SlowRig, WWW } from "./rig"

/** One write of the file, a whole number of patterns. */
const BLOCK: i32 = PERIOD * 40000

/** How many blocks the file has: far more than the socket buffers of a connection take. */
const BLOCKS: i32 = 32

/** The size of the file. */
const SIZE: i64 = toI64(BLOCK) * toI64(BLOCKS)

/** A range of the file that is still more than the socket buffers of a connection take. */
const QUARTER: i64 = SIZE / 4

/** How many whole files item 1's limit holds, how many clients ask, and the bytes it leaves beside those files. */
const ADMITTED: i32 = 2
const ASKED: i32 = 6
const SPARE: i32 = 1000

/** Item 1's limit. */
const ROOM: i64 = SIZE * toI64(ADMITTED) + toI64(SPARE)

/** A limit shorter than the file, so one body still counted refuses the next. */
const SHORT: i64 = 1000

/** The most the program may grow, in KiB, while `ASKED` clients wait: half of what they asked for. */
const CEILING_KIB: i64 = (SIZE * toI64(ASKED)) / 2048

/** `maxCachedBytes` where no file here is kept: its default. */
const CACHED: i32 = 262144

/** `idleTimeout` where it must not end a case, and where it must. */
const LONG_MS: i32 = 60000
const SHORT_MS: i32 = 1000

/** How long a count is waited for. */
const WAIT_NANOS: i64 = 10000000000

/** Writes `SIZE` bytes to `name`: false when a write fails. */
const writeBig = (name: string): boolean => {
  const bytes: u8[] = new Array<u8>(BLOCK)
  for (let k: i32 = 0; k < toI32(bytes.length); k++) {
    bytes[k] = toU8(97 + (k % PERIOD))
  }
  const text: string = String.fromBytes(bytes, 0, BLOCK)
  let ok: boolean = writeFileSync(`${WWW}/${name}`, "").isOk()
  for (let k: i32 = 0; k < BLOCKS; k++) {
    ok = ok && appendFileSync(`${WWW}/${name}`, text).isOk()
  }
  return ok
}

/** Turns the servers until the one behind `port` counts `bytes`, or `WAIT_NANOS` pass; whether it does. */
const holds = (rig: SlowRig, port: i32, bytes: i64): boolean => {
  const until: i64 = monotonicNanos() + WAIT_NANOS
  while (rig.held(port) !== bytes && monotonicNanos() < until) {
    rig.step()
  }
  return rig.held(port) === bytes
}

/** A client that asked for the whole of `big.bin` and has read only the head. */
const asks = (rig: SlowRig, port: i32): SlowClient => {
  const c = new SlowClient(rig, port)
  c.ask("GET", "big.bin", "", "")
  c.head()
  return c
}

/** Items 1 and 2 on `port`. */
const limited = (t: Suite, rig: SlowRig, name: string, port: i32): void => {
  const before: i64 = rssKib()
  const clients: SlowClient[] = []
  let answered: i32 = 0
  let refused: i32 = 0
  for (let k: i32 = 0; k < ASKED; k++) {
    const c: SlowClient = asks(rig, port)
    clients.push(c)
    if (c.status === 200) {
      answered += 1
    }
    if (c.status === 503) {
      refused += 1
    }
  }
  t.eqI32(`${name}: unread files are answered up to the limit`, answered, ADMITTED)
  t.eqI32(`${name}: and 503 past it`, refused, ASKED - ADMITTED)
  t.ok(`${name}: the answered ones are counted`, holds(rig, port, SIZE * toI64(ADMITTED)))
  t.ok(`${name}: and are what the program grew by`, rssKib() - before < CEILING_KIB)

  const c = new SlowClient(rig, port)
  c.ask("GET", "big.bin", "range", `bytes=0-${SPARE}`)
  t.eqI32(`${name}: a range one byte past the limit is 503`, c.head(), 503)
  c.ask("HEAD", "big.bin", "", "")
  t.eqI32(`${name}: a HEAD is answered at the limit`, c.head(), 200)
  c.ask("GET", "big.bin", "if-none-match", "*")
  t.eqI32(`${name}: and so is a 304`, c.head(), 304)
  t.ok(`${name}: and neither is counted`, rig.held(port) === SIZE * toI64(ADMITTED))
  c.ask("GET", "big.bin", "range", `bytes=0-${SPARE - 1}`)
  t.eqI32(`${name}: a range that fits is answered`, c.head(), 206)
  t.ok(`${name}: and arrives as asked`, c.readBody(toI64(SPARE)))
  c.close()

  for (const client of clients) {
    client.close()
  }
  t.ok(`${name}: with the clients gone nothing is counted`, holds(rig, port, 0))
}

/** Item 1's refused file on `port` of a new rig: its cache takes both files, and the range that waits is of the other one. */
const unread = (t: Suite, rig: SlowRig, name: string, port: i32): void => {
  const part = new SlowClient(rig, port)
  part.ask("GET", "other.bin", "range", `bytes=0-${QUARTER - 1}`)
  t.eqI32(`${name}: a quarter of the file is answered`, part.head(), 206)
  t.ok(`${name}: and waits`, holds(rig, port, QUARTER))
  const before: i64 = rssKib()
  const whole: SlowClient = asks(rig, port)
  t.eqI32(`${name}: the whole file is 503`, whole.status, 503)
  t.ok(`${name}: and was not read`, rssKib() - before < SIZE / 2048)
  part.close()
  whole.close()
  holds(rig, port, 0)
}

/** That the server behind `port` counts nothing after `how`, and answers the next request for the file. */
const recovers = (t: Suite, rig: SlowRig, name: string, port: i32, how: string): void => {
  const empty: boolean = holds(rig, port, 0)
  const next: SlowClient = asks(rig, port)
  t.ok(`${name}: ${how}, its bytes are given back`, empty)
  t.eqI32(`${name}: and the next request is answered`, next.status, 200)
  next.close()
  holds(rig, port, 0)
}

/** Items 3 and 4 on `port`, under a limit shorter than the file. */
const endings = (t: Suite, rig: SlowRig, name: string, port: i32): void => {
  const c: SlowClient = asks(rig, port)
  t.eqI32(`${name}: a file longer than the limit is answered alone`, c.status, 200)
  t.ok(`${name}: and counted whole`, holds(rig, port, SIZE))
  const second: SlowClient = asks(rig, port)
  t.eqI32(`${name}: a second request for it is 503`, second.status, 503)
  c.open()
  t.ok(`${name}: the first arrives whole`, c.readBody(SIZE))
  t.ok(`${name}: and gives its bytes back`, holds(rig, port, 0))
  second.ask("GET", "big.bin", "", "")
  t.eqI32(`${name}: the second is answered on the connection that got 503`, second.head(), 200)
  c.close()
  second.close()
  recovers(t, rig, name, port, "when its client goes away")
}

/** Item 4 for what only HTTP/2 has: a stream reset, and a connection error. */
const resets = (t: Suite, rig: SlowRig): void => {
  const port: i32 = rig.h2cPort
  const c: SlowClient = asks(rig, port)
  const counted: boolean = holds(rig, port, SIZE)
  c.cancel()
  t.ok("h2c: a stream's file is counted until it is reset", counted && holds(rig, port, 0))
  c.ask("GET", "big.bin", "", "")
  t.eqI32("h2c: and the next stream of the connection is answered", c.head(), 200)
  t.ok("h2c: and counted", holds(rig, port, SIZE))
  c.breakConnection()
  recovers(t, rig, "h2c", port, "after a connection error")
  c.close()
}

/** Item 4 for a client that takes nothing for `idleTimeout`. */
const timeout = (t: Suite, rig: SlowRig, name: string, port: i32): void => {
  const c: SlowClient = asks(rig, port)
  t.ok(`${name}: a file nobody reads is counted`, c.status === 200 && holds(rig, port, SIZE))
  recovers(t, rig, name, port, "after idleTimeout")
  c.close()
}

/** Item 4 for `drain`, on a rig of its own, for a client that reads and one that goes away. */
const drained = (t: Suite, name: string, pick: (rig: SlowRig) => i32): void => {
  const rig = new SlowRig(LONG_MS, SIZE * 2, CACHED)
  const port: i32 = pick(rig)
  const reads: SlowClient = asks(rig, port)
  const leaves: SlowClient = asks(rig, port)
  t.ok(`${name}: two files are counted when the server drains`, holds(rig, port, SIZE * 2))
  rig.h.drain()
  rig.handler.drain()
  leaves.close()
  t.ok(`${name}: one is given back with its client`, holds(rig, port, SIZE))
  reads.open()
  t.ok(`${name}: the other arrives whole`, reads.readBody(SIZE))
  t.ok(`${name}: and is given back, its connection closed`, holds(rig, port, 0) && reads.readToClose())
  reads.close()
  rig.unlisten()
}

/** Item 5 on `port` of a rig whose limit is 0; the rig is left with a directory whose limit is negative. */
const extremes = (t: Suite, rig: SlowRig, name: string, port: i32): void => {
  const first: SlowClient = asks(rig, port)
  t.eqI32(`${name}: a limit of 0 sends one file`, first.status, 200)
  t.ok(`${name}: which is counted`, holds(rig, port, SIZE))
  const second = new SlowClient(rig, port)
  second.ask("GET", "big.bin", "range", "bytes=0-0")
  t.eqI32(`${name}: and answers one more byte with 503`, second.head(), 503)

  rig.files = directory(SIZE + 1)
  second.ask("GET", "big.bin", "range", "bytes=0-1")
  t.eqI32(`${name}: another directory counts the first one's file`, second.head(), 503)
  second.ask("GET", "big.bin", "range", "bytes=0-0")
  t.eqI32(`${name}: and answers up to its own limit`, second.head(), 206)
  t.ok(`${name}: with the byte asked for`, second.readBody(1))

  rig.files = directory(-1)
  second.ask("GET", "big.bin", "", "")
  t.eqI32(`${name}: a directory with a negative limit has no files`, second.head(), 404)
  first.close()
  second.close()
  holds(rig, port, 0)
}

/** The fixture's directory under a limit of `waiting` bytes. */
const directory = (waiting: i64): StaticFiles => {
  const limits = new StaticLimits()
  limits.maxWaitingBytes = waiting
  return new StaticFiles(WWW, limits)
}

/** How long item 6's client leaves between two bytes: well inside `SHORT_MS`. */
const TRICKLE_NANOS: i64 = 200000000

/** One turn of `rig`'s server, and `files`' answer to every request it took: `/users/:id` names the file. */
const turn = (rig: Rig, files: StaticFiles, key: Secret<u8[]>): void => {
  rig.h.waitSigned(1, key)
  while (rig.h.ready()) {
    const r: HttpServerRequest | null = rig.h.take()
    if (r === null) {
      break
    }
    const start: Result<i32, string> = r.tryParamStart(0)
    const end: Result<i32, string> = r.tryParamEnd(0)
    if (start.isErr() || end.isErr() || files.serve(rig.h, r, start.value, end.value) === STATIC_NOT_FOUND) {
      rig.h.refuse(r)
    }
  }
}

/** A client of `rig` that asked for the whole of `big.bin` and has read nothing of the answer; whether the file is counted, with nothing counted before it. */
const asksTls = (rig: Rig, files: StaticFiles, c: H1TlsClient, key: Secret<u8[]>): boolean => {
  if (rig.h.heldBytes() !== 0 || !c.handshake(rig.port, [H1_ALPN], key)) {
    return false
  }
  c.request("GET /users/big.bin HTTP/1.1\r\nHost: a\r\n\r\n", key)
  const until: i64 = monotonicNanos() + WAIT_NANOS
  while (rig.h.heldBytes() === 0 && monotonicNanos() < until) {
    turn(rig, files, key)
  }
  return rig.h.heldBytes() === SIZE
}

/** Item 6: the client sends one byte of a record it never finishes each `TRICKLE_NANOS`, and reads nothing. */
const trickles = (t: Suite, key: Secret<u8[]>): void => {
  const config = new Http1Config()
  config.idleTimeout = SHORT_MS
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], config, 2, true)
  const files: StaticFiles = directory(SHORT)
  const c = new H1TlsClient(rig)
  t.ok("TLS: a file nobody reads is counted", asksTls(rig, files, c, key))
  // The header of a 256-byte application-data record, then its bytes.
  const record: u8[] = [23, 3, 3, 1, 0, 0]
  const until: i64 = monotonicNanos() + WAIT_NANOS
  let sent: i32 = 0
  let next: i64 = 0
  while (rig.h.heldBytes() !== 0 && monotonicNanos() < until) {
    if (monotonicNanos() >= next) {
      netWrite(c.fd, record, sent < 5 ? sent : 5, 1)
      sent += 1
      next = monotonicNanos() + TRICKLE_NANOS
    }
    turn(rig, files, key)
  }
  t.ok("TLS: after idleTimeout, its bytes are given back, though it went on sending", rig.h.heldBytes() === 0)
  const second = new H1TlsClient(rig)
  t.ok("TLS: and the next request is answered", asksTls(rig, files, second, key))
  c.hangUp()
  second.hangUp()
}

/** How item 6's slow client reads: this part of the file at a time, and this long between two parts. */
const PARTS: i64 = 20
const PART_NANOS: i64 = 150000000

/** Item 6: the client takes a twentieth of the file each `PART_NANOS`, three times `idleTimeout` in all. */
const reads = (t: Suite, key: Secret<u8[]>): void => {
  const config = new Http1Config()
  config.idleTimeout = SHORT_MS
  const rig = new Rig(new HttpServerLimits(), [H1_ALPN], config, 2, true)
  const files: StaticFiles = directory(SHORT)
  const c = new H1TlsClient(rig)
  t.ok("TLS: a file read slowly is counted", asksTls(rig, files, c, key))
  const buf: u8[] = new Array<u8>(65536)
  const began: i64 = monotonicNanos()
  let got: i64 = 0
  let last: i32 = 1
  // The records are longer than the file inside them, so `SIZE` bytes come only with all but the last few records.
  while (got < SIZE && last !== 0 && monotonicNanos() - began < WAIT_NANOS) {
    const due: i64 = ((monotonicNanos() - began) / PART_NANOS + 1) * (SIZE / PARTS)
    last = -1
    while (got < due && got < SIZE && last !== 0) {
      last = netRead(c.fd, buf, 0, 65536)
      if (last <= 0) {
        break
      }
      got += toI64(last)
    }
    turn(rig, files, key)
  }
  t.ok("TLS: the slow client took longer than idleTimeout", monotonicNanos() - began > toI64(SHORT_MS) * 2000000)
  t.ok("TLS: and was sent the whole file", got >= SIZE)
  t.ok("TLS: which is no longer counted", rig.h.heldBytes() === 0)
  c.hangUp()
}

export const main = (): i32 => {
  const t = new Suite("net static slow reader")
  mkdirSync("build").isOk()
  mkdirSync("build/link").isOk()
  mkdirSync("build/link/net_static_slow_reader").isOk()
  mkdirSync(WWW).isOk()
  t.ok("the fixture is written", writeBig("big.bin") && writeBig("other.bin"))
  const names: string[] = ["HTTP/1.1", "h2c", "handler"]

  // Each on a rig of its own and before anything else: a buffer the process
  // already has would hide what its unread files hold.
  for (let k: i32 = 0; k < toI32(names.length); k++) {
    const rig = new SlowRig(LONG_MS, ROOM, CACHED)
    const ports: i32[] = [rig.h1Port, rig.h2cPort, rig.handlerPort]
    limited(t, rig, names[k], ports[k])
    rig.unlisten()
    const other = new SlowRig(LONG_MS, SHORT, toI32(SIZE))
    const others: i32[] = [other.h1Port, other.h2cPort, other.handlerPort]
    unread(t, other, names[k], others[k])
    other.unlisten()
  }

  const rig = new SlowRig(LONG_MS, SHORT, CACHED)
  const ports: i32[] = [rig.h1Port, rig.h2cPort, rig.handlerPort]
  for (let k: i32 = 0; k < toI32(names.length); k++) {
    endings(t, rig, names[k], ports[k])
  }
  resets(t, rig)
  rig.unlisten()

  const quick = new SlowRig(SHORT_MS, SHORT, CACHED)
  timeout(t, quick, "HTTP/1.1", quick.h1Port)
  timeout(t, quick, "h2c", quick.h2cPort)
  timeout(t, quick, "handler", quick.handlerPort)
  quick.unlisten()

  const key: Secret<u8[]> = secret(leafPrivate())
  trickles(t, key)
  reads(t, key)
  wipe(key)

  drained(t, "HTTP/1.1", (r: SlowRig): i32 => r.h1Port)
  drained(t, "h2c", (r: SlowRig): i32 => r.h2cPort)
  drained(t, "handler", (r: SlowRig): i32 => r.handlerPort)

  for (let k: i32 = 0; k < toI32(names.length); k++) {
    const least = new SlowRig(LONG_MS, 0, CACHED)
    const lasts: i32[] = [least.h1Port, least.h2cPort, least.handlerPort]
    extremes(t, least, names[k], lasts[k])
    least.unlisten()
  }

  unlinkSync(`${WWW}/big.bin`).isOk()
  unlinkSync(`${WWW}/other.bin`).isOk()
  return t.done()
}
