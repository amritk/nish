/**
 * `nish/net/tls/record-server` — a TLS 1.3 server over a byte stream: the
 * record layer of `nish/net/tls/record` wrapped around `nish/net/tls`'s
 * `TlsServer`, sans-IO. Bytes the client sent go in, bytes to send come out,
 * and once the handshake is done application data flows both ways.
 *
 *     const conn = new TlsRecordServer(new TlsServer(config, random, key));
 *     conn.receive(bytes, 0, n);                 // what the socket read
 *     if ((conn.interest() & TLS_RECORD_SIGN) !== 0) {
 *       conn.sign(tlsSignEcdsaP256(leaf, conn.signatureInput()));
 *     }
 *     // send conn.output[conn.outputStart .. conn.outputEnd), then conn.consume(sent)
 *     const got: i32 = conn.read(buf, 0, buf.length);   // application data
 *
 * **What it adds to `TlsServer`.** Records around the handshake messages:
 * ServerHello (or HelloRetryRequest) in the clear, the rest of the server's
 * flight — EncryptedExtensions through Finished — in as few records as fit
 * under the handshake keys once it is signed, which is one record for RFC 8448
 * §3's trace, and every key installed at the record boundary RFC 8446 §5.1 puts
 * it on.
 *
 *  The middlebox-compatibility `change_cipher_spec` of §D.4: the server sends
 *  one right after its first handshake message when the client sent a session
 *  id, and drops the client's from its first ClientHello until its Finished.
 *  Alerts (§6) both ways: `close_notify` ends the client's stream,
 *  `user_canceled` is passed over, any other alert ends the connection, and a
 *  refusal of this module's or of `TlsServer`'s is sent as a fatal alert under
 *  whatever keys the server writes with.
 *
 *  KeyUpdate (§4.6.3) both ways: the client's moves the read keys on and, when
 *  it asks, the server answers with its own; `keyUpdate` sends one, and the
 *  writer sends one by itself before a key has protected
 *  `TLS_KEY_UPDATE_RECORDS` records. More than `TLS_RECORD_IDLE_LIMIT` records
 *  in a row that carry nothing for the caller — KeyUpdates among them, which
 *  each cost two key derivations — are refused. A stream that ends without
 *  `close_notify` is truncation, but only once the records still waiting for the
 *  caller have been read.
 *
 * **Borrowed buffers.** The record being read, the record being opened, the
 * bytes to send and the application data waiting for the caller each live in an
 * array borrowed from a `TlsRecordPools` when the connection first needs it,
 * kept while the connection lasts, and given back zeroed with
 * `BufferPool.giveSecret` when it ends (`start`, `wipe`, `release`), so a slot
 * with no connection holds none of them, a connection that has finished its
 * handshake allocates nothing that outlives a record, and a slot can be handed
 * the next connection with `start`.
 *
 *  Each give-back zeroes the whole buffer, so it happens once a connection
 *  rather than once a record. The handshake's messages are sealed straight out
 *  of `TlsServer`'s own buffers, and the application secrets are copied into
 *  this slot's fields, so a slot that hands its `TlsServer` the next connection
 *  with `restart` runs every handshake after the first without moving the arena,
 *  whichever suite it negotiates; a KeyUpdate's key install leaves nothing
 *  either (TLS-3 in `docs/security/tls.md`). When the caller leaves application
 *  data unread for long enough to fill its buffer, records stay in the reader
 *  and `interest` stops asking for reads, which is how the peer is made to wait.
 *
 * **Secrets.** Each traffic secret is a `Secret<u8[]>` (`nish:secret`):
 * `TlsServer` holds the handshake's in its `TlsSecretPool`s, and this slot
 * holds the two application traffic secrets in four readonly fields, one per
 * direction and hash length, with `readHash` and `writeHash` saying which of
 * each pair is live (0 when neither is).
 *
 *  A secret is copied out of `TlsServer` as it is installed and the server's
 *  copy is zeroed, as are the handshake secret once the flight is signed and the
 *  ephemeral key once the ServerHello is written, or the handshake fails; a
 *  KeyUpdate overwrites the live field in place with the next secret.
 *
 *  Every way the connection ends wipes what it holds, at once but for a
 *  buffer its pool refuses, which waits for `wipeKeys`: a failure (`fail`,
 *  the client's error alert, a truncated stream, `abort`) wipes both
 *  directions' keys, both secrets and everything `TlsServer` still holds once
 *  the last alert is sealed; the server's `close_notify`, once sealed, wipes the
 *  write direction, the client's the read direction, and `close` the resumption
 *  master secret; and `wipe` (which `wipeKeys` calls when the carrier closes the
 *  slot) and `start` wipe the rest. No secret leaves either object but through
 *  `expose`, so a secret cannot be logged or kept outside this module and
 *  `nish/net/tls` (TLS-1 in `docs/security/tls.md`).
 *
 * Refusals are alerts, never panics. Written from RFC 8446 §4.6.3, §5, §6
 * and §D.4, not ported from another implementation.
 */
import {
  TLS_LEVEL_APPLICATION,
  TLS_LEVEL_HANDSHAKE,
  TLS_LEVEL_INITIAL,
  TLS_STATE_CONNECTED,
  TLS_STATE_FAILED,
  TLS_STATE_WAIT_CLIENT_HELLO,
  TLS_STATE_WAIT_FINISHED,
  TLS_STATE_WAIT_SIGNATURE,
  TLS_STATE_WAIT_TICKET,
  TLS_SECRET_CLIENT_APPLICATION,
  TLS_SECRET_CLIENT_HANDSHAKE,
  TLS_SECRET_HANDSHAKE,
  TLS_SECRET_SERVER_APPLICATION,
  TLS_SECRET_SERVER_HANDSHAKE,
  TlsServer,
  TlsSecretPool,
  tlsHeldClone,
  tlsHeldCopyIn,
  tlsHeldCopyOver,
} from "nish/net/tls"
import { TlsTicketKeyInfo, TlsTicketStrikes } from "nish/net/tls/ticket"
import { Secret, expose, exposeWith, secret, wipe } from "nish:secret"
import { SHA256_SIZE } from "nish/crypto/sha256"
import { SHA384_SIZE } from "nish/crypto/sha512"
import {
  TLS_ALERT_DECODE_ERROR,
  TLS_ALERT_ILLEGAL_PARAMETER,
  TLS_ALERT_INTERNAL_ERROR,
  TLS_ALERT_UNEXPECTED_MESSAGE,
} from "nish/net/tls/codec"
import {
  TLS_ALERT_CLOSE_NOTIFY,
  TLS_ALERT_LEVEL_FATAL,
  TLS_ALERT_LEVEL_WARNING,
  TLS_ALERT_USER_CANCELED,
  TLS_CONTENT_ALERT,
  TLS_CONTENT_APPLICATION_DATA,
  TLS_CONTENT_CHANGE_CIPHER_SPEC,
  TLS_CONTENT_HANDSHAKE,
  TLS_HANDSHAKE_KEY_UPDATE,
  TLS_MAX_PLAINTEXT,
  TLS_MAX_RECORD,
  TLS_RECORD_HEADER_SIZE,
  TLS_RECORD_TAG_SIZE,
  TlsRecordProtection,
  TlsRecordReader,
  tlsRecordWindowFits,
} from "nish/net/tls/record"
import { BufferPool } from "nish/net/buffer-pool"

// ---- States ----------------------------------------------------------------------

/** The handshake is under way. */
export const TLS_RECORD_STATE_HANDSHAKE: i32 = 0
/** The client's Finished verified: application data flows both ways. */
export const TLS_RECORD_STATE_OPEN: i32 = 1
/** The server's `close_notify` is written; it sends nothing more, and may still read. */
export const TLS_RECORD_STATE_CLOSED: i32 = 2
/** The connection ended on an alert, sent (`alert`) or received (`peerAlert`), or on a stream cut short. */
export const TLS_RECORD_STATE_FAILED: i32 = 3

// ---- What the connection wants, from `interest` -----------------------------------

/** There is room for more of the stream: read the socket. */
export const TLS_RECORD_WANT_READ: i32 = 1
/** `output` holds bytes to send: write the socket. */
export const TLS_RECORD_WANT_WRITE: i32 = 2
/** `read` has application data, or the end of the client's stream, to give. */
export const TLS_RECORD_DATA: i32 = 4
/** The server is waiting for its CertificateVerify signature: `signatureInput`, then `sign`. */
export const TLS_RECORD_SIGN: i32 = 8
/** Nothing more will happen: the connection failed or closed, and everything to send is sent. */
export const TLS_RECORD_DONE: i32 = 16
/**
 * A ticket is the carrier's to handle, with the keys and strike register it
 * lends: during the handshake the ClientHello offers one, so `resume` reads
 * it; once the connection is open the client may be issued one, so `issue`.
 */
export const TLS_RECORD_TICKET: i32 = 32

/** What `read` and `write` answer once the connection has failed: Linux's ECONNRESET, as `nish:net` spells it. */
export const TLS_RECORD_RESET: i32 = -104
/** What `write` answers once the server has closed: Linux's EPIPE, as `nish:net` spells it. */
export const TLS_RECORD_PIPE: i32 = -32
/** What `read`, `write` and `keyUpdate` answer when they have to wait: Linux's EAGAIN, as `nish:net` spells it. */
export const TLS_RECORD_AGAIN: i32 = -11
/** What `read` and `write` answer for a window outside the caller's array: Linux's EINVAL. */
export const TLS_RECORD_INVALID: i32 = -22

/** The output buffer: two of the largest records, so a record can be sealed while another is still being sent. */
const TLS_RECORD_OUTPUT_SIZE: i32 = 2 * TLS_MAX_RECORD
/** The application data buffer: two records' worth, so one is opened while the caller reads the other. */
const TLS_RECORD_PLAIN_SIZE: i32 = 2 * TLS_MAX_PLAINTEXT
/** Where a record's content is opened to before it is handed on: the most content a record carries. */
const TLS_RECORD_SCRATCH_SIZE: i32 = TLS_MAX_PLAINTEXT
/**
 * The four pools a connection's record buffers are borrowed from: `output`
 * and `plain` for `TlsRecordServer`'s fields of those names, `scratch` for the
 * buffer it opens a record's content into, and `reader` for its record
 * reader's buffer. A carrier with many slots makes one set
 * with a ceiling of its slot count and points every slot at it with
 * `TlsRecordServer.borrowFrom`, so a full server holds what preallocating
 * every slot would have held and an idle one holds only what earlier
 * connections left on the free lists. Each buffer goes back zeroed
 * (`BufferPool.giveSecret`): it held plaintext, or handshake bytes.
 */
