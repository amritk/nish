// Item 5 of `net_static_memory_rounds`: one connection that asks for a small
// file over and over, in every way a file is answered, while the rig counts
// what each call into `StaticFiles` leaves in the arena.
import { netAddress, netClose, netRead, netWrite, tcpConnect } from "nish:net"
import { httpFieldBytes } from "nish/net/http-fields"
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame"
import { Suite } from "nish/testing"
import { FrameLog, Wire } from "../net_http2/peer"
import { n32 } from "../net_quic_frame/typed"
import { WAIT_NANOS } from "./client"
import { RoundRig } from "./rig"

/** One way of asking, and the answer it must get. */
class Ask {
  status: string
  method: string
  path: string
  /** A field to send, lowercase, or "" for none. */
  name: string
  value: string
  /** What the answer holds besides its status: some of its body or fields, or "". */
  holds: string

  constructor(status: string, method: string, path: string, name: string, value: string, holds: string) {
    this.status = status
    this.method = method
    this.path = path
    this.name = name
    this.value = value
    this.holds = holds
  }
}

/** Every answer `StaticFiles` starts itself, from a file it keeps and with `big.txt` from one it reads each time, and the one it leaves to the program. */
const asks = (): Ask[] => [
  new Ask("200", "GET", "/static/small.txt", "", "", "a small file"),
  new Ask("200", "GET", "/static/packed.txt", "accept-encoding", "br", "the br bytes"),
  new Ask("200", "HEAD", "/static/small.txt", "", "", "text/plain"),
  new Ask("304", "GET", "/static/small.txt", "if-none-match", "*", ""),
  new Ask("304", "GET", "/static/small.txt", "if-modified-since", "Fri, 31 Dec 9999 23:59:59 GMT", ""),
  new Ask("206", "GET", "/static/small.txt", "range", "bytes=2-5", "smal"),
  new Ask("416", "GET", "/static/small.txt", "range", "bytes=999-", "bytes */13"),
  new Ask("405", "POST", "/static/small.txt", "content-length", "0", "GET, HEAD"),
  new Ask("404", "GET", "/static/none.txt", "", "", ""),
  new Ask("206", "GET", "/static/big.txt", "range", "bytes=100-199", "bytes 100-199/16000000")
]

/** How many times each is asked before the count starts, and while it runs. */
const WARM: i32 = 8
const COUNTED: i32 = 50

/** One keep-alive connection asking one thing at a time. */
class Asker {
  rig: RoundRig
  private wire: Wire | null = null
  /** The frames the h2c server has sent, whose header blocks share one table. */
  private log: FrameLog = new FrameLog()
  /** The last answer: HTTP/1.1's bytes, or h2c's frames as text. */
  private text: string = ""
  private buf: u8[] = new Array<u8>(65536)
  fd: i32
  private stream: i32 = 1
  /** The stream of the request last sent. */
  private asked: i32 = 0
  /** What `rig.taken` was when the request went out. */
  private taken: i32 = 0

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

  /** Sends `ask`. */
  send(ask: Ask): void {
    const wire: Wire | null = this.wire
    let out: u8[] = []
    if (wire !== null) {
      const pairs: string[] = [":method", ask.method, ":scheme", "http", ":path", ask.path, ":authority", "localhost"]
      if (ask.name !== "") {
        pairs.push(ask.name)
        pairs.push(ask.value)
      }
      wire.headers(n32(this.stream), pairs, H2_FLAG_END_STREAM)
      this.asked = this.stream
      this.stream += 2
      out = wire.take()
    } else {
      const field: string = ask.name === "" ? "" : `${ask.name}: ${ask.value}\r\n`
      out = httpFieldBytes(`${ask.method} ${ask.path} HTTP/1.1\r\nHost: localhost\r\n${field}\r\n`)
    }
    const until: i64 = monotonicNanos() + WAIT_NANOS
    this.taken = this.rig.taken
    let sent: i32 = 0
    while (sent < toI32(out.length) && monotonicNanos() < until) {
      const n: i32 = netWrite(this.fd, out, sent, toI32(out.length) - sent)
      sent = n > 0 ? sent + n : sent
      this.rig.step()
    }
  }

