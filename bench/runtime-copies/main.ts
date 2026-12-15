// The copy and bounds-check shapes the stdlib benches spend their runtime on,
// each alone in a timed loop, so a change to how the compiler or runtime emits
// one shows up outside the noise band a whole request path drowns it in.
// bench/runtime-copies/README.md says where each shape was found.
//
//   main <case> <iterations>
//
// prints `checksum xxxxxxxx` on stdout and the timed loop's nanoseconds as
// `ns N` on stderr (bench/crypto/lib/gen.ts's contract). The checksum folds
// every byte each case leaves behind, every iteration (the whole destination
// of small-copies, the whole grown array, the whole JSON object), so a build
// that skips or misplaces work fails it.
//
// The cases:
//   chars         a base64url-shaped encoder: one `String.fromCharCode` per
//                 output byte, the parts joined with `""`
//   small-copies  `copyBytes` of 1 to 64 bytes between two arrays
//   records       64 records of 13 bytes copied by `copyBytes` from a table
//                 of 256 into a packet of 16 slots: a server writing each
//                 visible player's record into its tick's packet
//   records-walk  the same records copied by a loop this bench wrote:
//                 `copyBytes`'s range check, then a byte at a time with each
//                 index tested, the shape of `copyBytesWalk`'s forward branch,
//                 which is what Node runs and what the native `memmove`
//                 replaces
//   grow          a `u8[]` grown from empty by `push` to 4096 bytes
//   checked       an indexed read-modify-write loop, every access checked
//   json-strings  a `JsonWriter` object of sixteen string members of 24 bytes
//                 on average, the shape `nish_plain_base` scans
//   ring-100      one echo of 100 bytes, an iteration, through a connection a
//                 `NET_LISTEN_RING` listener accepted: a client descriptor
//                 writes them, the slot reads them on `pollWait`'s word and
//                 writes them back, and the client reads them. The receive
//                 copies of runtime-net.c's slots and the send's copy into the
//                 set's queue are the ones measured. One process, one loop.
//   ring-65536    the same, 65,536 bytes an echo, which arrive in 2,048-byte
//                 ring buffers
//   epoll-100     ring-100 with a descriptor listener, the fallback's path
//   epoll-65536   ring-65536 with a descriptor listener
//
// An echo case folds the first, middle and last byte of every echo and every
// byte of the last, against the bytes it sent, so a stream that is reordered,
// short or corrupted fails the checksum.

import {
  connectResult,
  NET_LISTEN_RING,
  netAddress,
  netClose,
  netLocalPort,
  netRead,
  netRingState,
  netWrite,
  pollAdd,
  pollCreate,
  pollWait,
  tcpAccept,
  tcpConnect,
  tcpListenFlags,
} from "nish:net"
import { copyBytes } from "nish/bytes"
import { JsonWriter } from "nish/json"
import { foldStart, now, report } from "../crypto/lib/gen"

/** One FNV-1a step. */
const mix = (h: u32, b: i32): u32 => (h ^ toU32(b & 255)) * 16777619

/** `h` with every byte of `bytes[0 .. end)` folded in. */
const foldAll = (h: u32, bytes: u8[], end: i32): u32 => {
  let out: u32 = h
  for (let i: i32 = 0; i < end; i++) {
    out = mix(out, toI32(bytes[i]))
  }
  return out
}

/** The 64 characters of the base64url alphabet. */
const ALPHABET: string = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"

/** 48 bytes, the input the `chars` and `small-copies` cases read. */
const source = (): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < 128; i++) {
    out.push(toU8((i * 37 + 11) & 255))
  }
  return out
}