export class TlsRecordPools {
  /** Lends each slot its `output` buffer, where sealed records wait to be sent. */
  output: BufferPool
  /** Lends each slot its `plain` buffer, where opened application data waits to be read. */
  plain: BufferPool
  /** Lends each slot the buffer a record's content is opened into. */
  scratch: BufferPool
  /** Lends each slot its record reader's buffer. */
  reader: BufferPool

  /**
   * Four empty pools of `ceiling` buffers each; nothing is made until a slot needs it.
   *
   * @param ceiling How many buffers each pool may lend at once: the carrier's slot count.
   */
  constructor(ceiling: i32) {
    this.output = new BufferPool("TlsRecordServer.output", TLS_RECORD_OUTPUT_SIZE, ceiling)
    this.plain = new BufferPool("TlsRecordServer.plain", TLS_RECORD_PLAIN_SIZE, ceiling)
    this.scratch = new BufferPool("TlsRecordServer.scratch", TLS_RECORD_SCRATCH_SIZE, ceiling)
    this.reader = new BufferPool("TlsRecordReader.buffer", TLS_MAX_RECORD, ceiling)
  }

  /**
   * How many buffers of the four pools are lent now: 0 once every connection has given its back.
   *
   * @returns The buffers lent and not yet given back, summed over the four pools.
   */
  lent(): i32 {
    // Each pool lends at most its ceiling of buffers of 16 KiB or more, so
    // four counts together never come near 2^31 and the sum never wraps.
    return toI32(
      toI64(this.output.lent()) +
        toI64(this.plain.lent()) +
        toI64(this.scratch.lent()) +
        toI64(this.reader.lent())
    )
  }

  /**
   * How many buffers the four pools have made: their high-water mark together.
   *
   * @returns The buffers ever made, summed over the four pools.
   */
  made(): i32 {
    // As in `lent`: buffers of 16 KiB or more, so the sum never wraps.
    return toI32(
      toI64(this.output.made) + toI64(this.plain.made) + toI64(this.scratch.made) + toI64(this.reader.made)
    )
  }
}

/** A KeyUpdate message: type, a 24-bit length of 1, and `request_update`. */
const TLS_KEY_UPDATE_SIZE: i32 = 5
/** Where ServerHello and HelloRetryRequest hold `legacy_session_id_echo`'s length: past the header, version and random. */
const TLS_SESSION_ID_ECHO_AT: i32 = 38

/**
 * How many records in a row may carry nothing for the caller — a
 * `change_cipher_spec`, empty application data, a `user_canceled` warning, a
 * KeyUpdate or a piece of one — before the connection is refused with
 * `unexpected_message`. Each costs the server work, a KeyUpdate two key
 * derivations, and none moves the connection on. Sixteen is Go's
 * `maxUselessRecords`; a record of application data, or of the handshake,
 * starts the count again.
 */
export const TLS_RECORD_IDLE_LIMIT: i32 = 16

/**
 * How many KeyUpdates one connection takes from its client before refusing
 * the next with `unexpected_message`. Each costs one key install, two when
 * the server answers, which leave nothing in the arena; the cap bounds the
 * work a client can ask for, as `TLS_RECORD_IDLE_LIMIT` does in a row. A
 * client that
 * updates when RFC 8446 §5.5 asks, once per 2^24 records, reaches it after
 * 2^30 records; §4.6.3 itself sets no limit, so one that updates on a clock of
 * its own is cut off at the sixty-fifth, a trade-off TLS-3 records.
 */
export const TLS_RECORD_MAX_KEY_UPDATES: i32 = 64

/** A typed zero for the offsets below: a bare literal is an `f64` under `--number-mode f64`. */
const TLS_RECORD_SERVER_FROM: i32 = 0

/** The alert a negative answer of the record layer's stands for: `code` is minus an alert, so the negation never wraps. */
const tlsAlertOf = (code: i32): i32 => toI32(0 - toI64(code))

/** Zeroes the bytes a traffic secret field holds, for `exposeWith`; answers 0. */
const tlsTrafficZero = (held: u8[], answer: i32): i32 => {
  wipe(held)
  return answer
}

/**
 * Installs `protection` under `suite` from the traffic secret `held`. The
 * keys are derived from a plain copy that dies with the arena block and is
 * zeroed before it ends; false, as `install` answers, when they do not
 * install. Not `TlsRecordProtection.installHeld`: the `*Held` derivations
 * under it cannot open an arena block (`nish/crypto/hkdf`), so each install
 * would leave its HKDF temporaries in the arena, and a slot that restarts a
 * thousand times must leave `Arena.mark()` where it was.
 */
const tlsInstallHeld = (protection: TlsRecordProtection, suite: i32, held: Secret<u8[]>): boolean => {
  using _scope = arena()
  const plain: u8[] = expose(held, tlsHeldClone)
  const installed: boolean = protection.install(suite, plain)
  secureZero(plain)
  return installed
}

/**
 * Moves `protection` to the next traffic secret (§7.2) and writes it over
 * `held`'s bytes in place, the KeyUpdate step: the plain copy it is derived
 * on dies with the arena block, zeroed. False, as `advance` answers, when
 * the keys do not install.
 */
const tlsAdvanceHeld = (protection: TlsRecordProtection, held: Secret<u8[]>): boolean => {
  using _scope = arena()
  const plain: u8[] = expose(held, tlsHeldClone)
  const installed: boolean = protection.advance(plain)
  exposeWith(held, plain, tlsHeldCopyIn)
  secureZero(plain)
  return installed
}

/**
 * One TLS 1.3 server connection over a stream. Allocate one per slot, hand it
 * each connection's `TlsServer` with `start`, and drive it with `receive`,
 * `consume`, `read`, `write` and `sign` as `interest` says.
 *
 * The fields are readable: `state`, `alert` (the alert this server sent, or
 * 0), `peerAlert` (the error alert the client sent, or -1), `peerClosed`
 * (the client's `close_notify` arrived), `tls` (the handshake: suite, ALPN,
 * server name, exporter secret), and the two protections with their
 * sequence numbers. `padding` is how many zero bytes each protected record
 * the server writes carries after its content type (§5.4), 0 unless the
 * caller sets it.
 *
 * A client that sent `record_size_limit` (RFC 8449) gets no protected record
 * whose plaintext, content type and padding included, passes it: `write` and
 * the handshake flight are cut into records of at most the limit less one
 * less `padding`, and a padding that leaves no room fails the connection with
 * `internal_error` as it does under 2^14. Records in the clear (ServerHello,
 * HelloRetryRequest, the compatibility `change_cipher_spec`) are not limited.
 */
export class TlsRecordServer {
  /** The handshake underneath: read it for the suite, ALPN, server name and exporter secret. */
  tls: TlsServer
  private reader: TlsRecordReader
  /** Opens the client's records; its sequence number counts the records read at the current keys. */
  readProtection: TlsRecordProtection
  /** Seals the server's records; its sequence number counts the records written at the current keys. */
  writeProtection: TlsRecordProtection
  /** Bytes to send are `output[outputStart .. outputEnd)`; `empty` until a record is sealed. */
  output: u8[]
  /** Application data the caller has not read is `plain[plainStart .. plainEnd)`; `empty` until a record brings some. */
  plain: u8[]
  /** Where a record is opened to; `empty` until the first protected record. */
  private scratch: u8[]
  /** The zero-length array a buffer field is while it holds no borrowed buffer. */
  private empty: u8[]
  /** Where `output`, `plain`, `scratch` and the reader's buffer are borrowed from. */
  private pools: TlsRecordPools
  /**
   * The client's and the server's current application traffic secrets, for
   * KeyUpdate, each held at both hash lengths: `readHash` and `writeHash`
   * say which of a pair holds the secret, and are 0 before it is known.
   */
  readonly readTraffic256: Secret<u8[]>
  /** The client's current application traffic secret when the hash is SHA-384, 48 bytes. */
  readonly readTraffic384: Secret<u8[]>
  /** The server's current application traffic secret when the hash is SHA-256, 32 bytes. */
  readonly writeTraffic256: Secret<u8[]>
  /** The server's current application traffic secret when the hash is SHA-384, 48 bytes. */
  readonly writeTraffic384: Secret<u8[]>
  /** The hash length of the client's traffic secret in bytes (32 or 48), or 0 before it is known. */
  readHash: i32 = 0
  /** The hash length of the server's traffic secret in bytes (32 or 48), or 0 before it is known. */
  writeHash: i32 = 0
  /** A post-handshake message the client has sent part of. */
  private postHandshake: u8[]
  /** Where the connection stands: one of the `TLS_RECORD_STATE_*` constants. */
  state: i32 = 0
  /** The alert this server sent, or 0. */
  alert: i32 = 0
  /** The error alert the client sent, or -1 when it sent none. */
  peerAlert: i32 = -1
  /** How many zero bytes each protected record the server writes carries after its content type (§5.4); 0 unless the caller sets it. */
  padding: i32 = 0
  /** The `TLS_LEVEL_*` the client's records are read at: Initial in the clear, then Handshake, then Application. */
  private readLevel: i32 = 0
  /** The `TLS_LEVEL_*` the server's records are written at. */
  writeLevel: i32 = 0
  /** The index in `output` of the first byte still to send; `consume(sent)` moves it on. */
  outputStart: i32 = 0
  /** One past the last byte still to send in `output`; `outputStart` when nothing is pending. */
  outputEnd: i32 = 0
  /** How far into `output` this borrowing has written, which says whether its give-back zeroes. */
  private outputUsed: i32 = 0
  /** The index in `plain` of the first byte of application data the caller has not read. */
  plainStart: i32 = 0
  /** One past the last unread byte in `plain`; `plainStart` when none is pending. */
  plainEnd: i32 = 0
  /** How far into `plain` this borrowing has written. */
  private plainUsed: i32 = 0
  /** How much of `TlsServer`'s Initial-level output is already in records. */
  private pendingInitialAt: i32 = 0
  /** How much of `TlsServer`'s Handshake-level output is already in records. */
  private pendingHandshakeAt: i32 = 0
  /** How much of `TlsServer`'s Application-level output, a NewSessionTicket, is already in records. */
  private pendingApplicationAt: i32 = 0
  private postHandshakeLength: i32 = 0
  /** Records in a row that carried nothing for the caller, against `TLS_RECORD_IDLE_LIMIT`. */
  private idleRecords: i32 = 0
  /** KeyUpdates taken from the client, against `TLS_RECORD_MAX_KEY_UPDATES`. */
  keyUpdates: i32 = 0
  /** The server's flight is signed and finished, so its Handshake-level output may be sealed. */
  private flightReady: boolean = false
  /** True once the client's `close_notify` has arrived. */
  peerClosed: boolean = false
  /**
   * The client's TCP stream ended. Without a `close_notify` before it, that is truncation and the connection failed.
   *
   * @internal Read by `net/tls-tcp.ts`.
   */
  ended: boolean = false
  /** Whether the server's first handshake message has been seen, which decides the compatibility record. */
  private firstMessageSeen: boolean = false
  /** The compatibility `change_cipher_spec` is owed, after the first handshake message (§D.4). */
  private ccsDue: boolean = false
  /** The client's first handshake byte has arrived, which opens the window its `change_cipher_spec` may come in. */
  private started: boolean = false
  /** The server owes a KeyUpdate before its next application data (§4.6.3). */
  private keyUpdateDue: boolean = false
  /** The server has closed and its `close_notify` waits for room in `output`. */
  closeDue: boolean = false

