// The client half of `net_static_slow_reader`: it asks for a file over
// HTTP/1.1 or h2c and reads only when it is told to, checking each byte of
// the body against the pattern the file was written with.
import { netAddress, netClose, netRead, netWrite, tcpConnect } from "nish:net"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { httpFieldBytes } from "nish/net/http-fields"
import { Wire, getOf } from "../net_http2/peer"
import { n32 } from "../net_quic_frame/typed"
import { SlowRig } from "./rig"

/** What `netRead` answers when nothing is waiting. */
const WOULD_BLOCK: i32 = -11

/** The length of the pattern: `a` to `z` over and over. It does not divide a read's size, so a chunk sent twice or skipped breaks it. */
export const PERIOD: i32 = 26

/** The bytes of an HTTP/2 frame header. */
const FRAME_HEADER: i32 = 9

/** What opens a window past any file here (RFC 9113 §6.9.1 allows 2^31 - 1). */
const WIDE: i32 = 1073741824

/** One connection, with one request on it at a time. */
export class SlowClient {
  rig: SlowRig
  fd: i32
  h2: boolean
  /** Body bytes read. */
  body: i64 = 0
  /** Of those, how many were NUL. */
  zeros: i64 = 0
  /** Whether every other byte was the pattern's and no pattern byte followed a NUL. */
  whole: boolean = true
  /** Whether the server has closed its end. */
  closed: boolean = false
  private buf: u8[] = new Array<u8>(65536)
  /** HTTP/1.1: how many bytes of the blank line that ends the head have matched; 4 in the body. */
  private blank: i32 = 0
  /** HTTP/2: the frame header being read, how much of it is in, and what is left of its payload. */
  private header: i32[] = [0, 0, 0, 0, 0, 0, 0, 0, 0]
  private headerLen: i32 = 0
  private left: i32 = 0

  /** Connects to `port` and asks for `/static/<name>`. */
  constructor(rig: SlowRig, port: i32, name: string) {
    this.rig = rig
    this.h2 = port === rig.h2cPort
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", port)
    this.fd = tcpConnect(addr)
    const wire = new Wire()
    if (this.h2) {
      wire.preface()
      wire.settings([], [])
      wire.headers(n32(1), getOf(`/static/${name}`), H2_FLAG_END_STREAM)
    } else {
      wire.raw(httpFieldBytes(`GET /static/${name} HTTP/1.1\r\nHost: localhost\r\n\r\n`))
    }
    this.send(wire.take())
  }

  /** Sends `bytes`, turning the servers while the socket is not ready. */
  private send(bytes: u8[]): void {
    let sent: i32 = 0
    const until: i64 = monotonicNanos() + 5000000000
    while (sent < toI32(bytes.length) && monotonicNanos() < until) {
      const n: i32 = netWrite(this.fd, bytes, sent, toI32(bytes.length) - sent)
      if (n > 0) {
        sent = sent + n
      } else {
        this.rig.step()
      }
    }
  }

  /** On HTTP/1.1, asks for the first `size` bytes of `/static/<name>` on the same connection, and counts its body from zero. */
  range(name: string, size: i32): void {
    this.body = 0
    this.blank = 0
    this.send(httpFieldBytes(`GET /static/${name} HTTP/1.1\r\nHost: localhost\r\nRange: bytes=0-${size - 1}\r\n\r\n`))
  }

  /** On HTTP/2, opens both windows past the whole file; on HTTP/1.1 reading is what opens it. */
  open(): void {
    if (this.h2) {
      const wire = new Wire()
      wire.settingsAck()
      wire.windowUpdate(n32(0), WIDE)
      wire.windowUpdate(n32(1), WIDE)
      this.send(wire.take())
    }
  }

  /** On HTTP/2, resets the request's stream with CANCEL and keeps the connection. */
  cancel(): void {
    const wire = new Wire()
    wire.rst(n32(1), n32(8))
    this.send(wire.take())
  }

  /** Reads what is waiting, at most one buffer. */
  read(): void {
    const n: i32 = netRead(this.fd, this.buf, 0, toI32(this.buf.length))
    if (n > 0) {
      for (let k: i32 = 0; k < n; k++) {
        this.take(toI32(this.buf[k]))
      }
    } else if (n !== WOULD_BLOCK) {
      this.closed = true
    }
  }

  /** Turns the servers and reads until `size` body bytes are in, the server closes, or half a minute passes. */
  readBody(size: i64): void {
    const until: i64 = monotonicNanos() + 30000000000
    while (this.body < size && !this.closed && monotonicNanos() < until) {
      this.rig.step()
      this.read()
    }
  }

  /** One byte off the socket. */
  private take(b: i32): void {
    if (!this.h2) {
      if (this.blank === 4) {
        this.check(b)
      } else if (b === (this.blank % 2 === 0 ? 13 : 10)) {
        this.blank += 1
      } else {
        this.blank = b === 13 ? 1 : 0
      }
      return
    }
    if (this.left > 0) {
      this.left -= 1
      if (this.header[3] === 0) {
        this.check(b)
      }
      return
    }
    this.header[this.headerLen] = b
    this.headerLen += 1
    if (this.headerLen === FRAME_HEADER) {
      this.headerLen = 0
      this.left = this.header[0] * 65536 + this.header[1] * 256 + this.header[2]
    }
  }

  /** One byte of the body. */
  private check(b: i32): void {
    if (b === 0) {
      this.zeros += 1
    } else if (this.zeros > 0 || b !== 97 + toI32(this.body % toI64(PERIOD))) {
      this.whole = false
    }
    this.body += 1
  }

  close(): void {
    netClose(this.fd)
  }
}
