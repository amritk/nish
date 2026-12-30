// The web-frameworks entry's server: one `HttpServer` a worker, serving
// HTTP/1.1 on port 3000 under `nish/net/prefork`, one worker a core, the six
// routes of the scenario's v2 rules (SCENARIO.md at the commit README.md pins).
// Every body is computed from its request; nothing is cached by URL.
import { sha256 } from "nish/crypto/sha256"
import { JsonWriter } from "nish/json"
import {
  JSON_VALUE_ARRAY,
  JSON_VALUE_NUMBER,
  JSON_VALUE_OBJECT,
  JsonDocument,
  JsonValue,
} from "nish/json-value"
import { JsonLimits } from "nish/json-tokenizer"
import { HANDLER_ABSENT } from "nish/net/handler"
import { MediaType, mediaTypeParam, mediaTypeParse } from "nish/net/http-fields"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { Http1Config } from "nish/net/http1-server"
import { MULTIPART_END, MULTIPART_PART, MultipartLimits, MultipartReader } from "nish/net/multipart"
import {
  PreforkConfig,
  preforkArgs,
  preforkIndex,
  preforkListener,
  preforkWith,
  preforkWorkerCount,
} from "nish/net/prefork"
import { Router, RouterLimits } from "nish/net/router"
import { netLocalPort, tcpListenFlags } from "nish:net"
import { getenv, signalFd } from "nish:process"

// The routes, in the order they are added.
const ROOT: i32 = 0
const USER_ID: i32 = 1
const USER_POST: i32 = 2
const SERIALIZATION: i32 = 3
const DESERIALIZATION: i32 = 4
const UPLOAD: i32 = 5

/** `tcpListenFlags`'s `TCP_NODELAY` flag. */
const NODELAY: i32 = 2
/** The listen backlog. */
const BACKLOG: i32 = 4096
/** The signal descriptor's watch id: SIGINT or SIGTERM ends the worker. */
const SIGNAL_ID: i32 = 0
/** The connections one worker serves at once, unless the command line asks for another number. */
const SLOTS: i32 = 1024
/**
 * The largest request body, 1 MiB: `HttpServerLimits`' own default, set here
 * so the entry does not move with it. The 256 KiB load upload and its framing
 * fit four times over.
 */
const MAX_BODY: i32 = 1048576
/** The items a deserialization body's `items` array holds. */
const ITEMS: i32 = 100
/** The largest item id accepted. */
const ID_MAX: f64 = 1000000
/** The bytes of a `/user/{id}` id and of a `seed`. */
const KEY_BYTES: i32 = 8
/** The objects a serialization answer holds. */
const SEEDS: i32 = 100

/** `s`'s characters as bytes; every caller's string is ASCII. */
export const entryBytes = (s: string): u8[] => {
  const out: u8[] = []
  for (let k: i32 = 0; k < toI32(s.length); k++) {
    out.push(toU8(s.charCodeAt(k)))
  }
  return out
}

/** The value of the hexadecimal digit `c`, or -1. */
const hexValue = (c: i32): i32 => {
  if (c >= 48 && c <= 57) {
    return c - 48
  }
  if (c >= 97 && c <= 102) {
    return c - 87
  }
  if (c >= 65 && c <= 70) {
    return c - 55
  }
  return -1
}

/**
 * Decodes `src[from .. to)` as a query's form encoding into `out` from 0:
 * `%XX` as its byte and `+` as a space. Answers the decoded length, or -1 for
 * a malformed escape or when `out` is too short.
 */
export const entryFormDecode = (src: readonly u8[], from: i32, to: i32, out: u8[]): i32 => {
  let n: i32 = 0
  let i: i32 = from
  while (i >= 0 && i < to && i < toI32(src.length)) {
    let c: i32 = toI32(src[i])
    if (c === 37) {
      const hi: i32 = i + 1 < to && i + 1 < toI32(src.length) ? hexValue(toI32(src[i + 1])) : -1
      const lo: i32 = i + 2 < to && i + 2 < toI32(src.length) ? hexValue(toI32(src[i + 2])) : -1
      if (hi < 0 || lo < 0) {
        return -1
      }
      c = hi * 16 + lo
      i += 3
    } else {
      if (c === 43) {
        c = 32
      }
      i += 1
    }
    if (n < 0 || n >= toI32(out.length)) {
      return -1
    }
    out[n] = toU8(c)
    n += 1
  }
  return n
}

/** Whether `bytes[0 .. n)` is `KEY_BYTES` bytes, each from `lo` to `hi`. */
const keyIs = (bytes: readonly u8[], n: i32, lo: i32, hi: i32): boolean => {
  if (n !== KEY_BYTES || n > toI32(bytes.length)) {
    return false
  }
  for (let k: i32 = 0; k < n && k < toI32(bytes.length); k++) {
    const c: i32 = toI32(bytes[k])
    if (c < lo || c > hi) {
      return false
    }
  }
  return true
}