  /**
   * Makes a slot for `tls` with a pool set of its own, one buffer of each
   * kind, and starts the connection as `start` does. A carrier that shares
   * its pools calls `borrowFrom` right after.
   *
   * @param tls The handshake this slot carries, fresh or just restarted.
   */
  constructor(tls: TlsServer) {
    this.tls = tls
    this.reader = new TlsRecordReader()
    this.readProtection = new TlsRecordProtection()
    this.writeProtection = new TlsRecordProtection()
    this.empty = []
    this.output = this.empty
    this.plain = this.empty
    this.scratch = this.empty
    // A slot of its own: one buffer of each, until a carrier shares its pools.
    this.pools = new TlsRecordPools(1)
    this.readTraffic256 = secret(new Array<u8>(SHA256_SIZE))
    this.readTraffic384 = secret(new Array<u8>(SHA384_SIZE))
    this.writeTraffic256 = secret(new Array<u8>(SHA256_SIZE))
    this.writeTraffic384 = secret(new Array<u8>(SHA384_SIZE))
    this.postHandshake = new Array<u8>(TLS_KEY_UPDATE_SIZE)
    this.start(tls)
    // After `start`, which would clear the failure a refused give-back leaves.
    this.checkGive(this.reader.borrowFrom(this.pools.reader))
  }

  /**
   * Starts a new connection in this slot with `tls`, which should be fresh
   * or just restarted (`TlsServer.restart`, which reuses its buffers):
   * every buffer is emptied and given back, zeroed, and the keys of the last
   * connection are wiped; nothing is allocated. A
   * `tls` that has already failed — a configuration
   * or randomness `TlsServer` refused — fails this connection at once, with
   * its alert queued in the clear. A pool that refuses a buffer of the last
   * connection's fails this one at once too, with no alert sent.
   *
   * @param tls The handshake the new connection runs, fresh or just restarted.
   */
  start(tls: TlsServer): void {
    // The last connection's traffic keys. Its ephemeral key was wiped when it
    // was used, when it failed or when its slot was closed, and is not
    // touched here: the array may already hold the next connection's.
    this.wipeTraffic()
    this.tls = tls
    this.state = TLS_RECORD_STATE_HANDSHAKE
    this.alert = 0
    this.peerAlert = -1
    this.peerClosed = false
    this.ended = false
    this.checkGive(this.reader.reset())
    this.readLevel = TLS_LEVEL_INITIAL
    this.writeLevel = TLS_LEVEL_INITIAL
    this.dropOutput()
    this.dropPlain()
    this.giveBackIdle()
    this.firstMessageSeen = false
    this.started = false
    this.postHandshakeLength = 0
    this.idleRecords = 0
    this.keyUpdates = 0
    if (tls.state === TLS_STATE_FAILED) {
      this.fail(tls.alert)
    }
  }

  /**
   * Borrows the record buffers from `pools` from now on, a carrier's set its
   * slots share. Whatever is held from the old pools is given back first,
   * zeroed, and dropped with it, so call it on a slot with nothing in flight:
   * the carrier does, right after the constructor.
   *
   * @param pools The carrier's pool set, shared by all of its slots.
   */
  borrowFrom(pools: TlsRecordPools): void {
    this.release()
    this.pools = pools
    this.checkGive(this.reader.borrowFrom(pools.reader))
  }

  /**
   * Gives back every record buffer this slot holds, zeroed, and drops what
   * was in them: unsent output, unread application data and a partial
   * record. The carrier calls it when it closes the slot, after the last
   * flush and `wipeKeys`, so a free slot holds no buffer of the pools'.
   */
  release(): void {
    this.outputStart = 0
    this.outputEnd = 0
    this.dropPlain()
    this.checkGive(this.reader.reset())
    this.giveBackIdle()
  }

  /**
   * Gives back each record buffer that holds nothing still needed, as a
   * connection ends: `output` once everything in it is sent, `plain` once the
   * caller has read it all, and `scratch`. Zeroed with `giveSecret`: every one
   * held plaintext or handshake bytes, and the next connection to borrow it
   * reads zeros. Not called between records, since `giveSecret` zeroes the
   * whole buffer however little of it a record used.
   */
  private giveBackIdle(): void {
    if (this.output.length > 0 && this.outputStart === this.outputEnd) {
      this.checkGive(this.pools.output.giveSecret(this.output, this.outputUsed))
      this.output = this.empty
      this.outputUsed = 0
    }
    if (this.plain.length > 0 && this.plainStart === this.plainEnd) {
      this.checkGive(this.pools.plain.giveSecret(this.plain, this.plainUsed))
      this.plain = this.empty
      this.plainUsed = 0
    }
    if (this.scratch.length > 0) {
      // `open` may write as far as the record's ciphertext: zero all of it.
      this.checkGive(this.pools.scratch.giveSecret(this.scratch, TLS_RECORD_SCRATCH_SIZE))
      this.scratch = this.empty
    }
  }

  /**
   * Fails the connection with `internal_error` when a pool refused a buffer
   * (`taken` is `false`). Set here rather than through `fail`, which seals an
   * alert into a borrowed buffer and gives the buffers back again. An alert
   * the connection had already failed with stays. The keys are left for
   * `wipeKeys`, which the carrier calls when it closes the slot.
   */
  private checkGive(taken: boolean): void {
    if (!taken && this.state !== TLS_RECORD_STATE_FAILED) {
      this.state = TLS_RECORD_STATE_FAILED
      this.alert = TLS_ALERT_INTERNAL_ERROR
    }
  }

  /** Forgets the application data the caller has not read. */
  private dropPlain(): void {
    this.plainStart = 0
    this.plainEnd = 0
  }

  /**
   * Wipes every key this connection holds: the two application traffic
   * secrets it keeps for KeyUpdate, both directions' keys, and what is left
   * in `TlsServer` (`TlsServer.wipe`). The carrier calls it when a slot is
   * closed, so a free slot holds no key.
   */
  wipeKeys(): void {
    this.wipe()
  }

  /**
   * Wipes everything this slot holds, which is what `wipeKeys` does: both
   * traffic secrets at both hash lengths, both directions' keys, and
   * everything `TlsServer` holds. The record buffers that hold nothing still
   * needed go back too; a failure's alert waiting in `output` stays until it
   * is sent or `release` drops it.
   */
  wipe(): void {
    this.giveBackIdle()
    wipe(this.readTraffic256)
    wipe(this.readTraffic384)
    wipe(this.writeTraffic256)
    wipe(this.writeTraffic384)
    this.readHash = 0
    this.writeHash = 0
    this.readProtection.clear()
    this.writeProtection.clear()
    this.tls.wipe()
  }

  /** Wipes the two application traffic secrets and both directions' keys. */
  private wipeTraffic(): void {
    this.wipeRead()
    this.wipeWrite()
  }

  /** Wipes the client's application traffic secret and the read keys. */
  private wipeRead(): void {
    // Whichever of the pair held the secret, both are zeroed.
    this.wipeReadSecret()
    this.readHash = 0
    this.readProtection.clear()
  }

  /** Wipes the server's application traffic secret and its write keys. */
  private wipeWrite(): void {
    this.wipeWriteSecret()
    this.writeHash = 0
    this.writeProtection.clear()
  }

  /** Zeroes both of the client's traffic secret fields. */
  private wipeReadSecret(): void {
    exposeWith(this.readTraffic256, TLS_RECORD_SERVER_FROM, tlsTrafficZero)
    exposeWith(this.readTraffic384, TLS_RECORD_SERVER_FROM, tlsTrafficZero)
  }

  /** Zeroes both of the server's traffic secret fields. */
  private wipeWriteSecret(): void {
    exposeWith(this.writeTraffic256, TLS_RECORD_SERVER_FROM, tlsTrafficZero)
    exposeWith(this.writeTraffic384, TLS_RECORD_SERVER_FROM, tlsTrafficZero)
  }

  /**
   * Copies the client's application traffic secret out of `TlsServer` into
   * the field of its hash's length, wipes the server's copy, and installs the
   * read keys from it. False when the secret is not known or the keys do not
   * install.
   */
  private keepRead(): boolean {
    const tls: TlsServer = this.tls
    if (!tls.readKnown(TLS_LEVEL_APPLICATION)) {
      return false
    }
    const pool: TlsSecretPool = tls.secrets()
    this.readHash = tls.hashLength
    let installed: boolean = false
    if (this.readHash === SHA384_SIZE) {
      exposeWith(pool.clientApplication, this.readTraffic384, tlsHeldCopyOver)
      tls.wipeSecret(TLS_SECRET_CLIENT_APPLICATION)
      installed = tlsInstallHeld(this.readProtection, tls.suite, this.readTraffic384)
    } else {
      exposeWith(pool.clientApplication, this.readTraffic256, tlsHeldCopyOver)
      tls.wipeSecret(TLS_SECRET_CLIENT_APPLICATION)
      installed = tlsInstallHeld(this.readProtection, tls.suite, this.readTraffic256)
    }
    return installed
  }

