// The HttpArena entry's server: one `HttpServer` a worker, serving HTTP/1.1
// on the main port, h2c (prior knowledge) on the second and HTTP/1.1 over TLS
// 1.3 on the third, with the RSA-2048 pair HttpArena mounts, HTTP/2 over TLS
// and HTTP/3 on the fourth, under the same pair, and a WebSocket echo on the
// main port's `/ws`, under
// `nish/net/prefork` with one worker a core, each pinned to its CPU, the
// kernel's hash spreading every port's connections over all of them.
// Every body is built for its request: nothing is precomputed or cached by
// URL, as HttpArena's standard mode asks. See README.md for the routes.
import { DEFLATE_FAST } from "nish/compress/deflate"
import { pemToDer, x509ParseRsaPrivateKey } from "nish/crypto/x509"
import { JsonWriter } from "nish/json"
import { JsonDocument, JsonValue } from "nish/json-value"
import { JsonLimits } from "nish/json-tokenizer"
import { GRPC_CALL, GRPC_INVALID_ARGUMENT, GRPC_OUT_OF_RANGE, GrpcLimits, GrpcServer } from "nish/net/grpc"
import { HANDLER_ABSENT } from "nish/net/handler"
import { HTTP_CODING_GZIP, HTTP_OFFER_GZIP, HttpCompressor, httpAcceptEncoding } from "nish/net/http-compress"
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server"
import { H1_AGAIN, H1_CLOSED, Http1Config } from "nish/net/http1-server"
import { Http2Config } from "nish/net/http2"
import { H2_ALPN } from "nish/net/http2-tls"
import { H3_ALPN, Http3Config } from "nish/net/http3"
import { QUIC_CONN_STATIC_KEY_SIZE, QuicServerConfig } from "nish/net/quic"
import { QUIC_LISTENER_ENTROPY_SIZE } from "nish/net/quic-listener"
import { QUIC_RECOVERY_DEFAULT } from "nish/net/quic-recovery"
import { PROTO_OK, ProtoReader, ProtoWriter } from "nish/net/protobuf"
import {
  PreforkConfig,
  preforkArgs,
  preforkIndex,
  preforkListener,
  preforkWith,
  preforkWorkerCount,
} from "nish/net/prefork"
import { Router, RouterLimits } from "nish/net/router"
import { STATIC_NOT_FOUND, StaticFiles, StaticLimits } from "nish/net/static"
import { TlsServerConfig } from "nish/net/tls"
import { TLS_SIGNATURE_RSA_PSS_RSAE_SHA256 } from "nish/net/tls/codec"
import { WS_CLOSE_INTERNAL_ERROR, WS_CLOSE_NORMAL, WS_OP_CONTINUATION } from "nish/net/websocket"
import { Secret, wipe } from "nish:secret"
import { netLocalPort, tcpListenFlags, udpBind } from "nish:net"
import { availableParallelism, getenv, platform, setCpuAffinity, signalFd } from "nish:process"
import { ArenaDb } from "./db"

// The routes, in the order they are added.
const BASELINE_GET: i32 = 0
const BASELINE_POST: i32 = 1
const PIPELINE: i32 = 2
const DELAY: i32 = 3
const JSON_ROUTE: i32 = 4
const ASYNC_DB: i32 = 5
const BASELINE2: i32 = 6
const ECHO: i32 = 7
const WS: i32 = 8
const GET_SUM: i32 = 9
const STATIC: i32 = 10

/** The pooled requests one worker's server holds, an open WebSocket holding one. */
const REQUESTS: i32 = 65536
/** The most payload one echoed WebSocket frame carries: a quarter of the default 64 KiB output. */
const WS_FRAGMENT: i32 = 16384
/** `ArenaHeld.ms` for a `/ws` upgrade put off by a full output, not a delay. */
const UPGRADE_RETRY: i32 = -1
/** How long a put-off upgrade waits before it is retried, in milliseconds. */
const UPGRADE_RETRY_MS: i32 = 1

/** `tcpListenFlags` bits: 1 is `SO_REUSEPORT`, 2 `TCP_NODELAY`. Prefork adds 1 itself. */
const REUSEPORT: i32 = 1
const NODELAY: i32 = 2
/** The listen backlog. */
const BACKLOG: i32 = 4096
/** The signal descriptor's watch id: SIGINT or SIGTERM ends the worker. */
const SIGNAL_ID: i32 = 0
/** The longest `/delay/{ms}` honoured, in milliseconds; a longer one waits this long, and one past an `i32` answers 400. */
const DELAY_CAP_MS: i32 = 10000
/** The largest `/json` `m` honoured either way; a larger one is this, so a total stays far inside i64. */
const MULTIPLIER_CAP: i64 = 1000000
/** The JSON answer buffer: 50 items are under 16 KiB. */
const JSON_BYTES: i32 = 65536
/** `connections-1m`'s fleet: the held connections every worker's HTTP/1.1 slots share. */
export const ARENA_FLEET: i32 = 1000000
/**
 * How many times its even share of the fleet a worker's HTTP/1.1 slots
 * hold. The kernel picks a connection's worker by a hash of its addresses, so
 * the shares are near even but not equal: see README.md, "Held connections".
 */
const FLEET_HEADROOM: i32 = 4
/** The largest request body: `8gbit` sends 10 KiB, and validate.sh echoes up to 100 KiB. */
const MAX_BODY: i32 = 262144
/**
 * A worker's HTTP/3 connections. `baseline-h3` opens 64 in all; each one in
 * use holds `(H3_STREAMS + 6) * H3_STREAM_DATA * 2` bytes of stream buffers.
 */