  /** Turns the servers until the answer to `ask` is in: whether it is the one `ask` names. */
  answered(ask: Ask): boolean {
    const until: i64 = monotonicNanos() + WAIT_NANOS
    let got: i32 = 0
    let quiet: i32 = 0
    while ((this.rig.taken === this.taken || got === 0 || quiet < 3) && monotonicNanos() < until) {
      this.rig.step()
      const n: i32 = netRead(this.fd, this.buf, got, toI32(this.buf.length) - got)
      got = n > 0 ? got + n : got
      quiet = n > 0 ? 0 : quiet + 1
    }
    if (this.wire === null) {
      this.text = String.fromBytes(this.buf, 0, got)
      return this.text.startsWith(`HTTP/1.1 ${ask.status} `) && this.text.includes(ask.holds)
    }
    const { log } = this
    const before: i32 = toI32(log.frames.length)
    log.push(this.buf, 0, got)
    this.text = log.frames.slice(before).join("\n")
    // Only the stream asked on, and only its status: SETTINGS, a reset or another stream is no answer.
    for (let k: i32 = before; k < toI32(log.frames.length); k++) {
      const frame: string = log.frames[k]
      if (frame.startsWith(`HEADERS ${this.asked} `) && frame.includes(`:status=${ask.status} `)) {
        return this.text.includes(ask.holds)
      }
    }
    return false
  }

  /** The ETag of the last answer, or "" for none. */
  etag(): string {
    const at: i32 = this.text.toLowerCase().indexOf("etag")
    const open: i32 = at < 0 ? -1 : this.text.indexOf("\"", at)
    const shut: i32 = open < 0 ? -1 : this.text.indexOf("\"", open + 1)
    return shut < 0 ? "" : this.text.slice(open, shut + 1)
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
      asker.send(ask)
      right += asker.answered(ask) ? 1 : 0
    }
    const before: i64 = rig.kept
    for (let k: i32 = 0; k < COUNTED; k++) {
      asker.send(ask)
      right += asker.answered(ask) ? 1 : 0
    }
    const kept: i64 = rig.kept - before
    const what: string = `${label} ${ask.status} ${ask.method} ${ask.path}${ask.name === "" ? "" : ` ${ask.name}`}`
    t.eqI32(`${what}: every request is answered`, right, WARM + COUNTED)
    // The total, not a share of it: one answer of them all that leaves a byte fails.
    t.ok(`${what}: and none keeps more than ${most} bytes`, kept <= most * toI64(COUNTED))
    if (kept > most * toI64(COUNTED)) {
      console.log(`      ${COUNTED} answers kept ${kept} bytes`)
    }
  }
  asker.close()
}

/**
 * The arrays one answer is built in serve the next: two clients that ask for
 * two files at the same time each get their own ETag and their own bytes.
 */
export const apart = (t: Suite, label: string, rig: RoundRig, port: i32): void => {
  rig.waitMs = 0
  const one = new Asker(rig, port)
  const two = new Asker(rig, port)
  const small = new Ask("200", "GET", "/static/small.txt", "", "", "a small file")
  const other = new Ask("200", "GET", "/static/packed.txt", "", "", "the file as it is")
  one.send(small)
  let right: boolean = one.answered(small)
  two.send(other)
  right = two.answered(other) && right
  const tag: string = one.etag()
  const tagOther: string = two.etag()
  t.ok(`${label}: two files have two ETags`, right && tag !== "" && tagOther !== "" && tag !== tagOther)
  let own: i32 = 0
  for (let k: i32 = 0; k < COUNTED; k++) {
    one.send(small)
    two.send(other)
    const mine: boolean = one.answered(small) && one.etag() === tag
    own += two.answered(other) && two.etag() === tagOther && mine ? 1 : 0
  }
  t.eqI32(`${label}: two clients at once each get their own file and ETag`, own, COUNTED)
  one.close()
  two.close()
}

/**
 * One client asks for the two files in turn, so each answer follows one with
 * another ETag: an answer that kept the last one's head, or a header
 * compressor that kept the bytes of a value and not a copy, sends the ETag
 * of the file before.
 */
export const inTurn = (t: Suite, label: string, rig: RoundRig, port: i32): void => {
  rig.waitMs = 0
  const asker = new Asker(rig, port)
  const small = new Ask("200", "GET", "/static/small.txt", "", "", "a small file")
  const other = new Ask("200", "GET", "/static/packed.txt", "", "", "the file as it is")
  asker.send(small)
  let right: boolean = asker.answered(small)
  const tag: string = asker.etag()
  asker.send(other)
  right = asker.answered(other) && right
  const tagOther: string = asker.etag()
  right = right && tag !== "" && tagOther !== "" && tag !== tagOther
  let own: i32 = 0
  for (let k: i32 = 0; k < COUNTED; k++) {
    asker.send(small)
    const mine: boolean = asker.answered(small) && asker.etag() === tag
    asker.send(other)
    own += asker.answered(other) && asker.etag() === tagOther && mine && right ? 1 : 0
  }
  t.eqI32(`${label}: one client asking for two files in turn gets each one's own file and ETag`, own, COUNTED)
  asker.close()
}
