// A handler on a listener, and a client that asks it one thing at a time: what
// `handler_hold` and `handler_listener_replaced` share.
import { HandlerLimits, HttpHandler, HttpRequest } from "nish/net/handler"
import { HTTP1_CHUNKED } from "nish/net/http1-codec"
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
} from "nish:net"
import { ascii, ZERO } from "../net_tls_record_common/bytes"

declare class HoldValue { value: i32 }
declare class HoldSize { bytes: u32 }
declare function getsockopt(fd: i32, level: i32, name: i32, value: HoldValue, size: HoldSize): i32

const LEVEL_TCP: i32 = 6
const TCP_NODELAY: i32 = 1
/** What one piece of a body holds, in a byte no response head has. */
export const PIECE: i32 = 10
const MARK: i32 = 126

/** 1 with `TCP_NODELAY` on, 0 with it off, -1 when `fd` is no TCP socket. */
const nodelay = (fd: i32): i32 => {
  const option: HoldValue = new HoldValue()
  const size: HoldSize = new HoldSize()
  size.bytes = 4
  if (getsockopt(fd, LEVEL_TCP, TCP_NODELAY, option, size) !== 0) {
    return -1
  }
  return option.value === 0 ? 0 : 1
}

/** A handler on `listener`, and a client that asks it one thing at a time. */
export class HoldRig {
  h: HttpHandler
  listener: i32
  client: i32 = -1
  loop: i32 = -1
  slot: i32 = -1
  ready: i32[] = new Array<i32>(2)
  buf: u8[] = new Array<u8>(4096)
  piece: u8[] = new Array<u8>(PIECE)
  names: u8[][] = []
  values: u8[][] = []
  trail: string = ""

  constructor(listener: i32) {
    const router = new Router(new RouterLimits())
    router.add("GET", "/")
    this.listener = listener
    // Fewer slots than the turns below, so a turn that kept its place in the list would fill it.
    const limits = new HandlerLimits()
    limits.slots = 4
    this.h = new HttpHandler(limits, listener, router)
    this.piece.fill(toU8(MARK))
    this.dial()
  }

  /** Connects a new client. */
  dial(): void {
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", netLocalPort(this.listener))
    this.client = tcpConnect(addr)
    this.loop = pollCreate()
    pollAdd(this.loop, this.client, 2, ZERO)
    if (pollWait(this.loop, this.ready, 5000) !== 1 || connectResult(this.client) !== 0) {
      panic("connect failed")
    }
    netClose(this.loop)
    this.loop = pollCreate()
    pollAdd(this.loop, this.client, 1, ZERO)
  }

  /** Sends one GET and takes it, with a head of no declared length begun. */
  ask(): HttpRequest {
    const request: u8[] = ascii("GET / HTTP/1.1\r\nHost: t\r\n\r\n")
    netWrite(this.client, request, ZERO, toI32(request.length))
    const r: HttpRequest = this.take()
    this.slot = r.slot
    this.trail = `${this.now()}`
    return r
  }

  /** Takes the next request, which a pipelined one may already be. */
  take(): HttpRequest {
    let turns: i32 = 0
    while (!this.h.ready() && turns < 5000) {
      this.h.wait(toI32(1))
      turns += 1
    }
    const r: HttpRequest | null = this.h.take()
    if (r === null) {
      panic("no request")
    }
    return r
  }

  begin(r: HttpRequest): void {
    this.h.start(r, 200, this.names, this.values, HTTP1_CHUNKED)
    this.mark("start")
  }

  /** A head that declares the length, so the answer's end adds no byte. */
  sized(r: HttpRequest, length: i32): void {
    this.h.start(r, 200, this.names, this.values, length)
    this.mark("start")
  }

  write(r: HttpRequest): void {
    this.h.write(r, this.piece, ZERO, PIECE)
    this.mark("write")
  }

  end(r: HttpRequest): void {
    this.h.end(r)
    this.mark("end")
  }

  flush(): void {
    this.h.flush()
    this.mark("flush")
  }

  wait(): void {
    this.h.wait(ZERO)
    this.mark("wait")
  }

  /** What the connection under the handler asks of the kernel now. */
  now(): i32 {
    return nodelay(this.h.server.fd(this.slot))
  }

  mark(step: string): void {
    this.trail = `${this.trail} ${step} ${this.now()}`
  }

  /**
   * Reads until `pieces` of the body have come, with the handler left alone, so
   * only the kernel can bring them. A head and the last chunk carry no mark:
   * the next read passes over them.
   */
  got(pieces: i32): boolean {
    let marks: i32 = 0
    while (marks < pieces * PIECE) {
      if (pollWait(this.loop, this.ready, 5000) !== 1) {
        return false
      }
      const n: i32 = netRead(this.client, this.buf, ZERO, toI32(this.buf.length))
      if (n <= 0) {
        return false
      }
      for (let i: i32 = 0; i < n && i < toI32(this.buf.length); i++) {
        if (toI32(this.buf[i]) === MARK) {
          marks += 1
        }
      }
    }
    return marks === pieces * PIECE
  }

  show(name: string, pieces: i32): void {
    console.log(`${name}: ${this.trail}; ${this.got(pieces) ? "all there" : "MISSING"}`)
  }

  close(): void {
    netClose(this.loop)
    netClose(this.client)
  }
}

/** An answer of three pieces in one turn. */
export const three = (rig: HoldRig, name: string): void => {
  const r: HttpRequest = rig.ask()
  rig.begin(r)
  rig.write(r)
  rig.write(r)
  rig.write(r)
  rig.end(r)
  rig.show(name, 3)
}