  /** `keepRead` for the server's application traffic secret and the write keys. */
  private keepWrite(): boolean {
    const tls: TlsServer = this.tls
    if (!tls.writeKnown(TLS_LEVEL_APPLICATION)) {
      return false
    }
    const pool: TlsSecretPool = tls.secrets()
    this.writeHash = tls.hashLength
    let installed: boolean = false
    if (this.writeHash === SHA384_SIZE) {
      exposeWith(pool.serverApplication, this.writeTraffic384, tlsHeldCopyOver)
      tls.wipeSecret(TLS_SECRET_SERVER_APPLICATION)
      installed = tlsInstallHeld(this.writeProtection, tls.suite, this.writeTraffic384)
    } else {
      exposeWith(pool.serverApplication, this.writeTraffic256, tlsHeldCopyOver)
      tls.wipeSecret(TLS_SECRET_SERVER_APPLICATION)
      installed = tlsInstallHeld(this.writeProtection, tls.suite, this.writeTraffic256)
    }
    return installed
  }

  /**
   * How many bytes `receive` would take now: what the socket should read at most.
   *
   * @returns The room left in the record reader's buffer, in bytes.
   */
  space(): i32 {
    return this.reader.space()
  }

  /**
   * Takes bytes of the client's stream, `data[off .. off + len)`, and handles
   * every record they complete. Answers how many it took, which is fewer than
   * `len` only when its buffers are full (read `interest` before reading the
   * socket again), or `TLS_RECORD_INVALID` for a window outside `data`. Once
   * the connection has failed, or the client has sent `close_notify`, bytes
   * are taken and dropped (§6.1). A record buffer it cannot borrow, its pool
   * spent, fails the connection with `internal_error`.
   *
   * @param data The array that holds the bytes read from the socket.
   * @param off Where in `data` the bytes start.
   * @param len How many bytes, from `off`, to offer.
   * @returns How many bytes were taken, from 0 up to `len` (all of them once the connection has failed or
   *     the client has closed); `TLS_RECORD_INVALID` for a window outside `data`.
   */
  receive(data: u8[], off: i32, len: i32): i32 {
    if (!tlsRecordWindowFits(toI32(data.length), off, len)) {
      return TLS_RECORD_INVALID
    }
    if (this.state === TLS_RECORD_STATE_FAILED || this.peerClosed) {
      return len
    }
    const taken: i32 = this.reader.push(data, off, len)
    if (taken < 0) {
      this.fail(tlsAlertOf(taken))
      return len
    }
    this.process()
    return taken
  }

  /**
   * The client's TCP stream ended. After its `close_notify` that is the
   * orderly end; before it, the stream was cut short — truncation, which an
   * attacker on the path can cause — and the connection fails with nothing
   * sent, since there is nobody left to read it.
   */
  end(): void {
    this.ended = true
    this.process()
  }

  /**
   * Once the client's stream has ended and every whole record it held is
   * handled, an end without `close_notify` is truncation: the connection
   * fails, with nothing more sent, though what is already on `output` may
   * still go out. Records still waiting for the caller to read, or for the
   * signature, are handled first, so a `close_notify` among them counts.
   * Every key the connection holds is wiped, as `fail` wipes them.
   */
  private checkTruncation(): void {
    if (this.ended && !this.peerClosed && this.state !== TLS_RECORD_STATE_FAILED && this.reader.next() <= 0) {
      this.state = TLS_RECORD_STATE_FAILED
      this.dropPending()
      this.wipeKeys()
    }
  }

  /** The socket failed under the connection: it ends with nothing more sent, and every key it holds wiped. */
  abort(): void {
    this.state = TLS_RECORD_STATE_FAILED
    this.dropOutput()
    this.wipeKeys()
  }

  /** Forgets everything waiting to be sent. */
  private dropOutput(): void {
    this.outputStart = 0
    this.outputEnd = 0
    this.dropPending()
  }

  /**
   * Forgets what is owed but not yet sealed: the handshake queues, a
   * NewSessionTicket, the compatibility record, a KeyUpdate and a close.
   */
  private dropPending(): void {
    this.tls.clearOutput(TLS_LEVEL_INITIAL)
    this.tls.clearOutput(TLS_LEVEL_HANDSHAKE)
    this.tls.clearOutput(TLS_LEVEL_APPLICATION)
    this.pendingInitialAt = 0
    this.pendingHandshakeAt = 0
    this.pendingApplicationAt = 0
    this.flightReady = false
    this.ccsDue = false
    this.keyUpdateDue = false
    this.closeDue = false
  }

  /**
   * Handles every whole record the reader holds, as far as the application
   * data buffer has room for. While the server waits for its signature the
   * records stay where they are, and `sign` comes back for them: a client has
   * nothing to send then but a `change_cipher_spec`, and holding the rest
   * means bytes mean the same thing however the stream was cut.
   */
  private process(): void {
    while (this.state !== TLS_RECORD_STATE_FAILED && !this.peerClosed) {
      if (this.tls.state === TLS_STATE_WAIT_SIGNATURE || this.tls.state === TLS_STATE_WAIT_TICKET) {
        break
      }
      const n: i32 = this.reader.next()
      if (n < 0) {
        this.fail(tlsAlertOf(n))
        return
      }
      if (n === 0) {
        break
      }
      if (this.readLevel === TLS_LEVEL_APPLICATION && !this.plainHasRoom()) {
        break
      }
      const alert: i32 = this.handleRecord(this.reader.buffer, this.reader.start, n)
      this.reader.consume(n)
      if (alert !== 0) {
        this.fail(alert)
        return
      }
    }
    this.checkTruncation()
    this.pump()
  }

  /**
   * Whether a whole record's content fits beside what the caller has not
   * read, moving that to the front when it would then fit and only then, so
   * a caller reading a byte at a time does not move the buffer each time.
   */
  private plainHasRoom(): boolean {
    const capacity: i32 = TLS_RECORD_PLAIN_SIZE
    const start: i32 = this.plainStart
    const end: i32 = this.plainEnd
    // Both stay inside the 2^15-byte buffer: a record is copied in only
    // after this made room for it, and `read` moves `start` up to `end`.
    if (start < 0 || start > 32768 || end < 0 || end > 32768 || start > end) {
      this.fail(TLS_ALERT_INTERNAL_ERROR)
      return false
    }
    if (capacity - (end - start) < TLS_MAX_PLAINTEXT) {
      return false
    }
    if (capacity - end < TLS_MAX_PLAINTEXT) {
      const held: i32 = end - start
      const plain: u8[] = this.plain
      // What is held lies inside the buffer it is held in, so the move below
      // copies all of it; the guards inside the loop are the prover's.
      if (end > toI32(plain.length)) {
        this.fail(TLS_ALERT_INTERNAL_ERROR)
        return false
      }
      for (let k: i32 = 0; k < held && k < toI32(plain.length); k++) {
        const from: i32 = start + k
        if (from < toI32(plain.length)) {
          plain[k] = plain[from]
        }
      }
      this.plainStart = 0
      this.plainEnd = held
    }
    if (this.plain.length === 0) {
      const taken: u8[] | null = this.pools.plain.tryTake()
      if (taken === null) {
        this.fail(TLS_ALERT_INTERNAL_ERROR)
        return false
      }
      this.plain = taken
    }
    return true
  }

  /** Counts a record that carried nothing for the caller: 0, or `unexpected_message` once there are too many in a row. */
  private idle(): i32 {
    const seen: i32 = this.idleRecords
    // The record past `TLS_RECORD_IDLE_LIMIT` fails the connection, so the
    // count never passes it; the literal bound is the prover's.
    if (seen < 0 || seen >= TLS_RECORD_IDLE_LIMIT || seen > 1073741823) {
      return TLS_ALERT_UNEXPECTED_MESSAGE
    }
    this.idleRecords = seen + 1
    return 0
  }

  /**
   * One whole record, `buf[off .. off + n)`. A `change_cipher_spec` is
   * judged on its own; anything else is opened under the read protection
   * into `scratch`, and its content goes to `handleApplicationRecord` once the
   * handshake is done, to the handshake before. Answers 0 or the alert.
   */
  private handleRecord(buf: u8[], off: i32, n: i32): i32 {
    // The reader hands over a whole record inside its buffer, header and all.
    if (off < 0 || off >= toI32(buf.length) || n < 5 || n > 16645) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    if (toI32(buf[off]) === TLS_CONTENT_CHANGE_CIPHER_SPEC) {
      return this.handleChangeCipherSpec(buf, off, n - TLS_RECORD_HEADER_SIZE)
    }
    if (this.scratch.length === 0) {
      const taken: u8[] | null = this.pools.scratch.tryTake()
      if (taken === null) {
        return TLS_ALERT_INTERNAL_ERROR
      }
      this.scratch = taken
    }
    const length: i32 = this.readProtection.open(buf, off, n, this.scratch, TLS_RECORD_SERVER_FROM)
    if (length < 0) {
      return tlsAlertOf(length)
    }
    if (this.readLevel === TLS_LEVEL_APPLICATION) {
      return this.handleApplicationRecord(length)
    }
    switch (this.readProtection.contentType) {
      case TLS_CONTENT_HANDSHAKE:
        return this.handleHandshake(length)
      case TLS_CONTENT_ALERT:
        // §5.1: an alert may not fall between the records of one handshake message.
        return this.tls.inputLength > 0 ? TLS_ALERT_UNEXPECTED_MESSAGE : this.handleAlert(length)
      default:
        // Application data before the client's Finished, a protected
        // change_cipher_spec (§5), or a type nobody defined.
        return TLS_ALERT_UNEXPECTED_MESSAGE
    }
  }

