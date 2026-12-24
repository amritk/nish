// The client half of `net_static_slow_reader`: it asks for files over
// HTTP/1.1 or h2c and reads only when it is told to, checking each byte of
// a body against the pattern the file was written with.
import { netAddress, netClose, netRead, netWrite, tcpConnect } from "nish:net"
import { HpackDecoder } from "nish/net/hpack"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { httpFieldBytes } from "nish/net/http-fields"
import { Wire } from "../net_http2/peer"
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

/** How long an answer is waited for. */
const WAIT_NANOS: i64 = 30000000000

/** Where an HTTP/1.1 status line has its three digits. */
const STATUS_AT: i32 = 9

/** One connection, with one request on it at a time. */
export class SlowClient {
  rig: SlowRig
  fd: i32
  h2: boolean
  /** The status of the last request, 0 until its head is in. */
  status: i32 = 0
  /** Its body bytes read. */
  body: i64 = 0
  /** Whether every one of them was the pattern's. */
  whole: boolean = true
  /** Whether the server has closed its end. */
  closed: boolean = false
  private buf: u8[] = new Array<u8>(65536)
  /** HTTP/1.1: how many bytes of the blank line that ends the head have matched, 4 in the body, and how many bytes of the head are in. */
  private blank: i32 = 0
  private headAt: i32 = 0
  private code: i32 = 0
  /** HTTP/2: the frame header being read, how much of it is in, and what is left of its payload. */
  private header: i32[] = [0, 0, 0, 0, 0, 0, 0, 0, 0]
  private headerLen: i32 = 0
  private left: i32 = 0
  /** HTTP/2: the stream of the last request, the field block being read, and the connection's decoder. */
  private stream: i32 = -1
  private block: u8[] = []
  private dec: HpackDecoder = new HpackDecoder(4096, 65536)

  /** Connects to `port` and, on HTTP/2, sends the preface. */
  constructor(rig: SlowRig, port: i32) {
    this.rig = rig
    this.h2 = port === rig.h2cPort
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", port)
    this.fd = tcpConnect(addr)
    if (this.h2) {
      const wire = new Wire()
      wire.preface()
      wire.settings([], [])
      this.send(wire.take())
    }
  }

  /** Sends `bytes`, turning the servers while the socket is not ready. */
  private send(bytes: u8[]): void {
    let sent: i32 = 0
    const until: i64 = monotonicNanos() + WAIT_NANOS
    while (sent < toI32(bytes.length) && monotonicNanos() < until) {
      const n: i32 = netWrite(this.fd, bytes, sent, toI32(bytes.length) - sent)
      if (n > 0) {
        sent = sent + n
      } else {
        this.rig.step()
      }
    }
  }

  /** Asks for `/static/<name>`, with the field `field: value` unless `field` is empty. */
  ask(method: string, name: string, field: string, value: string): void {
    this.status = 0
    this.body = 0
    this.whole = true
    if (this.h2) {
      this.stream += 2
      const pairs: string[] = [":method", method, ":scheme", "http", ":path", `/static/${name}`, ":authority", "localhost"]
      if (field !== "") {
        pairs.push(field)
        pairs.push(value)
      }
      const wire = new Wire()
      wire.headers(n32(this.stream), pairs, H2_FLAG_END_STREAM)
      this.send(wire.take())
      return
    }
    this.blank = 0
    this.headAt = 0
    this.code = 0
    const line: string = field === "" ? "" : `${field}: ${value}\r\n`
    this.send(httpFieldBytes(`${method} /static/${name} HTTP/1.1\r\nHost: localhost\r\n${line}\r\n`))
  }

  /** On HTTP/2, opens both windows past the whole file; on HTTP/1.1 reading is what opens it. */
  open(): void {
    if (this.h2) {
      const wire = new Wire()
      wire.settingsAck()
      wire.windowUpdate(n32(0), WIDE)
      wire.windowUpdate(n32(this.stream), WIDE)
      this.send(wire.take())
    }
  }

