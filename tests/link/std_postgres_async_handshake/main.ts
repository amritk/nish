// What `pgAsyncConnect` refuses while it authenticates (PG-5, PG-6, PG-50): its
// handshake is `PgHandshake`, which shares its parsing with `PgConnection` and
// not the calls that act on it, so tests/link/std_postgres does not cover it.
//
// Each line is one connection to a scripted server that breaks one rule and
// then finishes the handshake as if nothing had happened, down to
// ReadyForQuery: a client that let the bad message by would end connected. The
// server never hangs up first and the pool has no connect timeout, so
// `refused` is the client's own decision, and the count says how far it got:
// 1 is the startup message, 2 its client-first-message, 3 its proof. The
// connections that break nothing, or only add a notice, do connect.
//
// `prove` below checks `PgScramScratch`, which computes the proof those
// connections send, against `nish/crypto/scram`.
import { readable, sleep, spawn } from "nish:async"
import { netClose, netLocalPort, tcpAccept, tcpListen } from "nish:net"
import { Secret, secret, wipe } from "nish:secret"
import { base64StdPadEncode } from "nish/crypto/base64url"
import {
  scramSha256ClientProof,
  scramSha256SaltedPassword,
  scramSha256ServerSignature,
} from "nish/crypto/scram"
import { PgConfig, PgScramScratch, PgTarget, pgTarget } from "nish/net/postgres"
import { PgAsyncPool, pgAsyncClaim, pgAsyncConnect, pgAsyncRelease } from "nish/net/postgres-async"
import { Out, Wire, flush, nextMessage } from "../std_postgres_async/server"

const PASSWORD: string = "correct horse battery staple"
const MIN_ITERATIONS: i32 = 2
const MAX_ITERATIONS: i32 = 8
const MAX_MESSAGE: i32 = 1024