  /**
   * The compatibility record (§5, §D.4): one byte of 1, in the clear, from
   * the client's first ClientHello until its Finished, and not between the
   * records of one handshake message. It is dropped; anything else is
   * `unexpected_message`.
   */
  private handleChangeCipherSpec(buf: u8[], off: i32, length: i32): i32 {
    // A record's offset in the reader's buffer is far below 2^30.
    if (length !== 1 || off < 0 || off > 1073741823) {
      return TLS_ALERT_UNEXPECTED_MESSAGE
    }
    const at: i32 = off + TLS_RECORD_HEADER_SIZE
    if (at >= toI32(buf.length) || toI32(buf[at]) !== 1) {
      return TLS_ALERT_UNEXPECTED_MESSAGE
    }
    if (!this.started || this.readLevel === TLS_LEVEL_APPLICATION || this.tls.inputLength > 0) {
      return TLS_ALERT_UNEXPECTED_MESSAGE
    }
    return this.idle()
  }

  /**
   * Handshake bytes, `scratch[0 .. length)`, for `TlsServer` at the level
   * they were read at. An empty fragment is `unexpected_message` (§5.1 forbids
   * sending one); `TlsServer`'s own answer otherwise.
   */
  private handleHandshake(length: i32): i32 {
    if (length === 0) {
      return TLS_ALERT_UNEXPECTED_MESSAGE
    }
    this.started = true
    this.idleRecords = 0
    const alert: i32 = this.tls.receive(this.readLevel, this.scratch, TLS_RECORD_SERVER_FROM, length)
    if (alert !== 0) {
      return alert
    }
    this.advance()
    return 0
  }

  /**
   * A record under the client's application keys, its `length` bytes of
   * content opened into `scratch`. Application data goes to
   * the caller's buffer, which `process` made room in; an alert and a
   * post-handshake message are handled here; and a post-handshake message the
   * client has sent part of may not be interrupted by anything else (§5.1).
   */
  private handleApplicationRecord(length: i32): i32 {
    const type: i32 = this.readProtection.contentType
    if (this.postHandshakeLength > 0 && type !== TLS_CONTENT_HANDSHAKE) {
      return TLS_ALERT_UNEXPECTED_MESSAGE
    }
    switch (type) {
      case TLS_CONTENT_APPLICATION_DATA: {
        if (length === 0) {
          return this.idle()
        }
        const end: i32 = this.plainEnd
        // `process` made room for a whole record past `end`, and `open`
        // answers at most 2^14 bytes of content.
        if (end < 0 || end > 32768 || length < 0 || length > 16384) {
          return TLS_ALERT_INTERNAL_ERROR
        }
        const plain: u8[] = this.plain
        const scratch: u8[] = this.scratch
        // The whole record lands, or the connection fails: the guards inside
        // the loop are the prover's, and never drop a byte past this check.
        if (end + length > toI32(plain.length) || length > toI32(scratch.length)) {
          return TLS_ALERT_INTERNAL_ERROR
        }
        for (let k: i32 = 0; k < length && k < toI32(scratch.length); k++) {
          const to: i32 = end + k
          if (to < toI32(plain.length)) {
            plain[to] = scratch[k]
          }
        }
        const next: i32 = end + length
        this.plainEnd = next
        if (next > this.plainUsed) {
          this.plainUsed = next
        }
        this.idleRecords = 0
        return 0
      }
      case TLS_CONTENT_ALERT:
        return this.handleAlert(length)
      case TLS_CONTENT_HANDSHAKE:
        return length === 0 ? TLS_ALERT_UNEXPECTED_MESSAGE : this.handlePostHandshake(length)
      default:
        return TLS_ALERT_UNEXPECTED_MESSAGE
    }
  }

  /**
   * An alert, `scratch[0 .. length)` (§6): two bytes, or `decode_error`. The
   * level is not read, as §6 allows. `close_notify` ends the client's
   * stream, `user_canceled` is passed over, and any other description — one
   * this module does not know included (§6.2) — ends the connection with
   * nothing more sent.
   */
  private handleAlert(length: i32): i32 {
    const scratch: u8[] = this.scratch
    if (length !== 2 || toI32(scratch.length) < 2) {
      return TLS_ALERT_DECODE_ERROR
    }
    const description: i32 = toI32(scratch[1])
    if (description === TLS_ALERT_CLOSE_NOTIFY) {
      // The client writes nothing after it (§6.1), and nothing after it is
      // read, so the read keys have opened their last record.
      this.peerClosed = true
      this.wipeRead()
      return 0
    }
    if (description === TLS_ALERT_USER_CANCELED) {
      return this.idle()
    }
    this.peerAlert = description
    this.state = TLS_RECORD_STATE_FAILED
    this.dropOutput()
    // The client's error alert ends the connection as `fail` does, with
    // nothing sent back, so every key it held is wiped now.
    this.wipeKeys()
    return 0
  }

  /**
   * Post-handshake handshake bytes, `scratch[0 .. length)`. The only message
   * a client sends this server after its Finished is KeyUpdate (no
   * certificate was requested, so no post-handshake authentication): another
   * type is `unexpected_message`, a length other than 1 `decode_error`, a
   * `request_update` other than 0 or 1 `illegal_parameter` (§4.6.3), and a
   * KeyUpdate that does not end its record `unexpected_message`, since the
   * keys change after it (§5.1). The message may start in an earlier record.
   */
  private handlePostHandshake(length: i32): i32 {
    const idle: i32 = this.idle()
    if (idle !== 0) {
      return idle
    }
    const message: u8[] = this.postHandshake
    const scratch: u8[] = this.scratch
    // The buffer never holds a whole message: the fifth byte either ends it
    // or is refused, so `postHandshakeLength` stays below its length of 5,
    // and the length tests below on reading it always pass.
    let held: i32 = this.postHandshakeLength
    if (toI32(message.length) < 5 || held < 0 || held > 4) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    for (
      let k: i32 = 0;
      k < length && k < toI32(scratch.length) && held >= 0 && held < toI32(message.length);
      k++
    ) {
      message[held] = scratch[k]
      held = held + 1
      this.postHandshakeLength = held
      if (held === 1 && toI32(message.length) > 0 && toI32(message[0]) !== TLS_HANDSHAKE_KEY_UPDATE) {
        return TLS_ALERT_UNEXPECTED_MESSAGE
      }
      if (held === 4 && toI32(message.length) > 3) {
        const body: i32 = (toI32(message[1]) << 16) | (toI32(message[2]) << 8) | toI32(message[3])
        if (body !== 1) {
          return TLS_ALERT_DECODE_ERROR
        }
      }
      if (held === TLS_KEY_UPDATE_SIZE && toI32(message.length) > 4) {
        const request: i32 = toI32(message[4])
        if (request > 1) {
          return TLS_ALERT_ILLEGAL_PARAMETER
        }
        if (k + 1 !== length) {
          return TLS_ALERT_UNEXPECTED_MESSAGE
        }
        this.postHandshakeLength = 0
        const updates: i32 = this.keyUpdates
        // The count never passes `TLS_RECORD_MAX_KEY_UPDATES`.
        if (updates < 0 || updates >= TLS_RECORD_MAX_KEY_UPDATES) {
          return TLS_ALERT_UNEXPECTED_MESSAGE
        }
        this.keyUpdates = updates + 1
        return this.updateReadKeys(request === 1)
      }
    }
    return 0
  }

  /**
   * The client's KeyUpdate: its next records are under the next secret
   * (§7.2), the old one wiped. When it asked for an update the server owes
   * one of its own before its next application data, which `pump` sends.
   * Answers 0, or `internal_error` when no read secret is kept (`readHash`
   * 0) or the keys do not install.
   */
  private updateReadKeys(requested: boolean): i32 {
    const advanced: boolean =
      this.readHash === SHA384_SIZE
        ? tlsAdvanceHeld(this.readProtection, this.readTraffic384)
        : this.readHash !== 0 && tlsAdvanceHeld(this.readProtection, this.readTraffic256)
    if (!advanced) {
      return TLS_ALERT_INTERNAL_ERROR
    }
    if (requested) {
      this.keyUpdateDue = true
    }
    return 0
  }

  /**
   * Picks up what `TlsServer` did with the last bytes or the signature: its
   * ServerHello or HelloRetryRequest, the read keys of each level as they
   * appear, the signed flight, and the end of the handshake. The secrets it
   * hands over are copied or installed and then wiped in `TlsServer`, so
   * that only this connection holds them.
   */
  private advance(): void {
    const tls: TlsServer = this.tls
    if (tls.outputInitialLength > 0 && !this.firstMessageSeen) {
      // §D.4: in compatibility mode, which a client asks for with a session
      // id, the server's first handshake message is followed by a
      // change_cipher_spec. The server echoes the id, so its own message says.
      this.firstMessageSeen = true
      const initial: u8[] = tls.outputInitial
      // 38 is `TLS_SESSION_ID_ECHO_AT`, spelled out for the index's bound.
      this.ccsDue =
        tls.outputInitialLength > TLS_SESSION_ID_ECHO_AT &&
        toI32(initial.length) > 38 &&
        toI32(initial[38]) > 0
    }
    if (this.readLevel === TLS_LEVEL_INITIAL) {
      if (tls.readKnown(TLS_LEVEL_HANDSHAKE)) {
        tlsInstallHeld(this.readProtection, tls.suite, tls.secrets().clientHandshake)
        this.readLevel = TLS_LEVEL_HANDSHAKE
      }
    }
    if (tls.state !== TLS_STATE_WAIT_CLIENT_HELLO && tls.state !== TLS_STATE_WAIT_TICKET) {
      // The ServerHello is written, so the exchange is done with the key. A
      // hello that offers a ticket waits for `resume` before any ServerHello,
      // and the exchange still needs the key there.
      tls.wipeEphemeral()
    }
    if (tls.state === TLS_STATE_WAIT_FINISHED || tls.state === TLS_STATE_CONNECTED) {
      this.flightReady = true
      // The flight is signed and finished: the handshake secret and the
      // client's handshake secret have done their work in `TlsServer`, and
      // the read keys made from the latter are installed.
      tls.wipeSecret(TLS_SECRET_HANDSHAKE)
      tls.wipeSecret(TLS_SECRET_CLIENT_HANDSHAKE)
    }
    if (tls.state === TLS_STATE_CONNECTED && this.readLevel === TLS_LEVEL_HANDSHAKE) {
      // A direction whose keys did not install would read in the clear.
      if (!this.keepRead()) {
        this.fail(TLS_ALERT_INTERNAL_ERROR)
        return
      }
      this.readLevel = TLS_LEVEL_APPLICATION
      if (this.state === TLS_RECORD_STATE_HANDSHAKE) {
        this.state = TLS_RECORD_STATE_OPEN
      }
      // With tickets on, a connection no ticket will be issued to has no use
      // for the resumption master secret: wiped at once, not at close.
      if (tls.tickets && !tls.ticketWanted) {
        tls.wipeResumption()
      }
    }
    this.pump()
  }