const H3_SLOTS: i32 = 256
/** The request streams an HTTP/3 connection may hold open: `baseline-h3` runs 64 a connection. */
const H3_STREAMS: i64 = 100
/** Each HTTP/3 stream's window and buffer each way. */
const H3_STREAM_DATA: i64 = 16384
/** An HTTP/3 request head's cap, which half a stream buffer must hold with a frame header. */
const H3_FIELD_SECTION: i32 = 4096
/** An HTTP/3 connection's window, which must hold a head for each of `H3_STREAMS`. */
const H3_DATA: i64 = 1048576
/** The fewest HTTP/1.1 slots a worker has, cleartext and TLS, and its h2c and HTTP/2 over TLS slots when `slots` is 0. */
const MIN_SLOTS: i32 = 16384
/** The most HTTP/1.1 slots one `HttpServer` holds, cleartext and TLS together. */
const MAX_SLOTS: i32 = 1048576
/** `/static/*`'s cache entries: HttpArena's 20 files and the 15 with .br and .gz siblings are 50. */
const STATIC_ENTRIES: i32 = 64
/** `/static/*`'s cached bytes a worker, above the 300 KiB of its largest file. */
const STATIC_CACHED_BYTES: i32 = 524288

/** The bytes of an ASCII string. */
export const arenaBytes = (s: string): u8[] => {
  const out: u8[] = []
  for (let k: i32 = 0; k < toI32(s.length); k++) {
    out.push(toU8(s.charCodeAt(k)))
  }
  return out
}

/**
 * Parses `buf[start .. end)` as an optionally signed decimal of at most 18
 * digits, skipping whitespace around it; answers `fallback` for anything else.
 */
export const arenaDecimal = (buf: u8[], start: i32, end: i32, fallback: i32): i64 => {
  let v: i64 = 0
  let digits: i32 = 0
  let negative: boolean = false
  // 0 before the number, 1 in its digits, 2 in the whitespace after it.
  let phase: i32 = 0
  for (let k: i32 = start; k < end; k++) {
    if (k < 0 || k >= toI32(buf.length)) {
      return toI64(fallback)
    }
    const c: i32 = toI32(buf[k])
    const space: boolean = c === 32 || c === 9 || c === 13 || c === 10
    if (c >= 48 && c <= 57 && phase < 2 && digits < 18) {
      v = v * 10 + toI64(c - 48)
      digits++
      phase = 1
    } else if (space) {
      phase = phase === 0 ? 0 : 2
    } else if ((c === 45 || c === 43) && phase === 0 && digits === 0 && !negative) {
      negative = c === 45
      phase = 1
    } else {
      return toI64(fallback)
    }
  }
  if (digits === 0) {
    return toI64(fallback)
  }
  return negative ? -v : v
}

/** The dataset's items, column by column, read once from `/data/dataset.json`. */
export class ArenaDataset {
  ids: i64[] = []
  names: string[] = []
  categories: string[] = []
  prices: i64[] = []
  quantities: i64[] = []
  active: boolean[] = []
  tags: string[][] = []
  scores: i64[] = []
  counts: i64[] = []

  /** How many items the dataset holds. */
  size(): i32 {
    return toI32(this.ids.length)
  }
}

/** Reads the dataset's JSON text into columns; an unreadable or malformed one gives no items. */
export const arenaDataset = (text: string): ArenaDataset => {
  const out = new ArenaDataset()
  const doc = new JsonDocument(new JsonLimits())
  const root: JsonValue = doc.parseText(text)
  if (doc.kind(root) !== 5) {
    return out
  }
  const n: i32 = doc.length(root)
  for (let k: i32 = 0; k < n; k++) {
    const item: JsonValue = doc.at(root, k)
    out.ids.push(doc.i64(doc.get(item, "id")))
    out.names.push(doc.string(doc.get(item, "name")))
    out.categories.push(doc.string(doc.get(item, "category")))
    out.prices.push(doc.i64(doc.get(item, "price")))
    out.quantities.push(doc.i64(doc.get(item, "quantity")))
    out.active.push(doc.boolean(doc.get(item, "active")))
    const tags: JsonValue = doc.get(item, "tags")
    const list: string[] = []
    for (let t: i32 = 0; t < doc.length(tags); t++) {
      list.push(doc.string(doc.at(tags, t)))
    }
    out.tags.push(list)
    const rating: JsonValue = doc.get(item, "rating")
    out.scores.push(doc.i64(doc.get(rating, "score")))
    out.counts.push(doc.i64(doc.get(rating, "count")))
  }
  return out
}

/**
 * A `/delay/{ms}` request held until its `monotonicNanos` deadline, or, with
 * `ms` `UPGRADE_RETRY`, a `/ws` upgrade the full output put off until then.
 */
class ArenaHeld {
  r: HttpServerRequest
  due: i64
  ms: i32

  constructor(r: HttpServerRequest, due: i64, ms: i32) {
    this.r = r
    this.due = due
    this.ms = ms
  }
}

/**
 * A worker's HTTP/1.1 slots: `asked` when above 0, else `FLEET_HEADROOM`
 * times its share of `ARENA_FLEET` over `workers`, at least `MIN_SLOTS` and at
 * most `MAX_SLOTS`.
 */