/** `bytes[0 .. 48)` with `seed` in the first byte, as 64 base64url characters. */
const chars = (bytes: u8[], seed: i32, sum: u32): u32 => {
  bytes[0] = toU8(seed & 255)
  const parts: string[] = []
  for (let i: i32 = 0; i + 2 < 48 && i + 2 < toI32(bytes.length); i += 3) {
    const n: i32 = (toI32(bytes[i]) << 16) | (toI32(bytes[i + 1]) << 8) | toI32(bytes[i + 2])
    parts.push(String.fromCharCode(ALPHABET.charCodeAt((n >> 18) & 63)))
    parts.push(String.fromCharCode(ALPHABET.charCodeAt((n >> 12) & 63)))
    parts.push(String.fromCharCode(ALPHABET.charCodeAt((n >> 6) & 63)))
    parts.push(String.fromCharCode(ALPHABET.charCodeAt(n & 63)))
  }
  const text: string = parts.join("")
  let h: u32 = sum
  for (let i: i32 = 0; i < text.length; i++) {
    h = mix(h, text.charCodeAt(i))
  }
  return h
}

/** Every length from 1 to 64 copied once from `src` into `dst`. */
const smallCopies = (src: u8[], dst: u8[], seed: i32, sum: u32): u32 => {
  let h: u32 = sum
  for (let len: i32 = 1; len <= 64; len++) {
    const from: i32 = (seed + len) & 63
    const at: i32 = (seed * 7 + len) & 63
    copyBytes(dst, at, src, from, len)
    h = mix(mix(h, toI32(dst[at])), toI32(dst[at + len - 1]))
  }
  return foldAll(h, dst, toI32(dst.length))
}

/** The bytes in one record of the `records` cases. */
const RECORD: i32 = 13

/** 256 records of `RECORD` bytes, the table the `records` cases read. */
const recordTable = (): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < 256 * RECORD; i++) {
    out.push(toU8((i * 53 + 29) & 255))
  }
  return out
}

/**
 * `copyBytes` as this bench writes it by hand: the same range check, then
 * `copyBytesWalk`'s forward branch (`std/bytes.ts`), one byte at a time with
 * each index tested. `dst` and `src` are never one array here, so the backward
 * branch is left out.
 */
const copyByWalk = (dst: u8[], at: i32, src: u8[], from: i32, count: i32): void => {
  if (count < 0 || at < 0 || from < 0 || count > toI32(dst.length) - at || count > toI32(src.length) - from) {
    panic("copyByWalk: the range lies outside an array")
  }
  const dstLength: i32 = toI32(dst.length)
  const srcLength: i32 = toI32(src.length)
  let d: i32 = at
  let s: i32 = from
  let k: i32 = 0
  while (k < count && d >= 0 && d < dstLength && s >= 0 && s < srcLength) {
    dst[d] = src[s]
    d += 1
    s += 1
    k += 1
  }
}

/**
 * 64 records copied from `table` into `packet`'s 16 slots, by `copyBytes` or,
 * with `walk`, by `copyByWalk`. The record read is picked from `seed` so no
 * offset is a constant; the count always is.
 */
const records = (table: u8[], packet: u8[], seed: i32, walk: boolean, sum: u32): u32 => {
  let h: u32 = sum
  for (let j: i32 = 0; j < 64; j++) {
    const from: i32 = ((seed * 31 + j * 17) & 255) * RECORD
    const at: i32 = (j & 15) * RECORD
    if (walk) {
      copyByWalk(packet, at, table, from, RECORD)
    } else {
      copyBytes(packet, at, table, from, RECORD)
    }
    h = mix(mix(h, toI32(packet[at])), toI32(packet[at + RECORD - 1]))
  }
  return foldAll(h, packet, toI32(packet.length))
}

/** A fresh `u8[]` pushed to 4096 bytes. */
const grow = (seed: i32, sum: u32): u32 => {
  const out: u8[] = []
  for (let i: i32 = 0; i < 4096; i++) {
    out.push(toU8((i + seed) & 255))
  }
  return foldAll(mix(sum, toI32(out.length)), out, toI32(out.length))
}

/**
 * A stride walk over `data`, each index computed rather than counted, so the
 * checker cannot prove it in range and every read and write keeps its check:
 * the shape of a parser indexing by an offset it read.
 */