  /**
   * Whether `need` more bytes fit in `output`, moving what is unsent to the
   * front first. Borrows `output` when none is held, since a record is about
   * to be sealed into it.
   */
  private outputHasRoom(need: i32): boolean {
    if (this.output.length === 0) {
      const taken: u8[] | null = this.pools.output.tryTake()
      if (taken === null) {
        this.fail(TLS_ALERT_INTERNAL_ERROR)
        return false
      }
      this.output = taken
    }
    const capacity: i32 = TLS_RECORD_OUTPUT_SIZE
    const start: i32 = this.outputStart
    const end: i32 = this.outputEnd
    // Both stay inside the buffer of 2 * 16645 bytes: a record is sealed only
    // where this found room, and `consume` moves `start` up to `end`. A need
    // past the whole buffer, or below 0, is never fitted.
    if (start < 0 || start > 33290 || end < 0 || end > 33290 || need < 0 || need > 33290) {
      return false
    }
    if (end + need > capacity && start > 0) {
      const held: i32 = end - start
      const output: u8[] = this.output
      // What is unsent lies inside the buffer it is held in, so the move
      // below copies all of it; the guards inside the loop are the prover's.
      if (held < 0 || end > toI32(output.length)) {
        this.fail(TLS_ALERT_INTERNAL_ERROR)
        return false
      }
      for (let k: i32 = 0; k < held && k < toI32(output.length); k++) {
        const from: i32 = start + k
        if (from < toI32(output.length)) {
          output[k] = output[from]
        }
      }
      this.outputStart = 0
      this.outputEnd = held
      return held + need <= capacity
    }
    return end + need <= capacity
  }

  /**
   * The most content and padding together one record may carry under the
   * write protection as it stands: 2^14 bytes (§5.4), and under protection
   * one less than the client's `record_size_limit` when it sent one, since
   * that limit counts the content-type byte too (RFC 8449 §4). Records in
   * the clear are not limited by it.
   */
  private writeCap(): i32 {
    const limit: i32 = this.tls.peerRecordSizeLimit
    // 0 when the client sent none; RFC 8449 §4 refuses one below 64, and one
    // past 2^14 + 1 limits nothing §5.4 does not.
    if (limit < 1 || limit > 16385 || !this.writeProtection.isProtected()) {
      return TLS_MAX_PLAINTEXT
    }
    return limit - 1
  }

  /**
   * The most content one record may carry under the write protection as it
   * stands: `writeCap()`, less the padding each protected record carries,
   * since the content, its type and the padding together may not pass it.
   * Below 1 when the padding leaves no room at all.
   */
  private maxChunk(): i32 {
    const cap: i32 = this.writeCap()
    const padding: i32 = this.writePadding()
    // `writeCap` answers at most 2^14; a padding outside 0 .. 2^14 leaves no room.
    if (cap < 0 || cap > 16384 || padding < 0 || padding > 16384) {
      return 0
    }
    return cap - padding
  }

  /** The padding the next record carries: `padding` once records are protected, none in the clear. */
  private writePadding(): i32 {
    return this.writeProtection.isProtected() ? this.padding : 0
  }

  /**
   * The room a record of `len` content bytes takes in `output` under the
   * write protection as it stands; -1, which no room fits, for a `len` or a
   * padding outside 0 .. 2^14, which no record carries.
   */
  private recordRoom(len: i32): i32 {
    const padding: i32 = this.writePadding()
    if (len < 0 || len > 16384 || padding < 0 || padding > 16384) {
      return -1
    }
    if (!this.writeProtection.isProtected()) {
      return TLS_RECORD_HEADER_SIZE + len
    }
    return TLS_RECORD_HEADER_SIZE + len + 1 + padding + TLS_RECORD_TAG_SIZE
  }

  /**
   * Seals one record of `type` from `data[off .. off + len)` onto `output`
   * under the write protection, padded when it is protected. False, writing
   * nothing, when it does not fit; content and padding past `writeCap()` (the
   * client's `record_size_limit`, or 2^14), a negative `len` or padding, and a
   * refusal from `seal` itself fail the connection with `internal_error`.
   *
   * @param type The content type to send, such as `TLS_CONTENT_HANDSHAKE`.
   * @param data The array that holds the content.
   * @param off Where in `data` the content starts.
   * @param len How many bytes of content, from `off`, to seal into this one record.
   * @returns `true` when the record was added to `output`; `false` when it did not fit, passed the cap or `seal` refused it.
   */
  sealRecord(type: i32, data: u8[], off: i32, len: i32): boolean {
    // A record the cap cannot carry, such as an alert under a padding that
    // fills it, fails the connection rather than pass the client's limit; the
    // alert that failure seals is refused here in turn, and not sent.
    const padding: i32 = this.writePadding()
    // Content or padding past 2^14 is past every cap too.
    if (len < 0 || len > 16384 || padding < 0 || padding > 16384 || len + padding > this.writeCap()) {
      this.fail(TLS_ALERT_INTERNAL_ERROR)
      return false
    }
    const room: i32 = this.recordRoom(len)
    if (!this.outputHasRoom(room)) {
      return false
    }
    const end: i32 = this.outputEnd
    // `outputHasRoom` found room for the record past `end`, inside the buffer.
    if (end < 0 || end > 33290 || room < 0 || room > 33290) {
      this.fail(TLS_ALERT_INTERNAL_ERROR)
      return false
    }
    // Counted before the seal, so a refused seal's partial write is wiped when the buffer goes back.
    if (end + room > this.outputUsed) {
      this.outputUsed = end + room
    }
    const n: i32 = this.writeProtection.seal(type, data, off, len, this.writePadding(), this.output, end)
    if (n < 0) {
      this.fail(tlsAlertOf(n))
      return false
    }
    // `seal` writes no more than the room counted above.
    if (n > 33290) {
      this.fail(TLS_ALERT_INTERNAL_ERROR)
      return false
    }
    this.outputEnd = end + n
    return true
  }

  /**
   * Seals as much of `queue[at .. length)` as fits, in records of at most
   * `maxChunk()` bytes, and answers where it stopped. A padding that leaves
   * no room for content fails the connection with `internal_error`.
   */
  private sealQueue(queue: u8[], at: i32, length: i32): i32 {
    let next: i32 = at
    const most: i32 = this.maxChunk()
    // `TlsServer`'s output buffers are far below 2^30 bytes, and `at` is where
    // this stopped in one of them.
    if ((most < 1 && next < length) || next < 0 || next > 1073741823 || length < 0 || length > 1073741823) {
      this.fail(TLS_ALERT_INTERNAL_ERROR)
      return next
    }
    while (next >= 0 && next < length && this.state !== TLS_RECORD_STATE_FAILED) {
      const left: i32 = length - next
      const chunk: i32 = left < most ? left : most
      if (!this.sealRecord(TLS_CONTENT_HANDSHAKE, queue, next, chunk)) {
        return next
      }
      // `chunk` is at most `left`, so `next` stays at most `length`.
      next = toI32(toI64(next) + toI64(chunk))
    }
    return next
  }

  /**
   * Moves what is owed onto `output` as far as it fits, in the order the
   * client must read it: the Initial-level messages in the clear, the
   * compatibility record, the flight under the handshake keys, and then the
   * switch to the application keys, with the server's handshake and
   * application secrets wiped in `TlsServer` once they are installed here. A
   * KeyUpdate owed to the client goes last.
   */
  private pump(): void {
    if (this.state === TLS_RECORD_STATE_FAILED) {
      return
    }
    // After its close_notify the server sends nothing more (§6.1).
    if (this.state === TLS_RECORD_STATE_CLOSED) {
      this.sealClose()
      return
    }
    const tls: TlsServer = this.tls
    // The handshake's messages are sealed straight out of `TlsServer`'s
    // buffers, which are emptied once every byte is in a record.
    if (tls.outputInitialLength > 0) {
      this.pendingInitialAt = this.sealQueue(
        tls.outputInitial,
        this.pendingInitialAt,
        tls.outputInitialLength
      )
      if (this.pendingInitialAt < tls.outputInitialLength) {
        return
      }
      tls.clearOutput(TLS_LEVEL_INITIAL)
      this.pendingInitialAt = 0
    }
    if (this.ccsDue) {
      const ccs: u8[] = [toU8(1)]
      const one: i32 = 1
      if (!this.sealRecord(TLS_CONTENT_CHANGE_CIPHER_SPEC, ccs, TLS_RECORD_SERVER_FROM, one)) {
        return
      }
      this.ccsDue = false
    }
    // Everything the server sends after its ServerHello is under the
    // handshake keys (§2), an alert before the flight included, so they go
    // in as soon as the ServerHello is sealed. `install` refuses only a suite
    // or a secret `TlsServer` never hands over; the check keeps the flight
    // from ever being sealed in the clear.
    if (this.writeLevel === TLS_LEVEL_INITIAL && tls.writeKnown(TLS_LEVEL_HANDSHAKE)) {
      if (!tlsInstallHeld(this.writeProtection, tls.suite, tls.secrets().serverHandshake)) {
        this.fail(TLS_ALERT_INTERNAL_ERROR)
        return
      }
      this.writeLevel = TLS_LEVEL_HANDSHAKE
    }
    if (this.flightReady && tls.outputHandshakeLength > 0) {
      this.pendingHandshakeAt = this.sealQueue(
        tls.outputHandshake,
        this.pendingHandshakeAt,
        tls.outputHandshakeLength
      )
      if (this.pendingHandshakeAt < tls.outputHandshakeLength) {
        return
      }
      tls.clearOutput(TLS_LEVEL_HANDSHAKE)
      this.pendingHandshakeAt = 0
    }
    if (
      this.writeLevel === TLS_LEVEL_HANDSHAKE &&
      (tls.state === TLS_STATE_WAIT_FINISHED || tls.state === TLS_STATE_CONNECTED)
    ) {
      tls.wipeSecret(TLS_SECRET_SERVER_HANDSHAKE)
      // A direction whose keys did not install would write in the clear.
      if (!this.keepWrite()) {
        this.fail(TLS_ALERT_INTERNAL_ERROR)
        return
      }
      this.writeLevel = TLS_LEVEL_APPLICATION
    }
    // A NewSessionTicket is a post-handshake message, under the application
    // keys (§4.6.1).
    if (this.writeLevel === TLS_LEVEL_APPLICATION && tls.outputApplicationLength > 0) {
      this.pendingApplicationAt = this.sealQueue(
        tls.outputApplication,
        this.pendingApplicationAt,
        tls.outputApplicationLength
      )
      if (this.pendingApplicationAt < tls.outputApplicationLength) {
        return
      }
      tls.clearOutput(TLS_LEVEL_APPLICATION)
      this.pendingApplicationAt = 0
    }
    if (this.keyUpdateDue && this.writeLevel === TLS_LEVEL_APPLICATION && this.sendKeyUpdate(false)) {
      this.keyUpdateDue = false
    }
  }