export const arenaSlots = (asked: i32, workers: i32): i32 => {
  if (asked > 0) {
    return asked
  }
  const n: i32 = workers < 1 ? 1 : workers
  const share: i64 = (toI64(ARENA_FLEET) * toI64(FLEET_HEADROOM) + toI64(n - 1)) / toI64(n)
  if (share < toI64(MIN_SLOTS)) {
    return MIN_SLOTS
  }
  return share > toI64(MAX_SLOTS) ? MAX_SLOTS : toI32(share)
}

/**
 * A worker's HTTP/1.1-over-TLS slots: connections-1m-tls's fleet as
 * `arenaSlots` sizes connections-1m's, half of `MAX_SLOTS` at most, so
 * cleartext HTTP/1.1 keeps the rest.
 */
export const arenaTlsSlots = (asked: i32, workers: i32): i32 => {
  const fleet: i32 = arenaSlots(asked, workers)
  return fleet > MAX_SLOTS / 2 ? MAX_SLOTS / 2 : fleet
}

/**
 * A worker's cleartext HTTP/1.1 slots beside `tlsSlots` TLS ones: its
 * `arenaSlots` count where the two fit in `MAX_SLOTS`, the rest where not.
 */
export const arenaH1Slots = (asked: i32, workers: i32, tlsSlots: i32): i32 => {
  const fleet: i32 = arenaSlots(asked, workers)
  return fleet > MAX_SLOTS - tlsSlots ? MAX_SLOTS - tlsSlots : fleet
}

/**
 * A worker's HTTP/2 over TLS slots: h2c's count (`asked` when above 0, else
 * `MIN_SLOTS`), half of `MAX_SLOTS` at most.
 */
export const arenaH2TlsSlots = (asked: i32): i32 => {
  const h2c: i32 = asked > 0 ? asked : MIN_SLOTS
  return h2c > MAX_SLOTS / 2 ? MAX_SLOTS / 2 : h2c
}

/**
 * A worker's slot counts as `arenaMain` passes them to its listeners, for
 * `asked` slots (0 sizes them) and `workers` workers: `[HTTP/1.1, h2c,
 * HTTP/1.1 over TLS, HTTP/2 over TLS]`, the TLS count 0 when `tls` is false.
 */
export const arenaSlotSplit = (asked: i32, workers: i32, tls: boolean): i32[] => {
  // TLS slots are built on first use, so the unused ones cost a slot record each.
  const tlsSlots: i32 = tls ? arenaTlsSlots(asked, workers) : 0
  return [
    arenaH1Slots(asked, workers, tlsSlots),
    asked > 0 ? asked : MIN_SLOTS,
    tlsSlots,
    arenaH2TlsSlots(asked),
  ]
}

/** The DER certificates of the PEM chain `pem`, leaf first; null when it holds none. */
const arenaChain = (pem: string): u8[][] | null => {
  const chain: u8[][] | null = pemToDer(pem, "CERTIFICATE")
  return chain === null || toI32(chain.length) === 0 ? null : chain
}

/** The TLS settings of a TCP listener: `chain`, signed with RSA-PSS, offering only `alpn`. */
const arenaTlsConfig = (chain: u8[][], alpn: string): TlsServerConfig => {
  const none: u8[] = []
  return {
    certificateChain: chain,
    alpn: [alpn],
    quicTransportParameters: none,
    extraExtensions: none,
    signatureScheme: TLS_SIGNATURE_RSA_PSS_RSAE_SHA256,
    quic: false,
  }
}

/** `size` random bytes, or null when the system's random source failed. */
const arenaRandom = (size: i32): u8[] | null => {
  const bytes: u8[] = new Array<u8>(size)
  return crypto.getRandomValues(bytes).isOk() ? bytes : null
}

/**
 * The QUIC settings of the HTTP/3 listener: `chain`, signed with RSA-PSS,
 * offering `h3`, with the stream sizes above, no Retry (a load generator on
 * loopback cannot spoof its address) and fresh static keys, so a restarted
 * worker's resets are not recognised; null when a key could not be drawn.
 * The UDP port is a plain `SO_REUSEPORT` one each worker binds, not a
 * connection-ID-steered prefork group, so the IDs carry no worker byte.
 */
const arenaQuicConfig = (chain: u8[][]): QuicServerConfig | null => {
  const reset: u8[] | null = arenaRandom(QUIC_CONN_STATIC_KEY_SIZE)
  const token: u8[] | null = arenaRandom(QUIC_CONN_STATIC_KEY_SIZE)
  if (reset === null || token === null) {
    return null
  }
  return {
    certificateChain: chain,
    alpn: [H3_ALPN],
    signatureScheme: TLS_SIGNATURE_RSA_PSS_RSAE_SHA256,
    retry: false,
    maxData: H3_DATA,
    maxStreamData: H3_STREAM_DATA,
    maxStreamsBidi: H3_STREAMS,
    maxStreamsUni: toI64(3),
    localStreams: toI64(3),
    maxDatagramFrameSize: toI64(0),
    maxIdleTimeout: toI64(30000),
    activeConnectionIdLimit: toI64(4),
    retryTokenLifetime: toI64(10000),
    statelessResetKey: reset,
    retryTokenKey: token,
    workerIndex: -1,
    workerCount: 0,
    congestion: QUIC_RECOVERY_DEFAULT,
  }
}

