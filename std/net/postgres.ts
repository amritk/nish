/**
 * `nish/net/postgres` — the client side of PostgreSQL's frontend/backend
 * protocol, version 3.0: a sans-IO connection that writes the frontend's
 * messages into an output buffer and reads the backend's from an input
 * buffer, for a program that owns its socket (`nish:net`) and its loop.
 *
 *     import { PG_FAILED, PG_NEED_MORE, PgConfig, PgConnection, pgLifecycle } from "nish/net/postgres";
 *     import { secret, wipe } from "nish:secret";
 *
 *     const config = new PgConfig();
 *     config.user = "app";
 *     config.database = "app";
 *     const nonce = new Array<u8>(18);
 *     if (crypto.getRandomValues(nonce).isErr()) { return; } // no entropy: do not connect
 *     const lifecycle = pgLifecycle(); // once per program: every connection can share it
 *     if (!lifecycle.ok) { return; }
 *     const password = secret(passwordBytes); // a u8[] the program read from its secret store
 *     const conn = new PgConnection(config, password, nonce, lifecycle.value);
 *     wipe(password); // the connection keeps its own copy
 *     // write conn.outputBuffer()[conn.outputStart() .. conn.outputEnd()), then conn.sent(n)
 *     // read into conn.inputBuffer() at conn.inputEnd(), up to conn.inputRoom() bytes, then conn.received(n)
 *     let event: i32 = conn.next();
 *     while (event !== PG_NEED_MORE && event !== PG_FAILED) {
 *       // PG_READY: authenticated; prepare statements and send queries
 *       //   conn.prepare("by_id", "select id, name from users where id = $1", [23]); conn.sync()
 *       //   conn.bindStart("by_id"); conn.paramInt(7); conn.bindEnd(); conn.sync()
 *       //   or conn.bindStartBinary("by_id") for binary result columns
 *       // PG_ROW: conn.int(0), conn.colStart(1) .. + conn.colLength(1) in conn.inputBuffer()
 *       //   after bindStartBinary: conn.binaryInt(0), the text column as before
 *       // PG_COMPLETE: conn.tagRows(); PG_ERROR: conn.lastError.code
 *       // PG_GROUP_DONE: one sync()'s group has been answered
 *       event = conn.next();
 *     }
 *
 * **Events.**
 *
 *  `next()` answers `PG_READY` once, when the server has authenticated the
 *  connection and is ready for queries; `PG_DESCRIBED` when a prepared statement
 *  has been described (`columns` and `columnType(c)` say what its rows hold,
 *  `columns` is 0 when it returns none); `PG_ROW` for each row, its columns as
 *  windows into the input buffer (`colStart(c)`, `colLength(c)`, -1 for NULL);
 *  `PG_COMPLETE` when an execution has finished (`tagIs("UPDATE")`,
 *  `tagRows()`); `PG_ERROR` when a statement in the current group failed
 *  (`lastError`); `PG_NOTICE` for a notice (`lastNotice`); `PG_GROUP_DONE` when
 *  a group has been answered to its end (`groupFailed`, `txStatus`); and
 *  `PG_FAILED`, final: the connection broke a rule or the server ended it,
 *  `failure` says which and `lastError` holds the server's reason when it gave
 *  one.
 *
 *  `PG_NEED_MORE` asks for more input.
 *
 * **Windows and buffers.** A column's window, the tag `tagIs` and `tagRows`
 * read are valid until the next `next()`,
 * which may move the unread input to the start of the buffer or replace the
 * buffer with a larger one. Fetch `inputBuffer()` again after every `next()`
 * rather than keep it; the same holds for `outputBuffer()` after a builder
 * call.
 *
 * **Groups and pipelining.** Every statement is sent with the extended query
 * protocol: `prepare` (Parse and Describe), `bindStart`, the `param...` calls
 * and `bindEnd` (Bind and Execute), `closeStatement` (Close), then `sync()`,
 * which ends the group. The server answers groups in order and skips the rest
 * of a group after an error, so one failed statement costs only its own group.
 * In a failed group, `PG_DESCRIBED` comes once for each `prepare` the server
 * parsed before the error: a program that counts them knows which statements
 * exist (named ones last past the group) and which must be prepared again.
 *
 *  Up to `maxInFlight` groups may wait for their answers at once; `canSend()`
 *  says whether another may start, and the builder calls refuse (and write
 *  nothing) when it may not. Nothing waits for a round trip that the protocol
 *  does not need: a program prepares a statement and executes it in the same
 *  flight.
 *
 * **Text results, no copies.** Every parameter is in text format unless it is
 * one of the binary integer arrays below, and every result column is text
 * unless the bind asks otherwise. A row is read where it lies in the input
 * buffer: `next()` frames each message once, validates its layout, and records
 * each column's start and length in two reused arrays, so a row costs no
 * allocation. `int`, `bool`, `isNull` and `PgText.timestamp` decode a column in
 * place; `PgArrayWalker` walks a one-dimensional `text[]` in place.
 * `columnText(c)` is the one that allocates, a string.
 *
 *  An array parameter is a text array literal too: `paramIntArray` writes an
 *  `int8[]` from an `i64[]` window, and `arrayStart`, `arrayElement`,
 *  `arrayInt`, `arrayNull` and `arrayEnd` build an array one element at a time
 *  into the Bind, so a list needs no string built first. A program whose element
 *  was refused for room can drop the whole bind, unsent, with `bindCancel`.
 *
 * **Binary integer arrays.** `paramInt4Array` and `paramInt8Array` send an
 * `i64[]` window as an `int4[]` or `int8[]` in PostgreSQL's binary layout: four
 * or eight bytes an element and no digits to write or parse, which the
 * benchmark (`bench/postgres/arrays.mjs`) measured at about a tenth of the text
 * encoder's client CPU, and at 1,000 elements a 51% cut in the server's on
 * `unnest` for `int8[]`, 30% for `int4[]`. `binaryArrayStart(oid)`,
 * `binaryArrayInt` and `binaryArrayNull` build one element at a time, NULLs
 * included, and `arrayEnd` closes it.
 *
 *  The Bind's format codes stay a single zero word while every parameter is
 *  text; the first binary one makes `bindEnd` write a code for each, so an
 *  all-text bind costs nothing more. An `int4` element outside `int4` panics
 *  rather than wrapping. The element type must match the statement's parameter:
 *  the server answers a mismatch with `ErrorResponse` (42804) for that
 *  execution, and the connection goes on.
 *
 * **Binary results.** A bind opened with `bindStartBinary` instead of
 * `bindStart` asks for every result column in binary format: an `int8` is eight
 * bytes, a `timestamptz` eight bytes of microseconds since 2000, a `bool` one
 * byte, so there is nothing to parse and less on the wire. `binaryInt`,
 * `binaryBool` and `binaryFloat` read them in place, and `PgBinary`'s
 * `timestamp` and `iso` write a time as `PgText.timestamp` does. A `text`
 * column is the same bytes in either format, so `columnText` and the column
 * windows read it unchanged.
 *
 *  The program knows which of its binds asked for which, and reads each
 *  execution's rows with the matching decoders. A `PgBatcher` with `binary` set
 *  opens each batch this way and reads its routing ordinal with `binaryInt`, so
 *  its rows are binary too. `PgBinaryArray` walks a one-dimensional `int2[]`,
 *  `int4[]` or `int8[]` column in its binary layout, and refuses any other array
 *  (a `text[]` or a multi-dimensional one among them).
 *
 * **Authentication.** SCRAM-SHA-256 (RFC 5802, RFC 7677) or none (`trust`), the
 * key derivation and proofs from `nish/crypto/scram`, or, for the connections
 * of `nish/net/postgres-async`, from hashers the pool keeps, which compute the
 * same bytes. The password arrives as a `Secret<u8[]>`; a `PgConnection` keeps a
 * copy in a holder that is wiped as soon as the proof is computed, or when the
 * connection fails or is disposed. The server's signature is checked in constant time before
 * `AuthenticationOk` is believed, and an `AuthenticationOk` that skips the end
 * of an exchange SCRAM began is refused.
 *
 *  Cleartext and MD5 passwords, and SASL mechanisms other than SCRAM-SHA-256,
 *  are refused: the first sends the password as it is, and the second is a
 *  hash any eavesdropper can replay, over a connection that need not be
 *  encrypted (TLS is off unless `PgConfig.tls` asks for it). The password's bytes are used
 *  as they are, without SASLprep (RFC 4013): an ASCII password works, and a
 *  non-ASCII one works only when it is already in the form SASLprep would give
 *  (PostgreSQL itself falls back to the raw bytes when it cannot prepare one).
 *  `docs/security/postgres.md` is the record.
 *
 * **Caps.** `PgConfig` bounds what a server can make the client hold: the
 * longest message (`maxMessage`), the widest row (`maxColumns`) and the SCRAM
 * iteration count (`minIterations`, `maxIterations`); and what a program can
 * queue unsent (`maxOutput`), past which a builder call answers false.
 *
 *  A message longer than the cap, a length below 4, a layout that does not add
 *  up, a message the protocol does not allow at that point (COPY among them), an
 *  encoding other than UTF-8, and a `DateStyle` other than ISO or a `TimeZone`
 *  other than UTC (at startup or after a `SET`), each fail the connection with
 *  their own `failure` code. The constructor panics on a cap out of range, as on
 *  a missing user or a short nonce.
 *
 * **Pools.** `PgPool` holds up to `size` connections to one server and a FIFO
 * queue of up to `queueSize` requests, still sans-IO: `wanted()` names a slot
 * that needs a socket, `connect(slot, nonce)` starts its connection, and the
 * program moves its bytes as above through `connection(slot)`.
 *
 *  A request is a ticket from `request()`; `dispatch()` gives the oldest to the
 *  ready connection with the fewest groups in flight (or, with `PgConfig.pack`,
 *  to the first ready one with room, so a burst fills few connections in fuller
 *  writes), the program builds its group and ends it with `send()`, and
 *  `next(slot)` reads that connection's events with `ticket` naming the request.
 *  Statements given to `register` are prepared on each connection ahead of its
 *  first request. A connection that fails reports `PG_LOST` for each request it
 *  took, then `PG_FAILED`; the program closes the socket and the slot is built
 *  again on its next use.
 *
 * **Carrier.** `PgCarrier`, in `nish/net/postgres-carrier`, moves a pool's
 * bytes on an `HttpHandler`'s loop, so a route handler queries without
 * blocking its worker. It is a module of its own because it reads sockets,
 * the clock and the entropy source, and this one reaches none of them.
 *
 * **Batching.** `PgBatcher` turns many reads of one row shape by key — a user
 * by id, an article by slug — into one execution of a statement over
 * `unnest($1) with ordinality`.
 *
 *  `addInt` or `addText` queues a request's key and tag; `take(conn)` binds the
 *  oldest waiting, each distinct key once (past `PG_BATCH_PROBES` slots of its
 *  table probe, a key is bound again), up to `maxRequests` and `maxBytes`, and
 *  answers a run's handle; `row`, `end` and `fail` take that execution's events
 *  (a handle already answered makes them a no-op counted in `stray`, so a
 *  server's late event cannot panic), routing each row by its ordinal (checked
 *  first: a server's ordinal is refused before it routes anything), and
 *  `next(run)` answers `PG_BATCH_ROW`, then `PG_BATCH_DONE`, `PG_BATCH_MISSING`
 *  or `PG_BATCH_FAILED`, for each request.
 *
 *  The statement orders its rows by ordinal, so a key's last events come as soon
 *  as a later key's row does; with `sorted` false it does not (no Sort node,
 *  when `orderBy` is ""), rows are answered in whatever order they come, and
 *  every last event waits for the execution's end. It reads no clock, and after
 *  its constructor allocates only when a take has filled its arrays with more
 *  requests waiting (they double before the next key is known to fit), or binds
 *  more than its run's arrays hold (the connection's output buffer a take writes
 *  into may also grow, up to its `maxOutput`); when to take is the program's.
 *
 * **Batching writes.** `PgBatcher` is for reads only, and this module has no
 * counterpart that merges different requests' writes into one statement. A
 * statement succeeds or fails as a whole, so one request's bad value or
 * conflict would fail every request merged with it, and each would have to be
 * run again alone to find whose it was. A program that can accept that merges
 * its own writes, as an `update ... from unnest(...)` over array parameters.
 *
 * **Batch timing.** `PgBatchClock` is one answer to when: given the time in
 * microseconds, `check(now, inFlight)` says a batch is due once
 * max(`minCount`, the moving average of recent batch sizes × `factor`) items
 * wait, once the oldest has waited `maxWaitUs`, or, with the idle bypass on,
 * at once when nothing is in flight and fewer than `lightCount` arrived in the
 * last `lightWindowUs`; `average`, `lastSize`, `lastReason` and `startsFor`
 * are its metrics. Its defaults are the fixed window. `PgBatcher.takeDue`
 * takes only when its clock says so, and `PgBatchTurns` lets one free
 * connection collect while the others execute, woken only when its batch is
 * due. Neither reads a clock or allocates per item.
 *
 * Written from PostgreSQL's "Frontend/Backend Protocol" chapter (version 18)
 * and RFC 5802 and RFC 7677; not ported from another implementation.
 */
import { fnv1aStep } from "nish/atoms/hash"
import {
  copyBytes,
  getF64BE,
  getI32BE,
  getI64BE,
  getU16BE,
  putDecimalI64,
  setI32BE,
  setI64BE,
  setU16BE,
  tryCopyBytes,
} from "nish/bytes"
import { base64StdPadDecode, base64StdPadEncode, base64StdPadEncodeInto } from "nish/crypto/base64url"
import { ditEnter, ditLeave, timingSafeEqual } from "nish/crypto/ct"
import { hmacCopySha256 } from "nish/crypto/hmac"
import {
  scramSha256ClientProof,
  scramSha256SaltedPassword,
  scramSha256ServerSignature,
} from "nish/crypto/scram"
import { SHA256_BLOCK, SHA256_SIZE, Sha256 } from "nish/crypto/sha256"
import { Secret, expose, exposeWith, secret, wipe } from "nish:secret"
import { FsmBuildError, FsmRule, Machine, fsmBuild } from "nish/fsm"
import { urlDecode } from "nish/net/url"

/** `next()` needs more input before it can say anything. */
export const PG_NEED_MORE: i32 = 0
/** The connection is authenticated and ready for queries; answered once. */
export const PG_READY: i32 = 1
/** A row: `columns` columns, each at `colStart(c)` for `colLength(c)` bytes. */
export const PG_ROW: i32 = 2
/** An execution has finished: `tagIs`, `tagRows`. */
export const PG_COMPLETE: i32 = 3
/** A statement in the current group failed: `lastError`. */
export const PG_ERROR: i32 = 4
/** A group has been answered: `groupFailed`, `txStatus`. */
export const PG_GROUP_DONE: i32 = 5
/** A notice: `lastNotice`. */
export const PG_NOTICE: i32 = 6
/** A prepared statement has been described: `columns`, `columnType(c)`. */
export const PG_DESCRIBED: i32 = 7
/** Final: the connection is over, and `failure` says why. */
export const PG_FAILED: i32 = 8

/** `failure` while the connection is alive. */
export const PG_ERR_NONE: i32 = 0
/** A message length below 4, or a message whose layout does not add up. */
export const PG_ERR_FRAME: i32 = 1
/** A message longer than `maxMessage`, or a row wider than `maxColumns`. */
export const PG_ERR_TOO_BIG: i32 = 2
/** A message the protocol does not allow at this point. */
export const PG_ERR_UNEXPECTED: i32 = 3
/** An authentication method this client refuses (cleartext, MD5, GSS, SSPI, a SASL mechanism other than SCRAM-SHA-256). */
export const PG_ERR_AUTH_UNSUPPORTED: i32 = 4
/** A SCRAM exchange the server got wrong: a malformed message, a nonce that does not extend ours, an iteration count out of bounds. */
export const PG_ERR_SCRAM: i32 = 5
/** The server's SCRAM signature is not the one the password gives: it does not know the password. */
export const PG_ERR_SERVER_SIGNATURE: i32 = 6
/** The server sent a FATAL or PANIC error, or any error before the connection was ready: `lastError`. */
export const PG_ERR_SERVER: i32 = 7
/** The server's `client_encoding` is not UTF8. */
export const PG_ERR_ENCODING: i32 = 8
/** The program reported the end of the stream (`closed()`). */
export const PG_ERR_CLOSED: i32 = 9
/** The server's `DateStyle` is not ISO or its `TimeZone` is not UTC, the two the decoders read: at startup, or after a `SET`. */
export const PG_ERR_SETTING: i32 = 10
/**
 * TLS to the server failed, reported by the carrier (`tlsFailed()`): the
 * server answered `N` to the SSLRequest while `PgConfig.tls` asks for TLS,
 * its certificate was refused, or the handshake failed.
 */
export const PG_ERR_TLS: i32 = 11

/** `PgConfig.tls`: no SSLRequest; the connection is cleartext. The default. */
export const PG_TLS_DISABLE: i32 = 0
/**
 * `PgConfig.tls`: an SSLRequest first, and TLS 1.3 or nothing, the
 * server's certificate not checked. Keeps a passive eavesdropper out; an
 * active one who answers in the server's place is not.
 */
export const PG_TLS_REQUIRE: i32 = 1
/**
 * `PgConfig.tls`: an SSLRequest first, and TLS 1.3 or nothing, the
 * server's chain checked against the trusted roots and its name against the
 * host (libpq's `sslmode=verify-full`).
 */
export const PG_TLS_VERIFY_FULL: i32 = 2
/** The SSLRequest's code, in place of a protocol version: 1234 in the high 16 bits, 5679 in the low. */
export const PG_SSL_REQUEST_CODE: i32 = 80877103

/**
 * The 8-byte SSLRequest a client sends before its StartupMessage to ask for
 * TLS: its length, 8, and `PG_SSL_REQUEST_CODE`, both big-endian. The server
 * answers one byte, `S` to go on with a TLS handshake or `N` to refuse.
 *
 * @returns A new 8-byte array holding the message.
 */
export const pgSslRequest = (): u8[] => {
  const out: u8[] = new Array<u8>(8)
  out[0] = toU8(0)
  out[1] = toU8(0)
  out[2] = toU8(0)
  out[3] = toU8(8)
  out[4] = toU8(PG_SSL_REQUEST_CODE >> 24)
  out[5] = toU8(PG_SSL_REQUEST_CODE >> 16)
  out[6] = toU8(PG_SSL_REQUEST_CODE >> 8)
  out[7] = toU8(PG_SSL_REQUEST_CODE)
  return out
}

/** `PgArrayWalker.next()`: an element, at `start` for `length` bytes. */
export const PG_ARRAY_ELEMENT: i32 = 0
/** `PgArrayWalker.next()`: a NULL element. */
export const PG_ARRAY_NULL: i32 = -1
/** `PgArrayWalker.next()`: no more elements. */
export const PG_ARRAY_END: i32 = -2
/** `PgArrayWalker.next()`: the text is not a one-dimensional array literal. */
export const PG_ARRAY_BAD: i32 = -3

/** Where a connection is between its startup message and its end. */
export enum PgState {
  /** The startup message is sent; the server says how to authenticate. */
  Auth,
  /** SCRAM's first message is sent; the server's challenge is owed. */
  ScramFirst,
  /** The SCRAM proof is sent; the server's own signature is owed, then its AuthenticationOk. */
  ScramFinal,
  /** Authenticated; the server sends its settings before its first ReadyForQuery. */
  Starting,
  /** Ready for queries. */
  Ready,
  /** Over, for good. */
  Failed,
}

/** What moves a connection from one `PgState` to the next. */
export enum PgEvent {
  /** AuthenticationOk. */
  AuthOk,
  /** AuthenticationSASL: the mechanisms the server offers. */
  Sasl,
  /** AuthenticationSASLContinue: the server's challenge. */
  SaslContinue,
  /** AuthenticationSASLFinal: the server's signature. */
  SaslFinal,
  /** The first ReadyForQuery. */
  Idle,
  /** An ErrorResponse that ends its statement and not the connection. */
  StatementError,
  /** A broken rule, a fatal error, or the end of the stream. */
  Fail,
}

/**
 * What a connection does as it takes a transition. The code runs the first four
 * by their value; the last three name what every state that takes them does.
 */
export enum PgEffect {
  /** Drops the password, which nothing needs any more. */
  Authenticated,
  /** Sends SCRAM's first message. */
  SendFirst,
  /** Sends the SCRAM proof. */
  SendProof,
  /** Checks the server's signature. */
  VerifyServer,
  /** Reports `PG_READY`. */
  ReportReady,
  /** Reports the statement's error. */
  ReportError,
  /** Wipes what the connection still holds, and ends it. */
  Close,
}

/**
 * Builds the state machine every connection's lifecycle runs on. It holds no
 * connection's state, so call this once and hand the value to every
 * `PgConnection`; `PgPool` builds its own.
 * @returns The machine; an error only if its own rules contradict each other,
 *   which no input causes.
 */
export const pgLifecycle = (): Result<Machine<PgState, PgEvent, PgEffect>, FsmBuildError> => {
  // An event a state has no rule for is one the server may not send there.
  const rules: FsmRule<PgState, PgEvent, PgEffect>[] = [
    { from: PgState.Auth, event: PgEvent.AuthOk, to: PgState.Starting, effect: PgEffect.Authenticated },
    { from: PgState.Auth, event: PgEvent.Sasl, to: PgState.ScramFirst, effect: PgEffect.SendFirst },
    {
      from: PgState.ScramFirst,
      event: PgEvent.SaslContinue,
      to: PgState.ScramFinal,
      effect: PgEffect.SendProof,
    },
    // The server's signature leaves the state as it is: `pgCheckAuth` refuses an AuthOk while one is owed.
    {
      from: PgState.ScramFinal,
      event: PgEvent.SaslFinal,
      to: PgState.ScramFinal,
      effect: PgEffect.VerifyServer,
    },
    { from: PgState.ScramFinal, event: PgEvent.AuthOk, to: PgState.Starting, effect: PgEffect.Authenticated },
    { from: PgState.Starting, event: PgEvent.Idle, to: PgState.Ready, effect: PgEffect.ReportReady },
    { from: PgState.Ready, event: PgEvent.StatementError, to: PgState.Ready, effect: PgEffect.ReportError },
    { from: PgState.Auth, event: PgEvent.Fail, to: PgState.Failed, effect: PgEffect.Close },
    { from: PgState.ScramFirst, event: PgEvent.Fail, to: PgState.Failed, effect: PgEffect.Close },
    { from: PgState.ScramFinal, event: PgEvent.Fail, to: PgState.Failed, effect: PgEffect.Close },
    { from: PgState.Starting, event: PgEvent.Fail, to: PgState.Failed, effect: PgEffect.Close },
    { from: PgState.Ready, event: PgEvent.Fail, to: PgState.Failed, effect: PgEffect.Close },
  ]
  return fsmBuild(rules, PgState.Auth, false)
}

/** Whether the server has yet to accept the connection's credentials. */
const pgAuthenticating = (state: PgState): boolean => {
  switch (state) {
    case PgState.Auth:
    case PgState.ScramFirst:
    case PgState.ScramFinal:
      return true
    default:
      return false
  }
}

// The frontend's message types, and the bytes the builder writes.
const PG_FE_PASSWORD: i32 = 112 // 'p', every SASL response
const PG_FE_PARSE: i32 = 80 // 'P'
const PG_FE_DESCRIBE: i32 = 68 // 'D'
const PG_FE_BIND: i32 = 66 // 'B'
const PG_FE_EXECUTE: i32 = 69 // 'E'
const PG_FE_CLOSE: i32 = 67 // 'C'
const PG_FE_SYNC: i32 = 83 // 'S'
const PG_FE_TERMINATE: i32 = 88 // 'X'
const PG_TARGET_STATEMENT: i32 = 83 // 'S', what Describe and Close name
const PG_ZERO: i32 = 0
const PG_COMMA: i32 = 44
const PG_QUOTE: i32 = 34
const PG_BACKSLASH: i32 = 92
const PG_LBRACE: i32 = 123
const PG_RBRACE: i32 = 125

// The protocol version the startup message asks for: 3.0.
const PG_PROTOCOL: i32 = 196608
// The bytes of the client nonce, which base64 spells in 24 characters.
const PG_NONCE_BYTES: i32 = 18
// A 32-byte ClientProof in padded base64.
const PG_PROOF_FILLER: string = "============================================"
// What a bind's end (Bind's result formats, then Execute: 2 + 10) and a Sync (5)
// take: kept free under `maxOutput` by every other builder call, so that
// `bindEnd()` and `sync()` are never refused for room.
const PG_TAIL: i32 = 17
// What a binary bind's end takes beyond `PG_TAIL`: its one result format code,
// kept free from `bindStartBinary` on.
const PG_BINARY_TAIL: i32 = 2
// The result format code for binary.
const PG_FORMAT_BINARY: i32 = 1
// The element types `PgBinaryArray` reads, and the binary array parameters
// write (int4 and int8), by OID: int8, int2 and int4.
const PG_OID_INT8: i32 = 20
const PG_OID_INT2: i32 = 21
const PG_OID_INT4: i32 = 23
// The bytes a binary array's header takes before its dimensions: ndim,
// hasnull and the element OID, one i32 each; one dimension adds its length
// and lower bound, another two i32s.
const PG_ARRAY_HEADER: i32 = 12
const PG_ARRAY_DIM: i32 = 8
// The largest `maxMessage` and `maxOutput`. The input buffer doubles up to one
// past them; the output buffer doubles only while twice its size fits in an i32.
const PG_MAX_CAP: i32 = 1073741823
// The largest `maxIterations`: the count is read digit by digit, times ten, in an i32.
const PG_MAX_ITERATIONS: i32 = 214748363

/** The caps a connection enforces, and the startup parameters it sends. */
export class PgConfig {
  /** The role to connect as; required. */
  user: string = ""
  /** The database; empty means the server's default, the role's name. */
  database: string = ""
  /** `application_name`, shown in `pg_stat_activity`; empty sends none. */
  applicationName: string = ""
  /** The startup `options` parameter (`-c name=value ...`); empty sends none. */
  options: string = ""
  /** The longest backend message, in bytes, its type byte aside; past it, `PG_ERR_TOO_BIG`. */
  maxMessage: i32 = 1048576
  /** The most groups waiting for their answers at once. */
  maxInFlight: i32 = 16
  /**
   * Read by `PgPool` only: whether `dispatch()` packs requests onto the
   * first ready connection with room, filling it to `maxInFlight` before the
   * next, rather than spreading them over every connection, fewest in flight
   * first. Fewer connections in use send fuller writes, fewer packets, which
   * pays on a lossy link to the server; a connection is still wanted only once
   * every ready one is full.
   */
  pack: boolean = false
  /** The input buffer's first size, in bytes; it grows to a message's length, up to `maxMessage` + 1. */
  inputSize: i32 = 8192
  /** The widest row; past it, `PG_ERR_TOO_BIG`. PostgreSQL's own limit is 1664. */
  maxColumns: i32 = 1664
  /** The fewest SCRAM iterations accepted; 4096 is PostgreSQL's default and RFC 7677's floor. */
  minIterations: i32 = 4096
  /** The most SCRAM iterations computed, so a server cannot make the client spin. */
  maxIterations: i32 = 100000
  /**
   * The most bytes the builder calls may queue unsent; a call that would pass
   * it answers false and writes nothing, so a program that never drains its
   * output cannot grow the buffer without bound.
   */
  maxOutput: i32 = 1048576
  /**
   * Read by the carrier only: `PG_TLS_DISABLE` (the default), `PG_TLS_REQUIRE`
   * or `PG_TLS_VERIFY_FULL`. TLS needs a TCP target. The carrier refuses a
   * value below the target's own minimum, `PgTarget.tls`, set by a URL's `sslmode`.
   */
  tls: i32 = 0
  /**
   * Read by the carrier only, under `PG_TLS_VERIFY_FULL`: a PEM file of the
   * roots to trust; empty means the system's store.
   */
  tlsRootsPath: string = ""
  /**
   * Read by the carrier only: the name the server's certificate must carry,
   * and the SNI sent; empty means the target's host.
   */
  tlsServerName: string = ""
}

/** A server's ErrorResponse or NoticeResponse: the fields a program acts on. */
export class PgError implements Error {
  /** The class's name, `PgError`. */
  readonly name: string = "PgError"
  /** The primary message. */
  readonly message: string
  /** Always null: the server's response is where the failure starts. */
  readonly cause: Error | null = null
  /**
   * ERROR, FATAL or PANIC; WARNING, NOTICE, DEBUG, INFO or LOG for a notice.
   * Never localised, unless the server sent no `V` field (before 9.6) and the
   * localised `S` field stands in for it.
   */
  readonly severity: string
  /** The SQLSTATE, five characters: `23505` is a unique violation. */
  readonly code: string
  /** The detail, or "". */
  readonly detail: string
  /** The hint, or "". */
  readonly hint: string
  /** The constraint that was violated, or "". */
  readonly constraint: string
  /** The 1-based character position in the statement's text, or "". */
  readonly position: string

  /**
   * Builds the record from the fields of one ErrorResponse or
   * NoticeResponse; a program reads it from `lastError` or `lastNotice`
   * rather than building one.
   * @param severity The `V` field, never localised; the `S` field, which may be
   *   localised, when the server sent no `V` (servers before 9.6).
   * @param code The SQLSTATE, the `C` field.
   * @param message The primary message, the `M` field.
   * @param detail The `D` field, or "" when the server sent none.
   * @param hint The `H` field, or "".
   * @param constraint The `n` field, or "".
   * @param position The `P` field, a 1-based character position as text, or "".
   */
  constructor(
    severity: string,
    code: string,
    message: string,
    detail: string,
    hint: string,
    constraint: string,
    position: string
  ) {
    this.message = message
    this.severity = severity
    this.code = code
    this.detail = detail
    this.hint = hint
    this.constraint = constraint
    this.position = position
  }
}

/** A fresh copy of `bytes`; the password holder keeps one. */
const pgCopyBytes = (bytes: u8[]): u8[] => {
  const copy: u8[] = []
  for (const b of bytes) {
    copy.push(b)
  }
  return copy
}

/** Whether every byte of `bytes` is zero. */
const pgAllZero = (bytes: u8[]): boolean => {
  for (const b of bytes) {
    if (toI32(b) !== 0) {
      return false
    }
  }
  return true
}

/**
 * The connection's copy of the password, wiped once the proof is computed.
 * The holder outlives the wipe, so that `wiped()` reads the very bytes.
 */
class PgPassword {
  /** @internal Used by `PgConnection.scramContinue` and `PgPool.connect` in this module. */
  readonly bytes: Secret<u8[]>
  /**
   * Whether `wipe()` has run; the bytes are no longer a password.
   * @internal Used by `PgConnection.dispose`, `PgConnection.scramContinue`, `PgPool.connect` and `PgPool.dispose` in this module.
   */
  gone: boolean = false

  constructor(password: Secret<u8[]>) {
    this.bytes = secret(expose(password, pgCopyBytes))
  }

  /** @internal Used by `PgConnection.dispose` and `PgPool.dispose` in this module. */
  wipe(): void {
    wipe(this.bytes)
    this.gone = true
  }

  /** @internal Used by `PgConnection.passwordWiped` and `PgPool.passwordWiped` in this module. */
  wiped(): boolean {
    return expose(this.bytes, pgAllZero)
  }
}

/** Panics on a `PgConfig` that is a mistake in the program: no user, a cap out of range, a NUL in a startup parameter. */
const pgCheckConfig = (config: PgConfig): void => {
  if (config.user.length === 0) {
    panic("nish/net/postgres: PgConfig.user is required")
  }
  if (
    config.maxMessage < 1024 ||
    config.maxMessage > PG_MAX_CAP ||
    config.maxOutput < 1024 ||
    config.maxOutput > PG_MAX_CAP ||
    config.maxInFlight < 1 ||
    config.maxColumns < 1 ||
    config.maxColumns > 65535 ||
    config.minIterations < 1 ||
    config.maxIterations < config.minIterations ||
    config.maxIterations > PG_MAX_ITERATIONS ||
    config.tls < PG_TLS_DISABLE ||
    config.tls > PG_TLS_VERIFY_FULL
  ) {
    panic("nish/net/postgres: a PgConfig cap out of range")
  }
  if (
    pgHasNul(config.user) ||
    pgHasNul(config.database) ||
    pgHasNul(config.applicationName) ||
    pgHasNul(config.options)
  ) {
    panic("nish/net/postgres: a startup parameter holds a NUL byte")
  }
}

/** The bytes of `text`. */
const pgBytesOf = (text: string): u8[] => {
  const out: u8[] = []
  const n: i32 = toI32(text.length)
  for (let i: i32 = 0; i < n; i++) {
    out.push(toU8(text.charCodeAt(i)))
  }
  return out
}

/** How many bytes `value` takes in decimal, its sign included. */
const pgDecimalLength = (value: i64): i32 => {
  // Counted on the negative side, where the most negative i64 fits, two digits a step.
  // A `u32` count wraps rather than checks; it never passes 20.
  let n: u32 = value < 0 ? 2 : 1
  let v: i64 = value < 0 ? value : -value
  while (v <= -100) {
    v = v / 100
    n += 2
  }
  return toI32(v <= -10 ? n + 1 : n)
}

/** Whether `value` is an `int4`, -2^31..2^31-1. */
const pgFitsInt4 = (value: i64): boolean => value >= toI64(-2147483648) && value <= toI64(2147483647)

/** Panics unless `values[start, start + count)` is inside `values`. */
const pgIntWindow = (values: i64[], start: i32, count: i32): void => {
  if (start < 0 || count < 0 || count > toI32(values.length) - start) {
    panic("nish/net/postgres: an int array parameter outside its array")
  }
}

/** Whether `text` holds a NUL byte, which a protocol string cannot. */
const pgHasNul = (text: string): boolean => {
  const n: i32 = toI32(text.length)
  for (let i: i32 = 0; i < n; i++) {
    if (text.charCodeAt(i) === 0) {
      return true
    }
  }
  return false
}

/**
 * Whether `b[from, end)` is UTF-8 (RFC 3629: shortest forms, no surrogates,
 * nothing past U+10FFFF) with no NUL: what a `text` value can hold, so that
 * the server accepts it.
 */