  /**
   * Seals a KeyUpdate under the current write keys and moves the write side
   * to the next secret (§4.6.3, §7.2), the old one wiped. False, sending
   * nothing, when it does not fit in `output` yet.
   */
  private sendKeyUpdate(request: boolean): boolean {
    const message: u8[] = [toU8(TLS_HANDSHAKE_KEY_UPDATE), toU8(0), toU8(0), toU8(1), toU8(request ? 1 : 0)]
    if (!this.sealRecord(TLS_CONTENT_HANDSHAKE, message, TLS_RECORD_SERVER_FROM, TLS_KEY_UPDATE_SIZE)) {
      return false
    }
    const advanced: boolean =
      this.writeHash === SHA384_SIZE
        ? tlsAdvanceHeld(this.writeProtection, this.writeTraffic384)
        : this.writeHash !== 0 && tlsAdvanceHeld(this.writeProtection, this.writeTraffic256)
    if (!advanced) {
      this.fail(TLS_ALERT_INTERNAL_ERROR)
      return false
    }
    return true
  }

  /**
   * Sends a KeyUpdate now, asking the client to update too when
   * `requestPeer` (§4.6.3). Answers 0, `TLS_RECORD_AGAIN` while the handshake
   * is under way or `output` is full, `TLS_RECORD_PIPE` once the server has
   * closed or the connection failed, or `TLS_RECORD_RESET` when the next keys
   * do not install and the connection fails on it.
   *
   * @param requestPeer `true` to set `request_update`, so that the client sends a KeyUpdate of its own.
   * @returns 0 when the KeyUpdate was sealed and the write keys moved on, or one of the negative
   *     `TLS_RECORD_*` codes above.
   */
  keyUpdate(requestPeer: boolean): i32 {
    if (this.state === TLS_RECORD_STATE_FAILED || this.state === TLS_RECORD_STATE_CLOSED) {
      return TLS_RECORD_PIPE
    }
    if (this.state !== TLS_RECORD_STATE_OPEN) {
      return TLS_RECORD_AGAIN
    }
    this.pump()
    if (this.keyUpdateDue || !this.sendKeyUpdate(requestPeer)) {
      return this.state === TLS_RECORD_STATE_FAILED ? TLS_RECORD_RESET : TLS_RECORD_AGAIN
    }
    return 0
  }

  /**
   * Fails the connection with `alert`, sent as a fatal alert under whatever
   * the server writes with now, in the clear before its first keys. What
   * was still owed is dropped: the alert is the last thing the server sends,
   * so once it is sealed every key the connection holds is wiped, the
   * traffic keys and secrets as well as what `TlsServer` holds.
   *
   * @param alert The `TLS_ALERT_*` description to send, such as `TLS_ALERT_INTERNAL_ERROR`. It is not sent
   *     once the connection is `TLS_RECORD_STATE_CLOSED` (set when `close` is called, before its
   *     `close_notify` is sealed), and a second call does nothing.
   */
  fail(alert: i32): void {
    if (this.state === TLS_RECORD_STATE_FAILED) {
      return
    }
    const closed: boolean = this.state === TLS_RECORD_STATE_CLOSED
    this.dropPending()
    // Failed first, so a seal that refuses the alert cannot come back here.
    this.state = TLS_RECORD_STATE_FAILED
    this.alert = alert
    // A server that has sent its close_notify sends nothing after it (§6.1).
    if (!closed) {
      this.sendAlert(TLS_ALERT_LEVEL_FATAL, alert)
    }
    // After the branch, so that the alert is sealed under the write keys
    // before they go, and so that `opt` keeps one wipe rather than merging two.
    this.wipeKeys()
  }

  /** Seals an alert record of `level` and `description`; false, sending nothing, when `output` has no room for it. */
  private sendAlert(level: i32, description: i32): boolean {
    const body: u8[] = [toU8(level), toU8(description)]
    const two: i32 = 2
    return this.sealRecord(TLS_CONTENT_ALERT, body, TLS_RECORD_SERVER_FROM, two)
  }

  /**
   * Lets the first `n` bytes of `output` go, once the socket has taken them,
   * and seals what was waiting for the room.
   *
   * @param n How many bytes the socket wrote. It is clamped to 0 and to the bytes `output` holds.
   */
  consume(n: i32): void {
    const start: i32 = this.outputStart
    const end: i32 = this.outputEnd
    // Both stay inside the buffer of 2 * 16645 bytes, `start` at most `end`.
    if (start < 0 || start > 33290 || end < 0 || end > 33290) {
      return
    }
    const held: i32 = end - start
    let take: i32 = n < held ? n : held
    if (take < 0) {
      take = 0
    }
    // `take` is at most `held`, so this is at most `end` and never wraps.
    this.outputStart = toI32(toI64(start) + toI64(take))
    if (this.outputStart === end) {
      this.outputStart = 0
      this.outputEnd = 0
    }
    this.pump()
  }

  /**
   * Application data for the client, `data[off .. off + len)`: seals as much
   * as fits, in records of at most 2^14 bytes, and answers how much that
   * was, as a socket write does. A KeyUpdate goes first when the key has
   * protected `recordLimit` records, or the client asked for one.
   * `TLS_RECORD_AGAIN` while the handshake is under way or nothing fits,
   * `TLS_RECORD_PIPE` once the server has closed or the connection failed,
   * and `TLS_RECORD_INVALID` for a window outside `data`.
   *
   * @param data The array that holds the application data.
   * @param off Where in `data` the bytes start.
   * @param len How many bytes, from `off`, to send.
   * @returns How many bytes were sealed, from 1 up to `len` (0 for a `len` of 0 on an open connection
   *     with Application keys and no KeyUpdate pending); `TLS_RECORD_RESET` when nothing was sealed
   *     because the connection failed; or one of the negative codes above, whatever `len` is.
   */
  write(data: u8[], off: i32, len: i32): i32 {
    if (off < 0 || len < 0 || !tlsRecordWindowFits(toI32(data.length), off, len)) {
      return TLS_RECORD_INVALID
    }
    if (this.state === TLS_RECORD_STATE_FAILED || this.state === TLS_RECORD_STATE_CLOSED) {
      return TLS_RECORD_PIPE
    }
    this.pump()
    if (
      this.state !== TLS_RECORD_STATE_OPEN ||
      this.keyUpdateDue ||
      this.writeLevel !== TLS_LEVEL_APPLICATION
    ) {
      return TLS_RECORD_AGAIN
    }
    let done: i32 = 0
    while (done >= 0 && done < len && this.state === TLS_RECORD_STATE_OPEN) {
      if (this.writeProtection.sequence >= this.writeProtection.recordLimit && !this.sendKeyUpdate(false)) {
        break
      }
      const most: i32 = this.maxChunk()
      if (most < 1) {
        this.fail(TLS_ALERT_INTERNAL_ERROR)
        break
      }
      const left: i32 = len - done
      let chunk: i32 = left < most ? left : most
      // A record shortened to the room there is, rather than none at all.
      this.outputHasRoom(this.recordRoom(chunk))
      const end: i32 = this.outputEnd
      const overhead: i32 = this.recordRoom(TLS_RECORD_SERVER_FROM)
      // `end` is inside the buffer of 2 * 16645 bytes; `overhead` is a record
      // of no content, -1 under a padding no record carries.
      if (end < 0 || end > 33290 || overhead < 0 || overhead > 33290) {
        this.fail(TLS_ALERT_INTERNAL_ERROR)
        break
      }
      const room: i32 = TLS_RECORD_OUTPUT_SIZE - end - overhead
      if (room < chunk) {
        chunk = room
      }
      // `off + len` fits in `data`, and `done + chunk` is at most `len`.
      if (
        chunk <= 0 ||
        !this.sealRecord(TLS_CONTENT_APPLICATION_DATA, data, toI32(toI64(off) + toI64(done)), chunk)
      ) {
        break
      }
      done = toI32(toI64(done) + toI64(chunk))
    }
    if (done === 0 && len > 0) {
      return this.state === TLS_RECORD_STATE_FAILED ? TLS_RECORD_RESET : TLS_RECORD_AGAIN
    }
    return done
  }