/** One worker's server: its `HttpServer`, the dataset, the held delays and the database. */
export class ArenaServer {
  h: HttpServer
  data: ArenaDataset
  db: ArenaDb
  held: ArenaHeld[] = []
  enc: HttpCompressor
  out: JsonWriter
  scratch: u8[]
  digits: u8[]
  textType: u8[]
  jsonType: u8[]
  octetsType: u8[]
  jsonNames: u8[][]
  jsonValues: u8[][]
  /** The field a 426 answer names the version with, beside `wsVersionValues`. */
  wsVersionNames: u8[][]
  wsVersionValues: u8[][]
  okBody: u8[]
  /** How much of the message each WebSocket holds has gone back, by request index; 0 between messages. */
  wsSent: i32[]
  /** Reads and answers `GetSum` calls on the HTTP/2 listeners. */
  grpc: GrpcServer
  /** Reads a `SumRequest`, reset on each call. */
  sumIn: ProtoReader
  /** Writes a `SumReply`, reset on each call. */
  sumOut: ProtoWriter
  /** Serves `/static/*` from the files directory, re-checking each file on disk per request. */
  files: StaticFiles
  /** How many requests this worker answered, each WebSocket message echoed counted as one. */
  answered: i64 = 0
  /** The HTTP/1.1 listener's connection slots. */
  h1Slots: i32 = 0
  /** The h2c listener's connection slots, 0 with no h2c listener. */
  h2cSlots: i32 = 0
  /** The HTTP/1.1 over TLS listener's connection slots, 0 with no TLS listener. */
  tlsSlots: i32 = 0
  /** The HTTP/2 over TLS listener's connection slots, 0 with none. */
  h2TlsSlots: i32 = 0
  /** The HTTP/3 listener's connection slots, 0 with none. */
  h3Slots: i32 = 0

  /**
   * Serves HTTP/1.1 on `fd1` (when not negative) with `slots` connections,
   * h2c on `fd2` with `h2cSlots` (when negative, h2c by its preface on `fd1`,
   * in `fd1`'s slots), and HTTP/1.1 over TLS on `fd3` with `tlsSlots` when
   * `tls` is not null, the dataset `data`, the database `db` and the files
   * under `staticRoot` at `/static/*`.
   */
  constructor(
    fd1: i32,
    fd2: i32,
    slots: i32,
    h2cSlots: i32,
    fd3: i32,
    tls: TlsServerConfig | null,
    tlsSlots: i32,
    data: ArenaDataset,
    db: ArenaDb,
    staticRoot: string
  ) {
    const router = new Router(new RouterLimits())
    router.add("GET", "/baseline11")
    router.add("POST", "/baseline11")
    router.add("GET", "/pipeline")
    router.add("GET", "/delay/:ms")
    router.add("GET", "/json/:count")
    router.add("GET", "/async-db")
    router.add("GET", "/baseline2")
    router.add("POST", "/echo")
    router.add("GET", "/ws")
    router.add("POST", "/benchmark.BenchmarkService/GetSum")
    router.add("GET", "/static/*")
    const limits = new HttpServerLimits()
    limits.requests = REQUESTS
    limits.maxBody = MAX_BODY
    this.h = new HttpServer(limits, router)
    if (fd1 >= 0) {
      // With no h2c port of its own, h2c rides the HTTP/1.1 port, told apart by its preface.
      this.h.listenHttp1(fd1, new Http1Config(), slots, fd2 >= 0 ? null : new Http2Config())
      this.h1Slots = slots
    }
    if (fd2 >= 0) {
      this.h.listenH2c(fd2, new Http2Config(), h2cSlots)
      this.h2cSlots = h2cSlots
    }
    if (tls !== null) {
      this.h.listenHttp1Tls(fd3, tls, new Http1Config(), tlsSlots)
      this.tlsSlots = tlsSlots
    }
    this.data = data
    this.db = db
    this.enc = new HttpCompressor(DEFLATE_FAST, 1, 1048576)
    // json-comp scores the rate times the square of the size, so
    // `HTTP_ENCODER_SMALL` would pay for its time: built with it set, this
    // entry sent bodies 1.35 times smaller at 0.70 times the rate. The released
    // compiler nish.dockerfile installs has no such encoder, so this keeps the
    // default.
    this.out = new JsonWriter(new Array<u8>(JSON_BYTES), 0)
    this.scratch = new Array<u8>(64)
    this.digits = new Array<u8>(24)
    this.textType = arenaBytes("text/plain")
    this.jsonType = arenaBytes("application/json")
    this.octetsType = arenaBytes("application/octet-stream")
    this.jsonNames = [arenaBytes("content-type")]
    this.jsonValues = [arenaBytes("application/json")]
    this.wsVersionNames = [arenaBytes("sec-websocket-version")]
    this.wsVersionValues = [arenaBytes("13")]
    this.okBody = arenaBytes("ok")
    this.wsSent = new Array<i32>(REQUESTS)
    this.grpc = new GrpcServer(this.h, new GrpcLimits())
    this.sumIn = new ProtoReader(this.okBody, 0, 0)
    this.sumOut = new ProtoWriter(new Array<u8>(16))
    this.db.attach(this.h)
    // Room for every file and its .br and .gz siblings, the largest 300 KiB, so
    // each stays cached; the cache still re-stats the file on every request.
    const staticLimits = new StaticLimits()
    staticLimits.maxEntries = STATIC_ENTRIES
    staticLimits.maxCachedBytes = STATIC_CACHED_BYTES
    this.files = new StaticFiles(staticRoot, staticLimits)
  }

  /** Serves HTTP/2 over TLS on `fd`, a listening TCP socket, with `slots` connections, under `tls`. */
  listenH2Tls(fd: i32, tls: TlsServerConfig, slots: i32): void {
    this.h.listenHttp2Tls(fd, tls, new Http2Config(), slots)
    this.h2TlsSlots = slots
  }