/** Whether `m` names a JSON body: `application/json`, a `+json` suffix, `text/x-json` or `application/jsonrequest`. */
export const entryJsonType = (m: MediaType): boolean => {
  if (m.type === "text") {
    return m.subtype === "x-json"
  }
  if (m.type !== "application") {
    return false
  }
  const s: string = m.subtype
  return s === "json" || s === "jsonrequest" || (toI32(s.length) > 5 && s.endsWith("+json"))
}

/** The parsed `Content-Type` of `r`, or null when it has none or it does not parse. */
const contentType = (r: HttpServerRequest): MediaType | null => {
  const i: i32 = r.header("content-type")
  if (i === HANDLER_ABSENT) {
    return null
  }
  return mediaTypeParse(r.head, r.valueStart(i), r.valueEnd(i))
}

/**
 * The media type `r`'s `Content-Type` names before its first `;`, or null
 * when it has none or that much does not parse. A route reads it only when
 * the whole value does not parse: a value that names the route's type but
 * whose parameters are malformed (`boundary=`, `application/json;`) is a
 * malformed request, 400, rather than another media type, 415, on both body
 * routes alike.
 */
const namedType = (r: HttpServerRequest): MediaType | null => {
  const i: i32 = r.header("content-type")
  if (i === HANDLER_ABSENT) {
    return null
  }
  const from: i32 = r.valueStart(i)
  let to: i32 = from
  const end: i32 = r.valueEnd(i)
  while (to < end && to < toI32(r.head.length) && toI32(r.head[to]) !== 59) {
    to += 1
  }
  return mediaTypeParse(r.head, from, to)
}

/** Whether `m` is `multipart/form-data`. */
const formData = (m: MediaType | null): boolean =>
  m !== null && m.type === "multipart" && m.subtype === "form-data"

/** One worker's server and the buffers its routes reuse. */
export class EntryServer {
  /** The server. */
  h: HttpServer
  /** The JSON document a deserialization body is parsed into. */
  doc: JsonDocument
  /** Where a route parameter or a query name or value is decoded. */
  scratch: u8[]
  /** A second decode buffer, for a query value beside its name. */
  value: u8[]
  /** A digest's lowercase hexadecimal digits. */
  hex: u8[]
  /** The worker's index under prefork, or -1 alone. */
  worker: i32
  /** The requests answered, for the tests. */
  answered: i32 = 0

  constructor(fd: i32, slots: i32, worker: i32) {
    const router = new Router(new RouterLimits())
    router.add("GET", "/")
    router.add("GET", "/user/:id")
    router.add("POST", "/user")
    router.add("GET", "/serialization")
    router.add("POST", "/deserialization")
    router.add("POST", "/upload")
    const limits = new HttpServerLimits()
    limits.maxBody = MAX_BODY
    this.h = new HttpServer(limits, router)
    this.h.listenHttp1(fd, new Http1Config(), slots)
    this.doc = new JsonDocument(new JsonLimits())
    this.scratch = new Array<u8>(64)
    this.value = new Array<u8>(64)
    this.hex = new Array<u8>(64)
    this.worker = worker
  }

  /** Serves one poll's worth of requests; false once SIGINT or SIGTERM arrived. */
  turn(): boolean {
    this.h.wait(1000)
    if (this.h.fired(SIGNAL_ID)) {
      return false
    }
    while (this.h.ready()) {
      const r: HttpServerRequest | null = this.h.take()
      if (r === null) {
        break
      }
      this.answer(r)
    }
    return true
  }

  /** Answers one request by its route. */
  answer(r: HttpServerRequest): void {
    this.answered += 1
    switch (r.route) {
      case ROOT:
      case USER_POST:
        this.h.empty(r, 200)
        break
      case USER_ID:
        this.user(r)
        break
      case SERIALIZATION:
        this.serialization(r)
        break
      case DESERIALIZATION:
        this.deserialization(r)
        break
      case UPLOAD:
        this.upload(r)
        break
      default:
        this.h.refuse(r)
    }
  }

  /** `GET /user/{id}`: `{"id":...}` for eight decoded ASCII digits, else 400. */
  user(r: HttpServerRequest): void {
    const n: i32 = r.param(0, this.scratch)
    if (!keyIs(this.scratch, n, 48, 57)) {
      this.h.empty(r, 400)
      return
    }
    const w: JsonWriter = this.h.json()
    w.beginObject()
    w.key("id")
    w.stringBytes(this.scratch, 0, n)
    w.endObject()
    this.h.sendJson(r, 200)
  }