  /**
   * Application data from the client, into `buf[off .. off + len)`: the
   * count, as a socket read answers; 0 at the end of its stream (its
   * `close_notify`) or for a `len` of 0; `TLS_RECORD_AGAIN` when nothing is
   * waiting; `TLS_RECORD_RESET` once the connection has failed; and
   * `TLS_RECORD_INVALID` for a window outside `buf`. Reading makes room, so
   * records the buffer was full for are handled before it answers.
   *
   * @param buf Where the application data is written.
   * @param off Where in `buf` to start writing.
   * @param len How many bytes, at most, to read.
   * @returns How many bytes were written, which may be fewer than `len`, or 0 or a negative
   *     `TLS_RECORD_*` code as above.
   */
  read(buf: u8[], off: i32, len: i32): i32 {
    if (!tlsRecordWindowFits(toI32(buf.length), off, len)) {
      return TLS_RECORD_INVALID
    }
    if (len === 0) {
      return 0
    }
    const start: i32 = this.plainStart
    const end: i32 = this.plainEnd
    // Both stay inside the 2^15-byte buffer, `start` at most `end`; the
    // window check refused a negative `off` or `len` already.
    if (start < 0 || start > 32768 || end < 0 || end > 32768 || off < 0 || len < 0) {
      return TLS_RECORD_INVALID
    }
    const avail: i32 = end - start
    if (avail > 0) {
      const n: i32 = avail < len ? avail : len
      const plain: u8[] = this.plain
      // All `n` bytes are copied or none: the guards inside the loop are the
      // prover's, and never skip a byte past this check.
      if (end > toI32(plain.length) || toI64(off) + toI64(n) > toI64(buf.length)) {
        this.fail(TLS_ALERT_INTERNAL_ERROR)
        return TLS_RECORD_RESET
      }
      for (let j: i32 = off; j < toI32(buf.length) && j - off < n; j++) {
        // `j - off` is below `n`, so this never wraps.
        const from: i32 = toI32(toI64(start) + toI64(j - off))
        if (from >= 0 && from < toI32(plain.length)) {
          buf[j] = plain[from]
        }
      }
      // `n` is at most `avail`, so this is at most `end` and never wraps.
      this.plainStart = toI32(toI64(start) + toI64(n))
      if (this.plainStart === end) {
        this.plainStart = 0
        this.plainEnd = 0
      }
      this.process()
      return n
    }
    if (this.state === TLS_RECORD_STATE_FAILED) {
      return TLS_RECORD_RESET
    }
    return this.peerClosed ? 0 : TLS_RECORD_AGAIN
  }

  /**
   * Closes the server's side (§6.1): a `close_notify`, after which `write`
   * answers `TLS_RECORD_PIPE` and nothing more is sent. What was still owed
   * of the handshake is dropped; application data already written stays
   * ahead of the alert, which waits for room in `output` when there is none.
   * The resumption master secret is wiped, since nothing issues a ticket
   * from it, and the write keys once the `close_notify` is sealed (`sealClose`).
   * Nothing happens once the connection has failed or closed.
   */
  close(): void {
    if (this.state === TLS_RECORD_STATE_FAILED || this.state === TLS_RECORD_STATE_CLOSED) {
      return
    }
    this.dropPending()
    this.tls.wipeResumption()
    this.state = TLS_RECORD_STATE_CLOSED
    this.closeDue = true
    this.sealClose()
  }

  /**
   * Seals the `close_notify` `close` owes, once `output` has room for it. It
   * is the last record the server writes (§6.1), so the write keys and the
   * server's traffic secret are wiped as soon as it is sealed. The read keys
   * stay: the client may still send until its own `close_notify`.
   */
  private sealClose(): void {
    if (this.closeDue && this.sendAlert(TLS_ALERT_LEVEL_WARNING, TLS_ALERT_CLOSE_NOTIFY)) {
      this.closeDue = false
      this.wipeWrite()
    }
  }

  /**
   * What the CertificateVerify signs, while `interest` says `TLS_RECORD_SIGN`; `null` otherwise.
   *
   * @returns The bytes to sign, the handshake's own array (read it, do not keep it), as
   *     `TlsServer.signatureInput` answers them; `null` whenever the handshake is not in
   *     `TLS_STATE_WAIT_SIGNATURE`, the connection being out of its handshake included.
   */
  signatureInput(): u8[] | null {
    if (this.state !== TLS_RECORD_STATE_HANDSHAKE) {
      return null
    }
    return this.tls.signatureInput()
  }

  /**
   * Takes the signature over `signatureInput()` (DER for ECDSA, as
   * `tlsSignEcdsaP256` answers it) and seals the rest of the flight. Answers
   * 0, or the alert the connection failed with — `internal_error` when no
   * signature is due.
   *
   * @param signature The signature over `signatureInput()`, made with the certificate's private key.
   * @returns 0 when the flight is sealed, or the `TLS_ALERT_*` value the connection failed with;
   *     `internal_error`, without failing it, on a connection already open or closed. A connection
   *     that failed without an alert (a truncated stream, the peer's alert, `abort`) also answers 0:
   *     `state` tells it from a sealed flight.
   */
  sign(signature: u8[]): i32 {
    if (this.state !== TLS_RECORD_STATE_HANDSHAKE) {
      return this.state === TLS_RECORD_STATE_FAILED ? this.alert : TLS_ALERT_INTERNAL_ERROR
    }
    const alert: i32 = this.tls.sign(signature)
    if (alert !== 0) {
      this.fail(alert)
      return alert
    }
    this.advance()
    this.process()
    return this.state === TLS_RECORD_STATE_FAILED ? this.alert : 0
  }

  /**
   * While `interest` says `TLS_RECORD_TICKET` in the handshake: reads the
   * ClientHello's tickets under the keys the carrier lends (`TlsServer.resume`)
   * and seals the flight that answers it, resumed or in full. Answers 0, or
   * the alert the connection failed with — `internal_error` when no ticket
   * waits.
   *
   * @param current The carrier's current ticket key. It is read, not kept, and stays the carrier's to wipe.
   * @param currentInfo What the carrier knows of `current`: its id, when it was drawn, how many it sealed.
   * @param previous The carrier's previous ticket key, or `current` again when it has only one. It stays
   *     the carrier's to wipe.
   * @param previousInfo What the carrier knows of `previous`.
   * @param strikes The carrier's record of tickets already resumed, where the one resumed now is recorded.
   * @param now The time now, in `monotonicNanos()`.
   * @returns 0 when the answering flight is sealed, or the `TLS_ALERT_*` value the connection failed with;
   *     `internal_error`, without failing it, on a connection already open or closed. A connection
   *     that failed without an alert (a truncated stream, the peer's alert, `abort`) also answers 0:
   *     `state` tells it from a sealed flight.
   */
  resume(
    current: Secret<u8[]>,
    currentInfo: TlsTicketKeyInfo,
    previous: Secret<u8[]>,
    previousInfo: TlsTicketKeyInfo,
    strikes: TlsTicketStrikes,
    now: i64
  ): i32 {
    if (this.state !== TLS_RECORD_STATE_HANDSHAKE) {
      return this.state === TLS_RECORD_STATE_FAILED ? this.alert : TLS_ALERT_INTERNAL_ERROR
    }
    const alert: i32 = this.tls.resume(current, currentInfo, previous, previousInfo, strikes, now)
    if (alert !== 0) {
      this.fail(alert)
      return alert
    }
    this.advance()
    this.process()
    return this.state === TLS_RECORD_STATE_FAILED ? this.alert : 0
  }

  /**
   * While `interest` says `TLS_RECORD_TICKET` on an open connection: seals a
   * ticket under `key` (`TlsServer.issue`) and queues its NewSessionTicket.
   * Whether one was queued; either way the resumption master secret is
   * wiped, and no second ticket is issued.
   *
   * @param key The carrier's current ticket key. It is read, not kept, and stays the carrier's to wipe.
   * @param info What the carrier knows of `key`: its id, when it was drawn, how many it sealed.
   * @param now The time now, in `monotonicNanos()`.
   * @returns `true` when a NewSessionTicket was queued; `false` when none was, including on a connection
   *     that is not open.
   */
  issue(key: Secret<u8[]>, info: TlsTicketKeyInfo, now: i64): boolean {
    if (this.state !== TLS_RECORD_STATE_OPEN) {
      return false
    }
    const written: boolean = this.tls.issue(key, info, now)
    this.pump()
    return written
  }

  /**
   * What the connection wants next, as `TLS_RECORD_*` bits: read the socket
   * (there is room, and the stream has not ended), write it (`output` holds
   * bytes), `read` (application data, or the end of the client's stream),
   * sign, handle a ticket, or nothing more ever (`TLS_RECORD_DONE`: failed
   * or closed, and everything is sent).
   *
   * @returns `TLS_RECORD_WANT_READ`, `TLS_RECORD_WANT_WRITE`, `TLS_RECORD_DATA`, `TLS_RECORD_SIGN`,
   *     `TLS_RECORD_TICKET` and `TLS_RECORD_DONE` ORed together; 0 when there is nothing to do yet.
   */
  interest(): i32 {
    let bits: i32 = 0
    const sending: boolean = this.outputEnd > this.outputStart || this.closeDue
    if (sending) {
      bits = bits | TLS_RECORD_WANT_WRITE
    }
    const failed: boolean = this.state === TLS_RECORD_STATE_FAILED
    if ((failed || this.state === TLS_RECORD_STATE_CLOSED) && !sending) {
      bits = bits | TLS_RECORD_DONE
    }
    // Only a live connection reads: once the server has closed or the
    // connection failed, `TLS_RECORD_DONE` follows as soon as all is sent.
    const live: boolean = this.state === TLS_RECORD_STATE_HANDSHAKE || this.state === TLS_RECORD_STATE_OPEN
    // A whole record still held means the application data buffer is full:
    // the client waits until the caller reads.
    const blocked: boolean = this.reader.next() > 0
    if (live && !this.peerClosed && !this.ended && !blocked && this.reader.space() > 0) {
      bits = bits | TLS_RECORD_WANT_READ
    }
    // The end of the client's stream is news only while the connection is
    // live; once it is done, `TLS_RECORD_DONE` says everything.
    if (this.plainEnd > this.plainStart || (this.peerClosed && live)) {
      bits = bits | TLS_RECORD_DATA
    }
    if (this.state === TLS_RECORD_STATE_HANDSHAKE && this.tls.state === TLS_STATE_WAIT_SIGNATURE) {
      bits = bits | TLS_RECORD_SIGN
    }
    const ticketHello: boolean =
      this.state === TLS_RECORD_STATE_HANDSHAKE && this.tls.state === TLS_STATE_WAIT_TICKET
    const ticketOwed: boolean =
      this.state === TLS_RECORD_STATE_OPEN &&
      this.tls.state === TLS_STATE_CONNECTED &&
      this.tls.ticketWanted &&
      !this.tls.issued
    if (ticketHello || ticketOwed) {
      bits = bits | TLS_RECORD_TICKET
    }
    return bits
  }
}