  /** Serves HTTP/3 on `fd`, a bound UDP socket, with `slots` connections, under `quic` and `entropy`. */
  listenH3(fd: i32, quic: QuicServerConfig, slots: i32, entropy: u8[]): void {
    const config = new Http3Config()
    config.maxFieldSectionSize = H3_FIELD_SECTION
    this.h.listenHttp3(fd, quic, config, slots, entropy)
    this.h3Slots = slots
  }

  /** The longest the next `wait` may block: until the first held delay or database deadline is due, or -1. */
  waitMs(now: i64): i32 {
    let best: i64 = -1
    for (const x of this.held) {
      const left: i64 = x.due - now
      if (best < 0 || left < best) {
        best = left < 0 ? 0 : left
      }
    }
    let ms: i32 = best < 0 ? -1 : toI32((best + 999999) / 1000000)
    const dbMs: i32 = this.db.waitMs()
    if (dbMs >= 0 && (ms < 0 || dbMs < ms)) {
      ms = dbMs
    }
    return ms
  }

  /**
   * One turn: waits, signing with `key` (null with no TLS listener), answers
   * every request ready and every delay due. Answers false once a stop
   * signal came.
   */
  turn(key: Secret<u8[]> | null): boolean {
    if (key !== null) {
      this.h.waitSigned(this.waitMs(monotonicNanos()), key)
    } else {
      this.h.wait(this.waitMs(monotonicNanos()))
    }
    if (this.h.fired(SIGNAL_ID)) {
      return false
    }
    while (this.h.ready()) {
      const r: HttpServerRequest = this.h.take()
      if (r.socket) {
        this.socket(r)
      } else {
        this.answer(r)
      }
    }
    // After the takes, so the queries they queued go out in this turn.
    this.db.turn(this.h)
    this.release(monotonicNanos())
    return true
  }

  /** Answers every held delay whose deadline has passed, with its `ms`, and retries every put-off upgrade due. */
  release(now: i64): void {
    let k: i32 = 0
    while (k < toI32(this.held.length)) {
      const d: ArenaHeld = this.held[k]
      if (d.due <= now) {
        this.held[k] = this.held[toI32(this.held.length) - 1]
        this.held.pop()
        if (d.ms === UPGRADE_RETRY) {
          this.upgrade(d.r)
        } else {
          this.sendNumber(d.r, toI64(d.ms))
        }
      } else {
        k++
      }
    }
  }

  /** Answers 400 with no body: a path parameter that is not a number. */
  badRequest(r: HttpServerRequest): void {
    this.h.send(r, 400, this.textType, this.okBody, 0, 0)
    this.answered += 1
  }

  /** Answers 200 `text/plain` with the decimal `v`. */
  sendNumber(r: HttpServerRequest, v: i64): void {
    const text: string = `${v}`
    const n: i32 = toI32(text.length)
    for (let k: i32 = 0; k < n && k < toI32(this.digits.length); k++) {
      this.digits[k] = toU8(text.charCodeAt(k))
    }
    this.h.send(r, 200, this.textType, this.digits, 0, n)
    this.answered += 1
  }

  /** The query parameter `name` as a decimal, or `fallback` when absent or not one. */
  queryDecimal(r: HttpServerRequest, name: string, fallback: i32): i64 {
    const n: i32 = r.query(name, this.scratch)
    if (n < 0 || n > toI32(this.scratch.length)) {
      return toI64(fallback)
    }
    return arenaDecimal(this.scratch, 0, n, fallback)
  }

  answer(r: HttpServerRequest): void {
    switch (r.route) {
      case BASELINE_GET:
      case BASELINE2:
        this.sendNumber(r, this.queryDecimal(r, "a", 0) + this.queryDecimal(r, "b", 0))
        break
      case BASELINE_POST:
        this.sendNumber(
          r,
          this.queryDecimal(r, "a", 0) +
            this.queryDecimal(r, "b", 0) +
            arenaDecimal(r.body, 0, r.bodyLength, 0)
        )
        break
      case PIPELINE:
        this.h.send(r, 200, this.textType, this.okBody, 0, 2)
        this.answered += 1
        break
      case DELAY: {
        let ms: i32 = r.paramDecimal(0)
        if (ms < 0) {
          this.badRequest(r)
          break
        }
        if (ms > DELAY_CAP_MS) {
          ms = DELAY_CAP_MS
        }
        if (ms === 0) {
          this.sendNumber(r, toI64(0))
        } else {
          this.held.push(new ArenaHeld(r, monotonicNanos() + toI64(ms) * 1000000, ms))
        }
        break
      }
      case JSON_ROUTE:
        this.json(r)
        break
      case ASYNC_DB:
        this.db.query(
          this.h,
          r,
          this.queryDecimal(r, "min", 10),
          this.queryDecimal(r, "max", 50),
          this.queryDecimal(r, "limit", 50)
        )
        this.answered += 1
        break
      case ECHO:
        this.h.send(r, 200, this.octetsType, r.body, 0, r.bodyLength)
        this.answered += 1
        break
      case WS:
        this.upgrade(r)
        break
      case GET_SUM:
        this.getSum(r)
        break
      case STATIC:
        this.serveStatic(r)
        break
      default:
        this.h.refuse(r)
    }
  }

