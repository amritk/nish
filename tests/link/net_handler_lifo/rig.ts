// The loopback rig of `net_handler_lifo` and `net_handler_shed`: a handler
// whose requests are left queued on purpose, and clients that send
// `GET /n/<number>` and read back the number or a problem.
import { copyBytes } from "nish/bytes"
import { HandlerLimits, HttpHandler, HttpRequest } from "nish/net/handler"
import { Router, RouterLimits } from "nish/net/router"
import {
  connectResult,
  netAddress,
  netClose,
  netLocalPort,
  netRead,
  netWrite,
  pollAdd,
  pollCreate,
  pollWait,
  tcpConnect,
  tcpListen,
} from "nish:net"
import { ascii, ZERO } from "../net_tls_record_common/bytes"

/** How long a wait for the other side lasts before the case fails. */
export const PATIENCE: i64 = 10000000000

export class Rig {
  h: HttpHandler
  text: u8[]
  port: i32 = 0
  failures: i32 = 0
  /** What `check` said, printed by `report` once the attempt counts. */
  lines: string[] = []
  /**
   * Whether this machine stalled past a limit the case had to stay inside, so
   * the attempt says nothing. Every wait of the rig then ends at once, which
   * leaves `attempt` the time for another.
   */
  slow: boolean = false

  constructor(limits: HandlerLimits) {
    const router = new Router(new RouterLimits())
    router.add("GET", "/n/:id")
    const listener: i32 = tcpListen("127.0.0.1", 0, 64)
    this.port = netLocalPort(listener)
    this.h = new HttpHandler(limits, listener, router)
    this.text = ascii("text/plain")
  }

  check(name: string, ok: boolean): void {
    this.lines.push(ok ? `PASS  ${name}` : `FAIL  ${name}`)
    if (!ok) {
      this.failures += 1
    }
  }

  /** Marks the attempt slow unless less than `ms` has passed since `from`. */
  within(from: i64, ms: i32): void {
    if (monotonicNanos() - from >= toI64(ms) * toI64(1000000)) {
      this.slow = true
    }
  }

  /** Whether to go on waiting: until `deadline`, unless the attempt is slow. */
  patient(deadline: i64): boolean {
    return !this.slow && monotonicNanos() < deadline
  }

  /** Marks the attempt slow when more than `before` requests were shed: one the case still needs was. */
  spared(before: i64): void {
    if (this.h.shed() > before) {
      this.slow = true
    }
  }

  /** Turns the handler, taking nothing, until exactly `n` requests are queued. */
  queued(n: i32): boolean {
    const shed: i64 = this.h.shed()
    const deadline: i64 = monotonicNanos() + PATIENCE
    while (this.patient(deadline)) {
      if (this.h.wait(toI32(1)) === n) {
        return true
      }
      this.spared(shed)
    }
    return false
  }

  /** Turns the handler, taking nothing, until the queue's count is not `before`. */
  moved(before: i32): boolean {
    const deadline: i64 = monotonicNanos() + PATIENCE
    while (this.patient(deadline)) {
      if (this.h.wait(toI32(1)) !== before) {
        return true
      }
    }
    return false
  }

  /** Turns the handler, taking nothing, until the oldest queued request has waited longer than `ms`. */
  aged(ms: i32): boolean {
    const shed: i64 = this.h.shed()
    const deadline: i64 = monotonicNanos() + PATIENCE
    while (this.patient(deadline)) {
      this.h.wait(toI32(1))
      if (this.h.oldestWaitMs() > ms) {
        return true
      }
      this.spared(shed)
    }
    return false
  }

  /** Turns the handler, taking nothing, until it holds `n` connections. */
  connected(n: i32): boolean {
    const deadline: i64 = monotonicNanos() + PATIENCE
    while (this.patient(deadline)) {
      this.h.wait(toI32(1))
      if (this.h.connections() === n) {
        return true
      }
    }
    return false
  }

  /** Turns the handler, taking nothing, until it has shed `n` requests. */
  shedding(n: i64): boolean {
    const deadline: i64 = monotonicNanos() + PATIENCE
    while (this.h.shed() < n && this.patient(deadline)) {
      this.h.wait(toI32(1))
    }
    return this.h.shed() === n
  }

