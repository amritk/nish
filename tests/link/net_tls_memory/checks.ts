// What a TLS 1.3 handshake leaves in the arena once its state lives in the
// connection's slot (TLS-3 in docs/security/tls.md). Three runs of a
// thousand handshakes each, every one byte for byte the same as the first:
//
//   1. RFC 8448 §3 replayed through one `TlsRecordServer` and one
//      `TlsServer`, restarted for every connection: every ServerHello and
//      flight record is the trace's, and after the first, AES-128-GCM's key
//      schedules expanded in place, `Arena.mark()` does not move at all. The
//      schedules the slot holds are wiped by `wipeKeys` and by `start`.
//   2. A production handshake — ChaCha20-Poly1305, the P-256 leaf — through
//      the same kind of slot, with a ClientHello padded past the server's
//      first input buffer so that the first handshake grows it: after that
//      first one, `Arena.mark()` does not move at all. Then a thousand rounds
//      of a HelloRetryRequest, a restart and the same plain handshake, which
//      shows `restart` undoes the retry and its transcript.
//   3. An AES-256-GCM-SHA384 handshake over loopback through `TlsTcpServer`'s slot pool,
//      a Nish client on plain `nish:net` sending recorded bytes: accept,
//      handshake, the P-256 signature made by `signP256` every time, close, a
//      thousand times, and `Arena.mark()` does not move. The record buffers
//      the slots borrow from the server's `TlsRecordPools` are made by the
//      first connection, one of each, and all given back once it ends; a
//      server of 1,024 slots and no connections has made none.
//
// The client's side of 2 and 3 is worked out once, by the record-layer
// tests' client, and replayed: with the randomness and the signature the
// same every time (RFC 6979 makes the P-256 signature deterministic), every
// handshake is the same bytes, so the loops compare every byte and allocate
// nothing of their own. In 1 and 2 the P-256 signature is the caller's and is
// made once; in 3 `TlsTcpServer.signP256` makes it on every connection, in its
// `TlsP256Signer`, which keeps nothing.
//
// Then `restart` zeroing every secret array a handshake filled, and the
// refusals the slot's own entry points add: a restart with
// randomness of the wrong length, and the in-place key derivations asked for
// a suite or a length they do not know.
import { Suite } from "nish/testing";
import { Secret, secret, wipe } from "nish:secret";
import {
  connectResult,
  netAddress,
  netClose,
  netLocalPort,
  netRead,
  netWrite,
  pollAdd,
  pollCreate,
  pollModify,
  pollWait,
  tcpConnect,
  tcpListen,
} from "nish:net";
import { HkdfScratch } from "nish/crypto/hkdf";
import { sameBytes } from "../crypto_x509/hex";
import {
  TLS_LEVEL_HANDSHAKE,
  TLS_LEVEL_INITIAL,
  TLS_STATE_CONNECTED,
  TLS_STATE_FAILED,
  TlsServer,
  TlsServerConfig,
  TlsP256Signer,
  tlsSignEcdsaP256,
} from "nish/net/tls";
import {
  TLS_ALERT_INTERNAL_ERROR,
  TLS_GROUP_X25519,
  TLS_LEGACY_VERSION,
  TLS_SIGNATURE_ECDSA_SECP256R1_SHA256,
  TLS_VERSION_13,
} from "nish/net/tls/codec";
import {
  TLS_AES_256_GCM_SHA384,
  TLS_CHACHA20_POLY1305_SHA256,
  tlsSuiteHashLength,
  tlsTrafficKeysInto,
} from "nish/net/tls/schedule";
import { TLS_CONTENT_ALERT, TLS_CONTENT_HANDSHAKE, TlsRecordProtection } from "nish/net/tls/record";
import {
  TLS_RECORD_DATA,
  TLS_RECORD_SIGN,
  TLS_RECORD_STATE_OPEN,
  TlsRecordPools,
  TlsRecordServer,
} from "nish/net/tls/record-server";
import { TlsTcpServer } from "nish/net/tls-tcp";
import { rfc8448Config } from "../net_tls_rfc8448/checks";
import {
  rfc8448ClientFinished,
  rfc8448ClientHello,
  rfc8448RsaPssSignature,
  rfc8448ServerEphemeral,
  rfc8448ServerRandom,
} from "../net_tls_rfc8448/trace";
import {
  rfc8448ClientFinishedRecord,
  rfc8448ClientHelloRecord,
  rfc8448ServerFlightRecord,
  rfc8448ServerHelloRecord,
} from "../net_tls_record_rfc8448/records";
import { leafPrivate, serverEphemeral, serverRandom, tcpConfig } from "../net_tls_common/server";
import { poolHeld } from "../net_tls_common/held";
import {
  GROUP_SECP256R1,
  clientHelloRaw,
  clientShare,
  extKeyShare,
  extSignatureAlgorithms,
  extSupportedGroups,
  extSupportedVersions,
  extension,
} from "../net_tls_common/client";
import { Opened, ZERO, allZero, drain, feed, filled, join, openOne, protectionFor, range, sealOne } from "../net_tls_record_common/bytes";
import { clearRecord, clientKeysFor, recordHello, splitRecords } from "../net_tls_record_common/client";