  /**
   * Answers `/static/*` from the files directory: br or gzip when the request
   * offers it and the file has that sibling, the file as it is otherwise, and
   * 404 for a name it does not serve.
   */
  serveStatic(r: HttpServerRequest): void {
    this.answered += 1
    const start = r.tryParamStart(0)
    const end = r.tryParamEnd(0)
    const sent: i32 =
      start.isErr() || end.isErr() ? STATIC_NOT_FOUND : this.files.serve(this.h, r, start.value, end.value)
    if (sent === STATIC_NOT_FOUND) {
      this.h.empty(r, 404)
    }
  }

  /**
   * Answers `benchmark.BenchmarkService/GetSum`: `SumRequest { int32 a = 1;
   * int32 b = 2; }` in, `SumReply { int32 result = 1; }` out. A message that
   * does not parse is `INVALID_ARGUMENT`, and a sum outside int32
   * `OUT_OF_RANGE`; `call` answers every fault of the call itself.
   */
  getSum(r: HttpServerRequest): void {
    this.answered += 1
    if (this.grpc.call(r) !== GRPC_CALL) {
      return
    }
    const m: ProtoReader = this.sumIn
    m.reset(r.body, this.grpc.messageStart(r), this.grpc.messageEnd(r))
    let a: i32 = 0
    let b: i32 = 0
    while (m.next()) {
      if (m.field === 1) {
        a = m.int32()
      } else if (m.field === 2) {
        b = m.int32()
      }
    }
    if (m.failed !== PROTO_OK) {
      this.grpc.fail(r, GRPC_INVALID_ARGUMENT, "SumRequest does not parse")
      return
    }
    const sum: i64 = toI64(a) + toI64(b)
    if (sum < toI64(-2147483648) || sum > toI64(2147483647)) {
      this.grpc.fail(r, GRPC_OUT_OF_RANGE, "the sum is outside int32")
      return
    }
    const w: ProtoWriter = this.sumOut
    w.reset()
    w.int32(1, toI32(sum))
    this.grpc.reply(r, w.buf, 0, w.end)
  }

  /**
   * Upgrades `/ws`. A full output puts the upgrade off by `UPGRADE_RETRY_MS`,
   * as a held request, and does not answer it. A wrong `Sec-WebSocket-Version`
   * answers 426 naming 13, as RFC 6455 4.4 asks; a GET with no upgrade, or one
   * the façade cannot take (h2c's), answers 400.
   */
  upgrade(r: HttpServerRequest): void {
    const result: i32 = this.h.acceptWebSocket(r, "")
    if (result === 0) {
      return
    }
    if (result === H1_AGAIN) {
      this.held.push(new ArenaHeld(r, monotonicNanos() + toI64(UPGRADE_RETRY_MS) * 1000000, UPGRADE_RETRY))
      return
    }
    if (
      result !== H1_CLOSED &&
      r.header("sec-websocket-version") >= 0 &&
      !r.headerIs("sec-websocket-version", "13")
    ) {
      this.h.sendFields(r, 426, this.wsVersionNames, this.wsVersionValues, this.okBody, 0, 0)
      this.answered += 1
      return
    }
    this.badRequest(r)
  }

  /** A WebSocket came out again: it closed, holds a message to echo, or has room for the rest of one. */
  socket(r: HttpServerRequest): void {
    if (r.closed) {
      this.wsSent[r.index] = 0
      this.h.closeWebSocket(r, WS_CLOSE_NORMAL)
      return
    }
    if (!r.message) {
      return
    }
    this.pump(r)
  }

  /**
   * Echoes the held message with its own opcode, text or binary, in frames of
   * at most `WS_FRAGMENT` bytes, until all of it is sent or the output is
   * full; `writable` resumes it. Hands the message back once sent, so the
   * next pipelined one comes out.
   */
  pump(r: HttpServerRequest): void {
    while (true) {
      const done: i32 = this.wsSent[r.index]
      const left: i32 = r.messageLength - done
      const last: boolean = left <= WS_FRAGMENT
      const n: i32 = last ? left : WS_FRAGMENT
      const opcode: i32 = done === 0 ? r.opcode : WS_OP_CONTINUATION
      const result: i32 = this.h.sendFrame(r, last, opcode, r.messageData, r.messageStart + done, n)
      if (result === H1_AGAIN) {
        return
      }
      this.wsSent[r.index] = 0
      if (result !== 0) {
        this.h.closeWebSocket(r, WS_CLOSE_INTERNAL_ERROR)
        return
      }
      if (last) {
        this.answered += 1
        this.h.received(r)
        return
      }
      this.wsSent[r.index] = done + n
    }
  }

