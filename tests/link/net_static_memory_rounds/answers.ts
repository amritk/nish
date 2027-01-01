// Item 5 of `net_static_memory_rounds`: one connection that asks for a small
// file over and over, in every way a file is answered, while the rig counts
// what each call into `StaticFiles` leaves in the arena.
import { netAddress, netClose, netRead, netWrite, tcpConnect } from "nish:net"
import { httpFieldBytes } from "nish/net/http-fields"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { Suite } from "nish/testing"
import { Wire } from "../net_http2/peer"
import { n32 } from "../net_quic_frame/typed"
import { WAIT_NANOS } from "./client"
import { RoundRig } from "./rig"

/** One way of asking, and the status it is answered with. */
class Ask {
  status: string
  method: string
  path: string
  /** A field to send, lowercase, or "" for none. */
  name: string
  value: string

  constructor(status: string, method: string, path: string, name: string, value: string) {
    this.status = status
    this.method = method
    this.path = path
    this.name = name
    this.value = value
  }
}

/** Every answer `StaticFiles` starts itself: a file it keeps, and with `big.txt` one it reads each time. */
const asks = (): Ask[] => [
  new Ask("200", "GET", "/static/small.txt", "", ""),
  new Ask("304", "GET", "/static/small.txt", "if-none-match", "*"),
  new Ask("206", "GET", "/static/small.txt", "range", "bytes=2-5"),
  new Ask("416", "GET", "/static/small.txt", "range", "bytes=999-"),
  new Ask("405", "POST", "/static/small.txt", "content-length", "0"),
  new Ask("206", "GET", "/static/big.txt", "range", "bytes=100-199")
]

/** How many times each is asked before the count starts, and while it runs. */
const WARM: i32 = 8
const COUNTED: i32 = 50

/** One keep-alive connection asking one thing at a time. */
class Asker {
  rig: RoundRig
  fd: i32
  private wire: Wire | null = null
  private stream: i32 = 1
  private buf: u8[] = new Array<u8>(65536)

  constructor(rig: RoundRig, port: i32) {
    this.rig = rig
    const addr: u8[] = new Array<u8>(18)
    netAddress(addr, "127.0.0.1", port)
    this.fd = tcpConnect(addr)
    if (port === rig.h2cPort) {
      const wire = new Wire()
      wire.preface()
      wire.settings([], [])
      wire.settingsAck()
      this.wire = wire
    }
  }

  /** Sends `ask` and turns the servers until its answer is in; whether it came, with its status where that is text. */
  answered(ask: Ask): boolean {
    const wire: Wire | null = this.wire
    let out: u8[] = []
    if (wire !== null) {
      const pairs: string[] = [":method", ask.method, ":scheme", "http", ":path", ask.path, ":authority", "localhost"]
      if (ask.name !== "") {
        pairs.push(ask.name)
        pairs.push(ask.value)
      }
      wire.headers(n32(this.stream), pairs, H2_FLAG_END_STREAM)
      this.stream += 2
      out = wire.take()
    } else {
      const field: string = ask.name === "" ? "" : `${ask.name}: ${ask.value}\r\n`
      out = httpFieldBytes(`${ask.method} ${ask.path} HTTP/1.1\r\nHost: localhost\r\n${field}\r\n`)
    }
    const until: i64 = monotonicNanos() + WAIT_NANOS
    const taken: i32 = this.rig.taken
    let sent: i32 = 0
    while (sent < toI32(out.length) && monotonicNanos() < until) {
      const n: i32 = netWrite(this.fd, out, sent, toI32(out.length) - sent)
      sent = n > 0 ? sent + n : sent
      this.rig.step()
    }
    let got: i32 = 0
    let quiet: i32 = 0
    while ((this.rig.taken === taken || got === 0 || quiet < 3) && monotonicNanos() < until) {
      this.rig.step()
      const n: i32 = netRead(this.fd, this.buf, got, toI32(this.buf.length) - got)
      got = n > 0 ? got + n : got
      quiet = n > 0 ? 0 : quiet + 1
    }
    return wire !== null ? got > 0 : String.fromBytes(this.buf, 9, 12) === ask.status
  }

  close(): void {
    netClose(this.fd)
  }
}

/**
 * Item 5: asks each of `asks` of `port`, and checks that the calls into
 * `StaticFiles` leave at most `most` bytes each behind them.
 */
export const answers = (t: Suite, label: string, rig: RoundRig, port: i32, most: i64): void => {
  // Every request is answered by a step or two: nothing here waits for a client.
  rig.waitMs = 0
  const asker = new Asker(rig, port)
  const all: Ask[] = asks()
  for (let a: i32 = 0; a < toI32(all.length); a++) {
    const ask: Ask = all[a]
    let right: i32 = 0
    for (let k: i32 = 0; k < WARM; k++) {
      right += asker.answered(ask) ? 1 : 0
    }
    const before: i64 = rig.kept
    for (let k: i32 = 0; k < COUNTED; k++) {
      right += asker.answered(ask) ? 1 : 0
    }
    const each: i64 = (rig.kept - before) / toI64(COUNTED)
    const what: string = `${label} ${ask.status} ${ask.path}`
    t.eqI32(`${what}: every request is answered`, right, WARM + COUNTED)
    t.ok(`${what}: and none keeps more than ${most} bytes`, each <= most)
    if (each > most) {
      console.log(`      each kept ${each} bytes`)
    }
  }
  asker.close()
}