const pgIsText = (b: u8[], from: i32, end: i32): boolean => {
  let i: i32 = from
  while (i >= 0 && i < end && i < toI32(b.length)) {
    const c: i32 = toI32(b[i])
    if (c < 0x80) {
      if (c === 0) {
        return false
      }
      i += 1
      continue
    }
    // The bytes after the lead, and the range of the first: the rest are 0x80-0xBF.
    let more: i32 = 0
    let low: i32 = 0x80
    let high: i32 = 0xbf
    if (c >= 0xc2 && c <= 0xdf) {
      more = 1
    } else if (c >= 0xe0 && c <= 0xef) {
      more = 2
      if (c === 0xe0) {
        low = 0xa0
      } else if (c === 0xed) {
        high = 0x9f
      }
    } else if (c >= 0xf0 && c <= 0xf4) {
      more = 3
      if (c === 0xf0) {
        low = 0x90
      } else if (c === 0xf4) {
        high = 0x8f
      }
    } else {
      return false
    }
    // `more` bytes must follow `i` before `end`.
    if (toI64(more) >= toI64(end) - toI64(i)) {
      return false
    }
    // `k` walks the continuation bytes, `i + 1` to `i + more`.
    let k: i32 = i + 1
    while (k < toI32(b.length) && k - i <= more) {
      const d: i32 = toI32(b[k])
      if (d < low || d > high) {
        return false
      }
      low = 0x80
      high = 0xbf
      k++
    }
    i = k
  }
  return true
}

/**
 * The first `byte` in `b[from, end)`, or `end` when there is none; past
 * `b`'s end nothing is found, so a window outside it reads as one without
 * the byte, which every caller refuses as a malformed message.
 */
const pgFind = (b: u8[], from: i32, end: i32, byte: i32): i32 => {
  for (let i: i32 = from; i >= 0 && i < end && i < toI32(b.length); i++) {
    if (toI32(b[i]) === byte) {
      return i
    }
  }
  return end
}

/** Whether `b[start, start + length)` spells `text`. */
const pgBytesAre = (b: u8[], start: i32, length: i32, text: string): boolean => {
  const n: i32 = toI32(text.length)
  if (length !== n || start < 0 || start > toI32(b.length) - n) {
    return false
  }
  // `k` walks `b` from `start`, which the guard keeps `n` bytes from the end.
  let k: i32 = start
  for (let i: i32 = 0; i < n; i++) {
    if (k >= toI32(b.length) || toI32(b[k]) !== toI32(text.charCodeAt(i))) {
      return false
    }
    k++
  }
  return true
}

// --- The handshake -------------------------------------------------------------

// What `PgConnection` and `PgHandshake` both send and check. No function here
// stores what it allocates, so a caller's scope gives it back.

/** Panics on a config `pgCheckConfig` refuses, or one that asks for TLS. */
const pgCheckStartup = (config: PgConfig): void => {
  pgCheckConfig(config)
  if (config.tls !== PG_TLS_DISABLE) {
    panic("nish/net/postgres: PgConfig.tls asks for TLS, which only PgCarrier speaks")
  }
}

/** Writes `v` at `at`, big-endian. */
const pgSetI32 = (out: u8[], at: i32, v: i32): void => {
  // Every caller made the four bytes first; the test states that for the prover.
  if (at < 0 || at > toI32(out.length) - 4) {
    return
  }
  setI32BE(out, at, v)
}

/**
 * One message: `type`, unless it is 0 (a startup message has none), the length
 * word, then the bytes of `body`. Every byte is pushed here and not by a
 * helper given the array: the arena analysis counts a push into a parameter
 * as a store, which would keep the memory of the whole handshake.
 */
const pgMessage = (type: i32, body: string): u8[] => {
  const out: u8[] = []
  if (type !== 0) {
    out.push(toU8(type))
  }
  const at: i32 = toI32(out.length)
  for (let i: i32 = 0; i < 4; i++) {
    out.push(0)
  }
  const n: i32 = toI32(body.length)
  for (let i: i32 = 0; i < n; i++) {
    out.push(toU8(body.charCodeAt(i)))
  }
  pgSetI32(out, at, toI32(out.length) - at)
  return out
}

/** StartupMessage: the role, the database, and the settings `pgCheckStatus` holds the server to. */
const pgStartupMessage = (config: PgConfig): u8[] => {
  const database: string = config.database.length > 0 ? `database\0${config.database}\0` : ""
  const name: string =
    config.applicationName.length > 0 ? `application_name\0${config.applicationName}\0` : ""
  const options: string = config.options.length > 0 ? `options\0${config.options}\0` : ""
  // The first four bytes are the protocol version's, each parameter is a name
  // and a value, both NUL-terminated, and a NUL ends the list.
  const out: u8[] = pgMessage(
    0,
    `\0\0\0\0user\0${config.user}\0${database}client_encoding\0UTF8\0DateStyle\0ISO\0TimeZone\0UTC\0${name}${options}\0`
  )
  pgSetI32(out, 4, PG_PROTOCOL)
  return out
}

/** The length of `[body, end)`, or -1 when they are out of order: a parsed message's never are, and the test states that for the prover. */
const pgSpan = (body: i32, end: i32): i32 => (body < 0 || end < body ? -1 : end - body)

/** 'S': checks a ParameterStatus, a name and a value, against the settings the startup message asked for. */
const pgCheckStatus = (b: u8[], body: i32, end: i32): i32 => {
  const nameEnd: i32 = pgFind(b, body, end, 0)
  // pgFind answers inside `[body, end]`; the test states that bound for the prover.
  if (body < 0 || nameEnd < 0 || nameEnd < body || nameEnd >= end) {
    return PG_ERR_FRAME
  }
  const value: i32 = nameEnd + 1
  const valueEnd: i32 = end < 1 ? -1 : end - 1
  if (valueEnd < 0 || valueEnd < value || pgFind(b, value, end, 0) !== valueEnd) {
    return PG_ERR_FRAME
  }
  const nameLength: i32 = nameEnd - body
  const valueLength: i32 = valueEnd - value
  if (pgBytesAre(b, body, nameLength, "client_encoding")) {
    return pgBytesAre(b, value, valueLength, "UTF8") ? PG_ERR_NONE : PG_ERR_ENCODING
  }
  if (pgBytesAre(b, body, nameLength, "DateStyle")) {
    // "ISO, MDY": the output style comes first, the input order after the comma.
    if (valueLength < 3 || !pgBytesAre(b, value, 3, "ISO")) {
      return PG_ERR_SETTING
    }
    // A longer value runs past its fourth byte; the window test states that bound for the prover.
    if (valueLength > 3 && (value > toI32(b.length) - 4 || toI32(b[value + 3]) !== PG_COMMA)) {
      return PG_ERR_SETTING
    }
    return PG_ERR_NONE
  }
  if (pgBytesAre(b, body, nameLength, "TimeZone") && !pgBytesAre(b, value, valueLength, "UTC")) {
    return PG_ERR_SETTING
  }
  return PG_ERR_NONE
}

/** The state after a failure in `state`: `Failed` where the machine has no rule for it, so a missing one cannot keep a connection open. */
const pgFailed = (lifecycle: Machine<PgState, PgEvent, PgEffect>, state: PgState): PgState => {
  const moved = lifecycle.step(state, PgEvent.Fail)
  return moved.ok ? lifecycle.next(moved.value) : PgState.Failed
}

/** The event the authentication request `code` is: `Fail` for one this client does not speak. */
const pgAuthEvent = (code: i32): PgEvent => {
  switch (code) {
    case 0:
      return PgEvent.AuthOk
    case 10:
      return PgEvent.Sasl
    case 11:
      return PgEvent.SaslContinue
    case 12:
      return PgEvent.SaslFinal
    default:
      return PgEvent.Fail
  }
}

/**
 * Whether the authentication request `event`, with `size` bytes of data, may
 * come in `state`; `unproven` while a ServerSignature is still owed, which
 * AuthenticationOk may not skip.
 */
const pgCheckAuth = (
  lifecycle: Machine<PgState, PgEvent, PgEffect>,
  state: PgState,
  event: PgEvent,
  unproven: boolean,
  size: i32
): i32 => {
  if (event === PgEvent.Fail) {
    return state === PgState.Auth ? PG_ERR_AUTH_UNSUPPORTED : PG_ERR_UNEXPECTED
  }
  const allowed: boolean = lifecycle.can(state, event)
  if (event !== PgEvent.AuthOk) {
    return allowed ? PG_ERR_NONE : PG_ERR_UNEXPECTED
  }
  // AuthenticationOk: without a password, or after the server proved it knows it.
  if (!allowed || (state === PgState.ScramFinal && unproven)) {
    return PG_ERR_SCRAM
  }
  return size === 0 ? PG_ERR_NONE : PG_ERR_FRAME
}

/** AuthenticationSASL: the mechanisms, each NUL-terminated, then a 0; SCRAM-SHA-256 must be among them. */
const pgScramOffered = (b: u8[], body: i32, end: i32): i32 => {
  if (body < 0 || end < 0 || end < body || end > toI32(b.length)) {
    return PG_ERR_FRAME
  }
  let offered: boolean = false
  let p: i32 = body
  while (true) {
    if (p < 0 || p >= end || p >= toI32(b.length)) {
      return PG_ERR_FRAME
    }
    if (toI32(b[p]) === 0) {
      if (p !== end - 1) {
        return PG_ERR_FRAME
      }
      break
    }
    const nameEnd: i32 = pgFind(b, p, end, 0)
    if (nameEnd < 0 || nameEnd < p || nameEnd >= end) {
      return PG_ERR_FRAME
    }
    if (pgBytesAre(b, p, nameEnd - p, "SCRAM-SHA-256")) {
      offered = true
    }
    p = nameEnd + 1
  }
  return offered ? PG_ERR_NONE : PG_ERR_AUTH_UNSUPPORTED
}

/**
 * client-first-message-bare. The nonce is bytes rather than a `string`: the
 * arena analysis takes a `string` handed on through two calls for one that is
 * stored, which would keep the memory of the whole handshake.
 */
const pgScramFirstBare = (clientNonce: u8[]): string =>
  `n=,r=${String.fromBytes(clientNonce, 0, toI32(clientNonce.length))}`

/**
 * SASLInitialResponse: the mechanism, then client-first-message, `n,,` and
 * the bare part. PostgreSQL takes the user from the startup message, so the
 * SCRAM user name is empty (§53.3.1).
 */
const pgScramFirstMessage = (clientNonce: u8[]): u8[] => {
  const first: string = `n,,${pgScramFirstBare(clientNonce)}`
  const out: u8[] = pgMessage(PG_FE_PASSWORD, `SCRAM-SHA-256\0\0\0\0\0${first}`)
  // The length of what follows it, after the type, the length word and the name.
  pgSetI32(out, 19, toI32(first.length))
  return out
}

/** Zeroes a hasher that absorbed key material. */
const pgWipeHasher = (h: Sha256): void => {
  wipe(h.state)
  wipe(h.block)
  wipe(h.schedule)
}

/** `password` keys `scratch`; a function of its own so that `exposeWith` can call it. */
const pgScramKey = (password: u8[], scratch: PgScramScratch): boolean => scratch.key(password)

/**
 * The client's side of SCRAM-SHA-256 (RFC 5802 §3) over hashers and buffers
 * made once: the answers of `nish/crypto/scram`, whose functions make their
 * hashers in each call, memory a loop in `main` never gives back. It holds
 * key material only inside `prove`, which never awaits and wipes all of it
 * before it returns, so one scratch may serve every handshake of a pool.
 * @internal Used by `PgAsyncPool` in std/net/postgres-async.ts.
 */
export class PgScramScratch {
  // Never fed: what every computation starts from.
  private readonly fresh: Sha256 = new Sha256()
  // The two hashers of an HMAC, keyed by `key`: its inner pad, then its outer one.
  private readonly inner: Sha256 = new Sha256()
  private readonly outer: Sha256 = new Sha256()
  private readonly work: Sha256 = new Sha256()
  private readonly pad: u8[] = new Array<u8>(SHA256_BLOCK)
  private readonly digest: u8[] = new Array<u8>(SHA256_SIZE)
  private readonly salted: u8[] = new Array<u8>(SHA256_SIZE)
  private readonly round: u8[] = new Array<u8>(SHA256_SIZE)
  private readonly clientKey: u8[] = new Array<u8>(SHA256_SIZE)

  /**
   * Writes ClientProof over `authMessage` into `proof` and ServerSignature
   * into `signature`, 32 bytes each.
   * @returns False when a hasher refused a window, which these sizes never
   *   make it do; both arrays are then to be dropped.
   */
  prove(
    password: Secret<u8[]>,
    salt: u8[],
    iterations: i32,
    authMessage: u8[],
    proof: u8[],
    signature: u8[]
  ): boolean {
    // Data-independent timing, as `nish/crypto/hmac` runs its own computations.
    const entered: boolean = ditEnter()
    const made: boolean =
      exposeWith(password, this, pgScramKey) &&
      this.derive(salt, iterations) &&
      this.sign(authMessage, proof, signature)
    ditLeave(entered)
    pgWipeHasher(this.inner)
    pgWipeHasher(this.outer)
    pgWipeHasher(this.work)
    wipe(this.digest)
    wipe(this.salted)
    wipe(this.round)
    wipe(this.clientKey)
    return made
  }

  /** Keys the HMAC with `key`, by its SHA-256 when it is longer than a block. */
  key(key: u8[]): boolean {
    const pad: u8[] = this.pad
    pad.fill(0)
    let taken: boolean = true
    if (toI32(key.length) > SHA256_BLOCK) {
      hmacCopySha256(this.fresh, this.work)
      taken = this.work.updateAll(key) && this.work.digestInto(pad, 0)
    } else {
      for (let i: i32 = 0; i < toI32(key.length) && i < toI32(pad.length); i++) {
        pad[i] = key[i]
      }
    }
    for (let i: i32 = 0; i < toI32(pad.length); i++) {
      pad[i] = pad[i] ^ 0x36
    }
    hmacCopySha256(this.fresh, this.inner)
    taken = this.inner.updateAll(pad) && taken
    // From the inner pad to the outer one, 0x5c.
    for (let i: i32 = 0; i < toI32(pad.length); i++) {
      pad[i] = pad[i] ^ 0x6a
    }
    hmacCopySha256(this.fresh, this.outer)
    taken = this.outer.updateAll(pad) && taken
    wipe(pad)
    return taken
  }

  /** The HMAC of `data` then `more` under the current key, into `out`, which may be `data`. */
  private tag(data: u8[], more: u8[], out: u8[]): boolean {
    hmacCopySha256(this.inner, this.work)
    if (!this.work.updateAll(data) || !this.work.updateAll(more) || !this.work.digestInto(this.digest, 0)) {
      return false
    }
    hmacCopySha256(this.outer, this.work)
    return this.work.updateAll(this.digest) && this.work.digestInto(out, 0)
  }

  /** SaltedPassword: PBKDF2-HMAC-SHA-256, for one 32-byte block. */
  private derive(salt: u8[], iterations: i32): boolean {
    const none: u8[] = []
    // INT(1), the number of the only block.
    const index: u8[] = [0, 0, 0, 1]
    if (!this.tag(salt, index, this.round)) {
      return false
    }
    this.salted.fill(0)
    for (let c: i32 = 0; c < iterations; c++) {
      // The first round is above; each one after it is the HMAC of the last.
      if (c > 0 && !this.tag(this.round, none, this.round)) {
        return false
      }
      for (let i: i32 = 0; i < toI32(this.salted.length) && i < toI32(this.round.length); i++) {
        this.salted[i] = this.salted[i] ^ this.round[i]
      }
    }
    return true
  }

  /** ClientKey, StoredKey and ServerKey from `salted`, and what each signs. */
  private sign(authMessage: u8[], proof: u8[], signature: u8[]): boolean {
    const none: u8[] = []
    if (!this.key(this.salted) || !this.tag(pgBytesOf("Client Key"), none, this.clientKey)) {
      return false
    }
    // ServerKey, in `round`.
    if (!this.tag(pgBytesOf("Server Key"), none, this.round)) {
      return false
    }
    if (!this.key(this.round) || !this.tag(authMessage, none, signature)) {
      return false
    }
    // StoredKey, then ClientSignature over it, both in `round`.
    hmacCopySha256(this.fresh, this.work)
    if (
      !this.work.updateAll(this.clientKey) ||
      !this.work.digestInto(this.round, 0) ||
      !this.key(this.round) ||
      !this.tag(authMessage, none, this.round)
    ) {
      return false
    }
    for (
      let i: i32 = 0;
      i < toI32(proof.length) && i < toI32(this.clientKey.length) && i < toI32(this.round.length);
      i++
    ) {
      proof[i] = this.clientKey[i] ^ this.round[i]
    }
    return true
  }
}

/**
 * The iteration count of AuthenticationSASLContinue, whose data is
 * server-first-message, exactly `r=`, `s=`, `i=` in that order, or -1, for
 * `PG_ERR_SCRAM`, when anything but its salt refuses the message.
 */
const pgScramIterations = (config: PgConfig, clientNonce: u8[], b: u8[], body: i32, end: i32): i32 => {
  if (body < 0 || end < 0 || end < body || end > toI32(b.length)) {
    return -1
  }
  // Each comma lies inside the body, the salt's after the nonce's, so every
  // position below is inside the body; the tests state that for the prover.
  const nonceEnd: i32 = pgFind(b, body, end, 44)
  if (nonceEnd < 0 || nonceEnd < body || nonceEnd >= end || body > toI32(b.length) - 2) {
    return -1
  }
  const saltStart: i32 = nonceEnd + 1
  const saltEnd: i32 = pgFind(b, saltStart, end, 44)
  if (
    saltEnd < 0 ||
    saltEnd < saltStart ||
    saltEnd >= end ||
    !pgBytesAre(b, body, 2, "r=") ||
    !pgBytesAre(b, saltStart, 2, "s=") ||
    end - saltEnd < 4 ||
    !pgBytesAre(b, saltEnd + 1, 2, "i=")
  ) {
    return -1
  }
  // The nonce extends ours with printable characters other than a comma.
  const ours: i32 = toI32(clientNonce.length)
  const nonceAt: i32 = body + 2
  const sent: string = String.fromBytes(clientNonce, 0, ours)
  if (ours < 0 || nonceEnd - nonceAt <= ours || !pgBytesAre(b, nonceAt, ours, sent)) {
    return -1
  }
  // Both lie before a comma inside the body, so they fit an `i32`.
  const nonceStart: i32 = toI32(toI64(nonceAt) + toI64(ours))
  const digitsStart: i32 = toI32(toI64(saltEnd) + toI64(3))
  if (nonceStart < 0) {
    return -1
  }
  for (let i: i32 = nonceStart; i < nonceEnd && i < toI32(b.length); i++) {
    const c: i32 = toI32(b[i])
    if (c < 33 || c > 126) {
      return -1
    }
  }
  if (digitsStart < 0) {
    return -1
  }
  let iterations: i32 = 0
  for (let i: i32 = digitsStart; i < end && i < toI32(b.length); i++) {
    const d: i32 = toI32(b[i]) - 48
    if (d < 0 || d > 9 || iterations > config.maxIterations) {
      return -1
    }
    // The digits are bounded by `PG_MAX_ITERATIONS` (written out so the prover sees it), so this fits.
    if (iterations < 0 || iterations > 214748363) {
      return -1
    }
    iterations = iterations * 10 + d
  }
  if (iterations < config.minIterations || iterations > config.maxIterations) {
    return -1
  }
  return iterations
}

/** The salt of a message `pgScramIterations` accepted, or `null` when it is empty or not base64. */
const pgScramSalt = (b: u8[], body: i32, end: i32): u8[] | null => {
  const nonceEnd: i32 = pgFind(b, body, end, 44)
  if (nonceEnd < 0 || nonceEnd >= end) {
    return null
  }
  const saltEnd: i32 = pgFind(b, nonceEnd + 1, end, 44)
  if (saltEnd < 0 || saltEnd >= end) {
    return null
  }
  const salt: u8[] | null = base64StdPadDecode(
    String.fromBytes(b, toI32(toI64(nonceEnd) + toI64(3)), saltEnd)
  )
  return salt === null || salt.length === 0 ? null : salt
}

/** client-final-message-without-proof for a message `pgScramIterations` accepted. */
const pgScramWithoutProof = (b: u8[], body: i32, end: i32): string =>
  `c=biws,${String.fromBytes(b, body, pgFind(b, body, end, 44))}`

/** AuthMessage for a message `pgScramIterations` accepted. */
const pgScramAuthMessage = (clientNonce: u8[], b: u8[], body: i32, end: i32): u8[] =>
  pgBytesOf(
    `${pgScramFirstBare(clientNonce)},${String.fromBytes(b, body, end)},${pgScramWithoutProof(b, body, end)}`
  )

/** SASLResponse: client-final-message with `proof`, whose base64 goes on the wire and so is no secret. */
const pgScramProofMessage = (proof: u8[], b: u8[], body: i32, end: i32): u8[] => {
  // Written over a filler of the same length, which ends the message.
  const out: u8[] = pgMessage(PG_FE_PASSWORD, `${pgScramWithoutProof(b, body, end)},p=${PG_PROOF_FILLER}`)
  base64StdPadEncodeInto(proof, 0, SHA256_SIZE, out, toI32(toI64(out.length) - toI64(PG_PROOF_FILLER.length)))
  return out
}

/**
 * The answer to AuthenticationSASLContinue, with the ServerSignature to
 * expect written into `signature`, or `null`, for `PG_ERR_SCRAM`, when the
 * message is refused; `signature` is then the caller's to wipe.
 */
const pgScramFinalMessage = (
  config: PgConfig,
  scratch: PgScramScratch,
  password: Secret<u8[]>,
  clientNonce: u8[],
  b: u8[],
  body: i32,
  end: i32,
  signature: u8[]
): u8[] | null => {
  const iterations: i32 = pgScramIterations(config, clientNonce, b, body, end)
  const salt: u8[] | null = iterations < 0 ? null : pgScramSalt(b, body, end)
  if (salt === null) {
    return null
  }
  const authMessage: u8[] = pgScramAuthMessage(clientNonce, b, body, end)
  const proof: u8[] = new Array<u8>(SHA256_SIZE)
  const answer: u8[] | null = scratch.prove(password, salt, iterations, authMessage, proof, signature)
    ? pgScramProofMessage(proof, b, body, end)
    : null
  wipe(proof)
  return answer
}

/** AuthenticationSASLFinal: exactly `v=` and the ServerSignature, compared with `expected` in constant time. */
const pgScramVerify = (b: u8[], body: i32, end: i32, expected: u8[]): i32 => {
  if (body < 0 || end < 0 || end - body < 2 || !pgBytesAre(b, body, 2, "v=")) {
    return PG_ERR_SCRAM
  }
  const signature: u8[] | null = base64StdPadDecode(String.fromBytes(b, toI32(toI64(body) + toI64(2)), end))
  if (signature === null || toI32(signature.length) !== SHA256_SIZE) {
    return PG_ERR_SCRAM
  }
  return timingSafeEqual(signature, expected) ? PG_ERR_NONE : PG_ERR_SERVER_SIGNATURE
}

/** Whether an error or a notice is fields, each a type byte and a string, then a 0 that ends the message. */
const pgFieldsFill = (b: u8[], body: i32, end: i32): boolean => {
  let p: i32 = body
  while (p >= 0 && p < end && p < toI32(b.length)) {
    if (toI32(b[p]) === 0) {
      return p + 1 === end
    }
    const valueEnd: i32 = pgFind(b, p + 1, end, 0)
    if (valueEnd < 0 || valueEnd >= end) {
      return false
    }
    p = valueEnd + 1
  }
  return false
}

/**
 * The startup and authentication of one connection, up to ReadyForQuery, for
 * a caller that wants the socket and not a `PgConnection`. Its fields are
 * numbers and the pool's lifecycle: the buffers, the password and the
 * ServerSignature stay the caller's locals, so the memory of a handshake is
 * given back when the caller returns. The signature is wiped here once it has been checked; on
 * every other way out, wiping it is the caller's to do.
 * @internal Used by `pgAsyncStartup` in std/net/postgres-async.ts.
 */
export class PgHandshake {
  private readonly lifecycle: Machine<PgState, PgEvent, PgEffect>
  private state: PgState
  private inStart: i32 = 0
  private inEnd: i32 = 0
  // Whether the server has proved it knows the password.
  private proven: boolean = false
  /** The least length of the input buffer the next message needs: grow it to this before reading more. */
  need: i32 = 0

  /** Panics on a config `PgConnection` would panic on. */
  constructor(config: PgConfig, lifecycle: Machine<PgState, PgEvent, PgEffect>) {
    pgCheckStartup(config)
    this.lifecycle = lifecycle
    this.state = lifecycle.initial
  }

  /** The bytes to send first. */
  start(config: PgConfig): u8[] {
    return pgStartupMessage(config)
  }

  /** Where in the input buffer the next byte read goes. */
  inputEnd(): i32 {
    return this.inEnd
  }

  /** Says `n` bytes were read at `inputEnd()`. */
  received(n: i32): void {
    const end: i64 = toI64(this.inEnd) + toI64(n)
    if (n > 0 && end <= toI64(PG_MAX_CAP) * toI64(2)) {
      this.inEnd = toI32(end)
    }
  }

  /** Whether the connection is authenticated and idle. */
  ready(): boolean {
    return this.state === PgState.Ready
  }

  /** Whether the server refused the connection or broke the protocol; final. */
  failed(): boolean {
    return this.state === PgState.Failed
  }

  private fail(): u8[] {
    this.state = pgFailed(this.lifecycle, this.state)
    return []
  }

  /**
   * Takes the messages in `input` up to one that needs an answer.
   * @param scratch The hashers of the SCRAM proof; it holds nothing between calls.
   * @param signature 32 bytes, which hold the ServerSignature between the
   *   proof and the server's answer to it.
   * @returns The answer to send before the next `step`. Empty when `ready()`,
   *   when `failed()`, or when `input` holds no whole message.
   */
  step(
    config: PgConfig,
    scratch: PgScramScratch,
    password: Secret<u8[]>,
    clientNonce: u8[],
    input: u8[],
    signature: u8[]
  ): u8[] {
    while (this.state !== PgState.Ready && this.state !== PgState.Failed) {
      const at: i32 = this.inStart
      const inEnd: i32 = this.inEnd
      // Both stay within the buffer; the test states that for the prover.
      if (at < 0 || inEnd < 0 || inEnd < at || inEnd > toI32(input.length)) {
        return this.fail()
      }
      const avail: i32 = inEnd - at
      let type: i32 = 0
      let length: i32 = 0
      if (avail >= 5 && at < toI32(input.length)) {
        const lengthAt: i32 = at + 1
        // The five bytes are in the buffer, so the test is never taken: it is the window `getI32BE` proves from.
        if (lengthAt > toI32(input.length) - 4) {
          return this.fail()
        }
        type = toI32(input[at])
        length = getI32BE(input, lengthAt)
        if (length < 4 || length > config.maxMessage) {
          return this.fail()
        }
      }
      if (avail < 5 || avail - 1 < length) {
        // A partial message: moved to the buffer's start, which `need` may ask to be longer.
        if (at > 0) {
          copyBytes(input, 0, input, at, avail)
        }
        this.inStart = 0
        this.inEnd = avail
        this.need = toI32(toI64(length) + toI64(1))
        return []
      }
      // The whole message is in `[at, inEnd)`, so its end fits an `i32`.
      const end: i32 = toI32(toI64(at) + toI64(1) + toI64(length))
      this.inStart = end
      const body: i32 = toI32(toI64(at) + toI64(5))
      if (type !== 82) {
        if (!this.take(type, input, body, end)) {
          return this.fail()
        }
        continue
      }
      // 'R': an authentication request.
      if (!pgAuthenticating(this.state) || pgSpan(body, end) < 4) {
        return this.fail()
      }
      if (body < 0 || body > toI32(input.length) - 4) {
        return this.fail()
      }
      const event: PgEvent = pgAuthEvent(getI32BE(input, body))
      const data: i32 = body + 4
      if (pgCheckAuth(this.lifecycle, this.state, event, !this.proven, pgSpan(data, end)) !== PG_ERR_NONE) {
        return this.fail()
      }
      const moved = this.lifecycle.step(this.state, event)
      if (!moved.ok) {
        return this.fail()
      }
      // The effect runs in the new state: one that fails calls `fail`, which every live state allows.
      this.state = this.lifecycle.next(moved.value)
      switch (this.lifecycle.effect(moved.value)) {
        case PgEffect.Authenticated:
          break
        case PgEffect.SendFirst:
          if (pgScramOffered(input, data, end) !== PG_ERR_NONE) {
            return this.fail()
          }
          return pgScramFirstMessage(clientNonce)
        case PgEffect.SendProof: {
          const answer: u8[] | null = pgScramFinalMessage(
            config,
            scratch,
            password,
            clientNonce,
            input,
            data,
            end,
            signature
          )
          if (answer === null) {
            return this.fail()
          }
          return answer
        }
        case PgEffect.VerifyServer:
          // The signature is wiped once it matched, so a second one has nothing to match.
          if (this.proven || pgScramVerify(input, data, end, signature) !== PG_ERR_NONE) {
            return this.fail()
          }
          wipe(signature)
          this.proven = true
          break
        default:
          return this.fail()
      }
    }
    return []
  }

  /** Any message but an authentication request; false when it fails the connection. */
  private take(type: i32, b: u8[], body: i32, end: i32): boolean {
    if (type === 78) {
      // 'N': a notice, dropped.
      return pgFieldsFill(b, body, end)
    }
    if (type === 83) {
      return pgCheckStatus(b, body, end) === PG_ERR_NONE
    }
    if (type === 65) {
      // 'A': a notification, for a LISTEN this client never sends.
      return true
    }
    if (this.state !== PgState.Starting) {
      return false
    }
    if (type === 75) {
      // 'K': BackendKeyData.
      return pgSpan(body, end) === 8
    }
    // 'Z': ReadyForQuery, outside a transaction. An error ('E') ends here too.
    if (
      type !== 90 ||
      pgSpan(body, end) !== 1 ||
      body < 0 ||
      body >= toI32(b.length) ||
      toI32(b[body]) !== 73
    ) {
      return false
    }
    const moved = this.lifecycle.step(this.state, PgEvent.Idle)
    if (!moved.ok) {
      return false
    }
    this.state = this.lifecycle.next(moved.value)
    return true
  }
}

/** Decoders for PostgreSQL's text format, in place; a bad input sets `failed`, which stays set. */
export class PgText {
  /** Whether a decode since the last `reset()` was given something it could not read. */
  failed: boolean = false

  /** Clears `failed`. */
  reset(): void {
    this.failed = false
  }

  /**
   * An `int2`, `int4` or `int8` column: an optional `-` and its digits, in
   * place. Leading zeros are allowed; a value outside `i64` is an overflow.
   * @param b The buffer the column lies in, usually `conn.inputBuffer()`.
   * @param start The column's first byte, as `colStart(c)` gives it.
   * @param length The column's length in bytes; NULL's -1 is refused.
   * @returns The value, or 0 with `failed` set for an empty or out-of-range
   *   window, a byte that is not a digit, or an overflow.
   */
  int(b: u8[], start: i32, length: i32): i64 {
    // Two `i32`s summed in `i64` cannot overflow; past the buffer is refused,
    // and the test on `end` states for the prover what the one on `last` proves.
    const last: i64 = toI64(start) + toI64(length)
    const end: i32 = toI32(last)
    if (
      length <= 0 ||
      start < 0 ||
      start >= toI32(b.length) ||
      last > toI64(b.length) ||
      end > toI32(b.length)
    ) {
      this.failed = true
      return 0
    }
    const negative: boolean = toI32(b[start]) === 45
    let i: i32 = start
    if (negative) {
      i++
    }
    if (i === end) {
      this.failed = true
      return 0
    }
    // A column of at most eighteen bytes holds at most eighteen digits, below
    // 10^18 and so inside i64 whatever they are, and is read without the
    // overflow test. It is read as two runs, each below 10^9, which is how the
    // prover sees that nothing here can wrap: `head` takes digits until it
    // passes 10^8, nine of them at least, so `tail` takes nine at most. The
    // range tests on `head`, `tail` and `scale` cannot fail; they state those
    // bounds.
    if (length <= 18) {
      let head: i64 = 0
      while (i < end && head < 100000000) {
        const d: i32 = toI32(b[i]) - 48
        if (d < 0 || d > 9 || head < 0) {
          this.failed = true
          return 0
        }
        head = head * 10 + toI64(d)
        i++
      }
      let tail: i64 = 0
      let scale: i64 = 1
      while (i < end) {
        const d: i32 = toI32(b[i]) - 48
        if (d < 0 || d > 9 || tail < 0 || tail >= 100000000 || scale < 1 || scale > 100000000) {
          this.failed = true
          return 0
        }
        tail = tail * 10 + toI64(d)
        scale = scale * 10
        i++
      }
      if (
        head < 0 ||
        head >= 1000000000 ||
        tail < 0 ||
        tail >= 1000000000 ||
        scale < 1 ||
        scale > 1000000000
      ) {
        this.failed = true
        return 0
      }
      const v: i64 = head * scale + tail
      return negative ? -v : v
    }
    // The magnitude is accumulated in `u64`, which wraps rather than checks,
    // and is held to 2^63 for a negative value and 2^63 - 1 otherwise, so
    // that the most negative i64 fits.
    const lastDigit: u64 = negative ? toU64(8) : toU64(7)
    // 2^63 divided by ten, spelled as its high and low nine digits.
    const maxTenth: u64 = toU64(922337203) * toU64(1000000000) + toU64(685477580)
    let acc: u64 = toU64(0)
    while (i < end) {
      const d: i32 = toI32(b[i]) - 48
      if (d < 0 || d > 9) {
        this.failed = true
        return 0
      }
      const digit: u64 = toU64(d)
      if (acc > maxTenth || (acc === maxTenth && digit > lastDigit)) {
        this.failed = true
        return 0
      }
      acc = acc * toU64(10) + digit
      i++
    }
    if (!negative) {
      return toI64(acc)
    }
    // 2^63 reads back as the most negative i64, which is already the answer.
    const magnitude: i64 = toI64(acc)
    return magnitude < 0 ? magnitude : -magnitude
  }

  /**
   * A `bool` column: `t` or `f`, in place.
   * @param b The buffer the column lies in.
   * @param start The column's first byte.
   * @param length The column's length in bytes; anything but 1 is refused.
   * @returns True for `t`, false for `f`; false with `failed` set otherwise.
   */
  bool(b: u8[], start: i32, length: i32): boolean {
    if (length === 1 && start >= 0 && start < toI32(b.length)) {
      const c: i32 = toI32(b[start])
      if (c === 116) {
        return true
      }
      if (c === 102) {
        return false
      }
    }
    this.failed = true
    return false
  }