/** How many handshakes each run makes. */
const ROUNDS: i32 = 1000;

/** Copies `from` into `to`, element by element: how each run refills the key the server wipes. */
const refill = (to: u8[], from: u8[]): void => {
  for (let k: i32 = 0; k < toI32(to.length) && k < toI32(from.length); k++) {
    to[k] = from[k];
  }
};

/** Whether `got[from .. to)` is exactly `want`, compared in place. */
const sameWindow = (got: u8[], from: i32, to: i32, want: u8[]): boolean => {
  if (to - from !== toI32(want.length) || from < 0 || to > toI32(got.length)) {
    return false;
  }
  for (let k: i32 = 0; k < toI32(want.length) && from + k < toI32(got.length); k++) {
    if (got[from + k] !== want[k]) {
      return false;
    }
  }
  return true;
};

/** Whether `conn` holds exactly `want` to send; if so it is taken. */
const sends = (conn: TlsRecordServer, want: u8[]): boolean => {
  const same: boolean = sameWindow(conn.output, conn.outputStart, conn.outputEnd, want);
  conn.consume(conn.outputEnd - conn.outputStart);
  return same;
};

/** Whether every word of `words` is zero. */
const allZeroWords = (words: u64[]): boolean => {
  for (const w of words) {
    if (w !== toU64(0)) {
      return false;
    }
  }
  return true;
};

/** Everything a client sends, and a server answers, in one production handshake. */
class Recorded {
  hello: u8[];
  /** The client's Finished and its close_notify, in one write. */
  finish: u8[];
  /** The server's ServerHello record and its flight record. */
  serverFlight: u8[];
  /** The server's close_notify. */
  serverClose: u8[];
  signature: u8[];
  config: TlsServerConfig;
  random: u8[];
  key: u8[];

  constructor() {
    this.hello = [];
    this.finish = [];
    this.serverFlight = [];
    this.serverClose = [];
    this.signature = [];
    this.config = tcpConfig([]);
    this.random = serverRandom();
    this.key = serverEphemeral();
  }
}

/**
 * A ClientHello offering `suite` alone, with an x25519 share and a
 * `padding`-byte extension of a type nobody defined (which the server skips),
 * so that `padding` decides how long it is.
 */
const paddedHello = (suite: i32, padding: i32): u8[] => {
  const none: u8[] = [];
  return clientHelloRaw(TLS_LEGACY_VERSION, none, [suite], [toU8(0)], [
    extSupportedVersions([TLS_VERSION_13]),
    extSupportedGroups([TLS_GROUP_X25519, GROUP_SECP256R1]),
    extSignatureAlgorithms([TLS_SIGNATURE_ECDSA_SECP256R1_SHA256]),
    extKeyShare([TLS_GROUP_X25519], [clientShare()]),
    extension(0x4a4a, filled(padding, 0)),
  ]);
};