  /**
   * `GET /serialization?seed=...`: 100 `{"seed":...}` objects when the query
   * holds exactly one pair, its name `seed` and its value eight lowercase
   * ASCII letters, both decoded; else 400.
   */
  serialization(r: HttpServerRequest): void {
    const head: u8[] = r.head
    const end: i32 = r.targetEnd
    let at: i32 = r.pathEnd + 1
    let pairs: i32 = 0
    let n: i32 = -1
    if (r.pathEnd < end) {
      while (at <= end && at >= 0) {
        let pairEnd: i32 = at
        while (pairEnd < end && pairEnd < toI32(head.length) && toI32(head[pairEnd]) !== 38) {
          pairEnd += 1
        }
        let nameEnd: i32 = at
        while (nameEnd < pairEnd && nameEnd < toI32(head.length) && toI32(head[nameEnd]) !== 61) {
          nameEnd += 1
        }
        pairs += 1
        const k: i32 = entryFormDecode(head, at, nameEnd, this.scratch)
        const named: boolean =
          k === 4 &&
          toI32(this.scratch[0]) === 115 &&
          toI32(this.scratch[1]) === 101 &&
          toI32(this.scratch[2]) === 101 &&
          toI32(this.scratch[3]) === 100
        n = named && nameEnd < pairEnd ? entryFormDecode(head, nameEnd + 1, pairEnd, this.value) : -1
        at = pairEnd + 1
      }
    }
    if (pairs !== 1 || !keyIs(this.value, n, 97, 122)) {
      this.h.empty(r, 400)
      return
    }
    const w: JsonWriter = this.h.json()
    w.beginArray()
    for (let k: i32 = 0; k < SEEDS; k++) {
      w.beginObject()
      w.key("seed")
      w.stringBytes(this.value, 0, n)
      w.endObject()
    }
    w.endArray()
    this.h.sendJson(r, 200)
  }

  /**
   * `POST /deserialization`: 415 for a missing or non-JSON media type (400
   * for a JSON one whose parameters do not parse), then
   * 400 for any query or a body that is not an object whose `items` holds 100
   * objects, each with an integral `id` from 0 to 1000000; else
   * `{"count":100,"checksum":...}`, the ids' sum.
   */
  deserialization(r: HttpServerRequest): void {
    const m: MediaType | null = contentType(r)
    if (m === null) {
      const named: MediaType | null = namedType(r)
      this.h.empty(r, named !== null && entryJsonType(named) ? 400 : 415)
      return
    }
    if (!entryJsonType(m)) {
      this.h.empty(r, 415)
      return
    }
    if (r.pathEnd < r.targetEnd) {
      this.h.empty(r, 400)
      return
    }
    const sum: i64 = this.checksum(r.body, r.bodyLength)
    if (sum < toI64(0)) {
      this.h.empty(r, 400)
      return
    }
    const w: JsonWriter = this.h.json()
    w.beginObject()
    w.key("count")
    w.i32(ITEMS)
    w.key("checksum")
    w.i64(sum)
    w.endObject()
    this.h.sendJson(r, 200)
  }

  /** The sum of the ids of a valid deserialization body `body[0 .. length)`, or -1. */
  checksum(body: u8[], length: i32): i64 {
    const doc: JsonDocument = this.doc
    const root: JsonValue = doc.parse(body, 0, length)
    if (root < 0 || doc.kind(root) !== JSON_VALUE_OBJECT) {
      return toI64(-1)
    }
    const items: JsonValue = doc.get(root, "items")
    if (doc.kind(items) !== JSON_VALUE_ARRAY || doc.length(items) !== ITEMS) {
      return toI64(-1)
    }
    let sum: i64 = 0
    for (let k: i32 = 0; k < ITEMS; k++) {
      const item: JsonValue = doc.at(items, k)
      if (doc.kind(item) !== JSON_VALUE_OBJECT) {
        return toI64(-1)
      }
      const id: JsonValue = doc.get(item, "id")
      if (doc.kind(id) !== JSON_VALUE_NUMBER || !doc.isIntegral(id)) {
        return toI64(-1)
      }
      const v: f64 = doc.f64(id)
      if (!(v >= 0 && v <= ID_MAX)) {
        return toI64(-1)
      }
      // At most 100 ids of at most 1000000 each, so the sum stays far inside an i64.
      sum += toI64(v)
    }
    return sum
  }