  /**
   * A `timestamptz` column, as the connection's `DateStyle=ISO` and
   * `TimeZone=UTC` spell it (`2024-01-02 03:04:05.123456+00`), or a
   * `timestamp` column (the same without `+00`), written to `out[at, at + 24)`
   * as `2024-01-02T03:04:05.123Z`, the fraction cut to milliseconds. Answers
   * 24, or -1 and `failed` for anything else: a year outside 0001–9999, BC,
   * `infinity`, an offset other than `+00`. Nothing is allocated.
   * @param b The buffer the column lies in.
   * @param start The column's first byte.
   * @param length The column's length in bytes, at least 19.
   * @param out The buffer to write the 24 ISO 8601 bytes into; the caller owns it.
   * @param at Where in `out` the time starts; `out` needs 24 bytes from there.
   * @returns 24, the bytes written; -1 with `failed` set, and `out` untouched,
   *   for a column it does not read or no room in `out`.
   */
  timestamp(b: u8[], start: i32, length: i32, out: u8[], at: i32): i32 {
    // Two `i32`s summed in `i64` cannot overflow. The tests against
    // `length - 19` and `length - 24` are what the prover reads the fixed
    // part's and the output's reach from; the others refuse the rest.
    const last: i64 = toI64(start) + toI64(length)
    const end: i32 = toI32(last)
    if (
      start < 0 ||
      length < 19 ||
      start > toI32(b.length) - 19 ||
      last > toI64(b.length) ||
      end > toI32(b.length) ||
      at < 0 ||
      at > toI32(out.length) - 24
    ) {
      this.failed = true
      return -1
    }
    // The fixed part: YYYY-MM-DD HH:MM:SS. Its five separators are where they
    // belong and are not digits, so the other fourteen bytes are digits
    // exactly when the part holds five non-digits.
    let p: i32 = start + 19
    let others: i32 = 0
    for (let i: i32 = start; i < p && i < toI32(b.length); i++) {
      const c: i32 = toI32(b[i])
      if ((c < 48 || c > 57) && others < 19) {
        others++
      }
    }
    if (
      others !== 5 ||
      toI32(b[start + 4]) !== 45 ||
      toI32(b[start + 7]) !== 45 ||
      toI32(b[start + 10]) !== 32 ||
      toI32(b[start + 13]) !== 58 ||
      toI32(b[start + 16]) !== 58
    ) {
      this.failed = true
      return -1
    }
    // Three digits at most, so the `u32` (which wraps rather than checks)
    // stays below 1000.
    let millis: u32 = 0
    if (p < end && toI32(b[p]) === 46) {
      p++
      let digits: i32 = 0
      while (p < end && toI32(b[p]) >= 48 && toI32(b[p]) <= 57) {
        if (digits >= 6) {
          this.failed = true
          return -1
        }
        if (digits < 3) {
          millis = millis * 10 + toU32(b[p]) - 48
        }
        digits++
        p++
      }
      if (digits < 1) {
        this.failed = true
        return -1
      }
      while (digits < 3) {
        millis = millis * 10
        digits++
      }
    }
    if (
      p < toI32(b.length) - 2 &&
      p + 3 === end &&
      toI32(b[p]) === 43 &&
      toI32(b[p + 1]) === 48 &&
      toI32(b[p + 2]) === 48
    ) {
      p = end
    }
    // The year's four bytes are digits, so their OR is '0' exactly when the year is 0000.
    const year: i32 = toI32(b[start]) | toI32(b[start + 1]) | toI32(b[start + 2]) | toI32(b[start + 3])
    if (p !== end || year === 48) {
      this.failed = true
      return -1
    }
    copyBytes(out, at, b, start, 19)
    out[at + 10] = toU8(84)
    out[at + 19] = toU8(46)
    out[at + 20] = toU8(millis / 100 + 48)
    out[at + 21] = toU8(((millis / 10) % 10) + 48)
    out[at + 22] = toU8((millis % 10) + 48)
    out[at + 23] = toU8(90)
    return 24
  }
}

/**
 * `value`'s last `width` decimal digits into `out[at, at + width)`; the part
 * of the window outside `out` is not written, and every caller's is inside.
 */
const pgDigits = (out: u8[], at: i32, value: u32, width: i32): void => {
  // A `u32` wraps rather than checks; the digits are its remainders.
  let v: u32 = value
  // Two `i32`s summed in `i64` cannot overflow.
  let k: i32 = toI32(toI64(at) + toI64(width) - 1)
  while (k >= at && k >= 0 && k < toI32(out.length)) {
    out[k] = toU8((v % 10) + 48)
    v = v / 10
    k--
  }
}

/**
 * Decoders for PostgreSQL's binary format, in place, for the rows of a bind
 * that `bindStartBinary` opened; a bad input sets `failed`, which stays set.
 * A `text` or `varchar` column's bytes are the same in either format, so
 * `columnText`, `colStart` and `colLength` read it as they read a text one.
 */
export class PgBinary {
  /** Whether a decode since the last `reset()` was given something it could not read. */
  failed: boolean = false

  /** Clears `failed`. */
  reset(): void {
    this.failed = false
  }

  /**
   * An `int2`, `int4` or `int8` column, told apart by its length (2, 4 or 8
   * bytes, big-endian two's complement); 0 and `failed` for any other length,
   * NULL's -1 among them. A `timestamptz` or `timestamp` reads as an `int8`:
   * microseconds since 2000-01-01 00:00:00 UTC, which `iso` writes out.
   * @param b The buffer the column lies in, usually `conn.inputBuffer()`.
   * @param start The column's first byte, as `colStart(c)` gives it.
   * @param length The column's length in bytes: 2, 4 or 8.
   * @returns The value, sign-extended to 64 bits, or 0 with `failed` set.
   */
  int(b: u8[], start: i32, length: i32): i64 {
    // Each width's window is tested where it is read: the getter proves it
    // from that test.
    if (start >= 0) {
      if (length === 8 && start <= toI32(b.length) - 8) {
        return getI64BE(b, start)
      }
      if (length === 4 && start <= toI32(b.length) - 4) {
        return toI64(getI32BE(b, start))
      }
      if (length === 2 && start <= toI32(b.length) - 2) {
        const v: i32 = toI32(getU16BE(b, start))
        return toI64(v >= 32768 ? v - 65536 : v)
      }
    }
    this.failed = true
    return 0
  }

  /**
   * A `bool` column: one byte, 1 or 0.
   * @param b The buffer the column lies in.
   * @param start The column's first byte.
   * @param length The column's length in bytes; anything but 1 is refused.
   * @returns True for 1, false for 0; false with `failed` set otherwise.
   */
  bool(b: u8[], start: i32, length: i32): boolean {
    if (length === 1 && start >= 0 && start < toI32(b.length)) {
      const c: i32 = toI32(b[start])
      if (c === 1) {
        return true
      }
      if (c === 0) {
        return false
      }
    }
    this.failed = true
    return false
  }

  /**
   * A `float8` column: eight bytes, IEEE 754 big-endian. A `float4` (four
   * bytes) is refused.
   * @param b The buffer the column lies in.
   * @param start The column's first byte.
   * @param length The column's length in bytes; anything but 8 is refused.
   * @returns The value, NaN and the infinities included; 0 with `failed` set
   *   for a column that is not eight bytes inside `b`.
   */
  float(b: u8[], start: i32, length: i32): f64 {
    if (length !== 8 || start < 0 || start > toI32(b.length) - 8) {
      this.failed = true
      return 0
    }
    return getF64BE(b, start)
  }

  /**
   * A `timestamptz` or `timestamp` column, written to `out[at, at + 24)` as
   * `iso` writes it. Answers 24, or -1 and `failed` for a column that is not
   * eight bytes or a time `iso` refuses.
   * @param b The buffer the column lies in.
   * @param start The column's first byte.
   * @param length The column's length in bytes; anything but 8 is refused.
   * @param out The buffer to write the 24 ISO 8601 bytes into; the caller owns it.
   * @param at Where in `out` the time starts; `out` needs 24 bytes from there.
   * @returns 24, the bytes written, or -1 with `failed` set.
   */
  timestamp(b: u8[], start: i32, length: i32, out: u8[], at: i32): i32 {
    if (length !== 8 || start < 0 || start > toI32(b.length) - 8) {
      this.failed = true
      return -1
    }
    return this.iso(getI64BE(b, start), out, at)
  }

  /**
   * `micros`, microseconds since 2000-01-01 00:00:00 UTC, written to
   * `out[at, at + 24)` as `2024-01-02T03:04:05.123Z`: the microseconds cut,
   * not rounded, to milliseconds, as `PgText.timestamp` cuts the same time.
   * Answers 24, or -1 and `failed` with `out` untouched for a year outside
   * 0001–9999 (`infinity` and `-infinity` among them) or no room in `out`.
   * Nothing is allocated.
   * @param micros Microseconds since 2000-01-01 00:00:00 UTC; negative is before 2000.
   * @param out The buffer to write into; the caller owns it.
   * @param at Where in `out` the time starts; `out` needs 24 bytes from there.
   * @returns 24, the bytes written, or -1 with `failed` set.
   */
  iso(micros: i64, out: u8[], at: i32): i32 {
    if (at < 0 || at > toI32(out.length) - 24) {
      this.failed = true
      return -1
    }
    // Shifted by 730120 days, a whole number of them, so that every day
    // written, from 0001-01-01 (day -730119 counted from 2000-01-01) to
    // 9999-12-31 (day 2921939), is non-negative and plain division floors:
    // a time before 2000 keeps its day and is cut toward the past. `u64`
    // wraps rather than checks; a time more than 730120 days before 2000
    // wraps past 2^63 and is refused with every other day outside that span.
    const shifted: u64 = toU64(micros) + toU64(730120) * toU64(86400000) * toU64(1000)
    const ms: u64 = shifted / 1000
    const day0: u64 = ms / 86400000
    if (day0 < 1 || day0 > 3652059) {
      this.failed = true
      return -1
    }
    // The civil date of a day count: eras of 400 years (146097 days), each
    // year starting on 1 March so that a leap day is its last. The days from
    // 0000-03-01, where that year starts, to 2000-01-01, where PostgreSQL's
    // binary times count from, are 730425: 305 more than the shift.
    // Every value below is a small non-negative number, so `u32`, which wraps
    // rather than checks, computes it exactly.
    const z: u32 = toU32(day0) + 305
    const era: u32 = z / 146097
    const doe: u32 = z - era * 146097
    const yoe: u32 = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365
    const doy: u32 = doe - (365 * yoe + yoe / 4 - yoe / 100)
    const mp: u32 = (5 * doy + 2) / 153
    const day: u32 = doy - (153 * mp + 2) / 5 + 1
    const month: u32 = mp < 10 ? mp + 3 : mp - 9
    const year: u32 = yoe + era * 400 + (month <= 2 ? 1 : 0)
    const millis: u32 = toU32(ms % 86400000)
    pgDigits(out, at, year, 4)
    out[at + 4] = toU8(45)
    pgDigits(out, at + 5, month, 2)
    out[at + 7] = toU8(45)
    pgDigits(out, at + 8, day, 2)
    out[at + 10] = toU8(84)
    pgDigits(out, at + 11, millis / 3600000, 2)
    out[at + 13] = toU8(58)
    pgDigits(out, at + 14, (millis / 60000) % 60, 2)
    out[at + 16] = toU8(58)
    pgDigits(out, at + 17, (millis / 1000) % 60, 2)
    out[at + 19] = toU8(46)
    pgDigits(out, at + 20, millis % 1000, 3)
    out[at + 23] = toU8(90)
    return 24
  }
}

/**
 * A walk over a one-dimensional `int2[]`, `int4[]` or `int8[]` column in
 * PostgreSQL's binary array layout, in place: `begin` the column, then `next()`
 * until `PG_ARRAY_END` or `PG_ARRAY_BAD`, and `int()` decodes the current
 * element through `binary`. The header is `ndim`, `hasnull` and the element
 * OID, then for `ndim` 1 the dimension's length and lower bound (the bound is
 * read and not used); each element is a length word and its bytes, and a NULL
 * is a length of -1 with no bytes. `ndim` 0 is the empty array.
 *
 * Every refusal sets `binary.failed`: an `ndim` above 1, another element type,
 * an element whose length is not its type's size, a NULL when `hasnull` is 0, a
 * column cut short, or bytes after the last element. The walk allocates
 * nothing, and it reads nothing outside the column.
 */
export class PgBinaryArray {
  /** The number of elements the header gives: 0 for an empty array. */
  count: i32 = 0
  /** The element type's OID, 20, 21 or 23, once `begin` has read a header it accepts. */
  elementOid: i32 = 0
  /** The current element's first byte in the buffer. */
  private start: i32 = 0
  /** The current element's length: its type's size, or 0 for a NULL. */
  private length: i32 = 0
  private binary: PgBinary
  private b: u8[]
  private pos: i32 = 0
  private end: i32 = 0
  private size: i32 = 0
  private seen: i32 = 0
  private hasNull: boolean = false
  private bad: boolean = true

  /**
   * A walker with nothing begun; `next()` answers `PG_ARRAY_BAD` until `begin`.
   * @param binary The decoders `int()` reads through and whose `failed` every
   *   refusal sets; usually `conn.binary`.
   */
  constructor(binary: PgBinary) {
    this.binary = binary
    this.b = []
  }

  /**
   * Starts a walk over `b[start, start + length)`, reading its header; a
   * header this walker does not read is refused, which sets `binary.failed`
   * and makes `next()` answer `PG_ARRAY_BAD`. The walker keeps `b` and reads
   * it until the next `begin`, so the window must stay valid that long: for a
   * column, until the connection's next `next()`.
   * @param b The buffer the column lies in, usually `conn.inputBuffer()`.
   * @param start The column's first byte, as `colStart(c)` gives it.
   * @param length The column's length in bytes; NULL's -1 is refused.
   */
  begin(b: u8[], start: i32, length: i32): void {
    this.b = b
    this.count = 0
    this.elementOid = 0
    this.seen = 0
    this.start = 0
    this.length = 0
    // Two `i32`s summed in `i64` cannot overflow; the test on `end` and the
    // one against the header state for the prover what the one on `last` proves.
    const last: i64 = toI64(start) + toI64(length)
    const end: i32 = toI32(last)
    if (
      start < 0 ||
      length < PG_ARRAY_HEADER ||
      last > toI64(b.length) ||
      end > toI32(b.length) ||
      start > toI32(b.length) - 12
    ) {
      this.refuse()
      return
    }
    const ndim: i32 = getI32BE(b, start)
    // Read here rather than with `getI32BE`, whose call before would end what
    // the prover knows of `b`.
    const hasNull: i32 =
      (toI32(b[start + 4]) << 24) |
      (toI32(b[start + 5]) << 16) |
      (toI32(b[start + 6]) << 8) |
      toI32(b[start + 7])
    const oid: i32 =
      (toI32(b[start + 8]) << 24) |
      (toI32(b[start + 9]) << 16) |
      (toI32(b[start + 10]) << 8) |
      toI32(b[start + 11])
    this.size = 0
    if (oid === PG_OID_INT8) {
      this.size = 8
    } else if (oid === PG_OID_INT2) {
      this.size = 2
    } else if (oid === PG_OID_INT4) {
      this.size = 4
    }
    this.bad = (ndim !== 0 && ndim !== 1) || (hasNull !== 0 && hasNull !== 1) || this.size === 0
    if (ndim === 1 && !this.bad) {
      this.bad = length < PG_ARRAY_HEADER + PG_ARRAY_DIM
    }
    if (this.bad) {
      this.refuse()
      return
    }
    this.elementOid = oid
    this.hasNull = hasNull === 1
    const pos: i32 = start + PG_ARRAY_HEADER
    this.pos = pos
    this.end = end
    if (ndim === 1) {
      // The length test above keeps the dimension inside the column; this one
      // states that bound for the prover, where `getI32BE` reads it.
      if (pos < 0 || pos > toI32(b.length) - 8) {
        this.refuse()
        return
      }
      const dim: i32 = getI32BE(b, pos)
      if (dim < 0) {
        this.refuse()
        return
      }
      this.count = dim
      this.pos = pos + PG_ARRAY_DIM
    }
  }

  private refuse(): i32 {
    this.bad = true
    this.binary.failed = true
    return PG_ARRAY_BAD
  }

  /**
   * Steps to the next element, which `int()` then reads.
   * @returns `PG_ARRAY_ELEMENT`, `PG_ARRAY_NULL`, `PG_ARRAY_END` once all
   *   `count` elements have been read and the column ends there, or
   *   `PG_ARRAY_BAD` (with `binary.failed` set) for a layout it refuses; a
   *   refused walk answers `PG_ARRAY_BAD` from then on.
   */
  next(): i32 {
    if (this.bad) {
      return PG_ARRAY_BAD
    }
    const seen: i32 = this.seen
    const pos: i32 = this.pos
    const end: i32 = this.end
    if (seen < 0 || seen >= this.count) {
      if (seen >= 0 && pos === end) {
        return PG_ARRAY_END
      }
      return this.refuse()
    }
    // `begin` keeps `seen` and `pos` from going negative; summed in `i64`,
    // a length cannot overflow on its way to the test against `end`.
    const p: i64 = toI64(pos) + toI64(4)
    const b: u8[] = this.b
    // `end` lies in `b`, so the last test is never taken: it is the window
    // `getI32BE` proves from.
    if (pos < 0 || p > toI64(end) || pos > toI32(b.length) - 4) {
      return this.refuse()
    }
    const n: i32 = getI32BE(b, pos)
    const at: i32 = toI32(p)
    this.pos = at
    this.seen = seen + 1
    if (n === -1) {
      if (!this.hasNull) {
        return this.refuse()
      }
      this.start = at
      this.length = 0
      return PG_ARRAY_NULL
    }
    const q: i64 = toI64(at) + toI64(n)
    if (n !== this.size || q > toI64(end)) {
      return this.refuse()
    }
    this.start = at
    this.length = n
    this.pos = toI32(q)
    return PG_ARRAY_ELEMENT
  }

  /**
   * The current element as an integer, through `PgBinary.int`; a NULL, or a
   * walk that was refused, sets `binary.failed`.
   * @returns The element, sign-extended to 64 bits, or 0 when this call is
   *   refused, which sets `binary.failed`. The flag is sticky and shared, so
   *   an earlier refusal leaves it set without making this call answer 0.
   */
  int(): i64 {
    if (this.bad) {
      this.binary.failed = true
      return 0
    }
    return this.binary.int(this.b, this.start, this.length)
  }
}

/**
 * A walk over a one-dimensional `text[]` column in place: `begin` the
 * column, then `next()` until `PG_ARRAY_END` or `PG_ARRAY_BAD`. Each element
 * is the window `[start, start + length)` of the column's buffer; a quoted
 * element with a backslash escape in it has `escaped` set, and `copy` writes
 * its bytes unescaped. An unquoted `NULL`, in any case, is `PG_ARRAY_NULL`.
 * Dimension decorations (`[1:2]={...}`) and nested arrays are `PG_ARRAY_BAD`.
 */
export class PgArrayWalker {
  /** The current element's first byte in the buffer. */
  start: i32 = 0
  /** The current element's length, escapes included. */
  length: i32 = 0
  /** Whether the current element holds a backslash escape. */
  escaped: boolean = false
  private pos: i32 = 0
  private end: i32 = 0
  private first: boolean = true
  private bad: boolean = false
  private b: u8[]

  /** A walker with nothing begun; `next()` answers `PG_ARRAY_END` until `begin`. */
  constructor() {
    this.b = []
  }

  /**
   * Starts a walk over `b[start, start + length)`, which must be a `{...}`
   * literal; anything else makes `next()` answer `PG_ARRAY_BAD`. The walker
   * keeps `b` and reads it until the next `begin`, so for a column the walk
   * must end before the connection's next `next()`.
   * @param b The buffer the column lies in, usually `conn.inputBuffer()`.
   * @param start The column's first byte, as `colStart(c)` gives it.
   * @param length The column's length in bytes, braces included.
   */
  begin(b: u8[], start: i32, length: i32): void {
    this.b = b
    this.first = true
    this.pos = 0
    this.end = 0
    // Two `i32`s summed in `i64` cannot overflow; the tests on `end` state for
    // the prover what the ones on `start`, `length` and `last` prove.
    const last: i64 = toI64(start) + toI64(length)
    const end: i32 = toI32(last)
    if (
      start < 0 ||
      length < 2 ||
      last > toI64(b.length) ||
      end > toI32(b.length) ||
      end < 2 ||
      start >= toI32(b.length)
    ) {
      this.bad = true
      return
    }
    this.bad = toI32(b[start]) !== 123 || toI32(b[end - 1]) !== 125
    this.pos = start + 1
    this.end = end - 1
  }

  private refuse(): i32 {
    this.bad = true
    return PG_ARRAY_BAD
  }

  /**
   * Steps to the next element, setting `start`, `length` and `escaped`.
   * @returns `PG_ARRAY_ELEMENT`, `PG_ARRAY_NULL`, `PG_ARRAY_END` or
   *   `PG_ARRAY_BAD`; once `PG_ARRAY_BAD`, the walk answers it until the next
   *   `begin`.
   */
  next(): i32 {
    if (this.bad) {
      return PG_ARRAY_BAD
    }
    const b: u8[] = this.b
    const end: i32 = this.end
    let p: i32 = this.pos
    if (p < 0 || p > end || end > toI32(b.length)) {
      return this.refuse()
    }
    if (p >= end) {
      this.first = false
      return PG_ARRAY_END
    }
    if (this.first) {
      this.first = false
    } else {
      if (toI32(b[p]) !== 44) {
        return this.refuse()
      }
      p++
    }
    this.escaped = false
    if (p < end && toI32(b[p]) === 34) {
      p++
      const first: i32 = p
      while (p < end && toI32(b[p]) !== 34) {
        if (toI32(b[p]) === 92) {
          this.escaped = true
          p++
          // An escape needs a byte after it before the closing quote.
          if (p >= end) {
            return this.refuse()
          }
        }
        p++
      }
      if (p >= end) {
        return this.refuse()
      }
      this.start = first
      this.length = p - first
      p++
      this.pos = p
      if (p < end && toI32(b[p]) !== 44) {
        return this.refuse()
      }
      return PG_ARRAY_ELEMENT
    }
    const first: i32 = p
    while (p < end && toI32(b[p]) !== 44) {
      const c: i32 = toI32(b[p])
      if (c === 123 || c === 125 || c === 34 || c === 92 || c === 32) {
        return this.refuse()
      }
      p++
    }
    this.start = first
    this.length = p - first
    this.pos = p
    if (p === first) {
      return this.refuse()
    }
    // The scan stopped at or before `end`, inside the buffer; the test on `p`
    // states that bound for the prover.
    if (this.length === 4 && p >= 4 && p <= toI32(b.length)) {
      const n: i32 = toI32(b[p - 4]) | 32
      const u: i32 = toI32(b[p - 3]) | 32
      const l1: i32 = toI32(b[p - 2]) | 32
      const l2: i32 = toI32(b[p - 1]) | 32
      if (n === 110 && u === 117 && l1 === 108 && l2 === 108) {
        return PG_ARRAY_NULL
      }
    }
    return PG_ARRAY_ELEMENT
  }

  /**
   * Writes the current element, unescaped (each backslash dropped and the
   * byte after it kept), to `out[at, ...)`. Nothing is allocated.
   * @param out The buffer to write into; the caller owns it.
   * @param at Where in `out` the element starts.
   * @returns The bytes written, at most `length`; -1 when it does not fit,
   *   in which case `out` may hold part of it.
   */
  copy(out: u8[], at: i32): i32 {
    const b: u8[] = this.b
    let p: i32 = this.start
    const last: i64 = toI64(p) + toI64(this.length)
    const end: i32 = toI32(last)
    if (p < 0 || at < 0 || last > toI64(b.length) || end > toI32(b.length)) {
      return -1
    }
    let k: i32 = at
    while (p < end) {
      if (toI32(b[p]) === 92) {
        p++
      }
      if (p >= end || k >= toI32(out.length)) {
        return -1
      }
      out[k] = b[p]
      k++
      p++
    }
    return k - at
  }
}

/**
 * One connection to a PostgreSQL server, sans IO: the program moves bytes
 * between the socket and the two buffers, and `next()` says what they meant.
 */
export class PgConnection {
  /** Why the connection failed, `PG_ERR_NONE` while it has not. */
  failure: i32 = 0
  /** The columns of the current row, or of the statement just described. */
  columns: i32 = 0
  /** The transaction status the last `PG_GROUP_DONE` reported: `I` idle, `T` in a transaction, `E` in a failed one (as a byte). */
  txStatus: i32 = 0
  /** The number of groups sent and not yet answered. */
  inFlight: i32 = 0
  /** The server's process id, from BackendKeyData. */
  backendPid: i32 = 0
  /** The number of notices received, stopping at 2^31 - 1. */
  notices: i32 = 0
  /** The server's `server_version` parameter. */
  serverVersion: string = ""
  /** The last ErrorResponse, kept until the next. */
  lastError: PgError | null = null
  /** The last NoticeResponse, kept until the next. */
  lastNotice: PgError | null = null
  /** The decoders `int`, `bool` and `isNull` use; `text.failed` says whether one was given a column it could not read. */
  readonly text: PgText
  /** The decoders `binaryInt`, `binaryBool` and `binaryFloat` use, for a bind `bindStartBinary` opened; `binary.failed` as `text.failed`. */
  readonly binary: PgBinary

  private readonly config: PgConfig
  private readonly password: PgPassword
  private input: u8[]
  private inStart: i32 = 0
  private inEnd: i32 = 0
  private out: u8[]
  private outStart: i32 = 0
  private outEnd: i32 = 0
  private colStarts: i32[]
  private colLengths: i32[]
  private colTypes: i32[]
  private tagStart: i32 = 0
  private tagLength: i32 = 0
  private errorInGroup: boolean = false
  private groupOpen: boolean = false
  /** Whether a statement in the group `PG_GROUP_DONE` just finished failed. */
  groupFailed: boolean = false
  // Whether the open bind opened its group, which `bindCancel` closes again.
  private bindOpened: boolean = false
  // Whether the open bind asks for its result columns in binary.
  private bindBinary: boolean = false
  private bindAt: i32 = -1
  private paramCountAt: i32 = 0
  private paramCount: i32 = 0
  // What the open bind's end owes beyond `PG_TAIL`: its binary result format
  // code, and once it holds a binary parameter, a format code per parameter.
  private bindOwed: i32 = 0
  // The open bind's binary parameters, by index; `bindEnd` back-patches their format codes.
  private binaryParams: i32[]
  private binaryParamCount: i32 = 0
  // The open array parameter's length word, -1 when none is open, and its elements so far.
  private arrayAt: i32 = -1
  private arrayCount: i32 = 0
  // The open array's element OID when it is binary (`binaryArrayStart`), 0 when it is a text literal.
  private arrayOid: i32 = 0
  // Whether the open binary array holds a NULL element.
  private arrayNulls: boolean = false
  private state: PgState
  private readonly lifecycle: Machine<PgState, PgEvent, PgEffect>
  private clientNonce: u8[] = []
  private serverSignature: u8[]

  /**
   * A connection that has queued its startup message. `password` is copied,
   * so the caller may wipe its own; `nonce` must be at least 18 bytes from a
   * cryptographic random source (`crypto.getRandomValues`), and is fixed only
   * in a test. Panics on a `PgConfig` that is a mistake (no user, a cap out
   * of range, a NUL in a startup parameter), on one whose `tls` asks for TLS,
   * which only `PgCarrier` speaks, so a connection driven by hand never runs
   * in the clear when TLS was asked for, or on a nonce shorter than 18 bytes.
   * @param config The caps and startup parameters; kept, and read for the
   *   connection's life, so do not change it afterwards.
   * @param password The role's password as UTF-8 bytes, without SASLprep;
   *   copied into a holder the connection wipes once the SCRAM proof is
   *   computed, or when it fails or is disposed. It may be empty for `trust`.
   * @param nonce The client nonce: its first 18 bytes are used, base64-encoded.
   * @param lifecycle The value of `pgLifecycle()`, which every connection of a
   *   program can share. A machine built from other rules is not refused, and
   *   its rules then decide the order, which can skip the check of the
   *   server's signature, start the connection ready or leave it open after a
   *   failure: pass no other.
   */
  constructor(
    config: PgConfig,
    password: Secret<u8[]>,
    nonce: u8[],
    lifecycle: Machine<PgState, PgEvent, PgEffect>
  ) {
    if (toI32(nonce.length) < PG_NONCE_BYTES) {
      panic("nish/net/postgres: the SCRAM nonce needs at least 18 random bytes")
    }
    pgCheckStartup(config)
    this.config = config
    this.lifecycle = lifecycle
    this.state = lifecycle.initial
    this.text = new PgText()
    this.binary = new PgBinary()
    this.password = new PgPassword(password)
    const inputSize: i32 = config.inputSize < 64 ? 64 : config.inputSize
    this.input = new Array<u8>(inputSize)
    this.out = new Array<u8>(1024)
    this.colStarts = new Array<i32>(16)
    this.colLengths = new Array<i32>(16)
    this.colTypes = new Array<i32>(16)
    this.binaryParams = []
    this.serverSignature = []
    const head: u8[] = []
    for (let i: i32 = 0; i < PG_NONCE_BYTES && i < toI32(nonce.length); i++) {
      head.push(nonce[i])
    }
    this.clientNonce = pgBytesOf(base64StdPadEncode(head))

    this.putBytes(pgStartupMessage(config))
  }

  // --- Buffers -----------------------------------------------------------------

  /**
   * The input buffer: read from the socket into it at `inputEnd()`. The
   * connection owns it, and `next()` may replace it with a larger one, so
   * fetch it again after every `next()`.
   * @returns The buffer itself, not a copy.
   */
  inputBuffer(): u8[] {
    return this.input
  }

  /**
   * Where the next byte read goes.
   * @returns An index into `inputBuffer()`.
   */
  inputEnd(): i32 {
    return this.inEnd
  }

  /**
   * How many bytes may be read into the input buffer now.
   * @returns The bytes free from `inputEnd()` to the buffer's end; 0 when it
   *   is full, which `next()` mends by compacting or growing it.
   */
  inputRoom(): i32 {
    const end: i32 = this.inEnd
    // `inEnd` stays inside the buffer; the test states that bound for the prover.
    if (end < 0 || end > toI32(this.input.length)) {
      return 0
    }
    return toI32(this.input.length) - end
  }

  /**
   * Records that `n` bytes were read into the input buffer at `inputEnd()`.
   * Panics on a negative `n` or one past `inputRoom()`.
   * @param n The bytes the read wrote, from 0 to `inputRoom()`.
   */
  received(n: i32): void {
    // Summed in `i64`, the end cannot overflow on its way to the test.
    const last: i64 = toI64(this.inEnd) + toI64(n)
    if (n < 0 || n > this.inputRoom() || last > toI64(this.input.length)) {
      panic("nish/net/postgres: received more than inputRoom()")
    }
    this.inEnd = toI32(last)
  }

  /**
   * Copies what fits of `src[start, start + length)` into the input buffer at
   * `inputEnd()`, for a program whose bytes arrive in a buffer of its own.
   * Panics on a window outside `src`.
   * @param src The bytes to take; the caller keeps them.
   * @param start The window's first byte in `src`.
   * @param length The window's length in bytes.
   * @returns The bytes copied, at most `inputRoom()`; the rest are the
   *   caller's to give again after `next()`.
   */
  receive(src: u8[], start: i32, length: i32): i32 {
    if (start < 0 || length < 0 || toI64(start) + toI64(length) > toI64(src.length)) {
      panic("nish/net/postgres: receive() outside its source")
    }
    const room: i32 = this.inputRoom()
    const n: i32 = length < room ? length : room
    copyBytes(this.input, this.inEnd, src, start, n)
    // `inputRoom` keeps the end inside the buffer, so the sum fits an `i32`.
    this.inEnd = toI32(toI64(this.inEnd) + toI64(n))
    return n
  }

  /**
   * The output buffer: write `[outputStart(), outputEnd())` to the socket.
   * The connection owns it, and a builder call or `sent` may grow or compact
   * it, so fetch it again after each.
   * @returns The buffer itself, not a copy.
   */
  outputBuffer(): u8[] {
    return this.out
  }

  /**
   * The first byte not yet sent.
   * @returns An index into `outputBuffer()`.
   */
  outputStart(): i32 {
    return this.outStart
  }

  /**
   * One past the last byte that may be sent: a Bind still open is held back
   * until `bindEnd()` has written its lengths.
   * @returns An index into `outputBuffer()`; equal to `outputStart()` when
   *   there is nothing to send.
   */
  outputEnd(): i32 {
    return this.bindAt >= 0 ? this.bindAt : this.outEnd
  }

  /**
   * Records that `n` bytes from `outputStart()` were written to the socket.
   * Panics on a negative `n` or one past `outputEnd() - outputStart()`.
   * @param n The bytes the write took.
   */
  sent(n: i32): void {
    // Summed in `i64`, the start cannot overflow on its way to the test.
    const last: i64 = toI64(this.outStart) + toI64(n)
    if (n < 0 || last > toI64(this.outputEnd())) {
      panic("nish/net/postgres: sent more than was queued")
    }
    this.outStart = toI32(last)
    if (this.outStart === this.outEnd) {
      this.outStart = 0
      this.outEnd = 0
    } else if (this.outStart >= toI32(this.out.length) / 2) {
      this.compactOutput()
    }
  }

  /**
   * Reports the end of the stream (a read of 0 bytes, or a socket error):
   * unless it already has, the connection fails with `PG_ERR_CLOSED`, which
   * wipes the password. Input already received and not yet read is dropped.
   * @returns `PG_FAILED`, as every later `next()` does.
   */
  closed(): i32 {
    if (this.state !== PgState.Failed) {
      return this.fail(PG_ERR_CLOSED)
    }
    return PG_FAILED
  }

  /**
   * Reports that TLS under the connection failed, or the server refused it:
   * unless it already has, the connection fails with `PG_ERR_TLS`, which
   * wipes the password.
   * @returns `PG_FAILED`, as every later `next()` does.
   */
  tlsFailed(): i32 {
    if (this.state !== PgState.Failed) {
      return this.fail(PG_ERR_TLS)
    }
    return PG_FAILED
  }

  /**
   * Whether every byte of the connection's copy of the password is zero: true
   * once the proof is computed, the connection has failed or `dispose()` has
   * run (and for an empty password). It reads the copy itself, so a test can
   * see the wipe happen; a program has no use for it.
   * @returns True when the copy holds only zero bytes.
   */
  passwordWiped(): boolean {
    return this.password.wiped()
  }

  /**
   * Wipes the password if the connection still holds it. A program that drops
   * a connection before it is ready calls this. It does not close anything or
   * queue a Terminate: that is `terminate()`, and the socket is the program's.
   */
  dispose(): void {
    if (!this.password.gone) {
      this.password.wipe()
    }
  }

  // --- Reading -----------------------------------------------------------------

