// What HTTP/3's field lines cost a server, in two rows that share no changed
// code: a response's header fields written by a reused `QpackEncoder`, whose
// time holds the static-table lookup of `encodeLine`; and a request with a
// browser's headers received by an `Http3Connection`, whose time holds the
// copy of each decoded name and value out of the decoder's buffer (`copyOf`).
// A change to one row's code leaves the other row where it was, so each is
// measured on its own.
//
// `process.argv[1]` is the row (`encode` or `receive`) and `process.argv[2]`
// the number of responses or requests. There is no socket: `receive` uses the
// client of `tests/link/net_http3`, and only the server's `receiveWindowFrom`
// and its `next()` calls are inside the clock. The client's encoding and
// sealing, the handshake, the answers and the checksum are outside it.
// `bench/http3-fields/run.mjs` builds, times and checks both rows.
import { monotonicNanos } from "nish:process"
import { H3_ERROR, H3_NEED_MORE, H3_REQUEST } from "nish/net/http3"
import { H3_FRAME_HEADERS } from "nish/net/http3-frame"
import { httpFieldBytes } from "nish/net/http-fields"
import { QpackEncoder } from "nish/net/qpack"
import { quicPushStream } from "nish/net/quic-frame"
import { H3Peer, h3Frame, h3Ready, h3Section } from "../../tests/link/net_http3/peer"
import { qcDrain, qcShort } from "../../tests/link/net_quic_conn/client"

/** The responses timed by one pair of clock reads. */
const BATCH: i32 = 64
/** The requests one connection carries before the next handshake, so the client's own records stay small. */
const PER_CONNECTION: i32 = 100
/** The most stream bytes in one packet. */
const CHUNK: i32 = 1000

/** FNV-1a over `bytes`, carried on from `sum`. */
const fold = (sum: u32, bytes: u8[]): u32 => {
  const prime: u32 = 16777619
  let out: u32 = sum
  for (const b of bytes) {
    out = (out ^ toU32(b)) * prime
  }
  return out
}

/** A JSON answer's fields: some the static table holds, some it does not. */
const encode = (count: i32): void => {
  const names: u8[][] = [
    httpFieldBytes(":status"),
    httpFieldBytes("date"),
    httpFieldBytes("content-type"),
    httpFieldBytes("content-length"),
    httpFieldBytes("cache-control"),
    httpFieldBytes("vary"),
    httpFieldBytes("etag"),
    httpFieldBytes("strict-transport-security"),
    httpFieldBytes("x-content-type-options"),
    httpFieldBytes("x-request-id"),
  ]
  const values: u8[][] = [
    httpFieldBytes("200"),
    httpFieldBytes("Tue, 01 Jan 2030 00:00:00 GMT"),
    httpFieldBytes("application/json"),
    httpFieldBytes("378"),
    httpFieldBytes("private, max-age=0"),
    httpFieldBytes("accept-encoding"),
    httpFieldBytes('"5f3a9c41d2"'),
    httpFieldBytes("max-age=31536000"),
    httpFieldBytes("nosniff"),
    httpFieldBytes("4e1b22c09a7d"),
  ]
  const encoder = new QpackEncoder()
  const out: u8[] = []
  let sum: u32 = 2166136261
  let bytes: i64 = 0
  let elapsed: i64 = 0
  for (let done: i32 = 0; done < count; done += BATCH) {
    const t0: i64 = monotonicNanos()
    for (let k: i32 = 0; k < BATCH; k++) {
      while (toI32(out.length) > 0) {
        out.pop()
      }
      encoder.beginSection(out)
      for (let j: i32 = 0; j < toI32(names.length) && j < toI32(values.length); j++) {
        encoder.encodeWholeField(out, names[j], values[j], false, true)
      }
    }
    elapsed += monotonicNanos() - t0
    sum = fold(sum, out)
    bytes += toI64(toI32(out.length))
  }
  console.log(`checksum ${sum} bytes ${bytes} each ${elapsed / toI64(((count + BATCH - 1) / BATCH) * BATCH)}`)
}