/** Works out a production handshake under `suite` once, with the record-layer tests' client, for the runs to replay. */
const record = (suite: i32, padding: i32): Recorded => {
  const r = new Recorded();
  const conn = new TlsRecordServer(new TlsServer(r.config, r.random, range(r.key, ZERO, toI32(r.key.length))));
  const hello: u8[] = paddedHello(suite, padding);
  r.hello = clearRecord(hello);
  feed(conn, r.hello);
  const input: u8[] | null = conn.signatureInput();
  const leaf: Secret<u8[]> = secret(leafPrivate());
  const signature: u8[] | null = input === null ? null : tlsSignEcdsaP256(leaf, input);
  wipe(leaf);
  r.signature = signature === null ? [] : signature;
  conn.sign(r.signature);
  r.serverFlight = drain(conn);
  const records: u8[][] = splitRecords(r.serverFlight);
  if (toI32(records.length) !== 2) {
    return r;
  }
  const serverHello: u8[] = range(records[0], toI32(5), toI32(records[0].length));
  const keys = clientKeysFor(tlsSuiteHashLength(suite), hello, serverHello);
  const flight: Opened = openOne(protectionFor(suite, keys.serverHandshake), records[1]);
  keys.finishWith(flight.content);
  const closeNotify: u8[] = [toU8(1), toU8(0)];
  r.finish = join([
    sealOne(protectionFor(suite, keys.clientHandshake), TLS_CONTENT_HANDSHAKE, keys.finished, ZERO),
    sealOne(protectionFor(suite, keys.clientApplication), TLS_CONTENT_ALERT, closeNotify, ZERO),
  ]);
  feed(conn, r.finish);
  conn.close();
  r.serverClose = drain(conn);
  return r;
};

// ---- Loopback ---------------------------------------------------------------------

const LISTENER: i32 = 1;
const CLIENT: i32 = 2;
/** A slot's token is this plus the slot. */
const SLOTS: i32 = 100;
const WOULD_BLOCK: i32 = -11;

/** The sockets of the loopback run, made once, and what the client has read of the current connection. */
class Wire {
  loop: i32 = -1;
  listener: i32 = -1;
  server: TlsTcpServer;
  ready: i32[];
  address: u8[];
  buf: u8[];
  serverBuf: u8[];
  random: u8[];
  key: u8[];
  client: i32 = -1;
  slot: i32 = -1;
  /** 0 connecting, 1 waiting for the flight, 2 waiting for the close, 3 done. */
  phase: i32 = 0;
  /** How much of what the server should send this phase has arrived, and whether all of it matched. */
  got: i32 = 0;
  matched: boolean = true;

  constructor(config: TlsServerConfig) {
    this.loop = pollCreate();
    this.listener = tcpListen("127.0.0.1", 0, 16);
    this.server = new TlsTcpServer(config, this.listener, 2);
    this.ready = new Array<i32>(16);
    this.address = new Array<u8>(18);
    netAddress(this.address, "127.0.0.1", netLocalPort(this.listener));
    this.buf = new Array<u8>(4096);
    this.serverBuf = new Array<u8>(4096);
    this.random = new Array<u8>(32);
    this.key = new Array<u8>(64);
    pollAdd(this.loop, this.listener, 1, LISTENER);
  }
}

/** Writes all of `bytes` on the client socket; false when it will not take them. */
const clientSend = (w: Wire, bytes: u8[]): boolean => {
  let sent: i32 = 0;
  let tries: i32 = 0;
  while (sent < toI32(bytes.length) && tries < 1000) {
    const n: i32 = netWrite(w.client, bytes, sent, toI32(bytes.length) - sent);
    if (n > 0) {
      sent = sent + n;
    } else if (n !== WOULD_BLOCK) {
      return false;
    }
    tries = tries + 1;
  }
  return sent === toI32(bytes.length);
};