  /**
   * Reads input until it has an event to answer. Each call may move the
   * unread input to the start of the buffer or replace the buffer, which ends
   * the windows the last event gave (`colStart`, the tag) and calls for a
   * fresh `inputBuffer()`.
   * @returns `PG_NEED_MORE` when it needs more input; `PG_READY`, `PG_ROW`,
   *   `PG_COMPLETE`, `PG_ERROR`, `PG_GROUP_DONE`, `PG_NOTICE` or
   *   `PG_DESCRIBED` (the module header says what each means); or `PG_FAILED`,
   *   final, with `failure` saying why.
   */
  next(): i32 {
    while (true) {
      if (this.state === PgState.Failed) {
        return PG_FAILED
      }
      const at: i32 = this.inStart
      const inEnd: i32 = this.inEnd
      const b: u8[] = this.input
      // inStart and inEnd stay within the buffer, so these tests never fail;
      // they prove the subtraction and the indices.
      if (at < 0 || inEnd < 0 || inEnd < at || inEnd > toI32(b.length)) {
        return this.fail(PG_ERR_FRAME)
      }
      const avail: i32 = inEnd - at
      if (avail < 5) {
        this.compact()
        return PG_NEED_MORE
      }
      if (at > toI32(b.length) - 5) {
        return this.fail(PG_ERR_FRAME)
      }
      const type: i32 = toI32(b[at])
      // getI32BE written out, as in readRow: this runs once per message.
      const length: i32 =
        (toI32(b[at + 1]) << 24) | (toI32(b[at + 2]) << 16) | (toI32(b[at + 3]) << 8) | toI32(b[at + 4])
      if (length < 4) {
        return this.fail(PG_ERR_FRAME)
      }
      if (length > this.config.maxMessage) {
        return this.fail(PG_ERR_TOO_BIG)
      }
      if (avail - 1 < length) {
        this.compact()
        const size: i32 = toI32(this.input.length)
        if (size <= length) {
          // Doubled, up to one message of maxMessage, so that a run of growing
          // messages copies each byte a bounded number of times. Reckoned in
          // `i64`, where no `i32` doubled or plus one overflows.
          const cap: i64 = toI64(this.config.maxMessage) + toI64(1)
          const want: i64 = toI64(length) + toI64(1)
          const doubled: i64 = toI64(size) * toI64(2) < cap ? toI64(size) * toI64(2) : cap
          const grown: u8[] = new Array<u8>(toI32(doubled > want ? doubled : want))
          grown.set(this.input, 0)
          this.input = grown
        }
        return PG_NEED_MORE
      }
      // The whole message is in `[at, inEnd)`, so its end fits an `i32`.
      const end: i32 = toI32(toI64(at) + toI64(1) + toI64(length))
      this.inStart = end
      const event: i32 = this.dispatch(type, at + 5, end)
      if (event !== PG_NEED_MORE) {
        return event
      }
    }
  }

  /** Moves the unread input, at most one partial message, to the start of the buffer. */
  private compact(): void {
    const start: i32 = this.inStart
    const end: i32 = this.inEnd
    // `inEnd` never falls below `inStart`; the test states that for the prover.
    if (start <= 0 || end < 0 || end < start) {
      return
    }
    const n: i32 = end - start
    copyBytes(this.input, 0, this.input, start, n)
    this.inStart = 0
    this.inEnd = n
  }

  /** Fails the connection: the password is wiped and every later `next()` answers `PG_FAILED`. */
  private fail(code: i32): i32 {
    this.state = pgFailed(this.lifecycle, this.state)
    this.failure = code
    this.dispose()
    wipe(this.serverSignature)
    this.serverSignature = []
    return PG_FAILED
  }

  /** One message, `[body, end)` its contents; answers its event, or `PG_NEED_MORE` when it has none. */
  private dispatch(type: i32, body: i32, end: i32): i32 {
    const state: PgState = this.state
    const b: u8[] = this.input
    // `next` hands over a message inside the buffer; the test states that bound for the prover.
    if (body < 0 || end < 0 || end < body || end > toI32(b.length)) {
      return this.fail(PG_ERR_FRAME)
    }
    const size: i32 = end - body
    if (type === 82) {
      // 'R': an authentication request.
      if (!pgAuthenticating(state) || size < 4) {
        return this.fail(size < 4 ? PG_ERR_FRAME : PG_ERR_UNEXPECTED)
      }
      if (body > toI32(b.length) - 4) {
        return this.fail(PG_ERR_FRAME)
      }
      return this.authenticate(getI32BE(b, body), body + 4, end)
    }
    if (type === 69 || type === 78) {
      // 'E' and 'N': an error or a notice.
      const error: PgError | null = this.readError(body, end)
      if (error === null) {
        return this.fail(PG_ERR_FRAME)
      }
      if (type === 78) {
        const notices: i32 = this.notices
        if (notices >= 0 && notices < 2147483647) {
          this.notices = notices + 1
        }
        this.lastNotice = error
        return PG_NOTICE
      }
      this.lastError = error
      if (
        !this.lifecycle.can(state, PgEvent.StatementError) ||
        error.severity === "FATAL" ||
        error.severity === "PANIC"
      ) {
        return this.fail(PG_ERR_SERVER)
      }
      if (this.inFlight === 0) {
        return this.fail(PG_ERR_UNEXPECTED)
      }
      this.errorInGroup = true
      return PG_ERROR
    }
    if (type === 83) {
      // 'S': ParameterStatus, name and value.
      const refused: i32 = pgCheckStatus(b, body, end)
      if (refused !== PG_ERR_NONE) {
        return this.fail(refused)
      }
      // The check found both NULs, so the name ends before `end`; the test states that for the prover.
      const nameEnd: i32 = pgFind(b, body, end, 0)
      if (nameEnd >= body && nameEnd < end - 1 && pgBytesAre(b, body, nameEnd - body, "server_version")) {
        this.serverVersion = String.fromBytes(b, nameEnd + 1, end - 1)
      }
      return PG_NEED_MORE
    }
    if (type === 65) {
      // 'A': a notification, for a LISTEN this client never sends.
      return PG_NEED_MORE
    }
    if (type === 75) {
      // 'K': BackendKeyData, the process id and the cancel key.
      if (state !== PgState.Starting || size !== 8 || body < 0 || body > toI32(b.length) - 4) {
        return this.fail(state !== PgState.Starting ? PG_ERR_UNEXPECTED : PG_ERR_FRAME)
      }
      this.backendPid = getI32BE(b, body)
      return PG_NEED_MORE
    }
    if (type === 90) {
      // 'Z': ReadyForQuery, and the transaction status. Tested here, not before every message, for
      // speed: 'K' and the messages after this one name the state they need themselves.
      if (pgAuthenticating(state)) {
        return this.fail(PG_ERR_UNEXPECTED)
      }
      if (size !== 1 || body >= toI32(b.length)) {
        return this.fail(PG_ERR_FRAME)
      }
      const status: i32 = toI32(b[body])
      if (status !== 73 && status !== 84 && status !== 69) {
        return this.fail(PG_ERR_FRAME)
      }
      this.txStatus = status
      if (state === PgState.Starting) {
        const moved = this.lifecycle.step(state, PgEvent.Idle)
        if (!moved.ok) {
          return this.fail(PG_ERR_UNEXPECTED)
        }
        this.state = this.lifecycle.next(moved.value)
        return PG_READY
      }
      const inFlight: i32 = this.inFlight
      if (inFlight <= 0 || (inFlight === 1 && this.groupOpen)) {
        return this.fail(PG_ERR_UNEXPECTED)
      }
      this.inFlight = inFlight - 1
      this.groupFailed = this.errorInGroup
      this.errorInGroup = false
      return PG_GROUP_DONE
    }
    if (state !== PgState.Ready || this.inFlight === 0) {
      return this.fail(PG_ERR_UNEXPECTED)
    }
    if (type === 68) {
      return this.readRow(body, end)
    }
    if (type === 67) {
      // 'C': CommandComplete, the tag.
      if (size < 1 || pgFind(b, body, end, 0) !== end - 1) {
        return this.fail(PG_ERR_FRAME)
      }
      this.tagStart = body
      this.tagLength = size - 1
      return PG_COMPLETE
    }
    if (type === 73) {
      // 'I': EmptyQueryResponse, an empty statement's completion.
      if (end !== body) {
        return this.fail(PG_ERR_FRAME)
      }
      this.tagStart = body
      this.tagLength = 0
      return PG_COMPLETE
    }
    if (type === 49 || type === 50 || type === 51) {
      // '1', '2', '3': ParseComplete, BindComplete, CloseComplete.
      return end === body ? PG_NEED_MORE : this.fail(PG_ERR_FRAME)
    }
    if (type === 116) {
      // 't': ParameterDescription.
      if (size < 2 || body < 0 || body > toI32(b.length) - 2 || size !== toI32(getU16BE(b, body)) * 4 + 2) {
        return this.fail(PG_ERR_FRAME)
      }
      return PG_NEED_MORE
    }
    if (type === 84) {
      return this.readDescription(body, end)
    }
    if (type === 110) {
      // 'n': NoData, a statement that returns no rows.
      if (end !== body) {
        return this.fail(PG_ERR_FRAME)
      }
      this.columns = 0
      return PG_DESCRIBED
    }
    return this.fail(PG_ERR_UNEXPECTED)
  }

  /** Makes the column arrays hold at least `n`. */
  private reserveColumns(n: i32): void {
    const have: i32 = toI32(this.colStarts.length)
    // A row or description holds at most `maxColumns`, 65535, so the arrays
    // stay under it too; the test states that for the prover.
    if (n <= have || have > 65535) {
      return
    }
    const size: i32 = n < have * 2 ? have * 2 : n
    const starts: i32[] = new Array<i32>(size)
    const lengths: i32[] = new Array<i32>(size)
    const types: i32[] = new Array<i32>(size)
    starts.set(this.colStarts, 0)
    lengths.set(this.colLengths, 0)
    types.set(this.colTypes, 0)
    this.colStarts = starts
    this.colLengths = lengths
    this.colTypes = types
  }

  /** 'D': DataRow, each column's length (-1 for NULL) and bytes, which must fill the message exactly. */
  private readRow(body: i32, end: i32): i32 {
    const b: u8[] = this.input
    // dispatch hands over a frame inside the buffer; the test states that bound for the prover.
    if (body < 0 || end < 0 || end < body || end > toI32(b.length) || body > toI32(b.length) - 2) {
      return this.fail(PG_ERR_FRAME)
    }
    if (end - body < 2) {
      return this.fail(PG_ERR_FRAME)
    }
    const n: i32 = toI32(getU16BE(b, body))
    let p: i32 = body + 2
    if (n > this.config.maxColumns) {
      return this.fail(PG_ERR_TOO_BIG)
    }
    this.reserveColumns(n)
    const starts: i32[] = this.colStarts
    const lengths: i32[] = this.colLengths
    // reserveColumns made both arrays hold n; the length tests prove the indices.
    for (let c: i32 = 0; c < n && c < toI32(starts.length) && c < toI32(lengths.length); c++) {
      // The buffer tests never fail on a frame next() cut from it; they prove the indices.
      if (p < 0 || end < p || end - p < 4 || p > toI32(b.length) - 4) {
        return this.fail(PG_ERR_FRAME)
      }
      // getI32BE written out: a call per column was a fifth of the row's cost.
      const length: i32 =
        (toI32(b[p]) << 24) | (toI32(b[p + 1]) << 16) | (toI32(b[p + 2]) << 8) | toI32(b[p + 3])
      p = p + 4
      if (length < -1 || length > end - p) {
        return this.fail(PG_ERR_FRAME)
      }
      starts[c] = p
      lengths[c] = length
      if (length > 0) {
        // The value ends inside the frame, so the sum fits an `i32`.
        p = toI32(toI64(p) + toI64(length))
      }
    }
    if (p !== end) {
      return this.fail(PG_ERR_FRAME)
    }
    this.columns = n
    return PG_ROW
  }

  /** 'T': RowDescription; each field is a name and 18 bytes, the type's OID 6 bytes into them. */
  private readDescription(body: i32, end: i32): i32 {
    const b: u8[] = this.input
    // dispatch hands over a frame inside the buffer; the test states that bound for the prover.
    if (body < 0 || end < 0 || end < body || end > toI32(b.length) || body > toI32(b.length) - 2) {
      return this.fail(PG_ERR_FRAME)
    }
    if (end - body < 2) {
      return this.fail(PG_ERR_FRAME)
    }
    const n: i32 = toI32(getU16BE(b, body))
    let p: i32 = body + 2
    if (n > this.config.maxColumns) {
      return this.fail(PG_ERR_TOO_BIG)
    }
    this.reserveColumns(n)
    const types: i32[] = this.colTypes
    // reserveColumns made the array hold n; the length test proves the index.
    for (let c: i32 = 0; c < n && c < toI32(types.length); c++) {
      const nameEnd: i32 = pgFind(b, p, end, 0)
      // pgFind answers at or past `p`, so `nameEnd` is not negative; the test states that for the prover.
      if (nameEnd < 0 || end < 0 || end - nameEnd < 19 || nameEnd > toI32(b.length) - 19) {
        return this.fail(PG_ERR_FRAME)
      }
      // Never taken after the test above; it states the type's window for the prover.
      const typeAt: i32 = nameEnd + 7
      if (typeAt > toI32(b.length) - 4) {
        return this.fail(PG_ERR_FRAME)
      }
      types[c] = getI32BE(b, typeAt)
      p = nameEnd + 19
    }
    if (p !== end) {
      return this.fail(PG_ERR_FRAME)
    }
    this.columns = n
    return PG_DESCRIBED
  }

  /** 'E' and 'N': the fields, each a type byte and a string, then a 0; `null` when they do not fill the message exactly. */
  private readError(body: i32, end: i32): PgError | null {
    const b: u8[] = this.input
    if (body < 0 || end < 0 || end > toI32(b.length)) {
      return null
    }
    let severity: string = ""
    let localised: string = ""
    let code: string = ""
    let message: string = ""
    let detail: string = ""
    let hint: string = ""
    let constraint: string = ""
    let position: string = ""
    let p: i32 = body
    while (true) {
      if (p < 0 || p >= end || p >= toI32(b.length)) {
        return null
      }
      const field: i32 = toI32(b[p])
      if (field === 0) {
        if (p !== end - 1) {
          return null
        }
        break
      }
      const valueEnd: i32 = pgFind(b, p + 1, end, 0)
      if (valueEnd < 0 || valueEnd >= end) {
        return null
      }
      const value: string = String.fromBytes(b, p + 1, valueEnd)
      if (field === 86) {
        severity = value
      } else if (field === 83) {
        localised = value
      } else if (field === 67) {
        code = value
      } else if (field === 77) {
        message = value
      } else if (field === 68) {
        detail = value
      } else if (field === 72) {
        hint = value
      } else if (field === 110) {
        constraint = value
      } else if (field === 80) {
        position = value
      }
      p = valueEnd + 1
    }
    return new PgError(
      severity.length > 0 ? severity : localised,
      code,
      message,
      detail,
      hint,
      constraint,
      position
    )
  }

  // --- Authentication ----------------------------------------------------------

  /** 'R': the authentication request `code`, its data at `[body, end)`. */
  private authenticate(code: i32, body: i32, end: i32): i32 {
    const lifecycle: Machine<PgState, PgEvent, PgEffect> = this.lifecycle
    const state: PgState = this.state
    const event: PgEvent = pgAuthEvent(code)
    const refused: i32 = pgCheckAuth(
      lifecycle,
      state,
      event,
      this.serverSignature.length > 0,
      pgSpan(body, end)
    )
    if (refused !== PG_ERR_NONE) {
      return this.fail(refused)
    }
    const moved = lifecycle.step(state, event)
    if (!moved.ok) {
      return this.fail(PG_ERR_UNEXPECTED)
    }
    // The effect runs in the new state: one that fails calls `fail`, which every live state allows.
    this.state = lifecycle.next(moved.value)
    switch (lifecycle.effect(moved.value)) {
      case PgEffect.Authenticated:
        this.dispose()
        return PG_NEED_MORE
      case PgEffect.SendFirst:
        return this.scramStart(body, end)
      case PgEffect.SendProof:
        return this.scramContinue(body, end)
      case PgEffect.VerifyServer:
        return this.scramFinal(body, end)
      default:
        return this.fail(PG_ERR_UNEXPECTED)
    }
  }

  /** AuthenticationSASL: answers with SASLInitialResponse when SCRAM-SHA-256 is offered. */
  private scramStart(body: i32, end: i32): i32 {
    const refused: i32 = pgScramOffered(this.input, body, end)
    if (refused !== PG_ERR_NONE) {
      return this.fail(refused)
    }
    this.putBytes(pgScramFirstMessage(this.clientNonce))
    return PG_NEED_MORE
  }

  /** AuthenticationSASLContinue: answers with client-final-message, and wipes the password. */
  private scramContinue(body: i32, end: i32): i32 {
    const b: u8[] = this.input
    const iterations: i32 = pgScramIterations(this.config, this.clientNonce, b, body, end)
    const salt: u8[] | null = iterations < 0 ? null : pgScramSalt(b, body, end)
    const password: PgPassword = this.password
    if (salt === null || password.gone) {
      return this.fail(PG_ERR_SCRAM)
    }
    const salted: Secret<u8[]> | null = scramSha256SaltedPassword(password.bytes, salt, iterations)
    if (salted === null) {
      return this.fail(PG_ERR_SCRAM)
    }
    const authMessage: u8[] = pgScramAuthMessage(this.clientNonce, b, body, end)
    const proof: u8[] = scramSha256ClientProof(salted, authMessage)
    this.serverSignature = scramSha256ServerSignature(salted, authMessage)
    wipe(salted)
    this.dispose()
    this.putBytes(pgScramProofMessage(proof, b, body, end))
    wipe(proof)
    return PG_NEED_MORE
  }

  /** AuthenticationSASLFinal: checks the ServerSignature, and wipes the expected one. */
  private scramFinal(body: i32, end: i32): i32 {
    const refused: i32 = pgScramVerify(this.input, body, end, this.serverSignature)
    if (refused !== PG_ERR_NONE) {
      return this.fail(refused)
    }
    wipe(this.serverSignature)
    this.serverSignature = []
    return PG_NEED_MORE
  }

  // --- Writing -----------------------------------------------------------------

  /**
   * Whether a builder call may queue `size` more bytes and still leave
   * `PG_TAIL`, and what the open bind's end owes, under `maxOutput`. When they would not fit after the end of the
   * buffer, the unsent bytes move to its start first: a builder call asks
   * before it takes any offset into the buffer, so nothing it holds moves.
   */
  private room(size: i64): boolean {
    const start: i32 = this.outStart
    const end: i32 = this.outEnd
    if (size < toI64(0) || size > toI64(PG_MAX_CAP)) {
      return false
    }
    const n: i32 = toI32(size)
    // Summed in `i64`, where no `i32` term overflows on its way to the test.
    if (
      toI64(n) + toI64(end) - toI64(start) + toI64(PG_TAIL) + toI64(this.bindOwed) >
      toI64(this.config.maxOutput)
    ) {
      return false
    }
    if (start > 0 && toI64(n) + toI64(end) > toI64(this.out.length)) {
      this.compactOutput()
    }
    return true
  }

  /**
   * Makes room for the `size` bytes of a tail message (`bindEnd`, `sync`,
   * `terminate`) the way `room` does for the rest, so that the buffer is not
   * grown past `maxOutput` while sent bytes still fill its start.
   */
  private tailRoom(size: i64): void {
    // A tail message is a few bytes and what the bind owes, which `room` held
    // under `maxOutput`; the test states that bound for the prover.
    if (size < toI64(0) || size > toI64(PG_MAX_CAP)) {
      return
    }
    if (this.outStart > 0 && toI64(toI32(size)) + toI64(this.outEnd) > toI64(this.out.length)) {
      this.compactOutput()
    }
  }

  /** Moves the unsent output to the start of the buffer, the open bind's offsets with it. */
  private compactOutput(): void {
    const shift: i32 = this.outStart
    const end: i32 = this.outEnd
    // The sent bytes end at or before the queued ones; the test states that for the prover.
    if (shift <= 0 || end < 0 || end < shift) {
      return
    }
    const n: i32 = end - shift
    copyBytes(this.out, 0, this.out, shift, n)
    this.outEnd = n
    this.outStart = 0
    // An open bind and its array lie in the unsent bytes, past the shift.
    const bindAt: i32 = this.bindAt
    const countAt: i32 = this.paramCountAt
    if (bindAt >= 0 && countAt >= 0) {
      this.bindAt = bindAt - shift
      this.paramCountAt = countAt - shift
    }
    const arrayAt: i32 = this.arrayAt
    if (arrayAt >= 0) {
      this.arrayAt = arrayAt - shift
    }
  }

  /** Makes the output buffer at least `want` bytes long. */
  private reserve(want: i64): void {
    if (want > toI64(this.out.length)) {
      this.grow(want)
    }
  }

  /**
   * `reserve` when the buffer is short: kept apart so that the test above,
   * which every put makes, is small enough to inline into it.
   */
  private grow(want: i64): void {
    const doubled: i64 = toI64(this.out.length) * toI64(2)
    const grown: u8[] = new Array<u8>(
      toI32(want < doubled && doubled <= toI64(PG_MAX_CAP) * toI64(2) ? doubled : want)
    )
    grown.set(this.out, 0)
    this.out = grown
  }

  // Each put reserves its bytes and then writes them: the end lies inside the
  // buffer after `reserve`, and the test states that bound for the prover.

  private putByte(v: i32): void {
    const end: i32 = this.outEnd
    const b: u8[] = this.out
    if (end >= 0 && end < toI32(b.length)) {
      b[end] = toU8(v)
      this.outEnd = end + 1
      return
    }
    this.reserve(toI64(end) + toI64(1))
    const grown: u8[] = this.out
    if (end < 0 || end >= toI32(grown.length)) {
      return
    }
    grown[end] = toU8(v)
    this.outEnd = end + 1
  }

  private putI32(v: i32): void {
    const end: i32 = this.outEnd
    const b: u8[] = this.out
    if (end >= 0 && end <= toI32(b.length) - 4) {
      setI32BE(b, end, v)
      this.outEnd = end + 4
      return
    }
    this.reserve(toI64(end) + toI64(4))
    const grown: u8[] = this.out
    if (end < 0 || end > toI32(grown.length) - 4) {
      return
    }
    setI32BE(grown, end, v)
    this.outEnd = end + 4
  }

  private putI16(v: i32): void {
    const end: i32 = this.outEnd
    this.reserve(toI64(end) + toI64(2))
    const b: u8[] = this.out
    const bits: u16 = toU16(v)
    if (end < 0 || end > toI32(b.length) - 2) {
      return
    }
    setU16BE(b, end, bits)
    this.outEnd = end + 2
  }

  private putString(text: string): void {
    const n: i32 = toI32(text.length)
    let k: i32 = this.outEnd
    this.reserve(toI64(k) + toI64(n))
    const b: u8[] = this.out
    if (k < 0) {
      return
    }
    for (let i: i32 = 0; i < n && k < toI32(b.length); i++) {
      b[k] = toU8(text.charCodeAt(i))
      k++
    }
    this.outEnd = k
  }

  private putCString(text: string): void {
    this.putString(text)
    this.putByte(PG_ZERO)
  }

  private putBytes(bytes: u8[]): void {
    const n: i32 = toI32(bytes.length)
    const k: i32 = this.outEnd
    this.reserve(toI64(k) + toI64(n))
    if (tryCopyBytes(this.out, k, bytes, 0, n)) {
      this.outEnd = toI32(toI64(k) + toI64(n))
    }
  }

  /** Starts a message of `type`; answers where, for `endMessage`. */
  private startMessage(type: i32): i32 {
    const at: i32 = this.outEnd
    this.putByte(type)
    this.putI32(PG_ZERO)
    return at
  }

  /** Writes the length of the message started at `at`. */
  private endMessage(at: i32): void {
    const end: i32 = this.outEnd
    // The message's type byte and length word lie before the end; the test states that for the prover.
    const out: u8[] = this.out
    if (at < 0 || end < 0 || end - at < 5 || at > toI32(out.length) - 5) {
      return
    }
    // Never taken after the test above; it states the length word's window for the prover.
    const lengthAt: i32 = at + 1
    if (lengthAt > toI32(out.length) - 4) {
      return
    }
    setI32BE(out, lengthAt, end - at - 1)
  }

  /**
   * Whether another group may start, or the open one take another message.
   * @returns True once the connection is ready (after `PG_READY`, until
   *   `PG_FAILED`) and either a group is open or fewer than `maxInFlight`
   *   wait for their answers. Room under `maxOutput` is not part of it.
   */
  canSend(): boolean {
    return this.state === PgState.Ready && (this.groupOpen || this.inFlight < this.config.maxInFlight)
  }

  /** Opens a group if none is, for a message of `size` bytes; false, and no group opened, when none may be or there is no room. */
  private canOpen(size: i64): boolean {
    if (!this.canSend() || this.bindAt >= 0 || !this.room(size)) {
      return false
    }
    if (!this.groupOpen) {
      // canSend allowed a new group only under maxInFlight; the test states that for the prover.
      const inFlight: i32 = this.inFlight
      if (inFlight >= this.config.maxInFlight) {
        return false
      }
      this.groupOpen = true
      this.inFlight = inFlight + 1
    }
    return true
  }

  /**
   * Parse and Describe: prepares `sql` as the statement `name` ("" is the
   * unnamed one), its parameters' types given by `paramTypes` (OIDs, 0 to let
   * the server infer one, and parameters past the array are inferred too).
   * The server answers `PG_DESCRIBED`. False, and nothing written, when
   * `canSend()` is false, a bind is open, `name` or `sql` holds a NUL, more
   * than 65535 types are given, or the message would pass `maxOutput`. It
   * opens a group when none is open; `sync()` ends it.
   * @param name The statement's name; a named statement lasts until
   *   `closeStatement` or the connection's end, the unnamed one until the next
   *   `prepare("")`.
   * @param sql The statement's text, `$1`, `$2`, ... for its parameters.
   * @param paramTypes The parameters' type OIDs (23 `int4`, 20 `int8`, 25
   *   `text`), or 0 for one the server infers; read, not kept.
   * @returns True when the Parse and Describe were queued.
   */
  prepare(name: string, sql: string, paramTypes: i32[]): boolean {
    const nameLength: i32 = toI32(name.length)
    const types: i32 = toI32(paramTypes.length)
    if (pgHasNul(name) || pgHasNul(sql) || types > 65535 || nameLength > PG_MAX_CAP / 4) {
      return false
    }
    const sqlLength: i32 = toI32(sql.length)
    if (
      sqlLength > PG_MAX_CAP ||
      !this.canOpen(toI64(16) + toI64(2) * toI64(nameLength) + toI64(sqlLength) + toI64(4) * toI64(types))
    ) {
      return false
    }
    const at: i32 = this.startMessage(PG_FE_PARSE)
    this.putCString(name)
    this.putCString(sql)
    this.putI16(toI32(paramTypes.length))
    for (const oid of paramTypes) {
      this.putI32(oid)
    }
    this.endMessage(at)
    const describe: i32 = this.startMessage(PG_FE_DESCRIBE)
    this.putByte(PG_TARGET_STATEMENT)
    this.putCString(name)
    this.endMessage(describe)
    return true
  }

  /**
   * Close: forgets the prepared statement `name` on the server. False, and
   * nothing written, as `prepare` is. It opens a group when none is open.
   * @param name The statement to close; closing one that does not exist is
   *   not an error to the server.
   * @returns True when the Close was queued.
   */
  closeStatement(name: string): boolean {
    if (pgHasNul(name) || toI32(name.length) > PG_MAX_CAP || !this.canOpen(toI64(7) + toI64(name.length))) {
      return false
    }
    const at: i32 = this.startMessage(PG_FE_CLOSE)
    this.putByte(PG_TARGET_STATEMENT)
    this.putCString(name)
    this.endMessage(at)
    return true
  }

  /**
   * Starts a Bind of the prepared statement `name`; its parameters follow, in
   * order, then `bindEnd()`. False, and nothing written, as `prepare` is. It
   * opens a group when none is open. Until `bindEnd()` or `bindCancel()`,
   * `outputEnd()` holds the Bind's bytes back.
   * @param name A statement prepared on this connection, in this group or an
   *   earlier one.
   * @returns True when the Bind was opened.
   */
  bindStart(name: string): boolean {
    return this.openBind(name, false)
  }

  /**
   * `bindStart`, asking for every result column of the execution in binary
   * format rather than text: fixed-size integers, booleans, floats and
   * times, read in place by `binaryInt`, `binaryBool`, `binaryFloat` and
   * `binary.timestamp`. A `text` column's bytes are the same in either
   * format, so `columnText` and the column windows read it as before. An
   * `int2[]`, `int4[]` or `int8[]` column comes in PostgreSQL's binary layout,
   * which `PgBinaryArray` reads; a `text[]` or `numeric` column comes in that
   * layout too, and no decoder here reads it. `PgBatcher` opens its batches
   * with this when its `binary` is set, and reads their routing ordinals with
   * `binaryInt`. Its `bindEnd()` writes two bytes more, kept free under
   * `maxOutput` from here on. False as `prepare` is.
   * @param name A statement prepared on this connection.
   * @returns True when the Bind was opened.
   */
  bindStartBinary(name: string): boolean {
    return this.openBind(name, true)
  }

  private openBind(name: string, binary: boolean): boolean {
    const opens: boolean = !this.groupOpen
    const extra: i32 = binary ? PG_BINARY_TAIL : 0
    if (
      pgHasNul(name) ||
      toI32(name.length) > PG_MAX_CAP ||
      !this.canOpen(toI64(11) + toI64(extra) + toI64(name.length))
    ) {
      return false
    }
    this.bindOpened = opens
    this.bindBinary = binary
    this.bindOwed = extra
    this.binaryParamCount = 0
    this.bindAt = this.startMessage(PG_FE_BIND)
    this.putByte(PG_ZERO)
    this.putCString(name)
    this.putI16(PG_ZERO)
    this.paramCountAt = this.outEnd
    this.putI16(PG_ZERO)
    this.paramCount = 0
    return true
  }

  /**
   * Opens a parameter of `size` bytes, its length word aside, and answers
   * where its length goes; -1, and nothing written, when no bind is open, the
   * bind has 65535 parameters already, or there is no room under `maxOutput`.
   */
  private startParam(size: i32): i32 {
    this.noArrayOpen()
    // Once the bind holds a binary parameter, every parameter owes its format code.
    const owed: i32 = this.binaryParamCount > 0 ? 2 : 0
    const count: i32 = this.paramCount
    if (
      this.bindAt < 0 ||
      count < 0 ||
      count >= 65535 ||
      size > PG_MAX_CAP ||
      !this.room(toI64(4) + toI64(size) + toI64(owed))
    ) {
      return -1
    }
    // `room` held what the bind owes under `maxOutput`, so the sum fits an `i32`.
    this.bindOwed = toI32(toI64(this.bindOwed) + toI64(owed))
    this.paramCount = count + 1
    const at: i32 = this.outEnd
    this.putI32(PG_ZERO)
    return at
  }

  /**
   * `startParam` for a parameter in binary format: the first one in a bind
   * owes a format code for every parameter before it as well as its own,
   * which `bindEnd` writes once the count is known. A text-only bind owes none
   * and writes the zero count it always has.
   */
  private startBinaryParam(size: i32): i32 {
    this.noArrayOpen()
    const count: i32 = this.paramCount
    const binary: i32 = this.binaryParamCount
    // Each binary parameter is one of the bind's, so both counts stay under 65535.
    if (this.bindAt < 0 || count < 0 || count >= 65535 || binary < 0 || binary > count || binary >= 65535) {
      return -1
    }
    const owed: i32 = binary > 0 ? toI32(2) : toI32(2) * (count + toI32(1))
    if (size > PG_MAX_CAP || !this.room(toI64(4) + toI64(size) + toI64(owed))) {
      return -1
    }
    const params: i32[] = this.binaryParams
    if (binary < toI32(params.length)) {
      params[binary] = count
    } else {
      params.push(count)
    }
    this.binaryParamCount = binary + 1
    // `room` held what the bind owes under `maxOutput`, so the sum fits an `i32`.
    this.bindOwed = toI32(toI64(this.bindOwed) + toI64(owed))
    this.paramCount = count + 1
    const at: i32 = this.outEnd
    this.putI32(PG_ZERO)
    return at
  }

  private endParam(at: i32): void {
    const end: i32 = this.outEnd
    // `startParam` wrote the length word at `at`; the test states that for the prover.
    if (at < 0 || end < 0 || end - at < 4 || at > toI32(this.out.length) - 4) {
      return
    }
    setI32BE(this.out, at, end - at - 4)
  }

  private noArrayOpen(): void {
    if (this.arrayAt >= 0) {
      panic("nish/net/postgres: a parameter while an array is open")
    }
  }

  // Every `param...` call answers false, and writes nothing, when no bind is
  // open, the bind has 65535 parameters already, or the parameter would pass
  // `maxOutput`; a program that checked `bindStart()` meets only the last.

  /**
   * A text parameter: the string's bytes as they are. Panics while an array
   * parameter is open.
   * @param value The parameter's text; "" is an empty string, not NULL.
   * @returns True when it was written; false as every `param...` call is.
   */
  paramText(value: string): boolean {
    const at: i32 = this.startParam(toI32(value.length))
    if (at < 0) {
      return false
    }
    this.putString(value)
    this.endParam(at)
    return true
  }

  /**
   * A text parameter from `bytes[start, start + length)`, UTF-8, copied into
   * the Bind so the caller may reuse `bytes` at once. Panics while an array
   * parameter is open.
   * @param bytes The buffer the text lies in.
   * @param start The text's first byte.
   * @param length The text's length in bytes.
   * @returns True when it was written; false as every `param...` call is, and
   *   when the window is not inside `bytes`.
   */
  paramBytes(bytes: u8[], start: i32, length: i32): boolean {
    this.noArrayOpen()
    if (start < 0 || length < 0 || length > toI32(bytes.length) - start) {
      return false
    }
    const at: i32 = this.startParam(length)
    if (at < 0) {
      return false
    }
    const end: i32 = this.outEnd
    this.reserve(toI64(end) + toI64(length))
    // `reserve` made the room; the test states that bound for the prover.
    if (end < 0 || end > toI32(this.out.length) - length) {
      return false
    }
    copyBytes(this.out, end, bytes, start, length)
    this.outEnd = toI32(toI64(end) + toI64(length))
    this.endParam(at)
    return true
  }

  /**
   * A NULL parameter, of whatever type the statement gives it. Panics while
   * an array parameter is open.
   * @returns True when it was written; false as every `param...` call is.
   */
  paramNull(): boolean {
    const at: i32 = this.startParam(toI32(0))
    // `startParam` wrote the length word at `at`; the test states that bound for the prover.
    if (at < 0 || at > toI32(this.out.length) - 4) {
      return false
    }
    setI32BE(this.out, at, -1)
    return true
  }