/** What one connection's server saw. */
class Seen {
  /** Messages the client sent before its connection was made or refused. */
  messages: i32 = 0
  /** Whether the proof, when one came, was the one `nish/crypto/scram` makes. */
  proof: boolean = true
  /** Whether the server read the client's hang-up. */
  gone: boolean = false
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

/** Queues a ParameterStatus. */
const status = (o: Out, name: string, value: string): void => {
  o.begin(83)
  o.cstr(name)
  o.cstr(value)
  o.finish()
}

/** Queues an ErrorResponse, or with `type` 78 a notice, of one field. */
const report = (o: Out, type: i32): void => {
  o.begin(type)
  o.cstr("C28P01")
  o.byte(0)
  o.finish()
}

/**
 * Queues the message `breaks` puts at `place`, if it puts one there:
 * `<message> <place>`, with `place` one of `at startup`, `after the first
 * message`, `after the proof`, `after the signature` and `after ok`.
 */
const interrupt = (o: Out, breaks: string, place: string): void => {
  if (breaks === `ErrorResponse ${place}`) {
    report(o, 69)
  } else if (breaks === `ReadyForQuery ${place}`) {
    o.ready(73)
  } else if (breaks === `BackendKeyData ${place}`) {
    o.begin(75)
    o.int32(4242)
    o.int32(99)
    o.finish()
  }
}

/** Queues what a server sends from AuthenticationOk on. */
const finish = (o: Out, breaks: string): void => {
  authentication(o, 0, breaks === "AuthenticationOk with data" ? "x" : "")
  interrupt(o, breaks, "after ok")
  if (breaks === "a second AuthenticationOk") {
    authentication(o, 0, "")
  } else if (breaks === "a notice and a notification") {
    report(o, 78)
    o.begin(65)
    o.int32(1)
    o.cstr("channel")
    o.cstr("payload")
    o.finish()
  } else if (breaks === "a notice whose fields do not end") {
    o.begin(78)
    o.cstr("C00000")
    o.finish()
  } else if (breaks === "a message over maxMessage") {
    o.begin(65)
    for (let i: i32 = 0; i < MAX_MESSAGE - 3; i++) {
      o.byte(0)
    }
    o.finish()
  } else if (breaks === "client_encoding LATIN1") {
    status(o, "client_encoding", "LATIN1")
  } else if (breaks === "TimeZone Europe/Paris") {
    status(o, "TimeZone", "Europe/Paris")
  } else if (breaks === "DateStyle German") {
    status(o, "DateStyle", "German, DMY")
  }
  o.begin(75)
  o.int32(4242)
  o.int32(99)
  if (breaks === "a BackendKeyData of 12 bytes") {
    o.int32(0)
  }
  o.finish()
  if (breaks === "ReadyForQuery of two bytes") {
    o.begin(90)
    o.byte(73)
    o.byte(73)
    o.finish()
  }
  o.ready(breaks === "ReadyForQuery in a transaction" ? 84 : 73)
}

/** The nonce the server answers `mine` with. */
const nonceFor = (breaks: string, mine: string): string => {
  if (breaks === "a nonce that is not the client's") {
    // Of the client's length, and never its own nonce by chance.
    return `${mine.charCodeAt(0) === 120 ? "y" : "x"}${mine.substring(1)}server`
  }
  if (breaks === "a nonce with a space") {
    return `${mine} server`
  }
  return breaks === "a nonce that adds nothing" ? mine : `${mine}server`
}

/** The iteration count the server asks for. */
const iterationsFor = (breaks: string): i32 => {
  if (breaks === "iterations under the minimum") {
    return MIN_ITERATIONS - 1
  }
  return breaks === "iterations over the maximum" ? MAX_ITERATIONS + 1 : 4
}

/**
 * Asks for SCRAM-SHA-256 and runs it for `PASSWORD`, up to but not including
 * AuthenticationOk, breaking the rule `breaks` names; false when the peer
 * left. What follows a bad nonce or count is computed over what was sent, so
 * nothing else about it is wrong.
 */
const scram = async (fd: i32, w: Wire, o: Out, breaks: string, seen: Seen): Promise<boolean> => {
  authentication(o, 10, breaks === "SASL without SCRAM-SHA-256" ? "SCRAM-SHA-256-PLUS\0\0" : "SCRAM-SHA-256\0\0")
  const asked: boolean = await flush(fd, o)
  const first: i32 = await nextMessage(fd, w, true)
  if (!asked || first !== 112) {
    return false
  }
  seen.messages += 1
  interrupt(o, breaks, "after the first message")
  if (breaks === "AuthenticationOk after the first message") {
    return true
  }
  if (breaks === "a zero signature before the proof") {
    // Zeros are what the client's expected signature holds until its proof is
    // made. Taking them here would excuse the server from sending one later.
    authentication(o, 12, `v=${base64StdPadEncode(new Array<u8>(32))}`)
  }
  // `n,,n=,r=<nonce>` follows the mechanism's 14 bytes and a 4-byte length.
  const bare: string = String.fromBytes(w.buf, w.body + 14 + 4 + 3, w.stop)
  const both: string = nonceFor(breaks, bare.substring(5))
  const salt: u8[] = bytesOf(breaks === "an empty salt" ? "" : "0123456789abcdef")
  const iterations: i32 = iterationsFor(breaks)
  const challenge: string = `r=${both},s=${base64StdPadEncode(salt)},i=${iterations}`
  authentication(o, 11, challenge)
  const challenged: boolean = await flush(fd, o)
  const second: i32 = await nextMessage(fd, w, true)
  if (!challenged || second !== 112) {
    return false
  }
  seen.messages += 1
  const password = secret(bytesOf(PASSWORD))
  const salted = scramSha256SaltedPassword(password, salt, iterations)
  wipe(password)
  if (salted === null) {
    return false
  }
  const message: u8[] = bytesOf(`${bare},${challenge},c=biws,r=${both}`)
  const proof: string = base64StdPadEncode(scramSha256ClientProof(salted, message))
  const signature: u8[] = scramSha256ServerSignature(salted, message)
  wipe(salted)
  seen.proof = String.fromBytes(w.buf, w.body, w.stop) === `c=biws,r=${both},p=${proof}`
  interrupt(o, breaks, "after the proof")
  if (breaks === "AuthenticationOk after the proof" || breaks === "a zero signature before the proof") {
    return true
  }
  if (breaks === "a wrong server signature") {
    signature[31] = signature[31] ^ 1
  }
  authentication(o, 12, `${breaks === "an e= answer" ? "e" : "v"}=${base64StdPadEncode(signature)}`)
  interrupt(o, breaks, "after the signature")
  if (breaks === "a second signature, of zeros") {
    // The client wiped the first one once it matched, which leaves zeros.
    authentication(o, 12, `v=${base64StdPadEncode(new Array<u8>(32))}`)
  }
  return true
};

/** Accepts one connection on `listen`, answers it, and waits for the peer to leave. */
const serve = async (listen: i32, trust: boolean, breaks: string, seen: Seen): Promise<void> => {
  const peer: u8[] = new Array<u8>(32)
  let fd: i32 = tcpAccept(listen, peer)
  while (fd === -11) {
    await readable(listen)
    fd = tcpAccept(listen, peer)
  }
  const w = new Wire()
  const o = new Out()
  // A task may not hand `scram` memory from outside its region, so this one's
  // numbers are copied out at the end.
  const mine = new Seen()
  let typed: i32 = await nextMessage(fd, w, false)
  let answer: boolean = typed >= 0
  mine.messages += answer ? 1 : 0
  if (answer) {
    interrupt(o, breaks, "at startup")
    if (!trust) {
      answer = await scram(fd, w, o, breaks, mine)
    }
  }
  if (answer) {
    finish(o, breaks)
    await flush(fd, o)
  }
  while (typed >= 0) {
    typed = await nextMessage(fd, w, true)
  }
  seen.messages = mine.messages
  seen.proof = mine.proof
  seen.gone = true
  netClose(fd)
};

/** The first `n` bytes of a sequence that `seed` starts. */
const sequence = (seed: i32, n: i32): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i++) {
    out.push(toU8((seed + i * 7) & 255))
  }
  return out
}