const checked = (data: u8[], seed: i32, sum: u32): u32 => {
  let at: i32 = seed & 1023
  let h: u32 = sum
  for (let i: i32 = 0; i < 1024; i++) {
    const b: i32 = toI32(data[at])
    data[at] = toU8((b + i) & 255)
    h = mix(h, b)
    at = (at + 389) & 1023
  }
  return h
}

/** The keys `json-strings` writes. */
const keys = (): string[] => [
  "id",
  "name",
  "email",
  "role",
  "team",
  "city",
  "country",
  "zip",
  "plan",
  "status",
  "locale",
  "tz",
  "theme",
  "lang",
  "device",
  "agent",
]

/**
 * The values `json-strings` writes, with nothing to escape: 24 bytes on
 * average, the mean string `nish_plain_base` scans in the json4k attribution
 * (README.md).
 */
const values = (): string[] => [
  "u_1849_7f3a2c9e41b05d68",
  "Ada Augusta King-Lovelace",
  "ada.lovelace@example.com",
  "administrator,billing-owner",
  "platform-infrastructure",
  "London, United Kingdom",
  "GB / England / Greater London",
  "NW1 6XE, Marylebone, London",
  "enterprise-annual-2026",
  "active-since-2019-03-14",
  "en-GB-u-ca-gregory-hc-h23",
  "Europe/London (GMT+00:00)",
  "dark-high-contrast-reduced",
  "en-GB,en;q=0.9,fr;q=0.8",
  "laptop-x86_64-linux-gnu",
  "nish/0.34 (linux)",
]

/** One object of sixteen string members into `w`, its bytes folded. */
const jsonStrings = (w: JsonWriter, buf: u8[], k: string[], v: string[], seed: i32, sum: u32): u32 => {
  w.reset(buf, 0)
  w.beginObject()
  for (let i: i32 = 0; i < toI32(k.length); i++) {
    w.key(k[i])
    const at: i32 = (i + seed) & 15
    w.string(v[at])
  }
  w.endObject()
  const end: i32 = w.written()
  return foldAll(mix(sum, end), buf, end)
}

/** `tcpListenFlags` flag 2: the accepted ends hold `TCP_NODELAY`, as `tcpConnect`'s do, so no echo waits out a delayed ACK. */
const NODELAY: i32 = 2

/** The echo's poll tokens: a slot handle and a descriptor are never negative. */
const LISTENER: i32 = -1
const CLIENT: i32 = -2

/** A connected pair, a client descriptor and the connection its listener accepted, on one loop. */
class EchoPair {
  loop: i32
  listener: i32
  client: i32
  server: i32
  ready: i32[]
  constructor(loop: i32, listener: i32, client: i32, server: i32) {
    this.loop = loop
    this.listener = listener
    this.client = client
    this.server = server
    this.ready = new Array<i32>(16)
  }
}

