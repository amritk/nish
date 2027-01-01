// A program that reconnects a `PgAsyncPool` from one loop in `main` holds its
// resident set flat, whether each connect works, is refused or fails its
// handshake (PG-50, #1325). `pgAsyncConnect` runs in its caller, so what it
// allocated for each handshake used to stay until `main` returned: `Arena.used()`
// does not count it, so this reads the resident set the kernel counts, past a
// warm-up and again after `RUNS` more connects, on each path:
//
//   refused   the port has no listener
//   fails     the server asks for SCRAM, reads the client's first message and
//             answers an ErrorResponse, so the connection dies mid-handshake
//   trust     the server accepts, a task asks one query, and its release with
//             `reusable` false closes the connection, so the next pass
//             connects again
//   scram     the same after a whole SCRAM-SHA-256 exchange, of two iterations
//             and a password longer than SHA-256's block, which HMAC hashes
//             first; the server answers it with `nish/crypto/scram`
//
// `answered` counts the connections whose server got to its last message, so
// `fails` is a handshake the server refused and not a socket that never opened.
// The query runs in a task because one asked from `main` itself keeps its
// result until `main` returns, which is the query's cost and not the connect's.
// Each path may grow by `SLACK` KiB, a thirtieth of what `RUNS` handshakes that
// are kept cost (about 10 KiB each). The resident set is read from /proc, so off Linux
// the paths run and the same lines are printed, without a measurement.
import { readable, sleep, spawn } from "nish:async"
import { netClose, netLocalPort, tcpAccept, tcpListen } from "nish:net"
import { platform } from "nish:process"
import { secret, wipe } from "nish:secret"
import { base64StdPadEncode } from "nish/crypto/base64url"
import { scramSha256SaltedPassword, scramSha256ServerSignature } from "nish/crypto/scram"
import { PgConfig, PgTarget, pgTarget } from "nish/net/postgres"
import {
  PgAsyncParams,
  PgAsyncPool,
  pgAsyncClaim,
  pgAsyncConnect,
  pgAsyncQuery,
  pgAsyncRelease,
} from "nish/net/postgres-async"
import { Out, Wire, flush, nextMessage } from "../std_postgres_async/server"

const WARM: i32 = 500
const RUNS: i32 = 3000
/** What one path's resident set may grow by over `RUNS` connects, in KiB. */
const SLACK: i64 = 1024

const REFUSED: i32 = 0
const FAILS: i32 = 1
const TRUST: i32 = 2
const SCRAM: i32 = 3
const PATHS: i32 = 4

/** The SCRAM iteration count the server asks for. */
const ITERATIONS: i32 = 2
/** 70 bytes, past SHA-256's block of 64. */
const PASSWORD: string = "a password of seventy bytes, which HMAC-SHA-256 has to hash before use"

class Tally {
  /** Connections one path's server answered to the end. */
  answered: i32 = 0
  /** Queries that read back their row. */
  rows: i32 = 0
}

declare function open(path: string, flags: i32, ...args: CVarArg[]): i32
declare function read(fd: i32, buf: u8[], n: u64): i64
declare function close(fd: i32): i32

/** This process's resident set in KiB, the `VmRSS` line of /proc/self/status; 0 off Linux, -1 unread. */
const rssKib = (): i64 => {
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

const bytesOf = (s: string): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < toI32(s.length); i++) {
    out.push(toU8(s.charCodeAt(i)))
  }
  return out
}

/** Queues an AuthenticationRequest of `code` holding `text`. */
const authentication = (o: Out, code: i32, text: string): void => {
  o.begin(82)
  o.int32(code)
  o.text(text)
  o.finish()
}

/** The whole SCRAM-SHA-256 exchange for `PASSWORD`, up to AuthenticationOk; false when the peer left. */
const scram = async (fd: i32, w: Wire, o: Out): Promise<boolean> => {
  // `n,,n=,r=<nonce>` follows the mechanism's 14 bytes and a 4-byte length.
  const bare: string = String.fromBytes(w.buf, w.body + 14 + 4 + 3, w.stop)
  const both: string = `${bare.substring(5)}server`
  const salt: u8[] = bytesOf("0123456789abcdef")
  const first: string = `r=${both},s=${base64StdPadEncode(salt)},i=${ITERATIONS}`
  authentication(o, 11, first)
  const sent: boolean = await flush(fd, o)
  if (!sent) {
    return false
  }
  const typed: i32 = await nextMessage(fd, w, true)
  if (typed !== 112) {
    return false
  }
  const password = secret(bytesOf(PASSWORD))
  const salted = scramSha256SaltedPassword(password, salt, ITERATIONS)
  wipe(password)
  if (salted === null) {
    return false
  }
  const signature: u8[] = scramSha256ServerSignature(salted, bytesOf(`${bare},${first},c=biws,r=${both}`))
  wipe(salted)
  authentication(o, 12, `v=${base64StdPadEncode(signature)}`)
  return true
};