  /** Takes one request and answers it with its number: the number, or -1 when none is queued. */
  serve(): i32 {
    const r: HttpRequest | null = this.h.take()
    if (r === null) {
      return -1
    }
    return this.answer(r)
  }

  /** Answers a request `take` gave out with its number, which it returns. */
  answer(r: HttpRequest): i32 {
    const id: i32 = r.paramDecimal(ZERO)
    const body: u8[] = ascii(`${id}`)
    this.h.send(r, 200, this.text, body, ZERO, toI32(body.length))
    return id
  }

  /** Serves until the queue is empty: the numbers in the order taken. */
  order(): string {
    let all: string = ""
    let id: i32 = this.serve()
    while (id >= 0) {
      all = all === "" ? `${id}` : `${all} ${id}`
      id = this.serve()
    }
    return all
  }
}

/**
 * Runs a case until an attempt is not `slow`, five times at most and starting
 * none after `PATIENCE`, and prints the last: a stall the case cannot tell
 * from the queue's own wait is tried again rather than failed. Answers its
 * failures.
 */
export const attempt = (run: () => Rig): i32 => {
  const deadline: i64 = monotonicNanos() + PATIENCE
  let rig: Rig = run()
  for (let k: i32 = 1; k < 5 && rig.slow && monotonicNanos() < deadline; k++) {
    rig = run()
  }
  if (rig.slow) {
    rig.check("an attempt stays inside its limits", false)
  }
  for (const line of rig.lines) {
    console.log(line)
  }
  return rig.failures
}

/** A client: its socket, and what it has read and not yet consumed. */
export class Client {
  fd: i32
  buf: u8[]
  length: i32 = 0
  closed: boolean = false

  constructor(rig: Rig) {
    this.buf = new Array<u8>(4096)
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", rig.port)
    this.fd = tcpConnect(addr)
    const loop: i32 = pollCreate()
    const ready: i32[] = new Array<i32>(2)
    pollAdd(loop, this.fd, 2, ZERO)
    if (pollWait(loop, ready, 5000) !== 1 || connectResult(this.fd) !== 0) {
      panic("connect failed")
    }
    netClose(loop)
  }

  /** Sends `GET /n/<id>`. */
  ask(id: i32): void {
    this.pipeline(id, 1)
  }

  /** Sends `n` requests numbered from `id` in one write, which a fresh socket's buffer holds whole. */
  pipeline(id: i32, n: i32): void {
    let text: string = ""
    for (let k: i32 = 0; k < n; k++) {
      text = `${text}GET /n/${id + k} HTTP/1.1\r\nHost: t\r\n\r\n`
    }
    this.write(text)
  }

  /** Sends `text`, which a fresh socket's buffer holds whole. */
  write(text: string): void {
    const bytes: u8[] = ascii(text)
    if (netWrite(this.fd, bytes, ZERO, toI32(bytes.length)) !== toI32(bytes.length)) {
      panic("short write")
    }
  }

  close(): void {
    netClose(this.fd)
  }

  /** Reads and drops everything that has arrived. */
  drain(): void {
    while (netRead(this.fd, this.buf, ZERO, toI32(this.buf.length)) > 0) {
      this.length = 0
    }
  }

  /** Where `text` first appears in what was read, or -1. */
  find(text: string): i32 {
    const n: i32 = toI32(text.length)
    for (let at: i32 = 0; at + n <= this.length; at++) {
      let k: i32 = 0
      while (k < n && toI32(this.buf[at + k]) === toI32(text.charCodeAt(k))) {
        k += 1
      }
      if (k === n) {
        return at
      }
    }
    return -1
  }

  /**
   * Turns the handler, taking nothing, until everything up to and including
   * `text` has arrived, then drops it; false when it never does.
   */
  reads(rig: Rig, text: string): boolean {
    const deadline: i64 = monotonicNanos() + PATIENCE
    while (rig.patient(deadline)) {
      const at: i32 = this.find(text)
      if (at >= 0) {
        const used: i32 = at + toI32(text.length)
        copyBytes(this.buf, ZERO, this.buf, used, this.length - used)
        this.length -= used
        return true
      }
      if (this.closed) {
        return false
      }
      rig.h.wait(toI32(1))
      const got: i32 = netRead(this.fd, this.buf, this.length, toI32(this.buf.length) - this.length)
      if (got > 0) {
        this.length += got
      } else if (got === 0) {
        this.closed = true
      }
    }
    return false
  }
}