/** A listener (on rings when `ring`), a client connected to it and the accepted end; null on a failure, said on stderr. */
const echoPair = (ring: boolean): EchoPair | null => {
  const listener: i32 = tcpListenFlags("127.0.0.1", 0, 16, ring ? NET_LISTEN_RING | NODELAY : NODELAY)
  if (listener < 0) {
    writeError(`runtime-copies: tcpListenFlags answered ${listener}\n`)
    return null
  }
  if (ring && netRingState() !== 1) {
    writeError(`runtime-copies: rings refused (${netRingState()})\n`)
    return null
  }
  const addr: u8[] = new Array<u8>(18)
  netAddress(addr, "127.0.0.1", netLocalPort(listener))
  const client: i32 = tcpConnect(addr)
  if (client < 0 && client !== -115) {
    writeError(`runtime-copies: tcpConnect answered ${client}\n`)
    return null
  }
  const loop: i32 = pollCreate()
  pollAdd(loop, listener, 1, LISTENER)
  pollAdd(loop, client, 2, CLIENT)
  const peer: u8[] = new Array<u8>(18)
  const ready: i32[] = new Array<i32>(16)
  let server: i32 = -1
  let connected: boolean = false
  for (let tries: i32 = 0; tries < 100 && (server < 0 || !connected); tries++) {
    const n: i32 = pollWait(loop, ready, 100)
    for (let k: i32 = 0; k < n; k++) {
      if (ready[2 * k] === LISTENER && server < 0) {
        const h: i32 = tcpAccept(listener, peer)
        if (h >= 0) {
          server = h
        }
      } else if (ready[2 * k] === CLIENT && !connected) {
        connected = connectResult(client) === 0
      }
    }
  }
  if (server < 0 || !connected) {
    writeError(`runtime-copies: no connection (accepted ${server}, connected ${connected})\n`)
    return null
  }
  netClose(loop)
  const echoLoop: i32 = pollCreate()
  pollAdd(echoLoop, client, 1, CLIENT)
  pollAdd(echoLoop, server, 1, server)
  return new EchoPair(echoLoop, listener, client, server)
}

/** The `k`th of an echo's three probed bytes: its first, middle and last. */
const probeAt = (k: i32, size: i32): i32 => {
  if (k === 0) {
    return 0
  }
  return k === 1 ? size / 2 : size - 1
}

/**
 * One echo of `size` bytes of `msg`: the client writes them, the server reads
 * what `pollWait` says is ready and writes it back, and the client reads it
 * into `back`. The answer folds `back`'s first, middle and last byte into
 * `sum`, all of it when `last`, or 0 on a failure, said on stderr.
 */
const echo = (
  p: EchoPair,
  msg: u8[],
  mid: u8[],
  back: u8[],
  size: i32,
  seed: i32,
  last: boolean,
  sum: u32
): u32 => {
  msg[0] = toU8(seed & 255)
  msg[size - 1] = toU8((seed >> 8) & 255)
  let wrote: i32 = 0
  let got: i32 = 0
  let echoed: i32 = 0
  let read: i32 = 0
  let waits: i32 = 0
  while (read < size) {
    if (wrote < size) {
      const n: i32 = netWrite(p.client, msg, wrote, size - wrote)
      if (n > 0) {
        wrote += n
      } else if (n !== -11) {
        writeError(`runtime-copies: the client's netWrite answered ${n}\n`)
        return 0
      }
    }
    if (echoed < got) {
      const n: i32 = netWrite(p.server, mid, echoed, got - echoed)
      if (n > 0) {
        echoed += n
      } else if (n !== -11) {
        writeError(`runtime-copies: the server's netWrite answered ${n}\n`)
        return 0
      }
    }
    const n: i32 = pollWait(p.loop, p.ready, wrote < size || echoed < got ? 1 : 1000)
    waits++
    if (n < 0 || waits > 1000000) {
      writeError(`runtime-copies: pollWait answered ${n} after ${waits} waits\n`)
      return 0
    }
    for (let k: i32 = 0; k < n; k++) {
      const token: i32 = p.ready[2 * k]
      if (token === CLIENT) {
        let r: i32 = netRead(p.client, back, read, size - read)
        while (r > 0) {
          read += r
          r = read < size ? netRead(p.client, back, read, size - read) : -11
        }
        if (r !== -11) {
          writeError(`runtime-copies: the client's netRead answered ${r}\n`)
          return 0
        }
      } else if (token === p.server) {
        let r: i32 = netRead(p.server, mid, got, size - got)
        while (r > 0) {
          got += r
          r = got < size ? netRead(p.server, mid, got, size - got) : -11
        }
        if (r !== -11) {
          writeError(`runtime-copies: the server's netRead answered ${r}\n`)
          return 0
        }
      }
    }
  }
  const probes: i32 = last ? size : 3
  for (let k: i32 = 0; k < probes; k++) {
    const i: i32 = last ? k : probeAt(k, size)
    if (back[i] !== msg[i]) {
      writeError(`runtime-copies: echoed byte ${i} is ${back[i]}, sent ${msg[i]}\n`)
      return 0
    }
  }
  const h: u32 = mix(mix(mix(sum, toI32(back[0])), toI32(back[size / 2])), toI32(back[size - 1]))
  return last ? foldAll(h, back, size) : h
}