/** Whether `a` and `b` hold the same bytes. */
const same = (a: u8[], b: u8[]): boolean => {
  let equal: boolean = a.length === b.length
  for (let i: i32 = 0; i < toI32(a.length) && i < toI32(b.length); i++) {
    equal = equal && a[i] === b[i]
  }
  return equal
}

/**
 * How many of 675 cases one `PgScramScratch` answers as `nish/crypto/scram`
 * does: password lengths on both sides of SHA-256's block
 * of 64, by salt lengths, by iteration counts, by message lengths on both sides
 * of its padding.
 */
const prove = (): i32 => {
  const scratch = new PgScramScratch()
  const passwords: i32[] = [0, 1, 32, 55, 63, 64, 65, 128, 200]
  const salts: i32[] = [1, 16, 60, 64, 100]
  const counts: i32[] = [1, 2, 5]
  const messages: i32[] = [1, 55, 56, 64, 150]
  let agreed: i32 = 0
  for (const p of passwords) {
    for (const s of salts) {
      for (const count of counts) {
        for (const m of messages) {
          const password = secret(sequence(p + 1, p))
          const salt: u8[] = sequence(s + 50, s)
          const message: u8[] = sequence(m + 100, m)
          const proof: u8[] = new Array<u8>(32)
          const signature: u8[] = new Array<u8>(32)
          const made: boolean = scratch.prove(password, salt, count, message, proof, signature)
          const salted = scramSha256SaltedPassword(password, salt, count)
          if (
            made &&
            salted !== null &&
            same(proof, scramSha256ClientProof(salted, message)) &&
            same(signature, scramSha256ServerSignature(salted, message))
          ) {
            agreed += 1
          }
          if (salted !== null) {
            wipe(salted)
          }
          wipe(password)
        }
      }
    }
  }
  return agreed
}

/** Connects to a server that breaks the rule `breaks` names, and prints how it went. */
const attempt = async (
  listen: i32,
  pool: PgAsyncPool,
  config: PgConfig,
  password: Secret<u8[]>,
  target: PgTarget,
  trust: boolean,
  breaks: string,
): Promise<void> => {
  const seen = new Seen()
  spawn(serve(listen, trust, breaks, seen))
  const live: i32 = await pgAsyncConnect(pool, config, password, target)
  if (live > 0) {
    const ticket: i32 = await pgAsyncClaim(pool)
    pgAsyncRelease(pool, ticket, false)
  }
  while (!seen.gone) {
    await sleep(1)
  }
  const how: string = `${seen.messages} sent${seen.proof ? "" : ", a proof nish/crypto/scram does not make"}`
  console.log(`${trust ? "trust" : "scram"}, ${breaks}: ${live > 0 ? "connected" : "refused"}, ${how}`)
};

export const main = async (): Promise<i32> => {
  const listen: i32 = tcpListen("127.0.0.1", 0, 16)
  if (listen < 0) {
    return 1
  }
  const target: PgTarget = pgTarget("127.0.0.1", netLocalPort(listen))
  const config = new PgConfig()
  config.user = "app"
  config.maxMessage = MAX_MESSAGE
  config.minIterations = MIN_ITERATIONS
  config.maxIterations = MAX_ITERATIONS
  const password = secret(bytesOf(PASSWORD))
  const pool = new PgAsyncPool(1)
  pool.connectWaitMs = 0
  const trusted: string[] = [
    "nothing",
    "a notice and a notification",
    "ErrorResponse at startup",
    "ReadyForQuery at startup",
    "BackendKeyData at startup",
    "AuthenticationOk with data",
    "a second AuthenticationOk",
    "ErrorResponse after ok",
    "a notice whose fields do not end",
    "a message over maxMessage",
    "client_encoding LATIN1",
    "TimeZone Europe/Paris",
    "DateStyle German",
    "a BackendKeyData of 12 bytes",
    "ReadyForQuery of two bytes",
    "ReadyForQuery in a transaction",
  ]
  const proved: string[] = [
    "nothing",
    "a notice and a notification",
    "ErrorResponse at startup",
    "ReadyForQuery at startup",
    "SASL without SCRAM-SHA-256",
    "ErrorResponse after the first message",
    "ReadyForQuery after the first message",
    "AuthenticationOk after the first message",
    "a zero signature before the proof",
    "a nonce that is not the client's",
    "a nonce that adds nothing",
    "a nonce with a space",
    "an empty salt",
    "iterations under the minimum",
    "iterations over the maximum",
    "ErrorResponse after the proof",
    "ReadyForQuery after the proof",
    "AuthenticationOk after the proof",
    "a wrong server signature",
    "an e= answer",
    "ErrorResponse after the signature",
    "ReadyForQuery after the signature",
    "a second signature, of zeros",
    "ErrorResponse after ok",
  ]
  for (const breaks of trusted) {
    await attempt(listen, pool, config, password, target, true, breaks)
  }
  for (const breaks of proved) {
    await attempt(listen, pool, config, password, target, false, breaks)
  }
  wipe(password)
  pool.close()
  netClose(listen)
  console.log(`PgScramScratch: ${prove()} of 675 as nish/crypto/scram`)
  return 0
};