  /** `/json/{count}?m=`: the first `count` items with `total`, gzipped over HTTP/1.1 when asked. */
  json(r: HttpServerRequest): void {
    let count: i32 = r.paramDecimal(0)
    if (count < 0) {
      this.badRequest(r)
      return
    }
    if (count > this.data.size()) {
      count = this.data.size()
    }
    let m: i64 = this.queryDecimal(r, "m", 1)
    if (m > MULTIPLIER_CAP) {
      m = MULTIPLIER_CAP
    }
    if (m < -MULTIPLIER_CAP) {
      m = -MULTIPLIER_CAP
    }
    const w: JsonWriter = this.out
    w.reset(w.buf, 0)
    w.beginObject()
    w.key("items")
    w.beginArray()
    const d: ArenaDataset = this.data
    for (let k: i32 = 0; k < count; k++) {
      w.beginObject()
      w.key("id")
      w.i64(d.ids[k])
      w.key("name")
      w.string(d.names[k])
      w.key("category")
      w.string(d.categories[k])
      w.key("price")
      w.i64(d.prices[k])
      w.key("quantity")
      w.i64(d.quantities[k])
      w.key("active")
      w.boolean(d.active[k])
      w.key("tags")
      w.beginArray()
      const tags: string[] = d.tags[k]
      for (const tag of tags) {
        w.string(tag)
      }
      w.endArray()
      w.key("rating")
      w.beginObject()
      w.key("score")
      w.i64(d.scores[k])
      w.key("count")
      w.i64(d.counts[k])
      w.endObject()
      w.key("total")
      w.i64(d.prices[k] * d.quantities[k] * m)
      w.endObject()
    }
    w.endArray()
    w.key("count")
    w.i32(count)
    w.endObject()
    const len: i32 = w.end
    this.answered += 1
    if (w.failed !== 0 || !w.complete()) {
      this.h.send(r, 500, this.textType, this.okBody, 0, 0)
      return
    }
    const i: i32 = r.header("accept-encoding")
    if (r.version === 1 && i !== HANDLER_ABSENT) {
      const coding: i32 = httpAcceptEncoding(r.head, r.valueStart(i), r.valueEnd(i), HTTP_OFFER_GZIP)
      if (coding === HTTP_CODING_GZIP) {
        const n: i32 = this.enc.compressAnyway(coding, w.buf, 0, len)
        if (n >= 0) {
          this.enc.addFields(this.jsonNames, this.jsonValues)
          this.h.start(r, 200, this.enc.names, this.enc.values, n)
          this.h.write(r, this.enc.output, 0, n)
          this.h.end(r)
          return
        }
      }
    }
    this.h.send(r, 200, this.jsonType, w.buf, 0, len)
  }
}

/** The port `fd` is bound to, or -1 when there is no listener (`fd` below 0). */
const portOf = (fd: i32): i32 => (fd >= 0 ? netLocalPort(fd) : -1)

const arenaArg = (args: string[], k: i32, fallback: string): string =>
  toI32(args.length) > k ? args[k] : fallback

/**
 * The entry's program: `args[at ..]` are `[port] [h2c port] [host] [slots]
 * [workers] [dataset] [tls port] [certificate] [key] [h2/h3 port] [static
 * root]`, defaulting to 8080, 8082, 0.0.0.0, 0, 0 (one worker a core;
 * `NISH_WORKERS` overrides any but 1), `/data/dataset.json`, 8081,
 * `/certs/server.crt`, `/certs/server.key`, 8443 and `/data/static`. The h2/h3
 * port serves HTTP/2 over TLS on TCP and HTTP/3 on UDP; every listener serves
 * the static root's files at `/static/*`. An h2c port of -1 serves h2c on the main port instead,
 * beside HTTP/1.1, told apart by its preface; a main port of -1 serves no
 * HTTP/1.1 and no database, and prefork holds the h2c port's listeners instead. `slots` above 0 is each listener's connections a worker
 * (HTTP/3's at most `H3_SLOTS`); 0 sizes the HTTP/1.1 over TLS slots for the
 * fleet (`arenaSlots`, half of `MAX_SLOTS` at most) and cleartext HTTP/1.1's
 * the same, less what TLS took past half, gives h2c and HTTP/2 over TLS
 * `MIN_SLOTS` each and HTTP/3 `H3_SLOTS`. With more than one
 * worker, `nish/net/prefork` binds one `SO_REUSEPORT` listener a
 * worker on the main port (the h2c port when the main port is -1); the other ports are
 * plain `SO_REUSEPORT` sockets each worker binds itself. On Linux worker `k`
 * pins itself to CPU `k`, and more workers than CPUs are refused. A certificate or key
 * that cannot be read or parsed leaves both TLS ports unbound, logged, and the
 * rest served; HTTP/3 alone is left off, logged, when its keys cannot be
 * drawn. Each serving process calls `listening(worker, port, h2cPort,
 * tlsPort, securePort)`, `port` -1 with no HTTP/1.1 listener, `h2cPort` -1
 * with no h2c listener of its own, `tlsPort` -1 with no TLS listener and `securePort`
 * -1 with no HTTP/2 over TLS listener, once it is ready and
 * `stopped(worker, server)` on SIGINT or SIGTERM, then wipes the key and
 * answers 0; the supervisor answers 0 once its workers are gone, and 1 when it
 * or a listener could not start.
 */