  /**
   * An integer parameter, in decimal text, which the server reads as the
   * statement's type (`int2`, `int4`, `int8`, `numeric`, ...). Panics while an
   * array parameter is open.
   * @param value The integer; one outside the parameter's type is the
   *   server's error (22003) for that execution.
   * @returns True when it was written; false as every `param...` call is.
   */
  paramInt(value: i64): boolean {
    const at: i32 = this.startParam(toI32(20))
    if (at < 0) {
      return false
    }
    this.putDecimal(value)
    this.endParam(at)
    return true
  }

  /** `value` in decimal, `pgDecimalLength(value)` bytes. */
  private putDecimal(value: i64): void {
    let end: i32 = putDecimalI64(this.out, this.outEnd, value)
    if (end < 0) {
      // Past the end of `out`, and nothing written: make the room, then write it.
      this.reserve(toI64(this.outEnd) + toI64(pgDecimalLength(value)))
      end = putDecimalI64(this.out, this.outEnd, value)
    }
    if (end >= 0) {
      this.outEnd = end
    }
  }

  /**
   * An `int8[]` parameter from `values[start, start + count)`, in decimal
   * text (`{1,2,3}`, or `{}` for none); panics when the range is not inside
   * `values`, or while an array parameter is open.
   * @param values The integers; read now, not kept.
   * @param start The first element of the window.
   * @param count The elements to send, 0 for an empty array.
   * @returns True when it was written; false, and nothing written, as every
   *   `param...` call is.
   */
  paramIntArray(values: i64[], start: i32, count: i32): boolean {
    if (start < 0 || count < 0 || count > toI32(values.length) - start) {
      panic("nish/net/postgres: paramIntArray() outside its array")
    }
    // Each loop is bounded by `values.length` as well as by the window's end,
    // which the guard above keeps inside it: that names the bound the compiler
    // proves `values[i]` against, where the guard alone does not reach it.
    // The window is inside `values`, so its end fits an `i32`.
    const end: i32 = toI32(toI64(start) + toI64(count))
    // Its exact size first, so that room is asked for once and a refusal writes nothing. The
    // count stops once past `PG_MAX_CAP` (2^30 - 1), which `startParam` refuses whatever the rest.
    let size: i64 = count > 0 ? toI64(count) + toI64(1) : toI64(2)
    for (
      let i: i32 = start;
      i >= 0 && i < end && i < toI32(values.length) && size >= 0 && size <= 1073741823;
      i++
    ) {
      size += toI64(pgDecimalLength(values[i]))
    }
    const at: i32 = this.startParam(size > toI64(PG_MAX_CAP) ? PG_MAX_CAP + 1 : toI32(size))
    if (at < 0) {
      return false
    }
    this.putByte(PG_LBRACE)
    for (let i: i32 = start; i >= 0 && i < end && i < toI32(values.length); i++) {
      // Read before the comma's call, which could drop the length fact.
      const value: i64 = values[i]
      if (i > start) {
        this.putByte(PG_COMMA)
      }
      this.putDecimal(value)
    }
    this.putByte(PG_RBRACE)
    this.endParam(at)
    return true
  }

  /**
   * A `text[]` parameter: every element quoted, with each double quote and
   * backslash escaped by a backslash, so no element reads as NULL (build one
   * with `arrayNull` for that). Panics while an array parameter is open.
   * @param items The elements, in order; read now, not kept. Empty sends `{}`.
   * @returns True when it was written; false, and nothing written, as every
   *   `param...` call is.
   */
  paramTextArray(items: string[]): boolean {
    // Its exact size first, so that room is asked for once and a refusal writes nothing.
    // The count stops once past `PG_MAX_CAP` (2^30 - 1), which `startParam` refuses whatever the rest.
    let size: i64 = 2
    for (const item of items) {
      const n: i32 = toI32(item.length)
      if (size < 0 || size > 1073741823 || n < 0) {
        break
      }
      size += toI64(n) + toI64(3)
      for (let i: i32 = 0; i < n; i++) {
        const c: i32 = toI32(item.charCodeAt(i))
        if (c === 34 || c === 92) {
          if (size < 0 || size > 1073741823) {
            break
          }
          size += 1
        }
      }
    }
    const at: i32 = this.startParam(size > toI64(PG_MAX_CAP) ? PG_MAX_CAP + 1 : toI32(size))
    if (at < 0) {
      return false
    }
    this.putByte(PG_LBRACE)
    let first: boolean = true
    for (const item of items) {
      if (!first) {
        this.putByte(PG_COMMA)
      }
      first = false
      this.putByte(PG_QUOTE)
      const n: i32 = toI32(item.length)
      for (let i: i32 = 0; i < n; i++) {
        const c: i32 = toI32(item.charCodeAt(i))
        if (c === 34 || c === 92) {
          this.putByte(PG_BACKSLASH)
        }
        this.putByte(c)
      }
      this.putByte(PG_QUOTE)
    }
    this.putByte(PG_RBRACE)
    this.endParam(at)
    return true
  }

  // Binary `int4[]` and `int8[]` parameters, in PostgreSQL's binary array
  // layout (`array_send`'s): the Bind's only parameters not in text, and its
  // format codes say so. Their elements are fixed-size big-endian integers,
  // so there are no digits to write and none for the server to parse. The
  // element type is explicit and must be the statement's: an `int4[]` sent
  // where the server expects `int8[]`, or the reverse, is refused by the
  // server as that execution's `PG_ERROR`, and the connection goes on. An
  // `int4` element outside -2^31..2^31-1 panics as a program error: false
  // would read as "no room", and a batching loop would retry it forever.

  /**
   * An `int4[]` parameter in binary from `values[start, start + count)`;
   * false as the `param...` calls are. Panics, writing nothing, when the
   * window is not inside `values` or an element is outside `int4`, and while
   * an array parameter is open.
   * @param values The integers, each within -2^31..2^31-1; read now, not kept.
   * @param start The first element of the window.
   * @param count The elements to send, 0 for an empty array.
   * @returns True when it was written.
   */
  paramInt4Array(values: i64[], start: i32, count: i32): boolean {
    pgIntWindow(values, start, count)
    // `pgIntWindow` kept the window inside `values`, so its end fits an `i32`.
    const end: i32 = toI32(toI64(start) + toI64(count))
    for (let i: i32 = start; i >= 0 && i < end && i < toI32(values.length); i++) {
      if (!pgFitsInt4(values[i])) {
        panic("nish/net/postgres: paramInt4Array() with an element outside int4")
      }
    }
    return this.paramBinaryInts(values, start, count, PG_OID_INT4)
  }

  /**
   * An `int8[]` parameter in binary from `values[start, start + count)`;
   * false as the `param...` calls are. Panics when the window is not inside
   * `values`, and while an array parameter is open.
   * @param values The integers; read now, not kept.
   * @param start The first element of the window.
   * @param count The elements to send, 0 for an empty array.
   * @returns True when it was written.
   */
  paramInt8Array(values: i64[], start: i32, count: i32): boolean {
    pgIntWindow(values, start, count)
    return this.paramBinaryInts(values, start, count, PG_OID_INT8)
  }

  private paramBinaryInts(values: i64[], start: i32, count: i32, oid: i32): boolean {
    const width: i32 = oid === PG_OID_INT4 ? 4 : 8
    this.noArrayOpen()
    // More elements than `maxOutput` holds bytes is past any bind's room, as `startBinaryParam` answers.
    if (count < 0 || count > PG_MAX_CAP) {
      return false
    }
    // The header, its one dimension when there are elements, then each element's length word and bytes.
    let size: i64 = toI64(PG_ARRAY_HEADER)
    if (count > 0) {
      size = width === 4 ? toI64(20) + toI64(count) * toI64(8) : toI64(20) + toI64(count) * toI64(12)
    }
    if (size > toI64(PG_MAX_CAP)) {
      return false
    }
    const at: i32 = this.startBinaryParam(toI32(size))
    if (at < 0) {
      return false
    }
    this.reserve(toI64(this.outEnd) + toI64(toI32(size)))
    this.putArrayHeader(oid, count)
    const b: u8[] = this.out
    let p: i32 = this.outEnd
    // `pgIntWindow` held the window inside `values`, so its end fits an `i32`.
    const end: i32 = toI32(toI64(start) + toI64(count))
    // `reserve` made room for every element; the loop's tests state that bound for the prover.
    for (let i: i32 = start; i >= 0 && i < end && i < toI32(values.length); i++) {
      // The length word is `width`, 4 or 8, so its first three bytes are zero.
      if (p < 0 || p > toI32(b.length) - 8) {
        break
      }
      b[p] = 0
      b[p + 1] = 0
      b[p + 2] = 0
      b[p + 3] = toU8(width)
      const valueAt: i32 = p + 4
      if (width === 4) {
        // Never taken after the test above; it states the value's window for the prover.
        if (valueAt > toI32(b.length) - 4) {
          break
        }
        setI32BE(b, valueAt, toI32(values[i]))
        p = valueAt + 4
      } else {
        if (valueAt > toI32(b.length) - 8) {
          break
        }
        setI64BE(b, valueAt, values[i])
        p = valueAt + 8
      }
    }
    this.outEnd = p
    this.endParam(at)
    return true
  }

  /** A binary array's header with no NULLs: no dimension when it is empty, as `array_send` writes one, else one of `count` elements from 1. */
  private putArrayHeader(oid: i32, count: i32): void {
    this.putI32(count > 0 ? toI32(1) : PG_ZERO)
    this.putI32(PG_ZERO)
    this.putI32(oid)
    if (count > 0) {
      this.putI32(count)
      this.putI32(toI32(1))
    }
  }

  // An array parameter built element by element: `arrayStart()`, then
  // `arrayElement`, `arrayInt` or `arrayNull` for each element, then `arrayEnd()`. An
  // element refused for room writes nothing and leaves the array open, so a
  // program that batches rows ends the array with the elements it has and
  // sends the rest in the next statement. While an array is open, every other
  // `param...` call and `bindEnd()` panic, as do an element or `arrayEnd()`
  // with none open and a second `arrayStart()`; `sync()`, `prepare`,
  // `closeStatement` and `bindStart` answer false, the bind being open.

  /**
   * Opens a text array parameter, `{}` so far, which `arrayElement`,
   * `arrayInt` and `arrayNull` fill and `arrayEnd()` closes. Panics while an
   * array is open.
   * @returns True when it was opened; false, and nothing written, as the
   *   `param...` calls are.
   */
  arrayStart(): boolean {
    if (this.arrayAt >= 0) {
      panic("nish/net/postgres: arrayStart() while an array is open")
    }
    // Room for `{}`: the `}` is owed, and every element keeps room for it.
    const at: i32 = this.startParam(toI32(2))
    if (at < 0) {
      return false
    }
    this.putByte(PG_LBRACE)
    this.arrayAt = at
    this.arrayCount = 0
    return true
  }

  private arrayOpen(): void {
    if (this.arrayAt < 0) {
      panic("nish/net/postgres: an array element with no arrayStart()")
    }
    if (this.arrayOid !== 0) {
      panic("nish/net/postgres: a text array element in a binary array")
    }
  }

  /** Whether the open array has room for an element of `size` bytes, its comma, and the `}` it owes. */
  private elementRoom(size: i64): boolean {
    // An element past `PG_MAX_CAP` (2^30 - 1) has no room in any buffer.
    if (size < 0 || size > 1073741823) {
      return false
    }
    const total: i64 = size + toI64(this.arrayCount > 0 ? 2 : 1)
    return total <= toI64(PG_MAX_CAP) && this.room(total)
  }

  /**
   * A text element from `bytes[start, start + length)`, UTF-8, quoted with
   * `"` and `\` escaped; false, and nothing written, when there is no room.
   * Panics when no text array is open or the window is not inside `bytes`.
   * @param bytes The buffer the element lies in; copied, so it may be reused at once.
   * @param start The element's first byte.
   * @param length The element's length in bytes; 0 is the empty string.
   * @returns True when it was written; false leaves the array open with the
   *   elements it has.
   */
  arrayElement(bytes: u8[], start: i32, length: i32): boolean {
    this.arrayOpen()
    if (start < 0 || length < 0 || length > toI32(bytes.length) - start) {
      panic("nish/net/postgres: arrayElement() outside its source")
    }
    // Both loops are bounded by `bytes.length` too, as `paramIntArray`'s are;
    // the window is inside `bytes`, so its end fits an `i32`.
    const end: i32 = toI32(toI64(start) + toI64(length))
    let escapes: i32 = 0
    for (let i: i32 = start; i < end && i < toI32(bytes.length); i++) {
      const c: i32 = toI32(bytes[i])
      // An escape per byte at most, so fewer than `length` before this one.
      if ((c === PG_QUOTE || c === PG_BACKSLASH) && escapes < length) {
        escapes += 1
      }
    }
    if (!this.elementRoom(toI64(length) + toI64(escapes) + 2)) {
      return false
    }
    this.elementComma()
    this.putByte(PG_QUOTE)
    const at: i32 = this.outEnd
    this.reserve(toI64(at) + toI64(length) + toI64(escapes) + toI64(1))
    if (escapes === 0) {
      // `reserve` made the room; the test states that bound for the prover.
      if (at < 0 || at > toI32(this.out.length) - length) {
        return false
      }
      copyBytes(this.out, at, bytes, start, length)
      this.outEnd = toI32(toI64(at) + toI64(length))
    } else {
      for (let i: i32 = start; i < end && i < toI32(bytes.length); i++) {
        const c: i32 = toI32(bytes[i])
        if (c === PG_QUOTE || c === PG_BACKSLASH) {
          this.putByte(PG_BACKSLASH)
        }
        this.putByte(c)
      }
    }
    this.putByte(PG_QUOTE)
    return true
  }

  /**
   * A NULL element of the open text array. Panics when no text array is open.
   * @returns True when it was written; false, and nothing written, when there
   *   is no room.
   */
  arrayNull(): boolean {
    this.arrayOpen()
    if (!this.elementRoom(toI64(4))) {
      return false
    }
    this.elementComma()
    this.putString("NULL")
    return true
  }

  private elementComma(): void {
    const count: i32 = this.arrayCount
    if (count > 0) {
      this.putByte(PG_COMMA)
    }
    this.arrayCount = pgCountUp(count)
  }

  /**
   * An integer element of the open text array, in decimal. Panics when no
   * text array is open.
   * @param value The element.
   * @returns True when it was written; false, and nothing written, when there
   *   is no room.
   */
  arrayInt(value: i64): boolean {
    this.arrayOpen()
    if (!this.elementRoom(toI64(pgDecimalLength(value)))) {
      return false
    }
    this.elementComma()
    this.putDecimal(value)
    return true
  }

  // The binary twin: `binaryArrayStart(elementOid)` opens an `int4[]` (OID
  // 23) or `int8[]` (OID 20) parameter in binary, `binaryArrayInt` and
  // `binaryArrayNull` add its elements, and the same `arrayEnd()` closes it.
  // The text builder's rules hold, and a text element in a binary array, or a
  // binary element in a text one, panics.

  /**
   * Opens a binary array parameter of `elementOid`'s elements, which
   * `binaryArrayInt` and `binaryArrayNull` fill and `arrayEnd()` closes.
   * Panics on another OID, or while an array is open.
   * @param elementOid 23 for an `int4[]`, 20 for an `int8[]`.
   * @returns True when it was opened; false, and nothing written, as the
   *   `param...` calls are.
   */
  binaryArrayStart(elementOid: i32): boolean {
    if (this.arrayAt >= 0) {
      panic("nish/net/postgres: binaryArrayStart() while an array is open")
    }
    if (elementOid !== PG_OID_INT4 && elementOid !== PG_OID_INT8) {
      panic("nish/net/postgres: binaryArrayStart() with an element OID other than int4 (23) or int8 (20)")
    }
    // The header with its dimension; `arrayEnd()` fills in the length and the
    // NULL flag, or drops the dimension when there are no elements.
    const at: i32 = this.startBinaryParam(PG_ARRAY_HEADER + PG_ARRAY_DIM)
    if (at < 0) {
      return false
    }
    this.putArrayHeader(elementOid, toI32(1))
    this.arrayAt = at
    this.arrayCount = 0
    this.arrayOid = elementOid
    this.arrayNulls = false
    return true
  }

  private binaryArrayOpen(): void {
    if (this.arrayAt < 0 || this.arrayOid === 0) {
      panic("nish/net/postgres: a binary array element with no binaryArrayStart()")
    }
  }

  /**
   * An integer element of the open binary array; false, and nothing written,
   * when there is no room. Panics when no binary array is open, or when it is
   * an `int4[]` and `value` is outside `int4`.
   * @param value The element: four bytes in an `int4[]`, eight in an `int8[]`.
   * @returns True when it was written.
   */
  binaryArrayInt(value: i64): boolean {
    this.binaryArrayOpen()
    const width: i32 = this.arrayOid === PG_OID_INT4 ? 4 : 8
    if (width === 4 && !pgFitsInt4(value)) {
      panic("nish/net/postgres: binaryArrayInt() with an element outside int4")
    }
    if (!this.room(toI64(4) + toI64(width))) {
      return false
    }
    this.putI32(width)
    if (width === 4) {
      this.putI32(toI32(value))
    } else {
      const at: i32 = this.outEnd
      this.reserve(toI64(at) + toI64(8))
      // `room` and `reserve` made the eight bytes; the test states that bound for the prover.
      if (at < 0 || at > toI32(this.out.length) - 8) {
        return false
      }
      setI64BE(this.out, at, value)
      this.outEnd = toI32(toI64(at) + toI64(8))
    }
    this.arrayCount = pgCountUp(this.arrayCount)
    return true
  }

  /**
   * A NULL element of the open binary array, length -1. Panics when no binary
   * array is open.
   * @returns True when it was written; false, and nothing written, when there
   *   is no room.
   */
  binaryArrayNull(): boolean {
    this.binaryArrayOpen()
    if (!this.room(toI64(4))) {
      return false
    }
    this.putI32(toI32(-1))
    this.arrayNulls = true
    this.arrayCount = pgCountUp(this.arrayCount)
    return true
  }

  /**
   * Ends the open array parameter, text or binary; never refused for room,
   * which its elements kept. An array with no elements is sent as the empty
   * array. Panics when no array is open.
   */
  arrayEnd(): void {
    if (this.arrayAt < 0) {
      panic("nish/net/postgres: arrayEnd() with no arrayStart()")
    }
    if (this.arrayOid !== 0) {
      // The header follows the parameter's length word: ndim, the NULL flag, the OID, then the dimension.
      // `binaryArrayStart` wrote all 24 bytes inside `out`; the test states that bound for the prover.
      // Each word is written a byte at a time, big-endian, under that one test.
      const at: i32 = this.arrayAt
      const out: u8[] = this.out
      if (at >= 0 && at <= toI32(out.length) - 24) {
        // ndim sits at `at + 4`, the NULL flag at `at + 8` and the dimension's length at `at + 16`.
        const count: i32 = this.arrayCount
        const nulls: u8 = this.arrayNulls ? 1 : 0
        if (count === 0) {
          out[at + 4] = 0
          out[at + 5] = 0
          out[at + 6] = 0
          out[at + 7] = 0
          this.outEnd = at + 4 + PG_ARRAY_HEADER
        } else {
          out[at + 8] = 0
          out[at + 9] = 0
          out[at + 10] = 0
          out[at + 11] = nulls
          // Never false after the test above; it states the length's window for the prover.
          const lengthAt: i32 = at + 16
          if (lengthAt <= toI32(out.length) - 4) {
            out[lengthAt] = toU8(count >> 24)
            out[lengthAt + 1] = toU8(count >> 16)
            out[lengthAt + 2] = toU8(count >> 8)
            out[lengthAt + 3] = toU8(count)
          }
        }
      }
      this.arrayOid = 0
    } else {
      this.tailRoom(toI64(1))
      this.putByte(PG_RBRACE)
    }
    this.endParam(this.arrayAt)
    this.arrayAt = -1
  }

  /**
   * Ends the Bind (every result column in text, or in binary after
   * `bindStartBinary`) and queues its Execute, for every row. False, and
   * nothing written, when no bind is open; never for room, which the calls
   * before it kept. Panics while an array parameter is open. The Bind's bytes
   * count toward `outputEnd()` from here on.
   * @returns True when the Bind and Execute were queued.
   */
  bindEnd(): boolean {
    if (this.bindAt < 0) {
      return false
    }
    if (this.arrayAt >= 0) {
      panic("nish/net/postgres: bindEnd() while an array is open")
    }
    const binary: boolean = this.bindBinary
    this.tailRoom(toI64(PG_TAIL) + toI64(this.bindOwed))
    const at: i32 = this.bindAt
    if (this.binaryParamCount > 0) {
      this.putFormatCodes()
    }
    // The count word lies inside `out`; the test is never taken and states that for the prover.
    const out: u8[] = this.out
    const countAt: i32 = this.paramCountAt
    const count: i32 = this.paramCount
    if (countAt >= 0 && countAt <= toI32(out.length) - 2) {
      out[countAt] = toU8(count >> 8)
      out[countAt + 1] = toU8(count)
    }
    if (binary) {
      // One format code, which the server applies to every column.
      this.putI16(toI32(1))
      this.putI16(PG_FORMAT_BINARY)
    } else {
      this.putI16(PG_ZERO)
    }
    this.endMessage(at)
    this.bindAt = -1
    this.bindOwed = 0
    const execute: i32 = this.startMessage(PG_FE_EXECUTE)
    this.putByte(PG_ZERO)
    this.putI32(PG_ZERO)
    this.endMessage(execute)
    return true
  }

  /**
   * Drops the open bind, and the array open in it, unsent, so that a program
   * whose parameter was refused for room can send the group without it; a
   * group the bind opened is closed again. False when no bind is open.
   * @returns True when an open bind was dropped.
   */
  bindCancel(): boolean {
    if (this.bindAt < 0) {
      return false
    }
    this.dropBind()
    // The bind's group is in flight, so the count is positive.
    const inFlight: i32 = this.inFlight
    if (this.bindOpened && inFlight > 0) {
      this.groupOpen = false
      this.inFlight = inFlight - 1
    }
    return true
  }

  // Drops the open bind's bytes, and the array open in it; the group is left as it is.
  private dropBind(): void {
    this.outEnd = this.bindAt
    this.bindAt = -1
    this.bindOwed = 0
    this.arrayAt = -1
    this.arrayOid = 0
  }

  /**
   * Writes the format codes a bind holding a binary parameter owes, in front
   * of its parameter count: every parameter moves up by a code each, and
   * every code is text's but the binary parameters'.
   */
  private putFormatCodes(): void {
    const from: i32 = this.paramCountAt
    const count: i32 = this.paramCount
    const end: i32 = this.outEnd
    // The count word lies before the parameters, a bind holds at most 65535 of
    // them, and the end lies past the count; the test states that for the prover.
    if (from < 2 || count < 0 || count > 65535 || end < 0 || end < from) {
      return
    }
    const codes: i32 = count * 2
    this.reserve(toI64(end) + toI64(codes))
    const b: u8[] = this.out
    if (end > toI32(b.length) - codes || from > toI32(b.length)) {
      return
    }
    // `reserve` made the room, so both ends fit an `i32`.
    const moved: i32 = toI32(toI64(from) + toI64(codes))
    copyBytes(b, moved, b, from, end - from)
    this.outEnd = toI32(toI64(end) + toI64(codes))
    // The count, then the codes, each written a byte at a time, big-endian.
    b[from - 2] = toU8(count >> 8)
    b[from - 1] = toU8(count)
    // Every code lies in `[from, from + codes)`, inside `b`.
    for (let i: i32 = 0; i < count; i++) {
      const at: i32 = toI32(toI64(from) + toI64(i) * toI64(2))
      if (at < 0 || at > toI32(b.length) - 2) {
        break
      }
      b[at] = 0
      b[at + 1] = 0
    }
    const params: i32[] = this.binaryParams
    for (let k: i32 = 0; k < this.binaryParamCount && k < toI32(params.length); k++) {
      const param: i32 = params[k]
      if (param < 0 || param >= count) {
        break
      }
      const at: i32 = toI32(toI64(from) + toI64(param) * toI64(2))
      if (at < 0 || at > toI32(b.length) - 2) {
        break
      }
      b[at] = toU8(PG_FORMAT_BINARY >> 8)
      b[at + 1] = toU8(PG_FORMAT_BINARY)
    }
    this.paramCountAt = moved
  }

  /**
   * Sync: ends the open group, which the server answers with
   * `PG_GROUP_DONE`; the group stays in `inFlight` until then.
   * @returns True when the Sync was queued; false when no group is open or a
   *   bind is; never for room.
   */
  sync(): boolean {
    if (!this.groupOpen || this.bindAt >= 0) {
      return false
    }
    this.groupOpen = false
    this.tailRoom(toI64(5))
    const at: i32 = this.startMessage(PG_FE_SYNC)
    this.endMessage(at)
    return true
  }

  /**
   * Terminate: tells the server the connection is ending; close the socket
   * once it is sent. A bind still open is dropped unsent. It is queued in any
   * state, and is never refused for room.
   */
  terminate(): void {
    if (this.bindAt >= 0) {
      this.dropBind()
    }
    this.tailRoom(toI64(5))
    const at: i32 = this.startMessage(PG_FE_TERMINATE)
    this.endMessage(at)
  }

  // --- Results -----------------------------------------------------------------

  /**
   * Column `c`'s first byte in `inputBuffer()`, valid until the next `next()`.
   * @param c The column, 0 to `columns - 1`.
   * @returns An index into `inputBuffer()`.
   */
  colStart(c: i32): i32 {
    return this.colStarts[c]
  }

  /**
   * Column `c`'s length.
   * @param c The column, 0 to `columns - 1`.
   * @returns The length in bytes, or -1 for NULL.
   */
  colLength(c: i32): i32 {
    return this.colLengths[c]
  }

  /**
   * Whether column `c` of the current row is NULL.
   * @param c The column, 0 to `columns - 1`.
   * @returns True when the column is NULL.
   */
  isNull(c: i32): boolean {
    return this.colLengths[c] < 0
  }

  /**
   * Column `c` as a string; the one result read that allocates, and the string
   * outlives the row.
   * @param c The column, 0 to `columns - 1`.
   * @returns The column's bytes as a string; "" for NULL and for an empty value.
   */
  columnText(c: i32): string {
    const length: i32 = this.colLengths[c]
    if (length <= 0) {
      return ""
    }
    const start: i32 = this.colStarts[c]
    // `readRow` held the column inside the row, so its end fits an `i32`.
    return String.fromBytes(this.input, start, toI32(toI64(start) + toI64(length)))
  }

  /**
   * Column `c` of the statement just described, after `PG_DESCRIBED`.
   * @param c The column, 0 to `columns - 1`.
   * @returns Its type's OID (23 is `int4`, 25 `text`).
   */
  columnType(c: i32): i32 {
    return this.colTypes[c]
  }

  /**
   * Text column `c` as an integer, through `text.int`; NULL or a bad value
   * sets `text.failed`.
   * @param c The column, 0 to `columns - 1`.
   * @returns The value, or 0 when it sets `text.failed`.
   */
  int(c: i32): i64 {
    return this.text.int(this.input, this.colStarts[c], this.colLengths[c])
  }

  /**
   * Text column `c` as a boolean, through `text.bool`; NULL or a bad value
   * sets `text.failed`.
   * @param c The column, 0 to `columns - 1`.
   * @returns True for `t`; false for `f`, and when it sets `text.failed`.
   */
  bool(c: i32): boolean {
    return this.text.bool(this.input, this.colStarts[c], this.colLengths[c])
  }

  /**
   * Binary column `c`, an `int2`, `int4`, `int8` or a time's microseconds
   * since 2000, as an integer; NULL or another length sets `binary.failed`.
   * @param c The column, 0 to `columns - 1`.
   * @returns The value, or 0 when it sets `binary.failed`.
   */
  binaryInt(c: i32): i64 {
    return this.binary.int(this.input, this.colStarts[c], this.colLengths[c])
  }

  /**
   * Binary column `c` as a boolean; NULL or a bad value sets `binary.failed`.
   * @param c The column, 0 to `columns - 1`.
   * @returns True for 1; false for 0, and when it sets `binary.failed`.
   */
  binaryBool(c: i32): boolean {
    return this.binary.bool(this.input, this.colStarts[c], this.colLengths[c])
  }

  /**
   * Binary column `c`, a `float8`; NULL or another length sets `binary.failed`.
   * @param c The column, 0 to `columns - 1`.
   * @returns The value, or 0 when it sets `binary.failed`.
   */
  binaryFloat(c: i32): f64 {
    return this.binary.float(this.input, this.colStarts[c], this.colLengths[c])
  }

  /**
   * Whether the tag of the execution just completed starts with the word
   * `word`, read after `PG_COMPLETE` and before the next `next()`.
   * @param word The command word, as the server spells it (`INSERT`,
   *   `SELECT`, `UPDATE`, ...); case matters, and `INS` does not match `INSERT`.
   * @returns True when the tag is `word` or begins with `word` and a space.
   */
  tagIs(word: string): boolean {
    const n: i32 = toI32(word.length)
    const start: i32 = this.tagStart
    const b: u8[] = this.input
    if (n > this.tagLength || !pgBytesAre(b, start, n, word)) {
      return false
    }
    if (n === this.tagLength) {
      return true
    }
    // The tag lies inside the buffer, so the byte after the word does; the test states that for the prover.
    const at: i32 = toI32(toI64(start) + toI64(n))
    if (at < 0 || at >= toI32(b.length)) {
      return false
    }
    return toI32(b[at]) === 32
  }

  /**
   * The row count the tag of the execution just completed ends with, read
   * after `PG_COMPLETE` and before the next `next()`; `text.failed` is left
   * as it was.
   * @returns The count (`INSERT 0 3` is 3, `SELECT 5` is 5), or -1 when the
   *   tag has none (`BEGIN`) or it does not fit an i64.
   */
  tagRows(): i64 {
    const start: i32 = this.tagStart
    const b: u8[] = this.input
    const last: i64 = toI64(start) + toI64(this.tagLength)
    // The tag lies inside the buffer; the test states that bound for the prover.
    if (start < 0 || last < toI64(start) || last > toI64(b.length)) {
      return -1
    }
    const end: i32 = toI32(last)
    if (end < 0) {
      return -1
    }
    let p: i32 = end
    while (p > start && p > 0 && p <= toI32(b.length)) {
      const digit: i32 = toI32(b[p - 1])
      if (digit < 48 || digit > 57) {
        break
      }
      p--
    }
    if (p === end || p <= start || p <= 0 || p > toI32(b.length) || toI32(b[p - 1]) !== 32) {
      return -1
    }
    // Read without touching `text.failed`, which belongs to the program's own decoding.
    const failed: boolean = this.text.failed
    this.text.failed = false
    const rows: i64 = this.text.int(b, p, end - p)
    const overflowed: boolean = this.text.failed
    this.text.failed = failed
    return overflowed ? -1 : rows
  }
}

// --- The pool ------------------------------------------------------------------

/** `PgPool.next(slot)`: the request `ticket` names will get no answer, because its connection failed first. */
export const PG_LOST: i32 = 9
/** `PgPool.dispatch()` and `PgPool.wanted()`: no slot. */
export const PG_POOL_NONE: i32 = -1
/** `PgPool.request()`: the queue is full, and the request was not taken. */
export const PG_POOL_FULL: i32 = -2

/** The most slots a pool may have. */
const PG_POOL_MAX_SLOTS: i32 = 1024
/** The longest queue a pool may have. */
const PG_POOL_MAX_QUEUE: i32 = 1048576
/** The most groups a pooled connection may have in flight, which sizes each slot's ring. */
const PG_POOL_MAX_IN_FLIGHT: i32 = 1024
/** The most statements a pool may register. */
const PG_POOL_MAX_STATEMENTS: i32 = 256

/** The state of a connection slot. */
enum PgSlot {
  /** No connection: one is built the next time a request needs it. */
  Idle = 0,
  /** A request needs a connection here: the carrier is to make a socket. */
  Wanted = 1,
  /** The connection is made and authenticating. */
  Starting = 2,
  Ready = 3,
  /** The connection failed: `next` is reporting the requests it took with it. */
  Draining = 4,
}

/** One of a pool's connections, and the groups it has in flight. */
class PgPoolSlot {
  /** @internal Used by `PgPool.dispatch`, `PgPool.wanted`, `PgPool.connect`, `PgPool.next` and `PgPool.anyReady` in this module. */
  state: PgSlot = PgSlot.Idle
  /** @internal Used by `PgPool.dispatch`, `PgPool.connect`, `PgPool.connection` and `PgPool.dispose` in this module. */
  conn: PgConnection | null = null
  /**
   * How many registered statements this connection has queued, and how many the server has described.
   * @internal Used by `PgPool.dispatch`, `PgPool.connect` and `PgPool.next` in this module.
   */
  queued: i32 = 0
  /** @internal Used by `PgPool.connect` and `PgPool.next` in this module. */
  described: i32 = 0
  /**
   * The groups in flight, oldest first, in a ring: each one's ticket, and how many of the pool's own prepares lead it.
   * @internal Used by `PgPool.next` in this module.
   */
  readonly tickets: i32[]
  /** @internal Used by `PgPool.next` in this module. */
  readonly leads: i32[]
  /** @internal Used by `PgPool.connect` and `PgPool.next` in this module. */
  head: i32 = 0
  /** @internal Used by `PgPool.inFlight`, `PgPool.send`, `PgPool.connect` and `PgPool.next` in this module. */
  count: i32 = 0

  constructor(ring: i32) {
    this.tickets = new Array<i32>(ring)
    this.leads = new Array<i32>(ring)
  }

  /**
   * Records a group at the ring's tail; false, and nothing recorded, only when the ring is full,
   * which the pool never lets it be: `dispatch` hands a slot a group only while its ring has room.
   * @internal Used by `PgPool.dispatch` and `PgPool.next` in this module.
   */
  push(ticket: i32, leads: i32): boolean {
    const tickets: i32[] = this.tickets
    const leadCounts: i32[] = this.leads
    const head: i32 = this.head
    const count: i32 = this.count
    const size: i32 = toI32(tickets.length)
    // `head` is a slot of the ring and `count` below its size; the test states those bounds for the prover.
    if (count < 0 || count >= size || head < 0 || head >= size) {
      return false
    }
    // Below twice the ring's size, at most 2048.
    const sum: i64 = toI64(head) + toI64(count)
    const at: i32 = toI32(sum < toI64(size) ? sum : sum - toI64(size))
    // `at` is a slot of the ring, which both arrays are; the test states that for the prover.
    if (at < 0 || at >= toI32(tickets.length) || at >= toI32(leadCounts.length)) {
      return false
    }
    tickets[at] = ticket
    leadCounts[at] = leads
    this.count = count + 1
    return true
  }

