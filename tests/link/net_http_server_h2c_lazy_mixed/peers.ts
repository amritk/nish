// What the `net_http_server_h2c_lazy_*` cases share: more clients than the
// preface rig's one, each sending an HTTP/1.1 request or an h2c opening and
// request, and reading what comes back while the server turns.
import { HttpServerRequest } from "nish/net/http-server"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { netRead, netWrite } from "nish:net"
import { platform } from "nish:process"
import { getOf, Wire } from "../net_http2/peer"
import { ascii, ZERO } from "../net_tls_record_common/bytes"
import { Preface } from "../net_http_server_h2c_preface/rig"

/** What `netRead` answers when nothing is waiting. */
const AGAIN: i32 = -11

/** A client of the rig's listener, and what it has read. */
export class Peer {
  fd: i32
  /** How many bytes it has read. */
  back: i32 = 0
  /** The fourth byte it read, an HTTP/2 frame's type; -1 before it has four. */
  type: i32 = -1
  /** The first five bytes it read, as text. */
  head: string = ""
  /** Whether it has read the server's end of the connection. */
  ended: boolean = false

  /** What `read` reads into. */
  buf: u8[]

  /** A client of `p`'s listener, reading into `buf`, which a case opening many peers shares among them. */
  constructor(p: Preface, buf: u8[]) {
    this.fd = p.dial()
    this.buf = buf
  }

  /** Writes `bytes` whole. */
  send(bytes: u8[]): void {
    if (netWrite(this.fd, bytes, ZERO, toI32(bytes.length)) !== toI32(bytes.length)) {
      panic("short write")
    }
  }

  /** Writes an HTTP/1.1 GET of `path`. */
  getHttp1(path: string): void {
    this.send(ascii(`GET ${path} HTTP/1.1\r\nHost: t\r\n\r\n`))
  }

  /** Writes `h2cGet(path)`. */
  getH2c(path: string): void {
    this.send(h2cGet(path))
  }

  /** Turns `p` and reads until it holds `want` bytes, or the server's end, or `turns` turns pass. */
  read(p: Preface, want: i32, turns: i32): void {
    for (let k: i32 = 0; k < turns && !this.ended && this.back < want; k++) {
      p.turn(1)
      const n: i32 = netRead(this.fd, this.buf, ZERO, toI32(this.buf.length))
      if (n > 0) {
        for (let i: i32 = 0; i < n && i < toI32(this.buf.length); i++) {
          if (this.back + i === 3) {
            this.type = toI32(this.buf[i])
          }
          if (this.back + i < 5) {
            this.head = `${this.head}${String.fromCharCode(toI32(this.buf[i]))}`
          }
        }
        this.back += n
      } else if (n !== AGAIN) {
        this.ended = true
      }
    }
  }
}

/**
 * The h2c preface, an empty SETTINGS and a GET of `path` on stream 1, as a
 * new connection's client sends them. `Wire` holds 70 kB of scratch, so a
 * case that opens many connections makes these bytes once and sends them to
 * each.
 */
export const h2cGet = (path: string): u8[] => {
  const wire = new Wire()
  const none: i32[] = []
  const noValues: i64[] = []
  wire.preface()
  wire.settings(none, noValues)
  wire.headers(toI32(1), getOf(path), H2_FLAG_END_STREAM)
  return wire.take()
}

/** Answers `r` 200 with a three-byte body; whether it was sent. */
export const answer = (p: Preface, r: HttpServerRequest): boolean => {
  const body: u8[] = ascii("hi\n")
  return p.h.send(r, 200, ascii("text/plain"), body, ZERO, toI32(body.length)) === 0
}

declare function open(path: string, flags: i32, ...args: CVarArg[]): i32
declare function read(fd: i32, buf: u8[], n: u64): i64
declare function close(fd: i32): i32

/** This process's resident set in KiB, the `VmRSS` line of /proc/self/status; 0 off Linux, -1 unread. */
export const rssKib = (): i64 => {
  if (platform !== "linux") {
    return 0
  }
  const fd: i32 = open("/proc/self/status", 0)
  if (fd < 0) {
    return -1
  }
  const buf: u8[] = new Array<u8>(8192)
  const n: i32 = toI32(read(fd, buf, toU64(buf.length)))
  close(fd)
  if (n <= 0) {
    return -1
  }
  const status: string = String.fromBytes(buf, 0, n)
  const at: i32 = status.indexOf("VmRSS:")
  if (at < 0) {
    return -1
  }
  let from: i32 = at + 6
  while (from < status.length && (status.charCodeAt(from) === 32 || status.charCodeAt(from) === 9)) {
    from += 1
  }
  return toI64(parseInt(status.substring(from, status.indexOf(" kB", at))))
}
