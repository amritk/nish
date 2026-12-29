// A gzip member header reaches the HTTP client's decoder in whatever pieces
// the response's chunks cut it into. A body in chunks of one byte gets the
// same answer as the body sent whole, for every set of optional fields and for
// a body that ends anywhere in a header, and a long file name costs what as
// many bytes of short ones do.
//
// The parent serves and a child of the same binary fetches, since a blocking
// client and its server cannot share a thread. The path says what the answer
// is: `/<chunk>/<flags>/<name>/<members>/<cut>`.
import { gzipCompress } from "nish/compress/gzip"
import { Crc32 } from "nish/compress/checksum"
import { FetchSyncClient, HTTP_E_PROTOCOL, HttpOptions, HttpRequest, HttpResponse } from "nish/net/fetch"
import { Suite } from "nish/testing"
import { split } from "nish/text"
import { realpathSync } from "nish:fs"
import {
  netClose,
  netLocalPort,
  netRead,
  netWrite,
  pollCreate,
  pollWait,
  tcpAccept,
  tcpListen,
} from "nish:net"
import { monotonicNanos, platform, spawn, waitPid } from "nish:process"

const PLAIN: string = "a body, a body, a body"

/** Waits of a millisecond a connection may take for its next byte before the server gives it up. */
const PATIENCE: i32 = 10000

const selfPath = (): string => {
  return platform === "linux" ? realpathSync("/proc/self/exe").unwrapOr(process.argv[0]) : process.argv[0]
}

/** Waits `ms` milliseconds. */
const waitMs = (ms: i32): void => {
  const loop: i32 = pollCreate()
  const ready: i32[] = new Array<i32>(2)
  pollWait(loop, ready, ms)
  netClose(loop)
}

const append = (to: u8[], from: u8[]): void => {
  for (const b of from) {
    to.push(b)
  }
}

const appendText = (to: u8[], from: string): void => {
  for (let i: i32 = 0; i < toI32(from.length); i++) {
    to.push(toU8(from.charCodeAt(i)))
  }
}

/** Adds a zero-terminated field of `n` bytes before the zero. */
const appendField = (to: u8[], n: i32): void => {
  for (let i: i32 = 0; i < n; i++) {
    to.push(toU8(97 + (i % 26)))
  }
  to.push(0)
}

/**
 * Adds `PLAIN` as a gzip member with the header fields `flags` names: an extra
 * field holding a zero and the magic number, a file name of `name` bytes, a
 * comment and a header checksum.
 */
const appendMember = (to: u8[], flags: i32, name: i32): void => {
  const plain: u8[] = []
  appendText(plain, PLAIN)
  const packed: u8[] = new Array<u8>(256)
  const end: i32 = gzipCompress(plain, 0, toI32(plain.length), packed, 0, 6)
  const head: u8[] = packed.slice(0, 10)
  head[3] = toU8(flags)
  if ((flags & 4) !== 0) {
    append(head, [4, 0, 0, 31, 139, 7])
  }
  if ((flags & 8) !== 0) {
    appendField(head, name)
  }
  if ((flags & 16) !== 0) {
    appendField(head, 5)
  }
  if ((flags & 2) !== 0) {
    const sum: i32 = toI32(new Crc32().ofRange(head, 0, toI32(head.length)) & 0xffff)
    append(head, [toU8(sum & 255), toU8(sum >> 8)])
  }
  append(to, head)
  append(to, packed.slice(10, end))
}

/** The decimal number `s` spells. */
const number = (s: string): i32 => {
  let v: i32 = 0
  for (let i: i32 = 0; i < toI32(s.length); i++) {
    v = v * 10 + toI32(s.charCodeAt(i)) - 48
  }
  return v
}

/**
 * The response `path` asks for: `members` members, or the first `cut` bytes of
 * them when `cut` is not 0, in chunks of one byte when `chunk` is 1 and in one
 * piece when it is 0.
 */
const answer = (path: string): u8[] => {
  const parts: string[] = split(path, "/")
  const out: u8[] = []
  if (toI32(parts.length) !== 6) {
    return out
  }
  const all: u8[] = []
  const members: i32 = number(parts[4])
  for (let i: i32 = 0; i < members; i++) {
    appendMember(all, number(parts[2]), number(parts[3]))
  }
  const cut: i32 = number(parts[5])
  const body: u8[] = cut > 0 ? all.slice(0, cut) : all
  appendText(out, "HTTP/1.1 200 OK\r\nConnection: close\r\nContent-Encoding: gzip\r\n")
  if (number(parts[1]) === 0) {
    appendText(out, `Content-Length: ${toI32(body.length)}\r\n\r\n`)
    append(out, body)
    return out
  }
  appendText(out, "Transfer-Encoding: chunked\r\n\r\n")
  for (const b of body) {
    append(out, [49, 13, 10, b, 13, 10])
  }
  appendText(out, "0\r\n\r\n")
  return out
}