  /**
   * Drops the oldest group in flight; nothing when none is.
   * @internal Used by `PgPool.next` in this module.
   */
  pop(): void {
    const head: i32 = this.head
    const count: i32 = this.count
    const size: i32 = toI32(this.tickets.length)
    // `head` is a slot of the ring; the test states that bound for the prover.
    if (count <= 0 || head < 0 || head >= size) {
      return
    }
    const after: i32 = head + 1
    this.head = after === size ? 0 : after
    this.count = count - 1
  }

  /**
   * The ticket of the oldest group in flight; -1 when none is.
   * @internal Used by `PgPool.next` in this module.
   */
  oldest(): i32 {
    const tickets: i32[] = this.tickets
    const head: i32 = this.head
    // `head` is a slot of the ring; the test states that bound for the prover.
    if (this.count <= 0 || head < 0 || head >= toI32(tickets.length)) {
      return -1
    }
    return tickets[head]
  }

  /**
   * How many of the pool's prepares still lead the oldest group in flight; 0 when none is.
   * @internal Used by `PgPool.next` in this module.
   */
  leading(): i32 {
    const leadCounts: i32[] = this.leads
    const head: i32 = this.head
    // `head` is a slot of the ring; the test states that bound for the prover.
    if (this.count <= 0 || head < 0 || head >= toI32(leadCounts.length)) {
      return 0
    }
    return leadCounts[head]
  }

  /**
   * Sets how many prepares lead the oldest group in flight; nothing when none is.
   * @internal Used by `PgPool.next` in this module.
   */
  setLeading(n: i32): void {
    const leadCounts: i32[] = this.leads
    const head: i32 = this.head
    // `head` is a slot of the ring; the test states that bound for the prover.
    if (this.count <= 0 || head < 0 || head >= toI32(leadCounts.length)) {
      return
    }
    leadCounts[head] = n
  }
}

/**
 * A pool of connections to one server, sans-IO like `PgConnection`: it makes
 * no socket and reads no clock, and says which slot needs a socket and when.
 * Its size is a cap, and no connection is made until a request needs one and
 * no ready connection has room.
 *
 * A request is a ticket from `request()`, queued in FIFO order. `dispatch()`
 * hands the queue's head to the ready connection with the fewest groups in
 * flight, or under `PgConfig.pack` the lowest-numbered ready one with room,
 * never past `maxInFlight` on one; the program builds the request's
 * group on `connection(slot)` and ends it with `send()`, not `sync()`.
 * `next(slot)` then reads that connection's events, `ticket` naming the
 * request each is about. A connection that fails reports `PG_LOST` for each
 * request it took with it, then `PG_FAILED`, and is built again on its next
 * use. Statements given to `register` are prepared on each connection in the
 * same group as its first request, so a request may bind them at once.
 */
export class PgPool {
  /** The request the last `dispatch()`, or event from `next(slot)`, is about; -1 for none. */
  ticket: i32 = -1
  /** The number of slots, the most connections the pool makes. */
  readonly size: i32

  private readonly config: PgConfig
  // The cleartext copy of `config` a `PgCarrier` that runs TLS under the pool's
  // connections has them made with; null until one takes the pool.
  private carried: PgConfig | null = null
  // The lifecycle every connection runs on. Null, were its rules ever wrong, wants no slot connected.
  private readonly lifecycle: Machine<PgState, PgEvent, PgEffect> | null
  private readonly password: PgPassword
  private readonly slots: PgPoolSlot[]
  private readonly queue: i32[]
  private queueHead: i32 = 0
  private queueCount: i32 = 0
  private nextTicket: i32 = 0
  /** The slot whose request is being built, between `dispatch()` and `send()`. */
  private building: i32 = -1
  private started: boolean = false
  private readonly names: string[]
  private readonly sqls: string[]
  private readonly types: i32[][]

  /**
   * A pool of up to `size` connections (1 to 1024) and up to `queueSize`
   * waiting requests (1 to 2^20). `password` is copied and kept until
   * `dispose()`, since a connection is made again after a failure. Panics as
   * `PgConnection` does on `config`, and on a `maxInFlight` over 1024.
   *
   * @param config The settings every connection of the pool is made with; kept, not copied.
   * @param password The password every connection authenticates with. The pool keeps its
   *   own copy, so the caller may wipe this one as soon as the constructor returns.
   * @param size The most connections the pool makes, from 1 to 1024.
   * @param queueSize The most requests that may wait for a connection, from 1 to 2^20.
   */
  constructor(config: PgConfig, password: Secret<u8[]>, size: i32, queueSize: i32) {
    pgCheckConfig(config)
    if (size < 1 || size > PG_POOL_MAX_SLOTS) {
      panic("nish/net/postgres: a PgPool size out of range")
    }
    if (queueSize < 1 || queueSize > PG_POOL_MAX_QUEUE) {
      panic("nish/net/postgres: a PgPool queueSize out of range")
    }
    if (config.maxInFlight > PG_POOL_MAX_IN_FLIGHT) {
      panic("nish/net/postgres: a PgPool connection's maxInFlight is over 1024")
    }
    this.config = config
    const lifecycle = pgLifecycle()
    this.lifecycle = lifecycle.ok ? lifecycle.value : null
    this.password = new PgPassword(password)
    this.size = size
    this.slots = []
    for (let i: i32 = 0; i < size; i++) {
      this.slots.push(new PgPoolSlot(config.maxInFlight))
    }
    this.queue = new Array<i32>(queueSize)
    this.names = []
    this.sqls = []
    this.types = []
  }

  /**
   * The settings the pool's connections are made with, as given to the constructor.
   *
   * @returns The pool's `PgConfig`, not a copy.
   */
  settings(): PgConfig {
    return this.config
  }

  /**
   * @internal Used by the `PgCarrier` constructor: marks the pool's connections
   * as carried over TLS, so `connect` makes them with a copy of the config
   * whose `tls` is `PG_TLS_DISABLE`; without it, a pool whose config asks for
   * TLS refuses to connect. A program that calls it by hand gets a pool in
   * the clear, as if it had set `tls` to `PG_TLS_DISABLE`.
   */
  carryTls(): void {
    const c: PgConfig = this.config
    const plain: PgConfig = new PgConfig()
    plain.user = c.user
    plain.database = c.database
    plain.applicationName = c.applicationName
    plain.options = c.options
    plain.maxMessage = c.maxMessage
    plain.maxInFlight = c.maxInFlight
    plain.pack = c.pack
    plain.inputSize = c.inputSize
    plain.maxColumns = c.maxColumns
    plain.minIterations = c.minIterations
    plain.maxIterations = c.maxIterations
    plain.maxOutput = c.maxOutput
    this.carried = plain
  }

  /**
   * Registers a statement for every connection to prepare before its first
   * request. False when a connection has been made already, `name` or `sql`
   * holds a NUL, or 256 are registered.
   *
   * @param name The statement's name, which the program's binds use; no NUL.
   * @param sql The statement's text, with `$1`, `$2`... for its parameters; no NUL.
   * @param paramTypes The type OID of each parameter, 0 to let the server infer it; copied.
   * @returns True when the statement was registered.
   */
  register(name: string, sql: string, paramTypes: i32[]): boolean {
    if (
      this.started ||
      pgHasNul(name) ||
      pgHasNul(sql) ||
      toI32(this.names.length) === PG_POOL_MAX_STATEMENTS
    ) {
      return false
    }
    const types: i32[] = []
    for (const oid of paramTypes) {
      types.push(oid)
    }
    this.names.push(name)
    this.sqls.push(sql)
    this.types.push(types)
    return true
  }

  /**
   * Queues a request and answers its ticket, or `PG_POOL_FULL` when `queueSize` are waiting.
   *
   * @returns The request's ticket, from 0 to 2^31-1 and counting up from 0, wrapping to 0
   *   after 2^31-1; or `PG_POOL_FULL`.
   */
  request(): i32 {
    const queue: i32[] = this.queue
    const room: i32 = toI32(queue.length)
    const head: i32 = this.queueHead
    const count: i32 = this.queueCount
    // Full at `count === room`; below that, `count` is not negative and `head` is a slot of the
    // ring, which the test states for the prover.
    if (count < 0 || count >= room || head < 0 || head >= room) {
      return PG_POOL_FULL
    }
    // Below twice the queue's size, at most 2^21.
    const sum: i64 = toI64(head) + toI64(count)
    const at: i32 = toI32(sum < toI64(room) ? sum : sum - toI64(room))
    // `at` is a slot of the ring; the test states that bound for the prover.
    if (at < 0 || at >= toI32(queue.length)) {
      return PG_POOL_FULL
    }
    const ticket: i32 = this.nextTicket
    this.nextTicket = 0
    if (ticket < 2147483647) {
      this.nextTicket = ticket + 1
    }
    queue[at] = ticket
    this.queueCount = count + 1
    return ticket
  }

  /**
   * How many requests wait for a connection.
   *
   * @returns The requests queued and not yet given a connection.
   */
  waiting(): i32 {
    return this.queueCount
  }

  /**
   * How many groups are in flight across every connection: the `inFlight` a
   * `PgBatchClock` reads.
   *
   * @returns The groups sent and not yet done, summed over every connection.
   */
  inFlight(): i32 {
    let n: i32 = 0
    for (const slot of this.slots) {
      const count: i32 = slot.count
      // A slot's ring holds at most `maxInFlight`, at most 1024, and the pool at most 1024
      // slots, so the sum stays at most 2^20; the test states those bounds for the prover.
      if (count < 0 || count > 1024 || n > 1047552) {
        return n
      }
      n += count
    }
    return n
  }

  /**
   * Hands the oldest waiting request to a ready connection with room (the
   * one with the fewest in flight, or under `PgConfig.pack` the first), and
   * answers its slot, `ticket` set to the request: build its group on
   * `connection(slot)`, then `send()`. `PG_POOL_NONE` when nothing waits, a
   * request is still being built, or no ready connection has room; then a
   * connection may be wanted (`wanted()`): one more for every `maxInFlight`
   * waiting requests that the connections already starting cannot take. A
   * request handed out is the program's to end with `send()`: until then no
   * other is handed out.
   *
   * @returns The slot the request was handed to, from 0 to `size - 1`, or `PG_POOL_NONE`.
   */
  dispatch(): i32 {
    if (this.building >= 0 || this.queueCount === 0) {
      return PG_POOL_NONE
    }
    const slots: PgPoolSlot[] = this.slots
    const cap: i32 = this.config.maxInFlight
    const pack: boolean = this.config.pack
    let best: i32 = -1
    let load: i32 = 0
    let starting: i32 = 0
    let idle: i32 = -1
    for (let s: i32 = 0; s < toI32(slots.length); s++) {
      const slot: PgPoolSlot = slots[s]
      const conn: PgConnection | null = slot.conn
      if (slot.state === PgSlot.Ready && conn !== null) {
        // The slot's ring must have room too: a group dropped on a failed connection stays on
        // it until the failure drains it.
        if (
          conn.inFlight < cap &&
          slot.count < toI32(slot.tickets.length) &&
          (best < 0 || (!pack && conn.inFlight < load))
        ) {
          best = s
          load = conn.inFlight
        }
      } else if (slot.state === PgSlot.Wanted || slot.state === PgSlot.Starting) {
        // At most one for each slot, so below the slot count; the test states that for the prover.
        if (starting < toI32(slots.length)) {
          starting += 1
        }
      } else if (slot.state === PgSlot.Idle && idle < 0) {
        idle = s
      }
    }
    if (best < 0) {
      const spare: PgPoolSlot | null = this.slotAt(idle)
      if (spare !== null && toI64(this.queueCount) > toI64(starting) * toI64(cap)) {
        spare.state = PgSlot.Wanted
      }
      return PG_POOL_NONE
    }
    const slot: PgPoolSlot | null = this.slotAt(best)
    const ticket: i32 = this.dequeue()
    // `best` is a slot the loop found, and a request waits; the test states both for the prover.
    if (slot === null || ticket < 0) {
      return PG_POOL_NONE
    }
    const conn: PgConnection = this.connection(best)
    const names: string[] = this.names
    const sqls: string[] = this.sqls
    const types: i32[][] = this.types
    const start: i32 = slot.queued
    let k: i32 = start
    // The three lists grow together, so one bound holds for all; the tests state it for each.
    while (
      k >= 0 &&
      k < toI32(names.length) &&
      k < toI32(sqls.length) &&
      k < toI32(types.length) &&
      conn.prepare(names[k], sqls[k], types[k])
    ) {
      k += 1
    }
    slot.queued = k
    let leads: i32 = 0
    if (start >= 0 && k >= 0 && k >= start) {
      leads = k - start
    }
    // The loop above chose `best` only with room on its ring; the test states that for the prover.
    if (!slot.push(ticket, leads)) {
      return PG_POOL_NONE
    }
    this.building = best
    this.ticket = ticket
    return best
  }

  /**
   * Ends the group of the request `dispatch()` handed out. False when there
   * is none; when a bind is still open, so finish it and call again; and
   * when no message of the group was written, so the request is dropped and
   * gets no events (`PG_LOST` if its connection has failed).
   *
   * @returns True when the group's Sync was written and the request is in flight.
   */
  send(): boolean {
    const s: i32 = this.building
    if (s < 0) {
      return false
    }
    const slot: PgPoolSlot | null = this.slotAt(s)
    // `building` names a slot `dispatch` handed a request to; the test states that for the prover.
    if (slot === null) {
      this.building = -1
      return false
    }
    const conn: PgConnection = this.connection(s)
    if (conn.sync()) {
      this.building = -1
      return true
    }
    const count: i32 = slot.count
    if (conn.inFlight < count) {
      // No message opened the group. A failed connection reports the request
      // lost with the rest; a live one would never answer it, so it is dropped.
      // The request is on the slot's ring, so `count` is above 0; the test states that for the prover.
      if (conn.failure === PG_ERR_NONE && count > 0) {
        slot.count = count - 1
      }
      this.building = -1
    }
    return false
  }

  /**
   * A slot that needs a socket, or `PG_POOL_NONE`: connect it, then call `connect(slot, nonce)`.
   *
   * @returns The lowest wanted slot, or `PG_POOL_NONE` when no slot is wanted.
   */
  wanted(): i32 {
    const slots: PgPoolSlot[] = this.slots
    for (let s: i32 = 0; s < toI32(slots.length); s++) {
      if (slots[s].state === PgSlot.Wanted) {
        // Without a lifecycle no connection can be made, so no slot is offered.
        return this.lifecycle === null ? PG_POOL_NONE : s
      }
    }
    return PG_POOL_NONE
  }

  /**
   * Makes the wanted `slot`'s connection, `nonce` as `PgConnection` takes it:
   * send its output once the socket is connected, and if the socket fails,
   * call `connection(slot).closed()`. Panics when `slot` is not wanted, the
   * pool is disposed, or its `PgConfig.tls` asks for TLS and no `PgCarrier`
   * drives the pool: only the carrier speaks TLS.
   *
   * @param slot The slot `wanted()` answered.
   * @param nonce At least 18 fresh random bytes for the SCRAM client nonce, as the
   *   `PgConnection` constructor takes them; a new one for every connection.
   */
  connect(slot: i32, nonce: u8[]): void {
    const s: PgPoolSlot | null = this.slotAt(slot)
    const lifecycle: Machine<PgState, PgEvent, PgEffect> | null = this.lifecycle
    if (s === null || s.state !== PgSlot.Wanted || lifecycle === null) {
      panic("nish/net/postgres: PgPool.connect on a slot that wants no connection")
    }
    if (this.password.gone) {
      panic("nish/net/postgres: PgPool.connect after dispose")
    }
    const carried: PgConfig | null = this.carried
    if (this.config.tls !== PG_TLS_DISABLE && carried === null) {
      panic("nish/net/postgres: PgConfig.tls asks for TLS, which only PgCarrier speaks")
    }
    s.conn = new PgConnection(carried ?? this.config, this.password.bytes, nonce, lifecycle)
    s.state = PgSlot.Starting
    s.queued = 0
    s.described = 0
    s.head = 0
    s.count = 0
    this.started = true
  }

  /**
   * The connection in `slot`, its buffers the carrier's to fill and drain; the last one made
   * after it fails. Panics when none was made.
   *
   * @param slot The slot, from 0 to `size - 1`.
   * @returns The slot's connection, owned by the pool: a later `connect` on the slot replaces it.
   */
  connection(slot: i32): PgConnection {
    const s: PgPoolSlot | null = this.slotAt(slot)
    const conn: PgConnection | null = s?.conn ?? null
    if (conn === null) {
      panic("nish/net/postgres: PgPool.connection on a slot with no connection")
    }
    return conn
  }

  /**
   * The next event from `slot`'s input, as `PgConnection.next()` answers it,
   * `ticket` naming the request it is about (-1 for `PG_READY`, `PG_FAILED`,
   * and a notice while no request is in flight). The `PG_DESCRIBED` of a registered
   * statement is the pool's and is not answered. When the connection fails,
   * `PG_LOST` comes for each request in flight on it, oldest first, then
   * `PG_FAILED`: close its socket. A connection that fails before it is ready,
   * while no other is, takes the oldest waiting request with it, so that a
   * server that cannot be reached empties the queue rather than holds it.
   * `PG_NEED_MORE` once `PG_FAILED` was answered, until `connect` builds the
   * slot again. Panics as `connection(slot)` does.
   *
   * @param slot The slot whose input the carrier has just filled, from 0 to `size - 1`.
   * @returns A `PG_` event; `ticket` names the request it is about.
   */
  next(slot: i32): i32 {
    const conn: PgConnection = this.connection(slot)
    const s: PgPoolSlot | null = this.slotAt(slot)
    // `connection(slot)` refused a slot out of range; the test states that for the prover.
    if (s === null || s.state === PgSlot.Idle || s.state === PgSlot.Wanted) {
      this.ticket = -1
      return PG_NEED_MORE
    }
    while (s.state === PgSlot.Starting || s.state === PgSlot.Ready) {
      this.ticket = s.oldest()
      const event: i32 = conn.next()
      if (event === PG_READY) {
        s.state = PgSlot.Ready
      } else if (event === PG_DESCRIBED || event === PG_ERROR) {
        // Only an event about a prepare leading the oldest group is the pool's own.
        const lead: i32 = s.leading()
        if (lead > 0 && event === PG_DESCRIBED) {
          s.setLeading(lead - 1)
          const described: i32 = s.described
          // Only a queued prepare is described, so `described` stays below `queued`; the test
          // states that for the prover.
          if (described < s.queued) {
            s.described = described + 1
          }
          continue
        }
        if (lead > 0) {
          // The rest of the group's prepares were skipped: the next request prepares them again.
          s.setLeading(toI32(0))
          s.queued = s.described
        }
      } else if (event === PG_GROUP_DONE) {
        s.pop()
      } else if (event === PG_FAILED) {
        if (s.state === PgSlot.Starting && this.queueCount > 0 && !this.anyReady()) {
          // A starting slot was given no request, so its ring is empty and takes this one.
          const ticket: i32 = this.dequeue()
          if (ticket >= 0) {
            s.push(ticket, toI32(0))
          }
        }
        if (this.building === slot) {
          this.building = -1
        }
        s.state = PgSlot.Draining
        break
      }
      return event
    }
    if (s.state === PgSlot.Draining && s.count > 0) {
      this.ticket = s.oldest()
      s.pop()
      return PG_LOST
    }
    s.state = PgSlot.Idle
    this.ticket = -1
    return PG_FAILED
  }

  /** The slot at `slot`, or null when `slot` is not one of the pool's. */
  private slotAt(slot: i32): PgPoolSlot | null {
    const slots: PgPoolSlot[] = this.slots
    if (slot < 0 || slot >= toI32(slots.length)) {
      return null
    }
    return slots[slot]
  }

  /** Takes the oldest waiting request off the queue and answers its ticket; -1 when none waits. */
  private dequeue(): i32 {
    const queue: i32[] = this.queue
    const head: i32 = this.queueHead
    const count: i32 = this.queueCount
    // `queueHead` is a slot of the queue's ring; the test states that bound for the prover.
    if (count <= 0 || head < 0 || head >= toI32(queue.length)) {
      return -1
    }
    const ticket: i32 = queue[head]
    const after: i32 = head + 1
    this.queueHead = after === toI32(queue.length) ? 0 : after
    this.queueCount = count - 1
    return ticket
  }

  private anyReady(): boolean {
    for (const slot of this.slots) {
      if (slot.state === PgSlot.Ready) {
        return true
      }
    }
    return false
  }

  /**
   * Whether every byte of the pool's copy of the password is zero, as
   * `PgConnection.passwordWiped()` reads its own: true once it is wiped, and
   * for an empty password before any wipe.
   *
   * @returns True once the pool's copy is wiped; the connections' copies are not read.
   */
  passwordWiped(): boolean {
    return this.password.wiped()
  }

  /** Wipes the pool's password and every connection's; `connect` panics after it. */
  dispose(): void {
    if (!this.password.gone) {
      this.password.wipe()
    }
    for (const slot of this.slots) {
      const conn: PgConnection | null = slot.conn
      if (conn !== null) {
        conn.dispose()
      }
    }
  }
}

// --- Batching ------------------------------------------------------------------

/** `PgBatchConfig.keyType`: the keys are `int8`, given to `PgBatcher.addInt`. */
export const PG_BATCH_INT: i32 = 0
/** `PgBatchConfig.keyType`: the keys are `text`, given to `PgBatcher.addText`. */
export const PG_BATCH_TEXT: i32 = 1

/** `PgBatcher.next(run)`: no event until the next row, `end` or `fail`. */
export const PG_BATCH_NONE: i32 = 0
/** `PgBatcher.next(run)`: the connection's current row answers the request `tag`. */
export const PG_BATCH_ROW: i32 = 1
/** `PgBatcher.next(run)`: the request `tag` has had all its rows, at least one. */
export const PG_BATCH_DONE: i32 = 2
/** `PgBatcher.next(run)`: no row answered the request `tag`'s key. */
export const PG_BATCH_MISSING: i32 = 3
/** `PgBatcher.next(run)`: the request `tag`'s execution failed, and its rows so far may be incomplete. */
export const PG_BATCH_FAILED: i32 = 4

// The most requests one execution answers. The cost of a request does not grow
// with it: each probes at most `PG_BATCH_PROBES` slots, and the arrays that
// hold a take are sized by the requests it takes, not by the cap. It is
// 65536 so that one full run's arrays stay at 512 KiB, and one execution's
// int8 key array, which the server reads into memory whole, at about 1.4 MiB
// (65536 keys of at most 20 digits and a comma); a text key array is bounded
// by `maxBytes` instead.
const PG_BATCH_MAX_REQUESTS: i32 = 65536
// The most occupied slots one request's probe visits in `take` before its key
// is bound again rather than found. Keys chosen to collide reach it, and cost
// each request this many probes and key comparisons, not one per key before
// it. Other keys do not in practice: the probe's steps widen, so occupied slots
// next to one another do not slow it, and the table is at most half full, so
// each further probe is about half as likely as the last.
const PG_BATCH_PROBES: i32 = 32
// The fewest entries the arrays that grow with the requests taken start at.
const PG_BATCH_MIN_GROWTH: i32 = 16
const PG_BATCH_MAX_QUEUE: i32 = 1048576
const PG_BATCH_MAX_RUNS: i32 = 1024
// The takes a run's handles count before they wrap: handles stay under 2^30.
const PG_BATCH_USES: i32 = 1048576
// The array's `{}` and the longest int8 element, `-9223372036854775808`.
const PG_BATCH_MIN_BYTES: i32 = 22

// The low 32 bits of an int8 key.
const PG_LOW32: i64 = 4294967295

/**
 * The batcher's table hash of an int8 key, 31 bits: the high half times an
 * odd constant xored into the low half, then MurmurHash3's 32-bit finalizer,
 * whose unsigned multiplies wrap by definition. Every step is a bijection on
 * 32 bits, so keys of one high half get distinct 32-bit hashes; the last
 * `>> 1` drops their lowest bit, so at most two such keys share a 31-bit hash.
 * The finalizer spreads a dense run of ids over the whole table: runs that
 * would land on one another's slots under a near-identity hash do not make a
 * probe pass `PG_BATCH_PROBES` slots. Keys of different high
 * halves can be built to share one hash; each costs up to
 * `PG_BATCH_PROBES` probes.
 */
const pgIntHash = (key: i64): i32 => {
  const lo: u32 = toU32(key & PG_LOW32)
  const hi: u32 = toU32((key >> toI64(32)) & PG_LOW32)
  let h: u32 = lo ^ (hi * 2654435769)
  h = (h ^ (h >> 16)) * 2246822507
  h = (h ^ (h >> 13)) * 3266489909
  h = h ^ (h >> 16)
  return toI32(h >> 1)
}

/** What a `PgBatcher` sends: one statement shape, its key, and its caps. */
export class PgBatchConfig {
  /** The prepared statement's name, which `PgBatcher.sql` is prepared under. */
  name: string = ""
  /** The query for one key, `q.key`: `select id, title from articles where slug = q.key`. */
  select: string = ""
  /** Columns of `t`, the query's rows, ordering the rows of one key: `t.created_at desc`; "" for none. */
  orderBy: string = ""
  /** `PG_BATCH_INT` or `PG_BATCH_TEXT`. */
  keyType: i32 = 0
  /** The most requests one execution answers. */
  maxRequests: i32 = 32
  /** The most bytes the key array parameter takes, `{}` included. */
  maxBytes: i32 = 32768
  /** The most requests waiting. */
  queueSize: i32 = 1024
  /** The most bytes of text keys waiting. */
  queueBytes: i32 = 65536
  /** The most executions in flight at once. */
  runs: i32 = 16
  /** Whether every row of a batch comes in binary format, read with the binary decoders and its ordinal by `binaryInt`; false for text. */
  binary: boolean = false
  /**
   * Whether the statement orders its rows by ordinal, so each key's last
   * event comes as soon as a later key's row does. False drops `q.ord` from
   * the `order by` (and the Sort node it costs, when `orderBy` is ""): rows
   * route in whatever order they come, and every request's last event waits
   * for the execution's end.
   */
  sorted: boolean = true
}

/** One execution's requests, grouped by key, and how far its rows have been routed. */
class PgBatchRun {
  /**
   * Key `k`'s requests' tags are `tags[first[k], first[k + 1])`, in the order they were added; grown by `take` to the requests it binds.
   * @internal Used by `PgBatcher.take`, `PgBatcher.emit`, `PgBatcher.next` and `PgBatcher.nextUnsorted` in this module.
   */
  tags: i32[]
  /** @internal Used by `PgBatcher.take`, `PgBatcher.emit` and `PgBatcher.nextUnsorted` in this module. */
  first: i32[]
  /**
   * Under `sorted` false, whether key `k` has had a row; grown by `take` with `tags`, and empty when sorted.
   * @internal Used by `PgBatcher.take`, `PgBatcher.row` and `PgBatcher.nextUnsorted` in this module.
   */
  had: boolean[]
  /** @internal Used by `PgBatcher.row`, `PgBatcher.next` and `PgBatcher.nextUnsorted` in this module. */
  keys: i32 = 0
  /**
   * The key rows are being read for, whether it has had one, and the next of its requests to answer.
   * @internal Used by `PgBatcher.row`, `PgBatcher.emit`, `PgBatcher.next` and `PgBatcher.nextUnsorted` in this module.
   */
  cur: i32 = 0
  /** @internal Used by `PgBatcher.next` in this module. */
  curRows: boolean = false
  /** @internal Used by `PgBatcher.emit`, `PgBatcher.next` and `PgBatcher.nextUnsorted` in this module. */
  at: i32 = 0
  /**
   * The key whose `PG_BATCH_ROW` events are owed for the connection's current row; -1 for none.
   * @internal Used by `PgBatcher.quietRun`, `PgBatcher.row`, `PgBatcher.next` and `PgBatcher.nextUnsorted` in this module.
   */
  target: i32 = -1
  /**
   * The handle `take` gave for the run's execution, and how many takes it has had, mod `PG_BATCH_USES`.
   * @internal Used by `PgBatcher.take` and `PgBatcher.run` in this module.
   */
  handle: i32 = -1
  /** @internal Used by `PgBatcher.take` in this module. */
  uses: i32 = 0
  /** @internal Used by `PgBatcher.take`, `PgBatcher.run`, `PgBatcher.next` and `PgBatcher.nextUnsorted` in this module. */
  open: boolean = false
  /** @internal Used by `PgBatcher.quietRun`, `PgBatcher.end`, `PgBatcher.fail`, `PgBatcher.next` and `PgBatcher.nextUnsorted` in this module. */
  ended: boolean = false
  /** @internal Used by `PgBatcher.row`, `PgBatcher.fail`, `PgBatcher.next` and `PgBatcher.nextUnsorted` in this module. */
  failed: boolean = false

  constructor() {
    this.tags = []
    this.first = []
    this.had = []
  }

  /**
   * Opens the run for `keys` keys, none of whose rows have been read.
   * @internal Used by `PgBatcher.take` in this module.
   */
  reset(keys: i32): void {
    this.open = true
    this.keys = keys
    this.cur = 0
    this.curRows = false
    this.at = 0
    this.target = -1
    this.ended = false
    this.failed = false
    for (let k: i32 = 0; k < keys && k < toI32(this.had.length); k++) {
      this.had[k] = false
    }
  }
}

/**
 * Batches keyed reads of one statement shape, sans-IO like `PgConnection`: it
 * reads no clock and makes no socket. Each request is a key and the caller's
 * `tag`, queued by `addInt` or `addText`. When a connection is free,
 * `take(conn)` binds up to `maxRequests` of them, and up to `maxBytes` of keys,
 * as one execution of `sql`, each distinct key once (a key whose probe of the
 * batcher's table passes 32 occupied slots, which takes keys chosen to collide,
 * is bound again and answered the same), and answers the execution's run handle.
 *
 * Each `PG_ROW` of that execution goes to `row(run, conn)`, its `PG_COMPLETE`
 * to `end(run)`, and an error or a lost connection to `fail(run)`; after each,
 * `next(run)` answers events until `PG_BATCH_NONE`, `tag` naming the request
 * each is about. Every row goes to every request for its key, and every request
 * gets one last event: `PG_BATCH_DONE`, `PG_BATCH_MISSING` or
 * `PG_BATCH_FAILED`.
 *
 * Sorted (the default), rows come in key order and a key's last events come as
 * soon as a later key's row does; with `sorted` false, rows come in any order,
 * each answered at once, and every last event waits for `end` or `fail`, then
 * comes in key order. A batch with `binary` set comes in binary format: its
 * rows are read with the binary decoders, `binaryInt` for each ordinal, and the
 * caller's `binary.failed` is left as it was.
 *
 * Nothing outlives its execution: a run is free again once the events `end` or
 * `fail` owe are answered, and its handle is then spent. What the server or the
 * network can send after that — a second `PG_COMPLETE`, a row or an error after
 * one, a lost connection — goes to a spent handle, and `row`, `end` and `fail`
 * count it in `stray` and do nothing, even once `take` has given the run out
 * again under a new handle. The ordinal each row carries comes from the server
 * and is checked before it routes anything.
 *
 * What panics is only the program's own misuse: a handle out of the range
 * `take` can give (-1 or any negative, or `runs` * 2^20 or more), or `row`,
 * `end` or `fail` before `next(run)` has answered `PG_BATCH_NONE` for the event
 * before. A handle in that range that `take` never gave is spent like any
 * other: counted in `stray`, not a panic.
 */
export class PgBatcher {
  /** The prepared statement's name. */
  readonly name: string
  /** The statement to prepare under `name` (`PgPool.register` or `PgConnection.prepare`, no parameter types); each row's last column is the ordinal it routes by. */
  readonly sql: string
  // The queue, a ring: each request's tag, its key's hash and encoded size,
  // and the key: an int8, or a window of `store`, where text keys sit in the
  // order they were added, from the oldest's start to `storeEnd`.
  private readonly qTags: i32[]
  private readonly qHashes: i32[]
  private readonly qSizes: i32[]
  private readonly qInts: i64[]
  private readonly qStarts: i32[]
  private readonly qLengths: i32[]
  private readonly store: u8[]
  // `take`'s open-addressed table of the keys it has bound, each a key number
  // plus one, 0 for an empty slot; and for each key, its slot (-1 when its
  // probe stopped) and its first request. Grown by `take` as it binds.
  private table: i32[]
  private keySlots: i32[]
  private keyEntries: i32[]
  private keyCounts: i32[]
  private takenKeys: i32[]
  private readonly runs: PgBatchRun[]
  /** The request the last `next(run)` answered about; -1 for none. */
  tag: i32 = -1
  /** The number of runs failed by a bad ordinal (missing, NULL, not an integer, or naming no key still open; with `sorted` false, any key of the run is open), stopping at 2^31 - 1: each counts its first refused row, and the rows after it, dropped with the failed run, are not counted. */
  refused: i32 = 0
  /** The number of `row`, `end` and `fail` calls on a spent handle, each ignored, stopping at 2^31 - 1. */
  stray: i32 = 0
  /**
   * The most requests one execution takes, from `PgBatchConfig.maxRequests`.
   * @internal Used by `PgCarrier.routeBatch` in std/net/postgres-carrier.ts.
   */
  readonly maxRequests: i32
  private readonly keyType: i32
  private readonly maxBytes: i32
  private readonly binary: boolean
  private readonly sorted: boolean
  private storeEnd: i32 = 0
  private head: i32 = 0
  private count: i32 = 0