  /** On HTTP/2, resets the request's stream with CANCEL and keeps the connection. */
  cancel(): void {
    const wire = new Wire()
    wire.rst(n32(this.stream), n32(8))
    this.send(wire.take())
  }

  /** On HTTP/2, sends a connection error: a WINDOW_UPDATE of nothing (RFC 9113 §6.9). */
  breakConnection(): void {
    const wire = new Wire()
    wire.hex("00000408000000000000000000")
    this.send(wire.take())
  }

  /** Reads what is waiting, at most `most` bytes. */
  private read(most: i32): void {
    const n: i32 = netRead(this.fd, this.buf, 0, most)
    if (n > 0) {
      for (let k: i32 = 0; k < n; k++) {
        this.take(toI32(this.buf[k]))
      }
    } else if (n !== WOULD_BLOCK) {
      this.closed = true
    }
  }

  /** Turns the servers and reads a byte at a time until the head is in: its status, or 0 when none comes. */
  head(): i32 {
    const until: i64 = monotonicNanos() + WAIT_NANOS
    while (this.status === 0 && !this.closed && monotonicNanos() < until) {
      this.rig.step()
      for (let k: i32 = 0; k < 256 && this.status === 0 && !this.closed; k++) {
        this.read(1)
      }
    }
    return this.status
  }

  /** Turns the servers and reads until `size` body bytes are in, the server closes, or `WAIT_NANOS` pass; whether they came, and as the file has them. */
  readBody(size: i64): boolean {
    const until: i64 = monotonicNanos() + WAIT_NANOS
    while (this.body < size && !this.closed && monotonicNanos() < until) {
      this.rig.step()
      this.read(toI32(this.buf.length))
    }
    return this.body === size && this.whole
  }

  /** Turns the servers until this end is told the connection is closed, reading what comes before it. */
  readToClose(): boolean {
    const until: i64 = monotonicNanos() + WAIT_NANOS
    while (!this.closed && monotonicNanos() < until) {
      this.rig.step()
      this.read(toI32(this.buf.length))
    }
    return this.closed
  }

  /** One byte off the socket. */
  private take(b: i32): void {
    if (this.h2) {
      this.takeFrame(b)
      return
    }
    if (this.blank === 4) {
      this.check(b)
      return
    }
    if (this.headAt >= STATUS_AT && this.headAt < STATUS_AT + 3) {
      this.code = this.code * 10 + b - 48
    }
    this.headAt += 1
    if (b === (this.blank % 2 === 0 ? 13 : 10)) {
      this.blank += 1
    } else {
      this.blank = b === 13 ? 1 : 0
    }
    if (this.blank === 4) {
      this.status = this.code
    }
  }

  /** One byte of the server's HTTP/2 frames. Every HEADERS frame it sends here is a whole block without padding. */
  private takeFrame(b: i32): void {
    if (this.left > 0) {
      this.left -= 1
      if (this.header[3] === 0 && this.ours()) {
        this.check(b)
      } else if (this.header[3] === 1) {
        this.block.push(toU8(b))
        if (this.left === 0) {
          this.fields()
        }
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

  /** Whether the frame being read is on the last request's stream, which stays under 256 here. */
  private ours(): boolean {
    return this.header[8] === this.stream
  }

  /** The end of a field block: `:status` comes first in it. */
  private fields(): void {
    const read: i32 = this.dec.decode(this.block, 0, toI32(this.block.length))
    this.block = []
    if (read < 0 || toI32(this.dec.values.length) < 1 || !this.ours()) {
      return
    }
    let code: i32 = 0
    for (const digit of this.dec.values[0]) {
      code = code * 10 + toI32(digit) - 48
    }
    this.status = code
  }

  /** One byte of the body. */
  private check(b: i32): void {
    if (b !== 97 + toI32(this.body % toI64(PERIOD))) {
      this.whole = false
    }
    this.body += 1
  }

  close(): void {
    netClose(this.fd)
  }
}