export const arenaMain = (
  args: string[],
  at: i32,
  listening: (worker: i32, port: i32, h2cPort: i32, tlsPort: i32, securePort: i32) => void,
  stopped: (worker: i32, server: ArenaServer) => void
): i32 => {
  const given: string[] = preforkArgs(args)
  const port: i32 = parseInt(arenaArg(given, at, "8080"))
  const h2cPort: i32 = parseInt(arenaArg(given, at + 1, "8082"))
  const host: string = arenaArg(given, at + 2, "0.0.0.0")
  const slots: i32 = parseInt(arenaArg(given, at + 3, "0"))
  const asked: i32 = parseInt(arenaArg(given, at + 4, "0"))
  const path: string = arenaArg(given, at + 5, "/data/dataset.json")
  const tlsPort: i32 = parseInt(arenaArg(given, at + 6, "8081"))
  const certPath: string = arenaArg(given, at + 7, "/certs/server.crt")
  const keyPath: string = arenaArg(given, at + 8, "/certs/server.key")
  const securePort: i32 = parseInt(arenaArg(given, at + 9, "8443"))
  const staticRoot: string = arenaArg(given, at + 10, "/data/static")
  const workers: i32 = asked === 1 ? 1 : preforkWorkerCount(asked, getenv("NISH_WORKERS"))
  if (port < 0 && h2cPort < 0) {
    console.log("no listener: the port and the h2c port are both -1")
    return 1
  }
  const first: i32 = port >= 0 ? port : h2cPort
  let worker: i32 = -1
  let listener: i32 = -1
  if (workers > 1 || preforkIndex(args) >= 0) {
    const config = new PreforkConfig()
    config.workers = workers
    config.listenPort = first
    config.listenHost = host
    config.listenBacklog = BACKLOG
    config.listenFlags = NODELAY
    // `config.pin` would also steer by CPU: a client's connections arrive on the
    // CPUs its own packets do, which can be fewer than the workers, and whole
    // workers sat idle. `config.steer` turns that off, but the released compiler
    // nish.dockerfile installs has no such field, so each worker pins itself.
    const pin: boolean = platform === "linux"
    const cpus: i32 = pin && preforkIndex(args) < 0 ? availableParallelism() : workers
    if (workers > cpus) {
      console.log(`${workers} workers on ${cpus} CPUs: each needs its own`)
      return 1
    }
    worker = preforkWith(args, config)
    if (worker < 0) {
      return worker === -1 ? 0 : 1
    }
    const pinned: i32 = pin ? setCpuAffinity(worker) : 0
    if (pinned < 0) {
      console.log(`worker ${worker} runs unpinned (${pinned})`)
    }
    listener = preforkListener(args)
  } else {
    listener = tcpListenFlags(host, first, BACKLOG, NODELAY)
  }
  if (listener < 0) {
    console.log(`listen failed ${listener}`)
    return 1
  }
  const h1: i32 = port >= 0 ? listener : -1
  let h2c: i32 = listener
  if (port >= 0) {
    h2c = h2cPort >= 0 ? tcpListenFlags(host, h2cPort, BACKLOG, REUSEPORT | NODELAY) : -1
  }
  if (h2cPort >= 0 && h2c < 0) {
    console.log(`h2c listen failed ${h2c}`)
    return 1
  }
  // HttpArena mounts /certs only for the profiles that use TLS, so a missing
  // pair turns the TLS port off rather than ending the worker.
  const certPem = readFileSync(certPath)
  const keyPem = readFileSync(keyPath)
  const chain: u8[][] | null = certPem.isErr() ? null : arenaChain(certPem.value)
  const key: Secret<u8[]> | null = keyPem.isErr() ? null : x509ParseRsaPrivateKey(keyPem.value)
  let tlsFd: i32 = -1
  let h2Fd: i32 = -1
  let h3Fd: i32 = -1
  let quic: QuicServerConfig | null = null
  let entropy: u8[] | null = null
  if (chain === null) {
    console.log(`tls off: no certificate at ${certPath}`)
  } else if (key === null) {
    console.log(`tls off: no RSA key at ${keyPath}`)
  } else {
    tlsFd = tcpListenFlags(host, tlsPort, BACKLOG, REUSEPORT | NODELAY)
    h2Fd = tcpListenFlags(host, securePort, BACKLOG, REUSEPORT | NODELAY)
    if (tlsFd < 0 || h2Fd < 0) {
      console.log(`tls listen failed ${tlsFd} ${h2Fd}`)
      wipe(key)
      return 1
    }
    quic = arenaQuicConfig(chain)
    entropy = arenaRandom(QUIC_LISTENER_ENTROPY_SIZE)
    if (quic === null || entropy === null) {
      console.log("h3 off: no random bytes for its keys")
    } else {
      // Port 0 picks one for TCP, and HTTP/3 shares it, as both share 8443.
      h3Fd = udpBind(host, netLocalPort(h2Fd), REUSEPORT)
      if (h3Fd < 0) {
        console.log(`h3 bind failed ${h3Fd}`)
        wipe(key)
        return 1
      }
    }
  }
  // A missing dataset ends the worker: HttpArena always mounts it.
  const read = readFileSync(path)
  if (read.isErr()) {
    console.log(`cannot read ${path}: errno ${read.error}`)
    if (key !== null) {
      wipe(key)
    }
    return 1
  }
  const text: string = read.value
  const db = new ArenaDb(h1 >= 0 ? getenv("DATABASE_URL") : null, getenv("DATABASE_MAX_CONN"), workers)
  const split: i32[] = arenaSlotSplit(slots, workers, tlsFd >= 0)
  const h1Slots: i32 = split[0]
  const h2cSlots: i32 = split[1]
  const tlsSlots: i32 = split[2]
  const h2TlsSlots: i32 = split[3]
  const server = new ArenaServer(
    h1,
    h2c,
    h1Slots,
    h2cSlots,
    tlsFd,
    tlsFd >= 0 && chain !== null ? arenaTlsConfig(chain, "http/1.1") : null,
    tlsSlots,
    arenaDataset(text),
    db,
    staticRoot
  )
  if (chain !== null && h2Fd >= 0) {
    server.listenH2Tls(h2Fd, arenaTlsConfig(chain, H2_ALPN), h2TlsSlots)
  }
  if (quic !== null && entropy !== null && h3Fd >= 0) {
    server.listenH3(h3Fd, quic, slots > 0 && slots < H3_SLOTS ? slots : H3_SLOTS, entropy)
  }
  server.h.watch(signalFd(), SIGNAL_ID)
  listening(worker, portOf(h1), portOf(h2c), portOf(tlsFd), portOf(h2Fd))
  while (server.turn(key)) {
    // Each turn serves one poll's worth of events; the loop ends on SIGTERM.
  }
  stopped(worker, server)
  if (key !== null) {
    wipe(key)
  }
  return 0
}