  /**
   * A batcher for `config`; panics when a name or query is empty or holds a NUL, or a cap is out
   * of range.
   *
   * @param config The statement shape and caps, read once here: later changes to it do nothing.
   *   `maxRequests` is 1 to 65536, `maxBytes` at least 22, `queueSize` 1 to 2^20, `runs` 1 to
   *   1024, and `queueBytes` at least 0 (a text batcher with 0 can queue only empty keys).
   */
  constructor(config: PgBatchConfig) {
    const keyType: i32 = config.keyType
    if (keyType !== PG_BATCH_INT && keyType !== PG_BATCH_TEXT) {
      panic("nish/net/postgres: a PgBatchConfig keyType out of range")
    }
    if (
      config.name.length === 0 ||
      config.select.length === 0 ||
      pgHasNul(config.name) ||
      pgHasNul(config.select) ||
      pgHasNul(config.orderBy)
    ) {
      panic("nish/net/postgres: a PgBatchConfig name or query empty or with a NUL")
    }
    const maxRequests: i32 = config.maxRequests
    if (
      maxRequests < 1 ||
      maxRequests > PG_BATCH_MAX_REQUESTS ||
      config.maxBytes < PG_BATCH_MIN_BYTES ||
      config.maxBytes > PG_MAX_CAP ||
      config.queueSize < 1 ||
      config.queueSize > PG_BATCH_MAX_QUEUE ||
      config.queueBytes < 0 ||
      config.queueBytes > PG_MAX_CAP ||
      config.runs < 1 ||
      config.runs > PG_BATCH_MAX_RUNS
    ) {
      panic("nish/net/postgres: a PgBatchConfig cap out of range")
    }
    this.keyType = keyType
    this.maxRequests = maxRequests
    this.maxBytes = config.maxBytes
    this.binary = config.binary
    this.sorted = config.sorted
    this.name = config.name
    const type: string = keyType === PG_BATCH_INT ? "int8" : "text"
    const order: string = config.orderBy.length > 0 ? `, ${config.orderBy}` : ""
    let tail: string = ` order by q.ord${order}`
    if (!config.sorted) {
      tail = config.orderBy.length > 0 ? ` order by ${config.orderBy}` : ""
    }
    this.sql = `select t.*, q.ord from unnest($1::${type}[]) with ordinality as q(key, ord) cross join lateral (${config.select}) as t${tail}`
    const queueSize: i32 = config.queueSize
    this.qTags = new Array<i32>(queueSize)
    this.qHashes = new Array<i32>(queueSize)
    this.qSizes = new Array<i32>(queueSize)
    const text: boolean = keyType === PG_BATCH_TEXT
    const intSize: i32 = text ? 0 : queueSize
    const textSize: i32 = text ? queueSize : 0
    const storeSize: i32 = text ? config.queueBytes : 0
    this.qInts = new Array<i64>(intSize)
    this.qStarts = new Array<i32>(textSize)
    this.qLengths = new Array<i32>(textSize)
    this.store = new Array<u8>(storeSize)
    this.table = []
    this.keySlots = []
    this.keyEntries = []
    this.keyCounts = []
    this.takenKeys = []
    this.runs = []
    for (let r: i32 = 0; r < config.runs; r++) {
      this.runs.push(new PgBatchRun())
    }
  }

  /**
   * How many requests wait for `take`.
   *
   * @returns The requests queued and not yet taken into a batch.
   */
  waiting(): i32 {
    return this.count
  }

  /**
   * Drops the oldest waiting request, so that a carrier that cannot reach the
   * server fails its requests rather than holds them.
   *
   * @returns The dropped request's tag, or -1 when none waits.
   * @internal Used by `PgCarrier.next` in std/net/postgres-carrier.ts.
   */
  shed(): i32 {
    const count: i32 = this.count
    const tags: i32[] = this.qTags
    const head: i32 = this.head
    // `head` is a slot of the ring while a request waits; the test states that bound for the prover.
    if (count <= 0 || head < 0 || head >= toI32(tags.length)) {
      return -1
    }
    const tag: i32 = tags[head]
    this.head = head + 1 === toI32(tags.length) ? 0 : head + 1
    this.count = count - 1
    if (count === 1) {
      this.storeEnd = 0
    }
    return tag
  }

  /**
   * Queues a request for the int8 `key`; false when `queueSize` are waiting. Panics on a text
   * batcher.
   *
   * @param key The key the statement's `q.key` is bound to.
   * @param tag The caller's own number for the request, which `tag` holds when `next(run)`
   *   answers an event about it; best not -1, which `tag` holds for none.
   * @returns True when the request was queued.
   */
  addInt(key: i64, tag: i32): boolean {
    if (this.keyType !== PG_BATCH_INT) {
      panic("nish/net/postgres: PgBatcher.addInt on a text batcher")
    }
    const q: i32 = this.slotToAdd()
    const ints: i64[] = this.qInts
    // `slotToAdd` answers a slot of the ring, which `qInts` is on an int8 batcher; the test states that for the prover.
    if (q < 0 || q >= toI32(ints.length)) {
      return false
    }
    ints[q] = key
    return this.added(q, tag, pgIntHash(key), pgDecimalLength(key))
  }

  /**
   * Queues a request for the text key `bytes[start, start + length)`,
   * which is copied; false when the key is not UTF-8 or holds a NUL (the
   * server would fail the whole execution over it), `queueSize` are waiting,
   * the key would not fit in `queueBytes` beside those waiting, or it is too
   * long for one execution's `maxBytes`. Panics on an int8 batcher, or when
   * the window is not inside `bytes`.
   *
   * @param bytes The buffer holding the key; only the window is read, and the caller may reuse
   *   the buffer as soon as the call returns.
   * @param start The index of the key's first byte in `bytes`.
   * @param length The key's length in bytes, 0 for the empty key.
   * @param tag The caller's own number for the request, which `tag` holds when `next(run)`
   *   answers an event about it; best not -1, which `tag` holds for none.
   * @returns True when the request was queued.
   */
  addText(bytes: u8[], start: i32, length: i32, tag: i32): boolean {
    if (this.keyType !== PG_BATCH_TEXT) {
      panic("nish/net/postgres: PgBatcher.addText on an int8 batcher")
    }
    if (start < 0 || length < 0 || length > toI32(bytes.length) - start) {
      panic("nish/net/postgres: PgBatcher.addText outside its source")
    }
    // Inside `bytes`, by the test above.
    const end: i32 = toI32(toI64(start) + toI64(length))
    if (!pgIsText(bytes, start, end)) {
      return false
    }
    // The element as `arrayElement` writes it: quoted, `"` and `\` escaped;
    // and FNV-1a, a byte a step.
    let escapes: i32 = 0
    let h: u32 = 2166136261
    for (let i: i32 = start; i < end && i < toI32(bytes.length); i++) {
      const c: u8 = bytes[i]
      if ((toI32(c) === PG_QUOTE || toI32(c) === PG_BACKSLASH) && escapes < length) {
        escapes += 1
      }
      h = fnv1aStep(h, toU32(c))
    }
    // With the array's two braces, within `maxBytes`, so the size fits an `i32`.
    if (toI64(length) + toI64(escapes) + toI64(4) > toI64(this.maxBytes)) {
      return false
    }
    const size: i32 = toI32(toI64(length) + toI64(escapes) + toI64(2))
    const q: i32 = this.slotToAdd()
    if (q < 0) {
      return false
    }
    const store: u8[] = this.store
    const starts: i32[] = this.qStarts
    const lengths: i32[] = this.qLengths
    const cap: i32 = toI32(store.length)
    let at: i32 = this.storeEnd
    // `storeEnd` lies in the store, and `q` is a slot of the ring, which `qStarts` and
    // `qLengths` are on a text batcher; the test states those bounds for the prover.
    if (at < 0 || at > cap || q >= toI32(starts.length) || q >= toI32(lengths.length)) {
      return false
    }
    if (length > cap - at) {
      // The waiting keys are moved to the front, the room the taken ones left after them.
      // Refused first when even that would not make room, so a full store is not moved for nothing.
      const head: i32 = this.head
      let from: i32 = at
      if (this.count > 0 && head >= 0 && head < toI32(starts.length)) {
        from = starts[head]
      }
      // The oldest waiting key starts in the store's used part; the test states that for the prover.
      if (from < 0 || from > at || toI64(length) + toI64(at) - toI64(from) > toI64(cap)) {
        return false
      }
      copyBytes(store, 0, store, from, at - from)
      let w: i32 = head
      for (let i: i32 = 0; i < this.count; i++) {
        // `w` walks the ring from `head`, and each waiting key starts at or after the oldest's.
        if (w < 0 || w >= toI32(starts.length)) {
          break
        }
        const s: i32 = starts[w]
        if (s >= from && s >= 0) {
          starts[w] = s - from
        }
        w += 1
        if (w === toI32(starts.length)) {
          w = 0
        }
      }
      at -= from
      this.storeEnd = at
    }
    copyBytes(store, at, bytes, start, length)
    // `copyBytes` checked that the key fits after `at`.
    this.storeEnd = toI32(toI64(at) + toI64(length))
    starts[q] = at
    lengths[q] = length
    return this.added(q, tag, toI32(h >> 1), size)
  }

  /** The ring slot the next request goes in, or -1 when the queue is full. */
  private slotToAdd(): i32 {
    const size: i32 = toI32(this.qTags.length)
    const head: i32 = this.head
    const count: i32 = this.count
    // `head` is a slot of the ring and `count` at most its size; the test states those bounds for the prover.
    if (count < 0 || count >= size || head < 0 || head >= size) {
      return -1
    }
    // Below twice the ring's size, at most 2^21.
    const at: i64 = toI64(head) + toI64(count)
    return toI32(at < toI64(size) ? at : at - toI64(size))
  }

  /** Records the request `slotToAdd` placed at `q`; false, and nothing recorded, only when `q` is not a slot of the ring. */
  private added(q: i32, tag: i32, hash: i32, size: i32): boolean {
    const tags: i32[] = this.qTags
    const hashes: i32[] = this.qHashes
    const sizes: i32[] = this.qSizes
    const count: i32 = this.count
    // `q` is a free slot of the ring, which all three are; the test states that for the prover.
    if (
      q < 0 ||
      q >= toI32(tags.length) ||
      q >= toI32(hashes.length) ||
      q >= toI32(sizes.length) ||
      count < 0 ||
      count >= toI32(tags.length)
    ) {
      return false
    }
    tags[q] = tag
    hashes[q] = hash
    sizes[q] = size
    this.count = count + 1
    return true
  }

  /** Whether the keys of the queued requests `a` and `b` are equal. */
  // Both are slots of the ring holding waiting keys, which lie in the store; the tests
  // state those bounds for the prover (false outside them binds the key again, as a long probe does).
  private sameKey(a: i32, b: i32): boolean {
    if (this.keyType === PG_BATCH_INT) {
      const ints: i64[] = this.qInts
      if (a < 0 || b < 0 || a >= toI32(ints.length) || b >= toI32(ints.length)) {
        return false
      }
      return ints[a] === ints[b]
    }
    const starts: i32[] = this.qStarts
    const lengths: i32[] = this.qLengths
    const store: u8[] = this.store
    if (a < 0 || b < 0 || a >= toI32(starts.length) || b >= toI32(starts.length)) {
      return false
    }
    if (a >= toI32(lengths.length) || b >= toI32(lengths.length)) {
      return false
    }
    const n: i32 = lengths[a]
    if (n !== lengths[b]) {
      return false
    }
    let x: i32 = starts[a]
    let y: i32 = starts[b]
    for (let i: i32 = 0; i < n; i++) {
      if (x < 0 || y < 0 || x >= toI32(store.length) || y >= toI32(store.length)) {
        return false
      }
      if (store[x] !== store[y]) {
        return false
      }
      x += 1
      y += 1
    }
    return true
  }

  /**
   * `take(conn)` when `clock` says a batch is due at `nowUs`, with `inFlight`
   * of the program's executions or groups running (`PgPool.inFlight()`), and
   * the batch taken recorded in `clock`; -1 when it is not due or `take`
   * answers -1. The program calls `clock.arrived(now)` for each request it
   * adds. Panics when the clock's waiting count is not this batcher's, or its
   * `maxCount` is below `maxRequests`.
   *
   * @param conn The free connection to bind the batch on, as `take` takes it.
   * @param clock The clock that mirrors this batcher's queue, one `arrived` per request added.
   * @param nowUs The time now, in the clock's microseconds.
   * @param inFlight The program's executions or groups still running, for the idle bypass.
   * @returns The run handle `take` answered, or -1 when no batch was taken.
   */
  takeDue(conn: PgConnection, clock: PgBatchClock, nowUs: i64, inFlight: i32): i32 {
    if (clock.waiting() !== this.count || clock.maxCount < this.maxRequests) {
      panic("nish/net/postgres: PgBatcher.takeDue with a clock that does not mirror the batcher")
    }
    if (clock.check(nowUs, inFlight) === PG_CLOCK_WAIT) {
      return -1
    }
    const before: i32 = this.count
    const r: i32 = this.take(conn)
    const after: i32 = this.count
    if (r >= 0 && before >= 0 && after >= 0) {
      clock.started(before - after, nowUs)
    }
    return r
  }

  /**
   * Binds the oldest waiting requests on `conn` as one execution of `sql`,
   * prepared there already, and answers its run's handle, which names this
   * execution and no later one of the same run; the caller ends the group
   * (`sync()`, or `PgPool.send()`). It takes up to `maxRequests` requests,
   * oldest first, and stops at the first whose key would pass `maxBytes` or
   * the connection's `maxOutput`; those not taken stay queued. -1, and
   * nothing written, when none waits, every run is in flight, or `conn`
   * refused the bind or the first key.
   *
   * @param conn A connection with no bind open, on which `sql` has been prepared under `name`.
   * @returns The run handle, from 0 to `runs` * 2^20 - 1, to pass to `row`, `end`, `fail` and
   *   `next` for this execution's events; or -1.
   */
  take(conn: PgConnection): i32 {
    const count: i32 = this.count
    if (count <= 0) {
      return -1
    }
    const runs: PgBatchRun[] = this.runs
    let r: i32 = -1
    for (let i: i32 = 0; i < toI32(runs.length); i++) {
      if (!runs[i].open) {
        r = i
        break
      }
    }
    if (r < 0 || r >= toI32(runs.length)) {
      return -1
    }
    const run: PgBatchRun = runs[r]
    if (!(this.binary ? conn.bindStartBinary(this.name) : conn.bindStart(this.name))) {
      return -1
    }
    if (!conn.arrayStart()) {
      conn.bindCancel()
      return -1
    }
    const tags: i32[] = this.qTags
    const hashes: i32[] = this.qHashes
    const sizes: i32[] = this.qSizes
    const maxRequests: i32 = this.maxRequests
    const maxBytes: i32 = this.maxBytes
    let keys: i32 = 0
    let taken: i32 = 0
    let bytes: i32 = 2
    // `q` walks the ring from `head`, one slot per request taken; the tests on it, and on the
    // key-table entries below, state for the prover the bounds the queue and `grow` keep.
    let q: i32 = this.head
    // The outer loop runs once for each size the arrays grow to: held in constants, they cost
    // the inner one, which every request goes through, no reload.
    while (true) {
      const { table, keySlots, keyEntries, keyCounts, takenKeys } = this
      // A power of two, at least 2, by `grow`; -1 before the first.
      const mask: i32 = toI32(table.length) - 1
      while (taken < count && taken < maxRequests && taken < toI32(takenKeys.length)) {
        if (q < 0 || q >= toI32(tags.length) || q >= toI32(hashes.length) || q >= toI32(sizes.length)) {
          break
        }
        // Probe for the key: a slot holding it, or the empty slot it would take;
        // -1 after `PG_BATCH_PROBES` occupied ones, when the key is bound again,
        // its own ordinal and rows, and left out of the table.
        const hash: i32 = hashes[q]
        let slot: i32 = hash & mask
        let k: i32 = -1
        let probes: i32 = 0
        while (probes < PG_BATCH_PROBES) {
          if (slot < 0 || slot >= toI32(table.length)) {
            probes = PG_BATCH_PROBES
            break
          }
          const held: i32 = table[slot]
          if (held <= 0) {
            break
          }
          const seen: i32 = held - 1
          if (seen >= toI32(keyEntries.length)) {
            probes = PG_BATCH_PROBES
            break
          }
          const e: i32 = keyEntries[seen]
          if (e >= 0 && e < toI32(hashes.length) && hashes[e] === hash && this.sameKey(e, q)) {
            k = seen
            break
          }
          probes += 1
          // Steps of 1, 2, 3, ...: over a power of two they reach every slot once.
          slot = toI32((toI64(slot) + toI64(probes)) & toI64(mask))
        }
        if (probes >= PG_BATCH_PROBES) {
          slot = -1
        }
        if (k < 0) {
          let comma: i32 = 0
          if (keys > 0) {
            comma = 1
          }
          const size: i32 = sizes[q]
          const added: i32 = keys
          // A key is one of the taken, fewer than `grow`'s arrays hold.
          if (
            toI64(size) + toI64(comma) > toI64(maxBytes) - toI64(bytes) ||
            added < 0 ||
            added >= toI32(keySlots.length) ||
            added >= toI32(keyEntries.length) ||
            added >= toI32(keyCounts.length)
          ) {
            break
          }
          // Past `keys` until the bind succeeds, so unread if it does not.
          keySlots[added] = slot
          keyEntries[added] = q
          keyCounts[added] = 0
          if (!this.bindKey(conn, q)) {
            break
          }
          // At most `maxBytes`, by the test above.
          bytes = toI32(toI64(bytes) + toI64(size) + toI64(comma))
          k = added
          keys = added + 1
          if (slot >= 0 && slot < toI32(table.length)) {
            table[slot] = keys
          }
        }
        // A key's count is of the requests taken so far.
        if (k < 0 || k >= toI32(keyCounts.length)) {
          break
        }
        const kc: i32 = keyCounts[k]
        if (kc < 0 || kc >= count || taken >= toI32(takenKeys.length)) {
          break
        }
        keyCounts[k] = kc + 1
        takenKeys[taken] = k
        taken += 1
        q += 1
        if (q === toI32(tags.length)) {
          q = 0
        }
      }
      // Below the arrays' length, the inner loop stopped at a key that did not fit.
      if (taken < toI32(takenKeys.length) || taken >= count || taken >= maxRequests) {
        break
      }
      this.grow(keys)
    }
    const { table, keySlots, keyCounts, takenKeys } = this
    for (let k: i32 = 0; k < keys && k < toI32(keySlots.length); k++) {
      const slot: i32 = keySlots[k]
      if (slot >= 0 && slot < toI32(table.length)) {
        table[slot] = 0
      }
    }
    if (taken === 0) {
      conn.bindCancel()
      return -1
    }
    // The requests grouped by key, each key's in the order they were added.
    if (toI32(run.tags.length) < taken) {
      // Sized by this take, not by the largest before it, which another run answered.
      // Grown together: `first` holds one more than `tags`, which bounds the keys too.
      // `room` is never negative; the test on it states so for the prover.
      let room: i32 = PG_BATCH_MIN_GROWTH
      while (room > 0 && room < taken && room < 65536) {
        room *= 2
      }
      if (room < 0 || room > toI32(takenKeys.length)) {
        room = toI32(takenKeys.length)
      }
      run.tags = new Array<i32>(room)
      run.first = new Array<i32>(toI32(toI64(room) + toI64(1)))
      if (!this.sorted) {
        run.had = new Array<boolean>(room)
      }
    }
    const first: i32[] = run.first
    const runTags: i32[] = run.tags
    const uses: i32 = run.uses
    const n: i32 = toI32(runs.length)
    // `first` outgrows the keys and `tags` the requests, just above; `uses` counts below
    // `PG_BATCH_USES` (2^20) and there are at most `PG_BATCH_MAX_RUNS` (1024) runs.
    // The test states those bounds for the prover.
    if (
      keys >= toI32(first.length) ||
      toI32(first.length) < 1 ||
      taken > toI32(runTags.length) ||
      uses < 0 ||
      uses >= 1048576 ||
      n > 1024
    ) {
      conn.bindCancel()
      return -1
    }
    first[0] = 0
    let f: i32 = 0
    for (let k: i32 = 0; k < keys && k < toI32(keyCounts.length); k++) {
      if (k >= toI32(first.length) - 1) {
        break
      }
      const c: i32 = keyCounts[k]
      keyCounts[k] = f
      // The counts sum to `taken`.
      f = toI32(toI64(f) + toI64(c))
      first[k + 1] = f
    }
    let p: i32 = this.head
    for (let i: i32 = 0; i < taken && i < toI32(takenKeys.length); i++) {
      // `p` walks the ring as `q` did, and each key's next place lies inside its group.
      if (p < 0 || p >= toI32(tags.length)) {
        break
      }
      const k: i32 = takenKeys[i]
      if (k < 0 || k >= toI32(keyCounts.length)) {
        break
      }
      const at: i32 = keyCounts[k]
      if (at < 0 || at >= toI32(runTags.length)) {
        break
      }
      runTags[at] = tags[p]
      keyCounts[k] = at + 1
      p += 1
      if (p === toI32(tags.length)) {
        p = 0
      }
    }
    conn.arrayEnd()
    conn.bindEnd()
    run.reset(keys)
    // Below 2^20 * 1024 + 1024, by the test above.
    run.handle = toI32(toI64(uses) * toI64(n) + toI64(r))
    run.uses = uses + 1 === PG_BATCH_USES ? 0 : uses + 1
    this.head = q
    this.count = count - taken
    if (count === taken) {
      this.storeEnd = 0
    }
    return run.handle
  }

  /**
   * Grows `take`'s arrays past the requests they hold, which fill them, with
   * the take's first `keys` keys kept: to the next power of two, at least
   * `PG_BATCH_MIN_GROWTH` and at most `maxRequests`, and the table to at least
   * twice that, so it is at most half full. Called as `take` fills them, not
   * sized from the queue: `maxBytes` or the connection can stop a take after a
   * few of a long queue. The next key is not tested first, so a take one of them
   * stops just as its arrays fill has doubled them unused.
   */
  private grow(keys: i32): void {
    const oldEntries: i32[] = this.keyEntries
    const oldCounts: i32[] = this.keyCounts
    const oldTaken: i32[] = this.takenKeys
    let size: i32 = PG_BATCH_MIN_GROWTH
    while (size > 0 && size <= toI32(oldTaken.length) && size < 65536) {
      size *= 2
    }
    if (size > this.maxRequests) {
      size = this.maxRequests
    }
    // Twice `size`, rounded up to a power of two: at most 2^17.
    let tableSize: i32 = 2
    while (tableSize > 0 && tableSize / 2 < size && tableSize < 131072) {
      tableSize *= 2
    }
    const table: i32[] = new Array<i32>(tableSize)
    const slots: i32[] = new Array<i32>(size)
    const entries: i32[] = new Array<i32>(size)
    const counts: i32[] = new Array<i32>(size)
    const taken: i32[] = new Array<i32>(size)
    for (let i: i32 = 0; i < toI32(oldTaken.length) && i < toI32(taken.length); i++) {
      taken[i] = oldTaken[i]
    }
    const hashes: i32[] = this.qHashes
    const mask: i32 = toI32(table.length) - 1
    for (let k: i32 = 0; k < keys; k++) {
      // `k` is one of the keys the old arrays hold; the tests state that for the prover.
      if (
        k >= toI32(oldEntries.length) ||
        k >= toI32(oldCounts.length) ||
        k >= toI32(entries.length) ||
        k >= toI32(counts.length) ||
        k >= toI32(slots.length)
      ) {
        break
      }
      const e: i32 = oldEntries[k]
      entries[k] = e
      counts[k] = oldCounts[k]
      slots[k] = -1
      if (e < 0 || e >= toI32(hashes.length)) {
        continue
      }
      // The first empty slot of the key's probe, as `take` finds it, or none within the bound.
      let slot: i32 = hashes[e] & mask
      for (let probes: i32 = 1; probes <= PG_BATCH_PROBES; probes++) {
        if (slot < 0 || slot >= toI32(table.length)) {
          break
        }
        if (table[slot] === 0) {
          table[slot] = k + 1
          slots[k] = slot
          break
        }
        slot = toI32((toI64(slot) + toI64(probes)) & toI64(mask))
      }
    }
    this.table = table
    this.keySlots = slots
    this.keyEntries = entries
    this.keyCounts = counts
    this.takenKeys = taken
  }

  /** Writes the queued request `q`'s key as the open array's next element; false when `conn` has no room. */
  // `q` is a slot of the ring holding a waiting key; the tests state that for the prover.
  private bindKey(conn: PgConnection, q: i32): boolean {
    if (this.keyType === PG_BATCH_INT) {
      const ints: i64[] = this.qInts
      if (q < 0 || q >= toI32(ints.length)) {
        return false
      }
      return conn.arrayInt(ints[q])
    }
    const starts: i32[] = this.qStarts
    const lengths: i32[] = this.qLengths
    if (q < 0 || q >= toI32(starts.length) || q >= toI32(lengths.length)) {
      return false
    }
    return conn.arrayElement(this.store, starts[q], lengths[q])
  }

  /** The run handle `h` names while its execution's events are owed; null once it is spent. Panics on a handle `take` cannot give. */
  private run(h: i32): PgBatchRun | null {
    const runs: PgBatchRun[] = this.runs
    const n: i32 = toI32(runs.length)
    // `n * PG_BATCH_USES` (2^20) in an `i64`.
    if (n <= 0 || h < 0 || toI64(h) >= toI64(n) * toI64(1048576)) {
      panic("nish/net/postgres: a PgBatcher run out of range")
    }
    const at: i32 = h % n
    // In [0, n), as `h` and `n` are positive; the test states that for the prover.
    if (at < 0 || at >= toI32(runs.length)) {
      return null
    }
    const run: PgBatchRun = runs[at]
    if (run.handle !== h || !run.open) {
      return null
    }
    return run
  }

  /** The run handle `h` names, not ended and with its events all answered; null, counted in `stray`, once it is spent. */
  private quietRun(h: i32, what: string): PgBatchRun | null {
    const run: PgBatchRun | null = this.run(h)
    if (run === null) {
      const stray: i32 = this.stray
      if (stray < 2147483647) {
        this.stray = stray + 1
      }
      return null
    }
    if (run.target >= 0 || run.ended) {
      panic(`nish/net/postgres: PgBatcher.${what} before next(run) answered PG_BATCH_NONE`)
    }
    return run
  }

  /**
   * Routes `conn`'s current row, of run `r`'s execution, by the ordinal in
   * its last column: `next(r)` then answers `PG_BATCH_ROW` for each request
   * of its key, after the last events of the keys before it (with `sorted`
   * false, at once: no last event comes before `end`). False, and the
   * row dropped, when the run has failed; and when the ordinal is NULL, not
   * an integer, or names no key still open (one out of range, or, sorted,
   * one before the key the last row was for): that counts in `refused` and
   * fails the run; and on a spent handle, which counts in `stray`. Panics on a handle
   * `take` cannot give, or when the run's events are not all answered.
   *
   * @param r The run handle `take` answered for the execution the row belongs to.
   * @param conn The connection whose `next()` has just answered `PG_ROW` for that execution.
   * @returns True when the row was routed, and `next(r)` answers its `PG_BATCH_ROW` events.
   */
  row(r: i32, conn: PgConnection): boolean {
    const run: PgBatchRun | null = this.quietRun(r, "row")
    if (run === null) {
      return false
    }
    if (run.failed) {
      return false
    }
    const columns: i32 = conn.columns
    let last: i32 = -1
    if (columns > 0) {
      last = columns - 1
    }
    let ordinal: i64 = 0
    let bad: boolean = last < 0 || conn.isNull(last)
    if (!bad && this.binary) {
      // Read without touching `binary.failed`, which belongs to the program's own decoding.
      const failed: boolean = conn.binary.failed
      conn.binary.failed = false
      ordinal = conn.binaryInt(last)
      bad = conn.binary.failed
      conn.binary.failed = failed
    } else if (!bad) {
      // Read without touching `text.failed`, which belongs to the program's own decoding.
      const failed: boolean = conn.text.failed
      conn.text.failed = false
      ordinal = conn.int(last)
      bad = conn.text.failed
      conn.text.failed = failed
    }
    // Ordinals count from 1 and, sorted, come in order: a row may name the current key again, never one before it.
    let least: i64 = 1
    if (this.sorted) {
      const cur: i32 = run.cur
      least = toI64(cur) + toI64(1)
    }
    if (bad || ordinal < least || ordinal < 1 || ordinal > toI64(run.keys)) {
      const refused: i32 = this.refused
      if (refused < 2147483647) {
        this.refused = refused + 1
      }
      run.failed = true
      return false
    }
    // From 0 to `keys` - 1, by the test above.
    const target: i32 = toI32(ordinal - 1)
    run.target = target
    const had: boolean[] = run.had
    if (!this.sorted && target >= 0 && target < toI32(had.length)) {
      had[target] = true
    }
    return true
  }

  /**
   * Ends run `r`'s execution, on its `PG_COMPLETE`: `next(r)` then closes every request left.
   * Ignores a spent handle, and panics, as `row` does.
   *
   * @param r The run handle `take` answered for the execution.
   */
  end(r: i32): void {
    const run: PgBatchRun | null = this.quietRun(r, "end")
    if (run !== null) {
      run.ended = true
    }
  }

  /**
   * Fails run `r`'s execution, on its `PG_ERROR` or `PG_LOST`: `next(r)` then answers
   * `PG_BATCH_FAILED` for every request left. Ignores a spent handle, and panics, as `row` does.
   *
   * @param r The run handle `take` answered for the execution.
   */
  fail(r: i32): void {
    const run: PgBatchRun | null = this.quietRun(r, "fail")
    if (run !== null) {
      run.failed = true
      run.ended = true
    }
  }

  // Names key `key`'s next unanswered request as `tag`; false when it has none left.
  // `key` is one of the run's, `first` holds one more than its keys, and `at` counts the key's
  // answered requests, inside its group of `tags`: the tests state those bounds for the prover.
  private emit(run: PgBatchRun, key: i32): boolean {
    const first: i32[] = run.first
    const tags: i32[] = run.tags
    const a: i32 = run.at
    if (key < 0 || key >= toI32(first.length) - 1 || a < 0) {
      return false
    }
    const from: i32 = first[key]
    const to: i32 = first[key + 1]
    if (from < 0 || to < 0 || to < from || a >= to - from) {
      return false
    }
    // Below `to`, by the test above.
    const at: i32 = toI32(toI64(from) + toI64(a))
    if (at < 0 || at >= toI32(tags.length)) {
      return false
    }
    run.at = a + 1
    this.tag = tags[at]
    return true
  }

  /**
   * The next event `row`, `end` or `fail` owes on run `r`, with `tag` the
   * request it is about; `PG_BATCH_NONE`, and `tag` -1, when there is none.
   * Once `end` or `fail` has had all its events the run is over, free for
   * `take` again, and its handle spent: `PG_BATCH_NONE` ever after. Panics
   * on a handle `take` cannot give.
   *
   * @param r The run handle `take` answered for the execution.
   * @returns A `PG_BATCH_*` event: call again until it is `PG_BATCH_NONE`.
   */
  next(r: i32): i32 {
    const found: PgBatchRun | null = this.run(r)
    this.tag = -1
    if (found === null) {
      return PG_BATCH_NONE
    }
    const run: PgBatchRun = found
    if (!this.sorted) {
      return this.nextUnsorted(run)
    }
    // The keys before the row's, or every key once the execution is over, have had all their rows.
    let limit: i32 = run.cur
    if (run.target >= 0) {
      limit = run.target
    } else if (run.ended) {
      limit = run.keys
    }
    let cur: i32 = run.cur
    while (cur < limit && cur < toI32(run.tags.length)) {
      if (this.emit(run, cur)) {
        if (run.failed) {
          return PG_BATCH_FAILED
        }
        return run.curRows ? PG_BATCH_DONE : PG_BATCH_MISSING
      }
      cur += 1
      run.cur = cur
      run.at = 0
      run.curRows = false
    }
    if (run.target >= 0 && cur < toI32(run.tags.length)) {
      run.curRows = true
      if (this.emit(run, cur)) {
        return PG_BATCH_ROW
      }
      run.target = -1
      run.at = 0
    }
    if (run.ended && run.cur >= run.keys) {
      run.open = false
    }
    return PG_BATCH_NONE
  }

  // `next` with `sorted` false: the row's `PG_BATCH_ROW` events at once, and
  // every last event only once the execution is over, `cur` walking the keys.
  private nextUnsorted(run: PgBatchRun): i32 {
    if (run.target >= 0) {
      if (this.emit(run, run.target)) {
        return PG_BATCH_ROW
      }
      run.target = -1
      run.at = 0
    }
    if (!run.ended) {
      return PG_BATCH_NONE
    }
    const had: boolean[] = run.had
    let cur: i32 = run.cur
    while (cur >= 0 && cur < run.keys && cur < toI32(had.length)) {
      if (this.emit(run, cur)) {
        if (run.failed) {
          return PG_BATCH_FAILED
        }
        return had[cur] ? PG_BATCH_DONE : PG_BATCH_MISSING
      }
      cur += 1
      run.cur = cur
      run.at = 0
    }
    run.open = false
    return PG_BATCH_NONE
  }
}

// --- Batch timing --------------------------------------------------------------

/** 2^62 - 1, past any clock reading in microseconds; a clock sum stops there. */
const PG_CLOCK_MOST: i64 = 1073741824 * 4294967296 - 1

/**
 * `a + b` for two non-negative clock values, stopping at `PG_CLOCK_MOST`;
 * -1 for a negative one. Taken below the top, so it cannot overflow.
 */
const pgClockSum = (a: i64, b: i64): i64 => {
  if (a < 0 || b < 0) {
    return -1
  }
  const room: i64 = PG_CLOCK_MOST - a
  if (room < 0) {
    return PG_CLOCK_MOST
  }
  const left: i64 = room - b
  return left > 0 ? PG_CLOCK_MOST - left : PG_CLOCK_MOST
}

/** `PgBatchClock.check`: not yet; wait for an item or for `deadline()`. */
export const PG_CLOCK_WAIT: i32 = 0
/** `PgBatchClock.check`: `minCount` items are waiting, and the average asks no more. */
export const PG_CLOCK_COUNT: i32 = 1
/** `PgBatchClock.check`: the moving average of recent batches, times `factor`, is waiting. */
export const PG_CLOCK_AVERAGE: i32 = 2
/** `PgBatchClock.check`: the oldest item has waited `maxWaitUs`. */
export const PG_CLOCK_TIMER: i32 = 3
/** `PgBatchClock.check`: nothing is in flight and little has arrived lately, so the item goes at once. */
export const PG_CLOCK_IDLE: i32 = 4

const PG_CLOCK_MAX_COUNT: i32 = 1048576
const PG_CLOCK_MAX_LIGHT: i32 = 1024
// A minute: a longer wait is a stalled program, not a batching policy.
const PG_CLOCK_MAX_WAIT: i64 = 60000000
const PG_CLOCK_MAX_FACTOR: f64 = 64.0

/**
 * When a `PgBatchClock` starts a batch. The defaults are the fixed window:
 * a batch starts when `maxCount` items wait or the oldest has waited
 * `maxWaitUs`, whatever the load. To adapt, set `factor` (1.1 is a good
 * start), lower `minCount` (16), and turn on the idle bypass (`lightCount`
 * 8); `bench/pg-batch-clock.ts` measures each against the fixed windows.
 */