/** `many` letters, digits and dashes: a cookie's value. */
const token = (many: i32): string => {
  const letters: string = "abcdefghijklmnopqrstuvwxyz0123456789-ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  let s: string = ""
  for (let k: i32 = 0; k < many; k++) {
    const at: i32 = (k * 37 + 11) % 63
    s = s + letters.slice(at, at + 1)
  }
  return s
}

/** A GET as a browser sends it, with a session's cookies. */
const receive = (count: i32): i32 => {
  const names: string[] = [
    ":method",
    ":scheme",
    ":authority",
    ":path",
    "user-agent",
    "accept",
    "accept-language",
    "accept-encoding",
    "referer",
    "cookie",
  ]
  const values: string[] = [
    "GET",
    "https",
    "shop.example",
    "/products/list?page=4&sort=price",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "en-GB,en;q=0.9",
    "gzip, deflate, br, zstd",
    "https://shop.example/products/list?page=3&sort=price",
    `session=${token(900)}; prefs=${token(120)}; visitor=${token(180)}`,
  ]
  const none: u8[][] = []
  let sum: u32 = 2166136261
  let bytes: i64 = 0
  let elapsed: i64 = 0
  let answered: i32 = 0
  let sent: i32 = 0
  while (sent < count) {
    const p: H3Peer = h3Ready()
    for (let q: i32 = 0; q < PER_CONNECTION && sent < count; q++) {
      sent++
      const id: i64 = toI64(q) * 4
      const section: u8[] = h3Frame(H3_FRAME_HEADERS, h3Section(p.enc, names, values))
      const size: i32 = toI32(section.length)
      const packets: u8[][] = []
      for (let at: i32 = 0; at < size; at += CHUNK) {
        const n: i32 = size - at < CHUNK ? size - at : CHUNK
        const payload: u8[] = []
        quicPushStream(payload, id, toI64(at), section, at, n, at + n === size)
        packets.push(qcShort(p.c, payload))
      }
      const t0: i64 = monotonicNanos()
      for (const packet of packets) {
        p.conn.receiveWindowFrom(packet, 0, toI32(packet.length), p.c.address, p.c.now)
      }
      let event: i32 = p.h3.next()
      elapsed += monotonicNanos() - t0
      while (event !== H3_NEED_MORE && event !== H3_ERROR) {
        if (event === H3_REQUEST) {
          answered++
          sum = fold(fold(sum, p.h3.fields.path), p.h3.fields.authority)
          for (const name of p.h3.fields.names) {
            sum = fold(sum, name)
            bytes += toI64(toI32(name.length))
          }
          for (const value of p.h3.fields.values) {
            sum = fold(sum, value)
            bytes += toI64(toI32(value.length))
          }
          p.h3.respond(p.h3.stream, 204, none, none, true)
        }
        const t1: i64 = monotonicNanos()
        event = p.h3.next()
        elapsed += monotonicNanos() - t1
      }
      qcDrain(p.conn, p.c)
      p.absorb()
      p.settle()
    }
  }
  if (answered !== count) {
    console.log(`http3-fields: ${answered} of ${count} requests arrived`)
    return 1
  }
  console.log(`checksum ${sum} bytes ${bytes} each ${elapsed / toI64(count)}`)
  return 0
}

export const main = (): i32 => {
  const row: string = toI32(process.argv.length) > 1 ? process.argv[1] : ""
  const count: i32 = toI32(process.argv.length) > 2 ? toI32(parseInt(process.argv[2])) : 0
  if (count < 1 || (row !== "encode" && row !== "receive")) {
    console.log("usage: main encode|receive <count>")
    return 2
  }
  if (row === "encode") {
    encode(count)
    return 0
  }
  return receive(count)
}