/** Reads what the client socket holds, holding it to `want` from `w.got` on; the end of the stream finishes the connection. */
const clientRead = (w: Wire, want: u8[]): void => {
  while (true) {
    const n: i32 = netRead(w.client, w.buf, ZERO, toI32(w.buf.length));
    if (n === 0) {
      w.phase = 3;
      return;
    }
    if (n < 0) {
      return;
    }
    for (let k: i32 = 0; k < n && k < toI32(w.buf.length); k++) {
      if (w.got >= toI32(want.length) || w.buf[k] !== want[w.got]) {
        w.matched = false;
      }
      w.got = w.got + 1;
    }
  }
};

/**
 * Drives the server's slot after its socket woke: sign with the leaf `key`
 * when asked (`signP256`, so the signature is made on every connection; RFC
 * 6979 makes it the recorded one), read the client's close and close the slot.
 */
const serveSlot = (w: Wire, events: i32, key: Secret<u8[]>): void => {
  let wants: i32 = (events & 5) !== 0 ? w.server.readable(w.slot) : w.server.writable(w.slot);
  if ((wants & TLS_RECORD_SIGN) !== 0) {
    wants = w.server.signP256(w.slot, key);
  }
  if ((wants & TLS_RECORD_DATA) !== 0 && w.server.read(w.slot, w.serverBuf, ZERO, toI32(w.serverBuf.length)) === 0) {
    w.server.close(w.slot);
    return;
  }
  if (w.server.holds(w.slot)) {
    pollModify(w.loop, w.server.fd(w.slot), wants & 3, SLOTS + w.slot);
  }
};

/** One connection over loopback, the recorded handshake byte for byte; true when every byte matched and it ended cleanly. */
const oneConnection = (w: Wire, r: Recorded, key: Secret<u8[]>): boolean => {
  w.client = tcpConnect(w.address);
  if (w.client < 0) {
    return false;
  }
  w.slot = -1;
  w.phase = 0;
  w.got = 0;
  w.matched = true;
  pollAdd(w.loop, w.client, 2, CLIENT);
  let waits: i32 = 0;
  while (w.phase < 3 && waits < 200) {
    const n: i32 = pollWait(w.loop, w.ready, 5000);
    if (n <= 0) {
      break;
    }
    waits = waits + 1;
    for (let i: i32 = 0; i < n && 2 * i + 1 < toI32(w.ready.length); i++) {
      const who: i32 = w.ready[2 * i];
      const events: i32 = w.ready[2 * i + 1];
      if (who === LISTENER && w.slot < 0) {
        refill(w.key, r.key);
        refill(w.random, r.random);
        w.slot = w.server.accept(w.random, w.key);
        if (w.slot >= 0) {
          pollAdd(w.loop, w.server.fd(w.slot), 1, SLOTS + w.slot);
        }
      } else if (who === CLIENT && w.phase === 0) {
        if (connectResult(w.client) !== 0 || !clientSend(w, r.hello)) {
          w.matched = false;
          w.phase = 3;
        } else {
          w.phase = 1;
          pollModify(w.loop, w.client, 1, CLIENT);
        }
      } else if (who === CLIENT) {
        const want: u8[] = w.phase === 1 ? r.serverFlight : r.serverClose;
        clientRead(w, want);
        if (w.phase === 1 && w.got === toI32(r.serverFlight.length)) {
          w.phase = 2;
          w.got = 0;
          if (!clientSend(w, r.finish)) {
            w.matched = false;
          }
        }
      } else if (who >= SLOTS && w.slot >= 0 && w.server.holds(w.slot)) {
        serveSlot(w, events, key);
      }
    }
  }
  netClose(w.client);
  return w.phase === 3 && w.matched && w.got === toI32(r.serverClose.length) && w.server.busy() === 0;
};