export class PgBatchClockConfig {
  /** The share of the recent batch size that must wait before a batch starts, 0 to 64; 0 leaves the average out, the fixed window. Above 1 batches grow until the timer bounds them (fewer statements, more wait); below 1 they shrink toward `minCount`. */
  factor: f64 = 0.0
  /** How far each batch moves the average, over 0 up to 1. Higher follows a change of load sooner and jumps more on one odd batch. */
  weight: f64 = 0.25
  /** The longest the oldest item waits for others, in microseconds, 0 to a minute: the most latency batching adds when the load is light. */
  maxWaitUs: i64 = 10000
  /** The window `lightCount` counts arrivals over, in microseconds, 0 to a minute. */
  lightWindowUs: i64 = 10000
  /** The most items one batch takes, `PgBatchConfig.maxRequests` for a batcher's clock. The count to start never passes it, so a backlog always starts by count. */
  maxCount: i32 = 32
  /** The fewest items that start a batch by count. Lower answers sooner under light load and spends more statements per item; `maxCount` is the fixed window. */
  minCount: i32 = 32
  /** The idle bypass: with nothing in flight and fewer than `lightCount` items arrived in the last `lightWindowUs`, an item goes at once. 0, the default, turns it off; up to 1024. */
  lightCount: i32 = 0
  /** The most items waiting, 1 to 2^20: `PgBatchConfig.queueSize` for a batcher's clock. */
  queueSize: i32 = 1024
}

/**
 * Says when to start a batch, sans-IO like `PgBatcher`: the program passes
 * the time, in microseconds from any fixed point, and the clock reads none.
 * It keeps the arrival time of each waiting item, oldest first, and the
 * moving average (EWMA) of the batches started. `check` answers the reason a
 * batch should start now, or `PG_CLOCK_WAIT`: the target count is waiting
 * (the larger of `minCount` and the average times `factor`, never more than
 * `maxCount`), the oldest has waited `maxWaitUs`, or, with the idle bypass on,
 * nothing is in flight and the load is light. `deadline()` is when the timer
 * fires, for a poll's timeout.
 *
 * Under a backlog the target is already waiting, so the batch starts by count
 * the moment a connection is free, and nothing waits on the timer; a batch
 * started by count is at least the target, so the average does not fall
 * while the backlog lasts. Only a batch the timer or the bypass starts can
 * be smaller than the average and pull it down, as the load falls.
 *
 * The program mirrors its queue: `arrived(now)` for each item queued,
 * `started(size, now)` for each batch taken, oldest items first. A
 * `PgBatcher` does both itself through `takeDue`; a program forming its own
 * batches calls them by hand. The fields after a start are for metrics.
 * Everything is allocated in the constructor; nothing per item.
 */
export class PgBatchClock {
  /** The moving average of the batch sizes started, 0 before the first. */
  average: f64 = 0.0
  /** The size of the last batch started, 0 before the first. */
  lastSize: i32 = 0
  /** Why the last batch started: the reason `check` last answered, `PG_CLOCK_WAIT` when it started without one. */
  lastReason: i32 = 0
  /** How long the oldest item of the last batch waited, in microseconds. */
  lastWaitUs: i64 = 0
  /** @internal Used by `PgBatcher.takeDue` in this module. */
  readonly maxCount: i32
  private readonly minCount: i32
  private readonly factor: f64
  private readonly weight: f64
  private readonly maxWaitUs: i64
  private readonly lightWindowUs: i64
  // The waiting items' arrival times, a ring from `head`; and the last
  // `lightCount` arrivals', a ring of their own, `lightAt` the next to write.
  private readonly times: i64[]
  private readonly light: i64[]
  private readonly starts: i64[]
  private head: i32 = 0
  private count: i32 = 0
  private lightAt: i32 = 0
  private lightSeen: i32 = 0
  private last: i64 = 0
  private due: i32 = 0

  /**
   * A clock for `config`; panics when a setting is out of the range its field names, or
   * `minCount` is above `maxCount`.
   *
   * @param config The settings, read once here: later changes to it do nothing.
   */
  constructor(config: PgBatchClockConfig) {
    const factor: f64 = config.factor
    const weight: f64 = config.weight
    if (
      config.maxCount < 1 ||
      config.maxCount > PG_CLOCK_MAX_COUNT ||
      config.minCount < 1 ||
      config.minCount > config.maxCount ||
      !(factor >= 0.0 && factor <= PG_CLOCK_MAX_FACTOR) ||
      !(weight > 0.0 && weight <= 1.0) ||
      config.maxWaitUs < 0 ||
      config.maxWaitUs > PG_CLOCK_MAX_WAIT ||
      config.lightCount < 0 ||
      config.lightCount > PG_CLOCK_MAX_LIGHT ||
      config.lightWindowUs < 0 ||
      config.lightWindowUs > PG_CLOCK_MAX_WAIT ||
      config.queueSize < 1 ||
      config.queueSize > PG_BATCH_MAX_QUEUE
    ) {
      panic("nish/net/postgres: a PgBatchClockConfig setting out of range")
    }
    this.maxCount = config.maxCount
    this.minCount = config.minCount
    this.factor = factor
    this.weight = weight
    this.maxWaitUs = config.maxWaitUs
    this.lightWindowUs = config.lightWindowUs
    this.times = new Array<i64>(config.queueSize)
    this.light = new Array<i64>(config.lightCount)
    this.starts = new Array<i64>(5)
  }

  /**
   * How many items wait for a batch.
   *
   * @returns The items queued and not yet started in a batch.
   */
  waiting(): i32 {
    return this.count
  }

  /**
   * Records an item queued at `nowUs`; false when `queueSize` are waiting. A
   * time before the last one given counts as the last one, so a clock that
   * steps back cannot make an item older than its neighbours. The clock's
   * times run from 0 to 2^52 microseconds (about 142 years); a time
   * outside that, here or in any other call, counts as the nearest end.
   *
   * @param nowUs The time the item was queued, in microseconds from the program's fixed point.
   * @returns True when the item was recorded.
   */
  arrived(nowUs: i64): boolean {
    const times: i64[] = this.times
    const ring: i32 = toI32(times.length)
    const head: i32 = this.head
    const count: i32 = this.count
    // Full at `count === ring`; below it, `head` is a slot of the ring, which the test states for the prover.
    if (count < 0 || count >= ring || head < 0 || head >= ring) {
      return false
    }
    const last: i64 = this.last
    const now: i64 = pgClockTime(nowUs < last ? last : nowUs)
    this.last = now
    // Below twice the ring's size, at most 2^21.
    const sum: i64 = toI64(head) + toI64(count)
    const at: i32 = toI32(sum < toI64(ring) ? sum : sum - toI64(ring))
    // `at` is a slot of the ring; the test states that bound for the prover.
    if (at < 0 || at >= toI32(times.length)) {
      return false
    }
    times[at] = now
    this.count = count + 1
    const light: i64[] = this.light
    const lights: i32 = toI32(light.length)
    const lightAt: i32 = this.lightAt
    // `lightAt` is a slot of the light ring when it has any; the test states that bound for the
    // prover, and skips an empty ring.
    if (lightAt >= 0 && lightAt < toI32(light.length)) {
      light[lightAt] = now
      const after: i32 = lightAt + 1
      this.lightAt = after === lights ? 0 : after
      const seen: i32 = this.lightSeen
      if (seen < lights) {
        this.lightSeen = seen + 1
      }
    }
    return true
  }

  /**
   * The count that starts a batch now.
   *
   * @returns The larger of `minCount` and the average times `factor`, at most `maxCount`.
   */
  target(): i32 {
    const scaled: f64 = Math.ceil(this.average * this.factor)
    let target: i32 = this.minCount
    if (scaled > toF64(target)) {
      target = toI32(scaled)
    }
    return target < this.maxCount ? target : this.maxCount
  }

  /**
   * The reason a batch should start at `nowUs`, with `inFlight` batches (or
   * groups) still running, or `PG_CLOCK_WAIT`. It only says; the program
   * starts the batch when a connection is free, then calls `started`.
   *
   * @param nowUs The time now, in the clock's microseconds.
   * @param inFlight The batches or groups still running; 0 or less lets the idle bypass fire.
   * @returns `PG_CLOCK_COUNT`, `PG_CLOCK_AVERAGE`, `PG_CLOCK_TIMER`, `PG_CLOCK_IDLE`, or
   *   `PG_CLOCK_WAIT`, always `PG_CLOCK_WAIT` when nothing waits. The next `started` records it
   *   as `lastReason`.
   */
  check(nowUs: i64, inFlight: i32): i32 {
    let reason: i32 = PG_CLOCK_WAIT
    if (this.count > 0) {
      const target: i32 = this.target()
      if (this.count >= target) {
        reason = target > this.minCount ? PG_CLOCK_AVERAGE : PG_CLOCK_COUNT
      } else if (this.waited(nowUs) >= this.maxWaitUs) {
        reason = PG_CLOCK_TIMER
      } else if (inFlight <= 0 && this.quiet(nowUs)) {
        reason = PG_CLOCK_IDLE
      }
    }
    this.due = reason
    return reason
  }

  /**
   * When the oldest waiting item will have waited `maxWaitUs`.
   *
   * @returns That time in the caller's microseconds, or -1 when none waits.
   */
  deadline(): i64 {
    const oldest: i64 = this.oldest()
    const wait: i64 = this.maxWaitUs
    // The times are clock times and `maxWaitUs` is at most a minute, so the sum is below 2^53;
    // the test states those bounds.
    if (oldest < 0 || oldest > 4503599627370496 || wait < 0 || wait > 60000000) {
      return -1
    }
    return pgClockSum(oldest, wait)
  }

  /**
   * Records a batch of the `size` oldest items started at `nowUs`, and moves
   * the average toward it; the first batch sets it. Panics when `size` is
   * below 1 or more than are waiting or than `maxCount`.
   *
   * @param size The number of items the batch took, oldest first.
   * @param nowUs The time the batch started, in the clock's microseconds; `lastWaitUs` is
   *   measured to it, and is 0 when it is before the oldest item's arrival.
   */
  started(size: i32, nowUs: i64): void {
    const count: i32 = this.count
    if (size < 1 || size > count || size > this.maxCount) {
      panic("nish/net/postgres: PgBatchClock.started with a size out of range")
    }
    // Measured to the oldest item before the batch takes it.
    const waited: i64 = this.waited(nowUs)
    const ring: i32 = toI32(this.times.length)
    const head: i32 = this.head
    const starts: i64[] = this.starts
    const due: i32 = this.due
    // `head` is a slot of the ring, which holds `count` items, and `due` one of the `PG_CLOCK_*`;
    // the test states those bounds for the prover.
    if (head < 0 || head >= ring || count < 0 || count > ring || due < 0 || due >= toI32(starts.length)) {
      return
    }
    // Below twice the ring's size, at most 2^21: `size` is at most `count`.
    const sum: i64 = toI64(head) + toI64(size)
    this.head = toI32(sum < toI64(ring) ? sum : sum - toI64(ring))
    this.count = count - size
    this.lastWaitUs = waited < 0 ? 0 : waited
    const n: f64 = toF64(size)
    this.average = this.lastSize === 0 ? n : this.average + this.weight * (n - this.average)
    this.lastSize = size
    this.lastReason = due
    const started: i64 = starts[due]
    // 2^52 batches cannot start in the clock's 2^52 microseconds.
    if (started >= 0 && started < 4503599627370496) {
      starts[due] = pgClockSum(started, 1)
    }
    this.due = PG_CLOCK_WAIT
  }

  /**
   * How many batches have started for `reason`, one of the `PG_CLOCK_*` (`PG_CLOCK_WAIT` counts
   * those started without a due `check`). Panics on any other `reason`.
   *
   * @param reason `PG_CLOCK_WAIT` to `PG_CLOCK_IDLE`.
   * @returns The count since the clock was made.
   */
  startsFor(reason: i32): i64 {
    const starts: i64[] = this.starts
    // `starts` holds one count for each reason, `PG_CLOCK_WAIT` (0) to `PG_CLOCK_IDLE`.
    if (reason < 0 || reason >= toI32(starts.length)) {
      panic("nish/net/postgres: PgBatchClock.startsFor with a reason out of range")
    }
    return starts[reason]
  }

  /** Whether fewer than `lightCount` items arrived in the `lightWindowUs` before `nowUs`. */
  private quiet(nowUs: i64): boolean {
    const lights: i32 = toI32(this.light.length)
    if (lights === 0) {
      return false
    }
    if (this.lightSeen < lights) {
      return true
    }
    // `lightAt` is the next to write, so it holds the oldest of the last `lightCount`.
    const light: i64[] = this.light
    const lightAt: i32 = this.lightAt
    // `lightAt` is a slot of the light ring, and its times clock times; the tests state those
    // bounds for the prover.
    if (lightAt < 0 || lightAt >= toI32(light.length)) {
      return false
    }
    const then: i64 = light[lightAt]
    const now: i64 = pgClockTime(nowUs)
    if (then < 0 || then > 4503599627370496 || now < 0 || now > 4503599627370496) {
      return false
    }
    return now - then >= this.lightWindowUs
  }

  /** The arrival time of the oldest waiting item; -1 when none waits. */
  private oldest(): i64 {
    const times: i64[] = this.times
    const head: i32 = this.head
    // `head` is a slot of the ring; the test states that bound for the prover.
    if (this.count <= 0 || head < 0 || head >= toI32(times.length)) {
      return -1
    }
    return times[head]
  }

  /** How long the oldest waiting item has waited at `nowUs`, below 0 when it arrived later; -1 when none waits. */
  private waited(nowUs: i64): i64 {
    const oldest: i64 = this.oldest()
    const now: i64 = pgClockTime(nowUs)
    // Both are clock times, the oldest one recorded by `arrived`; the tests state those bounds
    // for the prover.
    if (oldest < 0 || oldest > 4503599627370496 || now < 0 || now > 4503599627370496) {
      return -1
    }
    return now - oldest
  }
}

/**
 * `count + 1` for an array's element count. An element takes at least two
 * bytes of a buffer held below 2^30, so the count never nears 2^31 - 1; the
 * test states that bound for the prover.
 */
const pgCountUp = (count: i32): i32 => (count >= 0 && count < 2147483647 ? count + 1 : count)

/** `t` as a `PgBatchClock` time: from 0 to 2^52 microseconds, a time outside counting as the nearest end. */
const pgClockTime = (t: i64): i64 => {
  if (t < 0) {
    return 0
  }
  if (t > 4503599627370496) {
    return 4503599627370496
  }
  return t
}

/** `PgBatchTurns`: no slot to wake. */
export const PG_TURNS_NONE: i32 = -1
/** `PgBatchTurns.push`: the item was not recorded, `queueSize` are waiting. */
export const PG_TURNS_FULL: i32 = -2

/**
 * Turn-taking for a program with several connections that forms batches
 * with one `PgBatchClock`: one free connection, the collector, gathers while
 * the others execute, and a push wakes it only when its batch is due, not on
 * every item. Sans-IO like the clock: a slot is the program's own number for
 * a connection, 0 to `size - 1`, and the answer to each call is the slot to
 * wake, or `PG_TURNS_NONE`.
 *
 * The collector is the lowest-numbered free slot. `push(now)` records an item
 * and answers the collector when this item makes the batch due; `poll(now)`
 * answers it when the timer has made it due, at `deadline()`. Once a slot is
 * named, no other is until it calls `started(slot, size, now)` with the batch
 * it took, or `release(slot)` when it took none. `finished(slot, now)` frees
 * a slot after its batch. Both `started` and `finished` answer the next slot
 * to wake when a batch is already due, as under a backlog: nothing waits on
 * the timer then. The in-flight count the idle bypass reads is the slots
 * holding a batch.
 */
export class PgBatchTurns {
  /** The clock the turns read and record into. */
  readonly clock: PgBatchClock
  /** One per slot: whether it holds a batch. */
  private readonly busy: boolean[]
  private running: i32 = 0
  private woken: i32 = -1

  /**
   * Turns over `size` slots (1 to 1024), all free; panics on a size out of range.
   *
   * @param clock The clock the program's batches are formed by; kept. `push` and `started`
   *   record into it, so the program does not call its `arrived` or `started` itself.
   * @param size The number of connections, numbered 0 to `size - 1`.
   */
  constructor(clock: PgBatchClock, size: i32) {
    if (size < 1 || size > PG_POOL_MAX_SLOTS) {
      panic("nish/net/postgres: a PgBatchTurns size out of range")
    }
    this.clock = clock
    this.busy = new Array<boolean>(size)
  }

  /**
   * The slot that collects the next batch.
   *
   * @returns The lowest-numbered free slot, or `PG_TURNS_NONE` when every slot holds a batch.
   */
  collector(): i32 {
    const busy: boolean[] = this.busy
    for (let i: i32 = 0; i < toI32(busy.length); i++) {
      if (!busy[i]) {
        return i
      }
    }
    return PG_TURNS_NONE
  }

  /**
   * How many slots hold a batch.
   *
   * @returns The slots whose batch has `started` and not yet `finished`.
   */
  inFlight(): i32 {
    return this.running
  }

  /**
   * When the collector's timer fires, as `PgBatchClock.deadline()` gives it.
   *
   * @returns That time in the caller's microseconds, or -1 when nothing waits.
   */
  deadline(): i64 {
    return this.clock.deadline()
  }

  /**
   * Records an item queued at `nowUs` and answers the slot to wake, or `PG_TURNS_FULL` when the
   * clock is full.
   *
   * @param nowUs The time the item was queued, in the clock's microseconds.
   * @returns The slot to wake, `PG_TURNS_NONE` when none is to be woken, or `PG_TURNS_FULL`.
   */
  push(nowUs: i64): i32 {
    if (!this.clock.arrived(nowUs)) {
      return PG_TURNS_FULL
    }
    return this.poll(nowUs)
  }

  /**
   * The slot to wake at `nowUs`, when a batch is due and no slot is named already.
   *
   * @param nowUs The time now, in the clock's microseconds; call at `deadline()`.
   * @returns The collector's slot, or `PG_TURNS_NONE`.
   */
  poll(nowUs: i64): i32 {
    if (this.woken >= 0) {
      return PG_TURNS_NONE
    }
    const slot: i32 = this.collector()
    if (slot < 0 || this.clock.check(nowUs, this.running) === PG_CLOCK_WAIT) {
      return PG_TURNS_NONE
    }
    this.woken = slot
    return slot
  }

  /**
   * Records `slot` starting a batch of `size` items at `nowUs`, and answers the next slot to
   * wake. Panics on a slot out of range or holding a batch already, or as
   * `PgBatchClock.started`.
   *
   * @param slot The slot that took the batch, from 0 to `size - 1`; it holds the batch until
   *   `finished`.
   * @param size The number of items the batch took.
   * @param nowUs The time the batch started, in the clock's microseconds.
   * @returns The slot to wake, or `PG_TURNS_NONE`.
   */
  started(slot: i32, size: i32, nowUs: i64): i32 {
    this.free(slot)
    this.clock.started(size, nowUs)
    const busy: boolean[] = this.busy
    const running: i32 = this.running
    // `free` refused a slot out of range, and `running` counts the busy slots, so it is below
    // their number while this one is free; the test states those bounds for the prover.
    if (slot < 0 || slot >= toI32(busy.length) || running < 0 || running >= toI32(busy.length)) {
      return PG_TURNS_NONE
    }
    busy[slot] = true
    this.running = running + 1
    if (this.woken === slot) {
      this.woken = -1
    }
    return this.poll(nowUs)
  }

  /**
   * Records `slot`'s batch done at `nowUs`, and answers the slot to wake. Panics on a slot out
   * of range or holding no batch.
   *
   * @param slot The slot whose batch is done, from 0 to `size - 1`.
   * @param nowUs The time now, in the clock's microseconds.
   * @returns The slot to wake, or `PG_TURNS_NONE`.
   */
  finished(slot: i32, nowUs: i64): i32 {
    const busy: boolean[] = this.busy
    if (slot < 0 || slot >= toI32(busy.length) || !busy[slot]) {
      panic("nish/net/postgres: PgBatchTurns.finished on a slot holding no batch")
    }
    busy[slot] = false
    const running: i32 = this.running
    // `running` counts the busy slots, this one among them; the test states that for the prover.
    if (running > 0) {
      this.running = running - 1
    }
    return this.poll(nowUs)
  }

  /**
   * Gives back a wake that started nothing, so the next push or poll can wake a slot again.
   * Panics on a slot out of range or holding a batch.
   *
   * @param slot The slot that was woken and took no batch.
   */
  release(slot: i32): void {
    this.free(slot)
    if (this.woken === slot) {
      this.woken = -1
    }
  }

  private free(slot: i32): void {
    const busy: boolean[] = this.busy
    if (slot < 0 || slot >= toI32(busy.length) || busy[slot]) {
      panic("nish/net/postgres: PgBatchTurns slot out of range or holding a batch")
    }
  }
}

/** `PgTarget.failure`: none; connect as `unix` says. */
export const PG_TARGET_OK: i32 = 0
/** `PgTarget.failure`: not a `postgres://` or `postgresql://` URL, or a query parameter with no `=`. */
export const PG_TARGET_BAD_URL: i32 = 1
/** `PgTarget.failure`: a `%` not followed by two hex digits, `%00`, or escapes that decode to bytes that are not UTF-8. */
export const PG_TARGET_BAD_ESCAPE: i32 = 2
/** `PgTarget.failure`: no host, more than one (a `,`), an unclosed `[` or text after its `]`, a raw `@` past the user information, or a NUL byte. */
export const PG_TARGET_BAD_HOST: i32 = 3
/** `PgTarget.failure`: a port that is not 1 to 65535 in decimal digits. */
export const PG_TARGET_BAD_PORT: i32 = 4
/** `PgTarget.failure`: a socket path longer than Linux's `sun_path` holds. */
export const PG_TARGET_TOO_LONG: i32 = 5
/** `PgTarget.failure`: a URL's `sslmode` that is not one of libpq's six. */
export const PG_TARGET_BAD_SSLMODE: i32 = 6

/** The port a target names when nothing else does. */
const PG_DEFAULT_PORT: i32 = 5432
/** The longest socket path, NUL excluded: Linux's 108-byte `sun_path`, less its NUL; an `@` name has no NUL, so its `@` takes that byte. */
const PG_SOCKET_PATH_MAX: i32 = 107

/**
 * Where a connection goes, from libpq's `host` and `port` or a
 * `postgres://` URL: `pgTarget` and `pgTargetUrl` make one, reading no
 * socket and no file. When `failure` is `PG_TARGET_OK`, a `unix` target is
 * `unixConnect(path)`, and any other is `host` and `port`, for
 * `netAddress` and `tcpConnect`.
 *
 * A host starting with `/` is a socket directory, and one starting with `@`
 * a Linux abstract name, as in libpq: the socket is
 * `<host>/.s.PGSQL.<port>`. The host is always the directory, never the
 * socket file itself. Any other host is TCP.
 */
export class PgTarget {
  /** `PG_TARGET_OK`, or the `PG_TARGET_*` reason the input was refused. */
  failure: i32 = 0
  /** Whether the target is a Unix socket, at `path`. */
  unix: boolean = false
  /** The host as given (a URL's decoded, without an IPv6 address's brackets); for a socket, its directory or `@` name. */
  host: string = ""
  /** The port: the TCP port, or the number in the socket's name. */
  port: i32 = 5432
  /**
   * The least `PgConfig.tls` the target takes: `PG_TLS_DISABLE` unless a
   * URL's `sslmode` asks for more, and always that for a `unix` target. A
   * `PgCarrier` refuses a pool set to less; a program that connects by itself
   * compares the two before it does.
   */
  tls: i32 = 0
  /** The socket's path, `<host>/.s.PGSQL.<port>`, when `unix`; otherwise "". */
  path: string = ""
}

/** A target refused for `failure`. */
const pgTargetFailed = (failure: i32): PgTarget => {
  const t = new PgTarget()
  t.failure = failure
  return t
}

/**
 * The target `host` and `port` name, as libpq's `host` and `port` do: a host
 * starting with `/` or `@` is the socket `<host>/.s.PGSQL.<port>`, any other
 * a TCP host. The host is not percent-decoded. A port outside 1 to 65535, an
 * empty host, a `,` (more than one host) or a NUL byte is refused, and so is
 * a socket path over 107 bytes (an `@` name over 107 after its `@`), never
 * cut short.
 *
 * @param host The host, a socket directory starting with `/`, or an abstract name starting
 *   with `@`; taken as it is, not percent-decoded.
 * @param port The TCP port, or the number in the socket's name, from 1 to 65535.
 * @returns The target; read `failure` before anything else.
 */
export const pgTarget = (host: string, port: i32): PgTarget => {
  if (port < 1 || port > 65535) {
    return pgTargetFailed(PG_TARGET_BAD_PORT)
  }
  // biome-ignore lint/style/useExplicitLengthCheck: `< 1` is the form that proves `charCodeAt(0)` below
  if (host.length < 1) {
    return pgTargetFailed(PG_TARGET_BAD_HOST)
  }
  const n: i32 = toI32(host.length)
  const first: i32 = toI32(host.charCodeAt(0))
  for (let i: i32 = 0; i < n; i++) {
    const c: i32 = toI32(host.charCodeAt(i))
    if (c === 0 || c === 44) {
      return pgTargetFailed(PG_TARGET_BAD_HOST)
    }
  }
  const t = new PgTarget()
  t.host = host
  t.port = port
  if (first === 47 || first === 64) {
    const path: string = `${host}/.s.PGSQL.${port}`
    // An `@` name's NUL-free bytes after the `@` fill what a path's NUL would.
    const limit: i32 = first === 64 ? PG_SOCKET_PATH_MAX + 1 : PG_SOCKET_PATH_MAX
    if (toI32(path.length) > limit) {
      return pgTargetFailed(PG_TARGET_TOO_LONG)
    }
    t.unix = true
    t.path = path
  }
  return t
}

/** `text[start, end)` percent-decoded, or null for a `%` without two hex digits after it, `%00`, or bytes that are not UTF-8. */
const pgDecoded = (text: string, start: i32, end: i32): string | null =>
  urlDecode(text.substring(start, end), 0)

/** The port `text` spells, 1 to 5 decimal digits naming 1 to 65535, or -1. */
const pgPortValue = (text: string): i32 => {
  const n: i32 = toI32(text.length)
  if (n === 0 || n > 5) {
    return -1
  }
  let v: i32 = 0
  for (let i: i32 = 0; i < n; i++) {
    const c: i32 = toI32(text.charCodeAt(i))
    // Past 6553 another digit is past 65535; `v` is never negative, which the test states for the prover.
    if (c < 48 || c > 57 || v < 0 || v > 6553) {
      return -1
    }
    v = v * 10 + (c - 48)
  }
  if (v < 1 || v > 65535) {
    return -1
  }
  return v
}

/** The least `PgConfig.tls` libpq's `sslmode` value `mode` takes, or -1 when it is not one of the six. */
const pgSslModeTls = (mode: string): i32 => {
  if (mode === "disable" || mode === "allow" || mode === "prefer") {
    return PG_TLS_DISABLE
  }
  if (mode === "require") {
    return PG_TLS_REQUIRE
  }
  return mode === "verify-ca" || mode === "verify-full" ? PG_TLS_VERIFY_FULL : -1
}

/**
 * The target a `postgres://` or `postgresql://` URL names, as libpq reads one:
 * `postgres://[user[:password]@][host][:port][/dbname][?key=value&...]`. The
 * host, the port and every query key and value are percent-decoded, so a socket
 * directory is written `%2Ftmp` or passed as `?host=/tmp`; a `host` or `port`
 * in the query overrides the authority's, and other keys than those and
 * `sslmode` are ignored. The user, password and database are not read here, but
 * a bad escape in them still refuses the URL. A `%` without two hex digits after
 * it, `%00`, or a part that decodes to bytes that are not UTF-8 is
 * `PG_TARGET_BAD_ESCAPE`.
 *
 * `sslmode` sets the target's `tls`, the least `PgConfig.tls` it takes:
 * `PG_TLS_REQUIRE` for `require`, `PG_TLS_VERIFY_FULL` for `verify-ca` and
 * `verify-full`, and `PG_TLS_DISABLE` for `disable`, `allow` and `prefer`,
 * which all permit a cleartext connection. Any other value is
 * `PG_TARGET_BAD_SSLMODE`. The last `sslmode` counts, and a Unix socket's is
 * checked but asks for nothing, both as in libpq.
 *
 * The user information ends at the first `@`, as in libpq; a raw `@` after a
 * `?` or after that first `@` in the authority, or a raw NUL byte anywhere, is
 * `PG_TARGET_BAD_HOST`, as is a URL with no host anywhere, where libpq would
 * use its default socket directory. An empty port or query value is refused,
 * where libpq would take it as unset. The decoded host is then resolved as
 * `pgTarget` resolves one.
 *
 * @param url The URL; any user or password it holds is not kept in the target.
 * @returns The target; read `failure` before anything else.
 */
export const pgTargetUrl = (url: string): PgTarget => {
  let at: i32 = 0
  if (url.startsWith("postgresql://")) {
    at = 13
  } else if (url.startsWith("postgres://")) {
    at = 11
  } else {
    return pgTargetFailed(PG_TARGET_BAD_URL)
  }
  const n: i32 = toI32(url.length)
  // The authority runs to the first `/` or `?`; the path to the `?`.
  let authorityEnd: i32 = at
  while (authorityEnd < n) {
    const c: i32 = toI32(url.charCodeAt(authorityEnd))
    if (c === 47 || c === 63) {
      break
    }
    authorityEnd += 1
  }
  let queryStart: i32 = authorityEnd
  while (queryStart < n && toI32(url.charCodeAt(queryStart)) !== 63) {
    queryStart += 1
  }
  // A raw NUL byte anywhere is refused: no part may carry one past here.
  for (let i: i32 = at; i < n; i++) {
    if (toI32(url.charCodeAt(i)) === 0) {
      return pgTargetFailed(PG_TARGET_BAD_HOST)
    }
  }
  // libpq ends the user information at the first `@` before a `/`, a `?`
  // included. One after a `?`, or a second in the host and port, reads
  // differently by other parsers, so either is refused. The loops below also
  // test `>= 0` and `< n`, always true as `authorityEnd <= n`, so the prover
  // drops each access's bounds check.
  let firstAt: i32 = at
  while (firstAt >= 0 && firstAt < n) {
    const c: i32 = toI32(url.charCodeAt(firstAt))
    if (c === 64 || c === 47) {
      break
    }
    firstAt += 1
  }
  let hostStart: i32 = at
  if (firstAt < n && toI32(url.charCodeAt(firstAt)) === 64) {
    if (firstAt > authorityEnd) {
      return pgTargetFailed(PG_TARGET_BAD_HOST)
    }
    hostStart = firstAt + 1
  }
  for (let i: i32 = hostStart; i >= 0 && i < authorityEnd && i < n; i++) {
    if (toI32(url.charCodeAt(i)) === 64) {
      return pgTargetFailed(PG_TARGET_BAD_HOST)
    }
  }
  if (hostStart > at && pgDecoded(url, at, hostStart - 1) === null) {
    return pgTargetFailed(PG_TARGET_BAD_ESCAPE)
  }
  if (authorityEnd < queryStart && pgDecoded(url, authorityEnd, queryStart) === null) {
    return pgTargetFailed(PG_TARGET_BAD_ESCAPE)
  }
  // The host ends at a `:` before the port, after an IPv6 address's `]`.
  let hostEnd: i32 = authorityEnd
  let portStart: i32 = -1
  let bracketed: boolean = false
  // Inside an IPv6 address's brackets.
  let nameStart: i32 = hostStart
  let nameEnd: i32 = authorityEnd
  if (
    hostStart >= 0 &&
    hostStart < authorityEnd &&
    hostStart < n &&
    toI32(url.charCodeAt(hostStart)) === 91
  ) {
    let close: i32 = hostStart + 1
    while (close >= 0 && close < authorityEnd && close < n && toI32(url.charCodeAt(close)) !== 93) {
      close += 1
    }
    // The loop stops at the `]` or at `authorityEnd`, which is at most `n`; the test states that
    // bound for the prover.
    if (close < 0 || close >= authorityEnd) {
      return pgTargetFailed(PG_TARGET_BAD_HOST)
    }
    bracketed = true
    nameStart = hostStart + 1
    nameEnd = close
    hostEnd = close + 1
    if (hostEnd < authorityEnd) {
      // `hostEnd` is below `n` as `authorityEnd` is at most `n`; the test states that for the prover.
      if (hostEnd >= n || toI32(url.charCodeAt(hostEnd)) !== 58) {
        return pgTargetFailed(PG_TARGET_BAD_HOST)
      }
      portStart = hostEnd + 1
    }
  } else {
    for (let i: i32 = hostStart; i >= 0 && i < authorityEnd && i < n; i++) {
      if (toI32(url.charCodeAt(i)) === 58) {
        hostEnd = i
        portStart = i + 1
        break
      }
    }
  }
  const decodedHost: string | null = bracketed
    ? pgDecoded(url, nameStart, nameEnd)
    : pgDecoded(url, hostStart, hostEnd)
  if (decodedHost === null) {
    return pgTargetFailed(PG_TARGET_BAD_ESCAPE)
  }
  let host: string = decodedHost
  let port: i32 = PG_DEFAULT_PORT
  let tls: i32 = PG_TLS_DISABLE
  if (portStart >= 0) {
    const decodedPort: string | null = pgDecoded(url, portStart, authorityEnd)
    if (decodedPort === null) {
      return pgTargetFailed(PG_TARGET_BAD_ESCAPE)
    }
    port = pgPortValue(decodedPort)
    if (port < 0) {
      return pgTargetFailed(PG_TARGET_BAD_PORT)
    }
  }
  // The query: `key=value` pairs split at `&`.
  let i: i32 = n
  if (queryStart < n) {
    i = queryStart + 1
  }
  while (i >= 0 && i < n) {
    let end: i32 = i
    let eq: i32 = -1
    while (end < n && toI32(url.charCodeAt(end)) !== 38) {
      if (eq < 0 && toI32(url.charCodeAt(end)) === 61) {
        eq = end
      }
      end += 1
    }
    if (end > i) {
      // `eq` is a `=` found before `end`; the test states that bound for the prover.
      if (eq < 0 || eq >= end) {
        return pgTargetFailed(PG_TARGET_BAD_URL)
      }
      const key: string | null = pgDecoded(url, i, eq)
      const value: string | null = pgDecoded(url, eq + 1, end)
      if (key === null || value === null) {
        return pgTargetFailed(PG_TARGET_BAD_ESCAPE)
      }
      if (key === "host") {
        host = value
      } else if (key === "port") {
        port = pgPortValue(value)
        if (port < 0) {
          return pgTargetFailed(PG_TARGET_BAD_PORT)
        }
      } else if (key === "sslmode") {
        tls = pgSslModeTls(value)
        if (tls < 0) {
          return pgTargetFailed(PG_TARGET_BAD_SSLMODE)
        }
      }
    }
    if (end >= n) {
      break
    }
    i = end + 1
  }
  const target: PgTarget = pgTarget(host, port)
  if (!target.unix) {
    target.tls = tls
  }
  return target
}