/** The bytes an echo case (`ring-N` or `epoll-N`, N from 2 to 2^20) sends each iteration, or 0 for another case. */
const echoSize = (name: string): i32 => {
  let digits: string = ""
  if (name.startsWith("ring-")) {
    digits = name.slice(5)
  } else if (name.startsWith("epoll-")) {
    digits = name.slice(6)
  }
  if (digits.length === 0 || digits.length > 7) {
    return 0
  }
  let n: i32 = 0
  for (let i: i32 = 0; i < digits.length; i++) {
    const d: i32 = digits.charCodeAt(i) - 48
    if (d < 0 || d > 9) {
      return 0
    }
    n = n * 10 + d
  }
  return n >= 2 && n <= 1048576 ? n : 0
}

/** Whether `name` is one of the cases. */
const isCase = (name: string): boolean =>
  name === "chars" ||
  name === "small-copies" ||
  name === "records" ||
  name === "records-walk" ||
  name === "grow" ||
  name === "checked" ||
  name === "json-strings" ||
  echoSize(name) > 0

export const main = (): i32 => {
  const name: string = process.argv.length > 1 ? process.argv[1] : "chars"
  const iterations: i32 = process.argv.length > 2 ? parseInt(process.argv[2]) : 1
  if (!isCase(name) || iterations < 1) {
    writeError(`runtime-copies: usage: main <case> <iterations>, not ${name}\n`)
    return 2
  }
  const src: u8[] = source()
  const dst: u8[] = source()
  const data: u8[] = []
  for (let i: i32 = 0; i < 1024; i++) {
    data.push(toU8(i & 255))
  }
  const table: u8[] = recordTable()
  const packet: u8[] = new Array<u8>(16 * RECORD)
  const buf: u8[] = []
  for (let i: i32 = 0; i < 1024; i++) {
    buf.push(toU8(0))
  }
  const w: JsonWriter = new JsonWriter(buf, 0)
  const k: string[] = keys()
  const v: string[] = values()
  let sum: u32 = foldStart()
  const size: i32 = echoSize(name)
  if (size > 0) {
    const p: EchoPair | null = echoPair(name.startsWith("ring"))
    if (p === null) {
      return 1
    }
    const msg: u8[] = new Array<u8>(size)
    for (let i: i32 = 0; i < msg.length; i++) {
      msg[i] = toU8((i * 31 + 7) & 255)
    }
    const mid: u8[] = new Array<u8>(size)
    const back: u8[] = new Array<u8>(size)
    const began: i64 = now()
    for (let i: i32 = 0; i < iterations; i++) {
      sum = echo(p, msg, mid, back, size, i, i === iterations - 1, sum)
      if (sum === 0) {
        return 1
      }
    }
    report(sum, began)
    netClose(p.client)
    netClose(p.server)
    netClose(p.loop)
    netClose(p.listener)
    return 0
  }
  const started: i64 = now()
  for (let i: i32 = 0; i < iterations; i++) {
    if (name === "chars") {
      sum = chars(src, i, sum)
    } else if (name === "small-copies") {
      sum = smallCopies(src, dst, i, sum)
    } else if (name === "records" || name === "records-walk") {
      sum = records(table, packet, i, name === "records-walk", sum)
    } else if (name === "grow") {
      sum = grow(i, sum)
    } else if (name === "checked") {
      sum = checked(data, i, sum)
    } else {
      sum = jsonStrings(w, buf, k, v, i, sum)
    }
  }
  report(sum, started)
  return 0
}
