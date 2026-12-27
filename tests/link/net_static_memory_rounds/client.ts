// The client half of `net_static_memory_rounds`: it asks for one path over
// HTTP/1.1 or h2c and counts what comes back. The bytes themselves are
// checked by `net_static_slow_reader` and the carrier programs.
import { netAddress, netClose, netRead, netWrite, tcpConnect } from "nish:net"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { httpFieldBytes } from "nish/net/http-fields"
import { Wire } from "../net_http2/peer"
import { n32 } from "../net_quic_frame/typed"
import { RoundRig } from "./rig"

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
  /** The last byte read, -1 before any. */
  final: i32 = -1
  private buf: u8[] = new Array<u8>(65536)

  /** Connects to `port`, asks for `path`, and turns the servers until one has taken the request. */
  constructor(rig: RoundRig, port: i32, path: string) {
    this.rig = rig
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", port)
    this.fd = tcpConnect(addr)
    const taken: i32 = rig.taken
    if (port === rig.h2cPort) {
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
        this.final = toI32(this.buf[n - 1])
        quiet = 0
      } else {
        quiet += 1
      }
    }
    return this.bytes >= size
  }

  close(): void {
    netClose(this.fd)
  }
}
