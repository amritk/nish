// The client half of `net_static_memory_rounds`: it asks for one path over
// HTTP/1.1 or h2c, and either counts what comes back or holds every byte of
// the body against the file.
import { netAddress, netClose, netRead, netWrite, tcpConnect } from "nish:net"
import { H2_FLAG_END_STREAM, H2_FLAG_PADDED, H2_FRAME_DATA, H2_FRAME_HEADER_SIZE } from "nish/net/http2-frame"
import { httpFieldBytes } from "nish/net/http-fields"
import { Wire } from "../net_http2/peer"
import { n32 } from "../net_quic_frame/typed"
import { fileByte, RoundRig, SIZE } from "./rig"

/** What opens a window past any body here (RFC 9113 §6.9.1 allows 2^31 - 1). */
const WIDE: i32 = 1073741824

/** How long anything here is waited for. */
export const WAIT_NANOS: i64 = 30000000000

/** One connection with one request on it. */
export class RoundClient {
  rig: RoundRig
  fd: i32
  /** How many bytes were read, heads and frame headers with the body. */
  bytes: i64 = 0
  private buf: u8[] = new Array<u8>(65536)
  private framed: boolean
  /** How many bytes of the body were read, each of them the file's. */
  private body: i32 = 0
  /** Whether a byte arrived that is not the file's, or a frame this client never asked for. */
  private wrong: boolean = false
  /** How much of an HTTP/1.1 head's final CRLFCRLF was read; 4 from the body on. */
  private blank: i32 = 0
  /** The h2c frame header being read, and how much of it was. */
  private header: u8[] = new Array<u8>(H2_FRAME_HEADER_SIZE)
  private headerLength: i32 = 0
  /** How much of the frame's payload is still to come. */
  private payload: i32 = 0
  /** Whether that payload is the body's. */
  private data: boolean = false
  /** Whether h2c's END_STREAM was read. */
  private ended: boolean = false

  /** Connects to `port`, asks for `path`, and turns the servers until one has taken the request. */
  constructor(rig: RoundRig, port: i32, path: string) {
    this.rig = rig
    this.framed = port === rig.h2cPort
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", port)
    this.fd = tcpConnect(addr)
    const taken: i32 = rig.taken
    if (this.framed) {
      const wire = new Wire()
      wire.preface()
      wire.settings([], [])
      wire.settingsAck()
      wire.headers(n32(1), [":method", "GET", ":scheme", "http", ":path", path, ":authority", "localhost"], H2_FLAG_END_STREAM)
      wire.windowUpdate(n32(0), WIDE)
      wire.windowUpdate(n32(1), WIDE)
      this.send(wire.take())
    } else {
      this.send(httpFieldBytes(`GET ${path} HTTP/1.1\r\nHost: localhost\r\n\r\n`))
    }
    const until: i64 = monotonicNanos() + WAIT_NANOS
    while (rig.taken === taken && monotonicNanos() < until) {
      rig.step()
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

  /** Turns the servers and reads until `size` bytes are in and no more come; whether that many came. */
  readAll(size: i64): boolean {
    const until: i64 = monotonicNanos() + WAIT_NANOS
    let quiet: i32 = 0
    while ((this.bytes < size || quiet < 8) && monotonicNanos() < until) {
      this.rig.step()
      const n: i32 = netRead(this.fd, this.buf, 0, toI32(this.buf.length))
      if (n > 0) {
        this.bytes += toI64(n)
        quiet = 0
      } else {
        quiet += 1
      }
    }
    return this.bytes >= size
  }

  /** Turns the servers and reads until `size` bytes are in, leaving the rest unread; whether that many came. */
  readSome(size: i64): boolean {
    const until: i64 = monotonicNanos() + WAIT_NANOS
    while (this.bytes < size && monotonicNanos() < until) {
      this.rig.step()
      const n: i32 = netRead(this.fd, this.buf, 0, toI32(this.buf.length))
      if (n > 0) {
        this.bytes += toI64(n)
      }
    }
    return this.bytes >= size
  }

  /** Takes a frame header once its last byte is in. */
  private open(): void {
    const h: u8[] = this.header
    this.headerLength = 0
    this.payload = toI32(h[0]) * 65536 + toI32(h[1]) * 256 + toI32(h[2])
    this.data = toI32(h[3]) === H2_FRAME_DATA
    if (!this.data) {
      return
    }
    const flags: i32 = toI32(h[4])
    // The request is stream 1, and nothing here pads.
    if (toI32(h[5]) !== 0 || toI32(h[6]) !== 0 || toI32(h[7]) !== 0 || toI32(h[8]) !== 1 || (flags & H2_FLAG_PADDED) !== 0) {
      this.wrong = true
    }
    if ((flags & H2_FLAG_END_STREAM) !== 0) {
      this.ended = true
    }
  }

  /** Whether the next byte, `b`, belongs to the body; takes it when it is a head's or a frame header's. */
  private inBody(b: i32): boolean {
    if (!this.framed) {
      if (this.blank === 4) {
        return true
      }
      const wanted: i32 = this.blank % 2 === 0 ? 13 : 10
      this.blank = b === wanted ? this.blank + 1 : b === 13 ? 1 : 0
      return false
    }
    if (this.payload > 0) {
      this.payload -= 1
      return this.data
    }
    this.header[this.headerLength] = toU8(b)
    this.headerLength += 1
    if (this.headerLength === H2_FRAME_HEADER_SIZE) {
      this.open()
    }
    return false
  }

  /** Turns the servers and reads until the body is in and no more comes; whether it was the file, byte for byte, and nothing else. */
  readsFile(): boolean {
    const until: i64 = monotonicNanos() + WAIT_NANOS
    let quiet: i32 = 0
    while ((this.body < SIZE || quiet < 8) && !this.wrong && monotonicNanos() < until) {
      this.rig.step()
      const n: i32 = netRead(this.fd, this.buf, 0, toI32(this.buf.length))
      quiet = n > 0 ? 0 : quiet + 1
      for (let k: i32 = 0; k < n && !this.wrong; k++) {
        const b: i32 = toI32(this.buf[k])
        if (this.inBody(b)) {
          this.wrong = this.body >= SIZE || b !== fileByte(this.body)
          this.body += 1
        }
      }
    }
    return !this.wrong && this.body === SIZE && (!this.framed || this.ended)
  }

  close(): void {
    netClose(this.fd)
  }
}