/** Accepts one connection on `listen`, answers its startup the way `path` says, and waits for the peer to leave. */
const serve = async (listen: i32, path: i32, tally: Tally): Promise<void> => {
  const peer: u8[] = new Array<u8>(32)
  let fd: i32 = tcpAccept(listen, peer)
  while (fd === -11) {
    await readable(listen)
    fd = tcpAccept(listen, peer)
  }
  if (fd < 0) {
    return
  }
  const w = new Wire()
  const o = new Out()
  let typed: i32 = await nextMessage(fd, w, false)
  let ready: boolean = typed >= 0
  if (ready && path !== TRUST) {
    authentication(o, 10, "SCRAM-SHA-256\0\0")
    ready = await flush(fd, o)
    typed = await nextMessage(fd, w, true)
    ready = ready && typed === 112
    if (ready && path === FAILS) {
      o.begin(69)
      o.text("SFATAL")
      o.byte(0)
      o.text("C28P01")
      o.byte(0)
      o.text("Mpassword authentication failed")
      o.byte(0)
      o.byte(0)
      o.finish()
    } else if (ready) {
      ready = await scram(fd, w, o)
    }
  }
  if (ready && path !== FAILS) {
    authentication(o, 0, "")
    o.begin(83)
    o.cstr("server_version")
    o.cstr("18.1")
    o.finish()
    o.begin(75)
    o.int32(4242)
    o.int32(99)
    o.finish()
    o.ready(73)
  }
  if (ready) {
    const sent: boolean = await flush(fd, o)
    tally.answered += sent ? 1 : 0
    typed = await nextMessage(fd, w, true)
    // The query's batch: a Sync ends it, and any other message is part of it.
    while (typed >= 0) {
      if (typed === 83) {
        o.begin(49)
        o.finish()
        o.begin(50)
        o.finish()
        o.row("one")
        o.complete("SELECT 1")
        o.ready(73)
        await flush(fd, o)
      }
      typed = await nextMessage(fd, w, true)
    }
  }
  netClose(fd)
};

/** Asks one query on the pool's connection and closes it. */
const ask = async (pool: PgAsyncPool, tally: Tally): Promise<void> => {
  const ticket: i32 = await pgAsyncClaim(pool)
  const r = await pgAsyncQuery(pool, ticket, "select one", new PgAsyncParams())
  tally.rows += r.ok() && r.rows === 1 && r.text(0, 0) === "one" ? 1 : 0
  pgAsyncRelease(pool, ticket, false)
};

const nameOf = (path: i32): string =>
  path === REFUSED ? "refused" : path === FAILS ? "fails" : path === TRUST ? "trust" : "scram"

export const main = async (): Promise<i32> => {
  const listen: i32 = tcpListen("127.0.0.1", 0, 16)
  // A port that had a listener and has none now refuses.
  const gone: i32 = tcpListen("127.0.0.1", 0, 1)
  if (listen < 0 || gone < 0) {
    return 1
  }
  const open: PgTarget = pgTarget("127.0.0.1", netLocalPort(listen))
  const shut: PgTarget = pgTarget("127.0.0.1", netLocalPort(gone))
  netClose(gone)
  const config = new PgConfig()
  config.user = "app"
  config.minIterations = 1
  const password = secret(bytesOf(PASSWORD))
  const pool = new PgAsyncPool(1)
  let flat: boolean = true
  for (let path: i32 = 0; path < PATHS; path++) {
    const tally = new Tally()
    let connected: i32 = 0
    let before: i64 = 0
    for (let i: i32 = 0; i < WARM + RUNS; i++) {
      if (i === WARM) {
        before = rssKib()
      }
      if (path !== REFUSED) {
        spawn(serve(listen, path, tally))
      }
      const live: i32 = await pgAsyncConnect(pool, config, password, path === REFUSED ? shut : open)
      if (live > 0) {
        connected += live
        spawn(ask(pool, tally))
        while (pool.live() > 0) {
          await sleep(0)
        }
      }
    }
    const after: i64 = rssKib()
    const grew: i64 = after - before
    if (platform !== "linux") {
      console.error(`resident set: skipped, not measured on ${platform} (no VmRSS)`)
    } else {
      console.error(`${nameOf(path)}: ${grew} KiB over ${RUNS} connects`)
    }
    const held: boolean = before >= 0 && after >= 0 && grew < SLACK
    console.log(
      `${nameOf(path)}: ${WARM + RUNS} dialled, ${tally.answered} answered, ${connected} connected, ${tally.rows} queried, resident set flat: ${held}`
    )
    flat = flat && held
  }
  wipe(password)
  pool.close()
  netClose(listen)
  return flat ? 0 : 1
};