/** Reads one request on `fd` and writes its answer. */
const serveOne = (fd: i32): void => {
  const buf: u8[] = new Array<u8>(8192)
  let len: i32 = 0
  let waited: i32 = 0
  let head: string = ""
  while (head.indexOf("\r\n\r\n") < 0) {
    const n: i32 = netRead(fd, buf, len, toI32(buf.length) - len)
    if (n === -11 && waited < PATIENCE) {
      waitMs(1)
      waited++
      continue
    }
    if (n <= 0) {
      return
    }
    len += n
    head = String.fromBytes(buf, 0, len)
  }
  const line: string[] = split(head, " ")
  const out: u8[] = answer(toI32(line.length) > 1 ? line[1] : "")
  let at: i32 = 0
  waited = 0
  while (at < toI32(out.length)) {
    const n: i32 = netWrite(fd, out, at, toI32(out.length) - at)
    if (n === -11 && waited < PATIENCE) {
      waitMs(1)
      waited++
      continue
    }
    // A client that refused the body has closed the connection.
    if (n <= 0) {
      return
    }
    at += n
  }
}

/** Serves until the child `pid` ends: its exit code. */
const serve = (listen: i32, pid: i32): i32 => {
  const peer: u8[] = new Array<u8>(18)
  while (true) {
    const fd: i32 = tcpAccept(listen, peer)
    if (fd >= 0) {
      serveOne(fd)
      netClose(fd)
      continue
    }
    const done: i32[] = waitPid(pid, 1)
    if (done[0] !== 0) {
      netClose(listen)
      return done[1]
    }
    waitMs(1)
  }
}

/** The body of `path` as text, or `error N`. */
const fetched = (client: FetchSyncClient, base: string, path: string): string => {
  const res: HttpResponse | null = client.fetch(new HttpRequest("GET", `${base}${path}`))
  if (res === null) {
    return `no response: ${client.errorText}`
  }
  const body: u8[] | null = res.body.readAll(1000000)
  return body === null ? `error ${client.error}` : String.fromBytes(body, 0, toI32(body.length))
}

/** Nanoseconds to fetch `path`, or -1 when it does not hold `size` bytes. */
const cost = (client: FetchSyncClient, base: string, path: string, size: i32): i64 => {
  const from: i64 = monotonicNanos()
  const got: string = fetched(client, base, path)
  const took: i64 = monotonicNanos() - from
  return toI32(got.length) === size ? took : -1
}

const client = (port: string): i32 => {
  const t = new Suite("fetch gzip split headers")
  const base: string = `http://127.0.0.1:${port}`
  const options: HttpOptions = new HttpOptions()
  options.useEnvProxy = false
  options.decodeContent = true
  const c: FetchSyncClient = new FetchSyncClient(options)

  // Bits 0 to 3 of `set` are the header checksum, extra field, name and comment.
  for (let set: i32 = 0; set < 16; set++) {
    const flags: i32 = set * 2
    t.eqStr(`flags ${flags}: two members sent whole`, fetched(c, base, `/0/${flags}/9/2/0`), PLAIN + PLAIN)
    t.eqStr(`flags ${flags}: and a byte at a time`, fetched(c, base, `/1/${flags}/9/2/0`), PLAIN + PLAIN)
  }

  // Every field, 10 + 6 + 10 + 6 + 2 bytes of header: cut in the first member's
  // and, `one` bytes on, in the second's.
  const first: u8[] = []
  appendMember(first, 30, 9)
  const one: i32 = toI32(first.length)
  const refused: string = `error ${HTTP_E_PROTOCOL}`
  let whole: i32 = 0
  let bytes: i32 = 0
  for (let cut: i32 = 1; cut < 34; cut++) {
    whole += fetched(c, base, `/0/30/9/2/${cut}`) === refused ? 1 : 0
    whole += fetched(c, base, `/0/30/9/2/${one + cut}`) === refused ? 1 : 0
    bytes += fetched(c, base, `/1/30/9/2/${cut}`) === refused ? 1 : 0
    bytes += fetched(c, base, `/1/30/9/2/${one + cut}`) === refused ? 1 : 0
  }
  t.eqI32("a body that ends anywhere in a header is refused whole", whole, 66)
  t.eqI32("and a byte at a time", bytes, 66)
  t.eqStr("and the client reads the next body from its own header", fetched(c, base, "/1/24/9/1/0"), PLAIN)

  // About the same bytes on the wire, as 8 names of 15,960 bytes and as 320 names
  // of 337. Both are read a byte at a time, in turn, and the quickest of each is
  // compared, so a busy machine slows both: the long names may take five times
  // as long, where looking at each again for every byte takes far more.
  const size: i32 = toI32(PLAIN.length)
  let long: i64 = -1
  let short: i64 = -1
  let right: boolean = true
  for (let round: i32 = 0; round < 5; round++) {
    const a: i64 = cost(c, base, "/1/8/15960/8/0", 8 * size)
    const b: i64 = cost(c, base, "/1/8/337/320/0", 320 * size)
    right = right && a >= 0 && b >= 0
    long = long < 0 || a < long ? a : long
    short = short < 0 || b < short ? b : short
  }
  t.ok("long names and short ones are both read", right)
  if (!t.ok("long names cost under five times what about the same bytes of short ones do", right && long < 5 * short)) {
    console.log(`      ${long} ns, then ${short} ns`)
  }
  return t.done()
}

export const main = (): i32 => {
  if (toI32(process.argv.length) > 2 && process.argv[1] === "client") {
    return client(process.argv[2])
  }
  const listen: i32 = tcpListen("127.0.0.1", 0, 64)
  if (listen < 0) {
    console.log(`FAIL  listen: ${listen}`)
    return 1
  }
  return serve(listen, spawn([selfPath(), "client", `${netLocalPort(listen)}`]))
}