  /**
   * `POST /upload`: 415 unless the media type is `multipart/form-data`, 400
   * for parameters that do not parse, a missing or empty boundary, a malformed body, or anything but
   * exactly one part named `file` with a filename (an empty filename is an
   * unselected input and ignored, and a `file` part with none is a text field
   * and refused); else the file's first and last bytes and its SHA-256.
   */
  upload(r: HttpServerRequest): void {
    const m: MediaType | null = contentType(r)
    if (m === null || !formData(m)) {
      this.h.empty(r, m === null && formData(namedType(r)) ? 400 : 415)
      return
    }
    const boundary: string | null = mediaTypeParam(m, "boundary")
    if (boundary === null || toI32(boundary.length) === 0) {
      this.h.empty(r, 400)
      return
    }
    const reader = new MultipartReader(r.body, r.bodyLength, boundary, new MultipartLimits())
    let files: i32 = 0
    let start: i32 = 0
    let length: i32 = 0
    let code: i32 = reader.next()
    while (code === MULTIPART_PART) {
      const filename: string | null = reader.filename
      if (filename === null) {
        if (reader.name === "file") {
          files = -1
        }
      } else if (toI32(filename.length) > 0 && reader.name === "file") {
        files = files < 0 ? files : files + 1
        start = reader.dataStart
        length = reader.dataLength
      }
      code = reader.next()
    }
    if (code !== MULTIPART_END || files !== 1) {
      this.h.empty(r, 400)
      return
    }
    const body: u8[] = r.body
    const file: u8[] = body.slice(start, start + length)
    const digest: u8[] = sha256(file)
    const digits: string = "0123456789abcdef"
    for (let k: i32 = 0; k < toI32(digest.length) && 2 * k + 1 < toI32(this.hex.length); k++) {
      const b: i32 = toI32(digest[k])
      this.hex[2 * k] = toU8(digits.charCodeAt(b >> 4))
      this.hex[2 * k + 1] = toU8(digits.charCodeAt(b & 15))
    }
    const w: JsonWriter = this.h.json()
    w.beginObject()
    w.key("first_byte")
    if (length > 0) {
      w.i32(toI32(file[0]))
    } else {
      w.nullValue()
    }
    w.key("last_byte")
    if (length > 0) {
      w.i32(toI32(file[length - 1]))
    } else {
      w.nullValue()
    }
    w.key("checksum")
    w.stringBytes(this.hex, 0, 2 * toI32(digest.length))
    w.endObject()
    this.h.sendJson(r, 200)
  }
}

const entryArg = (args: string[], k: i32, fallback: string): string =>
  toI32(args.length) > k ? args[k] : fallback

/**
 * The entry's program: `args[at ..]` are `[port] [host] [workers] [slots]`,
 * port 3000, host 0.0.0.0, one worker a core (or `NISH_WORKERS`) and 1024
 * connections a worker unless given. `listening` runs in each worker once it
 * serves, `stopped` once SIGINT or SIGTERM ends it. Answers the exit status.
 */
export const entryMain = (
  args: string[],
  at: i32,
  listening: (worker: i32, port: i32) => void,
  stopped: (worker: i32, server: EntryServer) => void
): i32 => {
  const given: string[] = preforkArgs(args)
  const port: i32 = parseInt(entryArg(given, at, "3000"))
  const host: string = entryArg(given, at + 1, "0.0.0.0")
  const asked: i32 = parseInt(entryArg(given, at + 2, "0"))
  const slotsAsked: i32 = parseInt(entryArg(given, at + 3, "0"))
  const slots: i32 = slotsAsked > 0 ? slotsAsked : SLOTS
  const workers: i32 = asked === 1 ? 1 : preforkWorkerCount(asked, getenv("NISH_WORKERS"))
  let worker: i32 = -1
  let listener: i32 = -1
  if (workers > 1 || preforkIndex(args) >= 0) {
    const config = new PreforkConfig()
    config.workers = workers
    config.listenPort = port
    config.listenHost = host
    config.listenBacklog = BACKLOG
    config.listenFlags = NODELAY
    config.pin = true
    worker = preforkWith(args, config)
    if (worker < 0) {
      return worker === -1 ? 0 : 1
    }
    listener = preforkListener(args)
  } else {
    listener = tcpListenFlags(host, port, BACKLOG, NODELAY)
  }
  if (listener < 0) {
    console.log(`listen failed ${listener}`)
    return 1
  }
  const server = new EntryServer(listener, slots, worker)
  server.h.watch(signalFd(), SIGNAL_ID)
  // A listener or a watch the server refused leaves its reason here.
  const refused: string = server.h.whyRefused()
  if (refused.length > 0) {
    console.log(`server refused: ${refused}`)
    return 1
  }
  listening(worker, netLocalPort(listener))
  while (server.turn()) {
    // Each turn serves one poll's worth of events; the loop ends on SIGTERM.
  }
  stopped(worker, server)
  return 0
}