/** Runs every check and answers the exit code; `net_tls_memory_f64` runs them under `--number-mode f64`. */
export const memoryChecks = (): i32 => {
  const t = new Suite("tls memory");

  // --- 1. RFC 8448 §3, restarted in one slot -----------------------------------------
  const traceKey: u8[] = rfc8448ServerEphemeral();
  const traceRandom: u8[] = rfc8448ServerRandom();
  const traceHello: u8[] = rfc8448ClientHelloRecord();
  const traceFinished: u8[] = rfc8448ClientFinishedRecord();
  const traceSignature: u8[] = rfc8448RsaPssSignature();
  const traceServerHello: u8[] = rfc8448ServerHelloRecord();
  const traceFlight: u8[] = rfc8448ServerFlightRecord();
  const slotKey: u8[] = new Array<u8>(64);
  refill(slotKey, traceKey);
  const traceTls = new TlsServer(rfc8448Config(), traceRandom, slotKey);
  const traceConn = new TlsRecordServer(traceTls);
  let traceExact: i32 = 0;
  let traceMark: i64 = 0;
  for (let round: i32 = 0; round < ROUNDS; round++) {
    refill(slotKey, traceKey);
    traceTls.restart(traceRandom, slotKey);
    traceConn.start(traceTls);
    // The second `start` is the first give-back, which grows each pool's free
    // list once: the mark is taken after it.
    if (round === 1) {
      traceMark = Arena.mark();
    }
    feed(traceConn, traceHello);
    const hello: boolean = sends(traceConn, traceServerHello);
    traceConn.sign(traceSignature);
    const flight: boolean = sends(traceConn, traceFlight);
    feed(traceConn, traceFinished);
    if (hello && flight && traceConn.state === TLS_RECORD_STATE_OPEN && traceTls.serverName === "server") {
      traceExact = traceExact + 1;
    }
  }
  const traceAfter: i64 = Arena.mark();
  t.eqI32("a thousand RFC 8448 handshakes in one restarted slot: every ServerHello and flight record is the trace's", traceExact, ROUNDS);
  t.ok("and after the first, AES-128-GCM's included, Arena.mark() did not move (52,808 bytes a handshake before the slot)", traceAfter === traceMark);
  const schedule: u64[] = traceConn.writeProtection.aes128.roundKeys;
  const held: boolean = !allZeroWords(schedule);
  traceConn.wipeKeys();
  t.ok("the slot holds the AES-128 schedule while open, and wipeKeys zeroes it, both directions", held && allZeroWords(schedule) && allZeroWords(traceConn.readProtection.aes128.roundKeys));
  // `wipeKeys` wiped the key too, and a failed handshake now wipes its keys.
  refill(slotKey, traceKey);
  traceTls.restart(traceRandom, slotKey);
  traceConn.start(traceTls);
  feed(traceConn, traceHello);
  traceConn.sign(traceSignature);
  feed(traceConn, traceFinished);
  const reheld: boolean = !allZeroWords(schedule);
  traceConn.start(traceTls);
  t.ok("and so does start, when the slot is handed its next connection", reheld && allZeroWords(schedule));

  // --- 2. A production handshake in one slot, with a long ClientHello --------------------
  const padded: Recorded = record(TLS_CHACHA20_POLY1305_SHA256, toI32(3000));
  t.ok("a 3,000-byte padded ChaCha20 handshake works out: two records, then the close", toI32(padded.serverFlight.length) > 0 && toI32(padded.serverClose.length) > 0);
  const slotTls = new TlsServer(padded.config, padded.random, new Array<u8>(64));
  const slot = new TlsRecordServer(slotTls);
  const startInput: i32 = toI32(slotTls.input.length);
  let slotExact: i32 = 0;
  let slotMark: i64 = 0;
  for (let round: i32 = 0; round < ROUNDS; round++) {
    refill(slotKey, padded.key);
    slotTls.restart(padded.random, slotKey);
    slot.start(slotTls);
    if (round === 1) {
      slotMark = Arena.mark();
    }
    feed(slot, padded.hello);
    const signing: boolean = (slot.interest() & TLS_RECORD_SIGN) !== 0;
    slot.sign(padded.signature);
    const flight: boolean = sends(slot, padded.serverFlight);
    feed(slot, padded.finish);
    const open: boolean = slot.state === TLS_RECORD_STATE_OPEN && slot.peerClosed;
    slot.close();
    if (signing && flight && open && sends(slot, padded.serverClose)) {
      slotExact = slotExact + 1;
    }
  }
  const slotAfter: i64 = Arena.mark();
  t.eqI32("a thousand ChaCha20 handshakes in one slot, every byte the recorded one", slotExact, ROUNDS);
  t.ok(
    `the first grew the slot's input buffer for its ClientHello (${startInput} to ${toI32(slotTls.input.length)} bytes)`,
    toI32(slotTls.input.length) > startInput
  );
  t.ok("and after it Arena.mark() did not move: the handshake allocates nothing that outlives it", slotAfter === slotMark);

  // --- 2b. A HelloRetryRequest, then a restart, then a plain handshake, in one slot ---
  // The retry leaves `retried` set and the transcript replaced by
  // `message_hash`; `restart` must undo both, or the plain handshake that
  // follows is answered under the wrong transcript and its bytes differ.
  const retryHello: u8[] = clearRecord(recordHello([TLS_CHACHA20_POLY1305_SHA256], false, true));
  refill(slotKey, padded.key);
  slotTls.restart(padded.random, slotKey);
  slot.start(slotTls);
  feed(slot, retryHello);
  const retryAnswer: u8[] = drain(slot);
  t.ok("a ClientHello with no x25519 share is answered with a HelloRetryRequest", slotTls.retried && toI32(retryAnswer.length) > 0 && toI32(retryAnswer[0]) === 22);
  let retryExact: i32 = 0;
  let retryMark: i64 = 0;
  for (let round: i32 = 0; round < ROUNDS; round++) {
    if (round === 1) {
      retryMark = Arena.mark();
    }
    refill(slotKey, padded.key);
    slotTls.restart(padded.random, slotKey);
    slot.start(slotTls);
    feed(slot, retryHello);
    const retried: boolean = slotTls.retried && sends(slot, retryAnswer);
    refill(slotKey, padded.key);
    slotTls.restart(padded.random, slotKey);
    const reset: boolean = !slotTls.retried;
    slot.start(slotTls);
    feed(slot, padded.hello);
    slot.sign(padded.signature);
    const flight: boolean = sends(slot, padded.serverFlight);
    feed(slot, padded.finish);
    const open: boolean = slot.state === TLS_RECORD_STATE_OPEN && slot.peerClosed;
    slot.close();
    if (retried && reset && flight && open && sends(slot, padded.serverClose)) {
      retryExact = retryExact + 1;
    }
  }
  const retryAfter: i64 = Arena.mark();
  t.eqI32(
    "a thousand rounds of a HelloRetryRequest, a restart and a plain handshake in one slot: every plain one the recorded bytes",
    retryExact,
    ROUNDS
  );
  t.ok("and after the first round Arena.mark() did not move", retryAfter === retryMark);

  // --- 3. Over loopback, through TlsTcpServer's slot pool ---------------------------------
  const wired: Recorded = record(TLS_AES_256_GCM_SHA384, toI32(16));
  const w = new Wire(wired.config);
  let wireExact: i32 = 0;
  let wireMark: i64 = 0;
  let wireMade: i32 = 0;
  const wireKey: Secret<u8[]> = secret(leafPrivate());
  for (let round: i32 = 0; round < ROUNDS; round++) {
    if (round === 1) {
      wireMark = Arena.mark();
      wireMade = w.server.pools.made();
    }
    if (oneConnection(w, wired, wireKey)) {
      wireExact = wireExact + 1;
    }
  }
  const wireAfter: i64 = Arena.mark();
  wipe(wireKey);
  t.ok("an AES-256-GCM-SHA384 handshake works out for the loopback run", toI32(wired.serverFlight.length) > 0 && toI32(wired.serverClose.length) > 0);
  t.eqI32("a thousand connections accepted, handshaken and closed over loopback under AES-256-GCM, every byte the recorded one", wireExact, ROUNDS);
  t.ok("and after the first Arena.mark() did not move: accept, handshake, signP256's ECDSA signature (9,312 bytes a connection before TlsP256Signer) and close reuse the slot", wireAfter === wireMark);
  t.eqI32("every slot is free again", w.server.busy(), ZERO);
  t.eqI32("and with every connection ended the record pools have lent nothing: lent() is 0", w.server.pools.lent(), ZERO);
  t.eqStr(
    "the first connection made one buffer of each of the four pools and the other 999 made none: flat after warm-up",
    `${wireMade} ${w.server.pools.made()}`,
    "4 4"
  );
  // A thousand slots and no connection: the record buffers are borrowed
  // only by a connection, so not one is made.
  const wide = new TlsTcpServer(wired.config, w.listener, toI32(1024));
  const widePools: TlsRecordPools = wide.pools;
  t.eqStr(
    "a TlsTcpServer with 1,024 slots and no connections has made no buffer in any pool",
    `${widePools.output.made} ${widePools.plain.made} ${widePools.scratch.made} ${widePools.reader.made} ${wide.busy()}`,
    "0 0 0 0 0"
  );
  netClose(w.listener);
  netClose(w.loop);

  // --- TlsP256Signer: tlsSignEcdsaP256's DER, keeping nothing ---------------------------------
  // Three hundred CertificateVerify-sized inputs: the same bytes as
  // `tlsSignEcdsaP256` every time, across every DER length they reach. The
  // first `sign` builds the signer's comb table of G and keeps that and no more
  // (22,528 bytes of entries); every `sign` after it, measured on its own,
  // leaves `Arena.mark()` where it was.
  const signer = new TlsP256Signer();
  const signKey: Secret<u8[]> = secret(leafPrivate());
  const content: u8[] = new Array<u8>(130);
  let signedSame: i32 = 0;
  let signMoved: i32 = 0;
  let firstKept: i64 = toI64(0);
  let lengths: i32 = 0;
  const seen: boolean[] = new Array<boolean>(80);
  for (let n: i32 = 0; n < 300; n++) {
    for (let k: i32 = 0; k < toI32(content.length); k++) {
      content[k] = toU8((n * 131 + k * 7) & 255);
    }
    const mark: i64 = Arena.mark();
    const der: u8[] | null = signer.sign(signKey, content);
    const moved: i64 = Arena.mark() - mark;
    const kept: boolean = moved !== toI64(0);
    if (n === 0) {
      firstKept = moved;
    }
    const reference: u8[] | null = tlsSignEcdsaP256(signKey, content);
    signMoved = signMoved + (kept && n > 0 ? 1 : 0);
    if (der !== null && reference !== null && sameBytes(der, reference)) {
      signedSame = signedSame + 1;
      const length: i32 = toI32(der.length);
      if (length >= 0 && length < toI32(seen.length) && !seen[length]) {
        seen[length] = true;
        lengths = lengths + 1;
      }
    }
  }
  wipe(signKey);
  t.eqI32("TlsP256Signer: three hundred signatures, each tlsSignEcdsaP256's DER byte for byte", signedSame, toI32(300));
  t.ok(`across ${lengths} DER lengths`, lengths >= 3);
  t.ok(`the first sign keeps the comb table of G and nothing more: ${firstKept} bytes, at most its 22,528 and 256`, firstKept > toI64(0) && firstKept <= toI64(22528 + 256));
  t.eqI32("and after the first, not one sign moved Arena.mark(): a signature keeps 0 bytes", signMoved, ZERO);
  const shortKey: Secret<u8[]> = secret(new Array<u8>(31));
  t.ok("a 31-byte key is refused with null", signer.sign(shortKey, content) === null);
  wipe(shortKey);

  // --- restart wipes what the last connection left ---------------------------------------------
  // A TlsServer driven on its own, with no record layer to wipe as it goes:
  // after its handshake its pool's arrays hold the trace's secrets, and
  // `restart` must zero every one of both hashes' before the next connection.
  const loneKey: u8[] = new Array<u8>(64);
  refill(loneKey, traceKey);
  const lone = new TlsServer(rfc8448Config(), traceRandom, loneKey);
  lone.receive(TLS_LEVEL_INITIAL, rfc8448ClientHello(), ZERO, toI32(rfc8448ClientHello().length));
  lone.sign(traceSignature);
  lone.receive(TLS_LEVEL_HANDSHAKE, rfc8448ClientFinished(), ZERO, toI32(rfc8448ClientFinished().length));
  const held256: i32 = poolHeld(lone.secrets256);
  t.ok("a TlsServer through RFC 8448's handshake holds its secrets in its own arrays", lone.state === TLS_STATE_CONNECTED && held256 >= 5);
  lone.restart(traceRandom, loneKey);
  const left: i32 = poolHeld(lone.secrets256);
  t.eqI32("and restart zeroes every array of secrets256", left, ZERO);
  // The same under SHA-384, whose secrets live in the other pool: the
  // loopback run's ClientHello, signed with its recorded signature.
  const lone384Key: u8[] = range(wired.key, ZERO, toI32(wired.key.length));
  const lone384 = new TlsServer(wired.config, wired.random, lone384Key);
  const hello384: u8[] = paddedHello(TLS_AES_256_GCM_SHA384, toI32(16));
  lone384.receive(TLS_LEVEL_INITIAL, hello384, ZERO, toI32(hello384.length));
  lone384.sign(wired.signature);
  const held384: i32 = poolHeld(lone384.secrets384);
  t.ok("an AES-256-GCM-SHA384 handshake holds its secrets in secrets384", lone384.state !== TLS_STATE_FAILED && held384 >= 5);
  lone384.restart(wired.random, lone384Key);
  const left384: i32 = poolHeld(lone384.secrets384);
  t.eqI32("and restart zeroes every array of secrets384", left384, ZERO);

  // --- The slot's own refusals ------------------------------------------------------------
  const none: u8[] = [];
  traceTls.restart(none, slotKey);
  t.ok("a restart with a random that is not 32 bytes fails the server with internal_error", traceTls.state === TLS_STATE_FAILED && traceTls.alert === TLS_ALERT_INTERNAL_ERROR);
  traceTls.restart(traceRandom, none);
  t.ok("and so does one with a key that is not 64 bytes", traceTls.state === TLS_STATE_FAILED && traceTls.alert === TLS_ALERT_INTERNAL_ERROR);
  const kdf = new HkdfScratch();
  const key: u8[] = new Array<u8>(32);
  const iv: u8[] = new Array<u8>(12);
  t.ok("tlsTrafficKeysInto refuses a suite it does not negotiate", !tlsTrafficKeysInto(kdf, toI32(0x1304), new Array<u8>(32), key, iv));
  t.ok("a secret that is not the suite's hash length", !tlsTrafficKeysInto(kdf, TLS_CHACHA20_POLY1305_SHA256, new Array<u8>(48), key, iv));
  t.ok("and a key array of the wrong length", !tlsTrafficKeysInto(kdf, TLS_CHACHA20_POLY1305_SHA256, new Array<u8>(32), new Array<u8>(16), iv));
  t.ok("a cleartext protection has no next secret to advance to", !new TlsRecordProtection().advance(new Array<u8>(32)));
  return t.done();
};
