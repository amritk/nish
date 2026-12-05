/**
 * `nish/net/quic-listener` — what a QUIC version 1 server answers to a
 * datagram no connection owns: Version Negotiation for a version it does not
 * speak (RFC 9000 §6, §17.2.1), a Retry that asks a client to prove its
 * address before any connection state exists (§8.1.2, §17.2.5), and a
 * stateless reset for a packet sent to a connection the server no longer has
 * (§10.3). Sans-IO, like the rest of `nish/net`, and stateless in the sense
 * the RFC means: nothing it answers depends on any connection.
 *
 *     import { QuicListener, QuicListenerAnswer, QUIC_LISTEN_ACCEPT, QUIC_LISTENER_ANSWER_SIZE } from "nish/net/quic-listener";
 *     import { QuicConnection } from "nish/net/quic";
 *
 *     const listener = new QuicListener(config, entropy);      // entropy: QUIC_LISTENER_ENTROPY_SIZE random bytes
 *     const answer = new QuicListenerAnswer(QUIC_LISTENER_ANSWER_SIZE);  // once, beside the listener
 *     // For a datagram buf[at .. at + len) whose first packet no connection owns:
 *     if (listener.handleWindow(buf, at, len, fromAddress, now, answer) === QUIC_LISTEN_ACCEPT) {
 *       const conn = new QuicConnection(config, connectionEntropy);
 *       if (answer.retried) { conn.acceptRetry(answer.originalDcid, answer.retryScid); }
 *       conn.receiveWindow(buf, at, len, now);
 *     } else if (toI32(answer.reply.length) > 0) {
 *       … send answer.reply back to fromAddress …
 *     }
 *
 * **Nothing is kept per datagram** (H3-3 in `docs/security/http3.md`).
 * `handleWindow` reads the datagram where it lies, its header parsed in
 * place, and writes every answer into the caller's `QuicListenerAnswer`,
 * whose arrays were given their room once; every MAC, key and seal is
 * computed in scratch the listener made at start-up. `handle` is the same
 * over a whole array, into an answer of its own each time, for a caller
 * that keeps them.
 *
 * **Routing is the caller's.** The listener sees only datagrams the caller
 * could not hand to a live connection, and it must see only those: a stateless
 * reset carries the token for the packet's connection ID, and handing the
 * listener a packet for a connection that is still alive would give that
 * token, which ends the connection, to whoever sent it (RFC 9000 §21.11).
 *
 * **Retry tokens** (§8.1.4). They are this server's own format: a marker byte,
 * the time the token was issued, and the client's original Destination
 * Connection ID, then 16 bytes of HMAC-SHA256 under the configuration's
 * `retryTokenKey` over all of that, the Retry's Source Connection ID (which the
 * client's next Initial must be sent to) and the client's address as the caller
 * gives it, port included. So a token is good only from the address it was sent
 * to, only for the connection it was issued for, and only for
 * `retryTokenLifetime` milliseconds.
 *
 *  A token that carries the marker and fails any of that is an invalid Retry
 *  token, which closes the attempt with INVALID_TOKEN (§8.1.2); a token without
 *  the marker, which some other server issued, is treated as no token at all
 *  (§8.1.3).
 *
 * **Stateless resets** (§10.3). They end in the token `quicStatelessResetToken`
 * derives (computed in place, by `quicConnResetTokenInto`) from the
 * configuration's static key and the packet's connection ID, so a server that
 * restarted with the same key can end the connections it lost. RFC 9000 §10.3
 * and §10.3.3 bound them, and each bound is held here.
 *
 *  A reset is sent only for a short header, and is always shorter than the
 *  datagram that caused it, so two endpoints resetting each other shrink to
 *  nothing; one byte shorter for a datagram of 43 bytes or fewer, and never
 *  under 21 bytes, so a datagram of 21 or fewer gets none. That also bounds
 *  amplification at less than one to one. They are rate limited:
 *  `QUIC_LISTENER_RESET_BURST` at once, then one per
 *  `QUIC_LISTENER_RESET_INTERVAL` milliseconds. Each reset's other bytes are
 *  unpredictable, from the listener's own generator.
 *
 * **Pacing** (RFC 9002 §7.7). It is the carrier's send loop, so it is here
 * beside the rest of what the carrier calls: `quicListenerTakePaced` takes a
 * connection's next datagram only when its pacer has the credit for it, and
 * `quicListenerPaceTime` says when it will. The pacer earns 5/4 of the
 * congestion window per smoothed RTT and lets a burst of at most the initial
 * window go at once, so a flight leaves spread over the round trip instead
 * of in one burst that overruns a queue on the path.
 *
 *     let out: u8[] | null = quicListenerTakePaced(conn, now);
 *     while (out !== null) { … send it with conn.datagramEcn … ; out = quicListenerTakePaced(conn, now); }
 *     … and wake at the earlier of conn.deadline() and quicListenerPaceTime(conn, now)
 *
 * A carrier that sends whole flights with `quicListenerTakeFlight`, below,
 * wakes at `quicListenerFlightTime` instead, as `Http3Server` does: a flight
 * waits for more credit than one datagram, so the pace time can come first.
 *
 * **GSO and GRO** (`nish:net`'s `UDP_SEGMENT` and `UDP_GRO`). A carrier that
 * sends with segmentation offload takes a whole flight at once:
 * `quicListenerTakeFlight` writes as many datagrams as the pacer has credit for
 * back to back into one buffer, every one the connection's `datagramSize()`
 * but the last, which is what one `udpSendTo` with that segment size cuts back into
 * datagrams; each is written in place, so a flight allocates nothing.
 *
 *  The flight is paced as a whole: it is as long as the pacer's credit, and
 *  charged to it datagram by datagram, so a burst is never more than the initial
 *  window however the carrier sends it. It starts only on a millisecond's
 *  earning, up to four datagrams, so a fast connection's pacer, which earns by
 *  the microsecond, does not let it out a datagram per send;
 *  `quicListenerFlightTime` says when. On the receiving side,
 *  `quicListenerReceiveSegments` hands a connection the datagrams of one GRO
 *  receive, segment by segment, in place.
 *
 * **ECN** (RFC 9000 §13.4). A carrier whose platform sends the ECN bits it
 * is given sets the connection's `ecnMarking` and sends each datagram with
 * the codepoint the connection marked it with: `conn.datagramEcn` after a
 * `takeDatagramInto` or `quicListenerTakePaced`, `flight.ecn` for a flight.
 * One send carries one codepoint, so a flight ends before a datagram the
 * connection would mark otherwise. The listener's own answers go unmarked.
 * On the receiving side, a carrier whose platform reports the bits a datagram
 * arrived with (`udpRecvFrom`'s `meta[1]`) sets `conn.arrivalEcn` to them
 * before handing the datagram over, `quicListenerReceiveSegments` included:
 * one receive is one codepoint for all its segments. The connection then
 * counts them per packet number space and its ACKs carry the counts as an
 * ACK_ECN (§13.4.1).
 *
 *     const flight = new QuicFlight();
 *     const n: i32 = quicListenerTakeFlight(conn, now, buf, 0, toI32(buf.length), flight);
 *     if (n > 0) { udpSendTo(fd, buf, 0, n, peer, flight.count > 1 ? flight.segment : 0, flight.ecn); }
 *
 * **Sans-IO and deterministic.** The caller gives the time, the client's
 * address and, once, `QUIC_LISTENER_ENTROPY_SIZE` random bytes: every
 * unpredictable byte the listener sends (a Retry's connection ID and unused
 * bits, Version Negotiation's unused bits, a reset's padding and length) is
 * HMAC-SHA256 under that seed of a counter. So a recorded exchange replays
 * byte for byte.
 *
 * **Secrets.** The seed lives in the listener and the static keys in the
 * `QuicServerConfig`, for the server's lifetime, as plain bytes, since a
 * `Secret` may not be a field (NL2430). `release()` wipes the listener's own,
 * and `Http3Server.stop` the configuration's with them; QUIC-5 in
 * `docs/security/quic.md` records what is left.
 *
 * Written from RFC 9000, in this module's own structure; nothing here is
 * ported from another implementation. Private names carry the
 * `quicListener` prefix (`docs/wp26-stdlib.md` §3e).
 */
import { AesKey, aesGcmSeal, aesKeyInto } from "nish/crypto/aes"
import { timingSafeEqualAt } from "nish/crypto/ct"
import { HkdfScratch } from "nish/crypto/hkdf"
import { HmacSha256Scratch } from "nish/crypto/hmac"
import {
  QUIC_AEAD_AES_128_GCM,
  QUIC_ERR_VERSION,
  QUIC_MAX_CID_LENGTH,
  QUIC_PACKET_INITIAL,
  QUIC_PACKET_OK,
  QUIC_PACKET_SHORT,
  QUIC_RETRY_TAG_SIZE,
  QuicHeader,
  QuicKeys,
  QuicKeysSlot,
  QuicPacket,
  quicDecryptPayload,
  quicInitialSecretsInto,
  quicKeysInto,
  quicLongHeaderSize,
  quicPacketCopy,
  quicParseHeaderInto,
  quicPutLongHeader,
  quicSealInPlace,
  quicUnprotectHeader,
} from "nish/net/quic-packet"
import { QUIC_ERROR_INVALID_TOKEN, QUIC_RESET_TOKEN_SIZE, quicPutConnectionClose } from "nish/net/quic-frame"
import {
  QUIC_CONN_CID_LENGTH,
  QUIC_CONN_DATAGRAM_SIZE,
  QUIC_CONN_STATIC_KEY_SIZE,
  QuicConnection,
  QuicServerConfig,
  quicConnResetTokenInto,
  quicWorkerByte,
  quicWorkerCheck,
} from "nish/net/quic"
import { wrappingAdd } from "nish:unsafe"

// ---- What `handle` answers ----------------------------------------------------

/** Nothing to send and no connection to make: the datagram is dropped. */
export const QUIC_LISTEN_DROP: i32 = 0
/** Make a connection and hand it the datagram; after a Retry, `acceptRetry` it first. */
export const QUIC_LISTEN_ACCEPT: i32 = 1
/** Send `reply`, a Version Negotiation packet (RFC 9000 §17.2.1). */
export const QUIC_LISTEN_VERSION_NEGOTIATION: i32 = 2
/** Send `reply`, a Retry packet with an address-validation token (§17.2.5). */
export const QUIC_LISTEN_RETRY: i32 = 3
/** Send `reply`, an Initial carrying CONNECTION_CLOSE with INVALID_TOKEN (§8.1.2). */
export const QUIC_LISTEN_INVALID_TOKEN: i32 = 4
/** Send `reply`, a stateless reset (§10.3). */
export const QUIC_LISTEN_STATELESS_RESET: i32 = 5

// ---- Sizes and limits -----------------------------------------------------------

/** How many random bytes the constructor takes: the seed of every unpredictable byte the listener sends. */
export const QUIC_LISTENER_ENTROPY_SIZE: i32 = 32
/** The most stateless resets the listener sends at once, before the rate limit applies. */
export const QUIC_LISTENER_RESET_BURST: i32 = 16
/** After the burst, one stateless reset per this many milliseconds. */
export const QUIC_LISTENER_RESET_INTERVAL: i64 = 100
/**
 * The smallest stateless reset (RFC 9000 §10.3): a first byte, at least 38
 * unpredictable bits after the fixed ones, and the 16-byte token.
 */
export const QUIC_LISTENER_MIN_RESET: i32 = 21
/** The longest a Retry token may be accepted for, in milliseconds: a client returns one within a round trip. */
export const QUIC_LISTENER_MAX_TOKEN_LIFETIME: i64 = 60000

/** The first byte of every Retry token this listener issues. */
const QUIC_LISTENER_TOKEN_MARKER: i32 = 0x52
/** A Retry token's MAC length: HMAC-SHA256 cut to 128 bits. */
const QUIC_LISTENER_TOKEN_MAC_SIZE: i32 = 16
/** A Retry token's fixed part before the original DCID: the marker, eight bytes of time, the DCID's length. */
const QUIC_LISTENER_TOKEN_HEAD: i32 = 10
/** Up to this datagram length a reset is exactly one byte shorter (RFC 9000 §10.3). */
const QUIC_LISTENER_SHORT_TRIGGER: i32 = 43
/** The generator's block, one HMAC-SHA256 tag: the bytes `refill` makes at a time. */
const QUIC_LISTENER_POOL: i32 = 32
/** The generator's message: its counter, eight bytes. */
const QUIC_LISTENER_BLOCK: i32 = 8
/** A typed 0, the start of a whole array, since a bare literal is an `f64` under `--number-mode f64`. */
const QUIC_LISTENER_FROM: i32 = 0

/**
 * The largest answer the listener sends, and so the room `QuicListenerAnswer`
 * makes for `reply`: a stateless reset is at most a full datagram (RFC 9000
 * §10.3); a Version Negotiation packet, which echoes two IDs of up to 255
 * bytes, a Retry and the INVALID_TOKEN close are all shorter.
 */
export const QUIC_LISTENER_ANSWER_SIZE: i32 = QUIC_CONN_DATAGRAM_SIZE

/**
 * What `QuicListener.handleWindow` decided about one datagram: `kind` is a
 * `QUIC_LISTEN_*`, and `reply` the datagram to send back, empty when there
 * is none. For `QUIC_LISTEN_ACCEPT` after a Retry, `retried` is set and
 * `originalDcid` and `retryScid` are what `QuicConnection.acceptRetry` takes.
 *
 * Make one once, with `QUIC_LISTENER_ANSWER_SIZE` as its `room`, and hand it
 * to every `handleWindow`: the constructor gives `reply` that room and each
 * ID 20 bytes, and each answer refills them in it, its length the answer's,
 * so answering allocates nothing (H3-3). A smaller room still works, and
 * grows the first time an answer needs more; `handle` makes each answer
 * with exactly the room its reply takes.
 */
export class QuicListenerAnswer {
  /** The datagram to send back to the peer's address; empty when the answer sends nothing. */
  reply: u8[]
  /** After a Retry, the DCID of the client's first Initial, which `QuicConnection.acceptRetry` checks. */
  originalDcid: u8[]
  /** After a Retry, the SCID the Retry chose, which `QuicConnection.acceptRetry` checks. */
  retryScid: u8[]
  /** What to do with the datagram: a `QUIC_LISTEN_*`, `QUIC_LISTEN_DROP` after `wipe`. */
  kind: i32 = 0
  /** Whether an accepted Initial carried a valid Retry token, so `originalDcid` and `retryScid` are set. */
  retried: boolean = false
  private room: i32 = 0

  /**
   * An empty answer with room for a reply of `room` bytes.
   *
   * @param room The bytes reserved for `reply`, usually `QUIC_LISTENER_ANSWER_SIZE`; 0 or less reserves
   *   none. `originalDcid` and `retryScid` get room for `QUIC_MAX_CID_LENGTH` (20) bytes each whatever it
   *   is. That is capacity: all three start empty, their lengths 0 until an answer or `wipe` sets them.
   */
  constructor(room: i32) {
    this.room = room > 0 ? room : 0
    this.reply = quicListenerRoom(this.room)
    this.originalDcid = quicListenerRoom(QUIC_MAX_CID_LENGTH)
    this.retryScid = quicListenerRoom(QUIC_MAX_CID_LENGTH)
  }

  /**
   * Zeroes the last answer: `reply` across its whole room and each ID across
   * its 20 bytes, so a Retry's token, a stateless reset's token and the IDs
   * leave no copy beyond the arrays' lengths either. Each is left that long
   * and all zero, `kind` a drop. An answer whose reply grew past its room
   * keeps what lies beyond the longest length it is wiped at; one made with
   * `QUIC_LISTENER_ANSWER_SIZE` never grows. The caller's to call once it
   * has sent the answer `QuicListener.handle` gave, and before it drops it.
   */
  wipe(): void {
    quicListenerWipeRoom(this.reply, this.room)
    quicListenerWipeRoom(this.originalDcid, QUIC_MAX_CID_LENGTH)
    quicListenerWipeRoom(this.retryScid, QUIC_MAX_CID_LENGTH)
    this.kind = QUIC_LISTEN_DROP
    this.retried = false
  }
}

/** Grows `bytes` to at least `room` in the room it already has and zeroes all of it. */
const quicListenerWipeRoom = (bytes: u8[], room: i32): void => {
  if (toI32(bytes.length) < room) {
    quicListenerResize(bytes, room)
  }
  secureZero(bytes)
}

/** An empty array with room for `size` bytes, so pushing up to that many allocates nothing. */
const quicListenerRoom = (size: i32): u8[] => {
  // Every room is a datagram's or a connection ID's, under 65536 bytes, so it
  // is allocated at once; a larger one would grow to its size push by push.
  const out: u8[] = size > 0 && size <= 65535 ? new Array<u8>(toU16(size)) : []
  while (toI32(out.length) < size) {
    out.push(toU8(0))
  }
  while (out.length > 0) {
    out.pop()
  }
  return out
}

/** Sets `bytes`' length to `length` in the room it already has: popped, or pushed with zeros. */
const quicListenerResize = (bytes: u8[], length: i32): void => {
  while (bytes.length > 0 && toI32(bytes.length) > length) {
    bytes.pop()
  }
  while (toI32(bytes.length) < length) {
    bytes.push(toU8(0))
  }
}

/** Puts `from[at .. at + length)` in `to`, resized to `length` in its own room. */
const quicListenerRefill = (to: u8[], from: u8[], at: i32, length: i32): void => {
  quicListenerResize(to, length)
  quicPacketCopy(to, 0, from, at, length)
}

/** Writes `value`'s low `size` bytes into `buf` at `at`, big-endian. */
const quicListenerPutNumber = (buf: u8[], at: i32, value: i64, size: i32): void => {
  if (at < 0 || size < 0 || size > 8) {
    return
  }
  let k: i32 = 0
  for (let i: i32 = at; i < toI32(buf.length) && k < size; i += 1) {
    buf[i] = toU8(toI32((value >> (toI64(size - 1 - k) * 8)) & 255))
    k += 1
  }
}

/**
 * RFC 9001 §5.8's fixed AES-128-GCM key and nonce for version 1's Retry
 * integrity tag: the listener keeps the key expanded, so a Retry's tag is
 * computed without `quicRetryIntegrityTag`'s expansion, which stores what it
 * allocates and so cannot run in an arena block.
 *
 * TODO(WP34 Q1): `nish/net/quic-packet` holds the same two constants and
 * should offer the tag over a kept key; this stage may not edit it.
 */
const quicListenerRetryKey = (): u8[] => [
  0xbe, 0x0c, 0x69, 0x0b, 0x9f, 0x66, 0x57, 0x5a, 0x1d, 0x76, 0x6b, 0x54, 0xe3, 0x68, 0xc8, 0x4e,
]
const quicListenerRetryNonce = (): u8[] => [
  0x46, 0x15, 0x99, 0xd3, 0x5d, 0x63, 0x2b, 0xf2, 0x23, 0x98, 0x25, 0xbb,
]

/**
 * The server's answers to datagrams no connection owns, under one
 * `QuicServerConfig`. Make one when the server starts, with the same
 * configuration its connections use, and hand it every such datagram with
 * the address it came from and the time.
 *
 * A configuration whose `statelessResetKey` or `retryTokenKey` is not
 * `QUIC_CONN_STATIC_KEY_SIZE` bytes, or whose `retryTokenLifetime` is outside
 * 1 to `QUIC_LISTENER_MAX_TOKEN_LIFETIME`, or entropy of another length, make
 * a listener that drops everything.
 *
 * Everything an answer is computed in is made here, once: the header a
 * datagram is parsed into, the HMAC and HKDF scratch, the Initial secrets
 * and key slots of the INVALID_TOKEN close, and the generator's block. So
 * `handleWindow` reads the datagram where it lies and keeps nothing.
 */
export class QuicListener {
  private config: QuicServerConfig
  /** The 32 bytes of entropy every unpredictable byte is made from; `release` wipes it. */
  seed: u8[]
  /** Unpredictable bytes not yet used, from `poolHead`, and the counter the next block is made from. */
  pool: u8[]
  /** The counter's eight bytes, the generator's HMAC message. */
  private block: u8[]
  /** What `handleWindow` parses a datagram's header into, in place. */
  private header: QuicHeader
  /** Every HMAC and HKDF the listener computes runs here; its `sha256` makes tokens, resets and the generator's blocks. */
  kdf: HkdfScratch
  /** A full HMAC-SHA256 tag, wiped once its 16 bytes are used. */
  tag: u8[]
  /** A Retry token MAC's length fields: the Retry SCID's one byte, the address's four. */
  private lengths: u8[]
  /** The Initial secrets of an INVALID_TOKEN close, and its keys, both directions. */
  initialClient: u8[]
  /** The server's Initial secret of an INVALID_TOKEN close; `initialClient` is the client's. */
  initialServer: u8[]
  /** The INVALID_TOKEN close's keys for reading the client's Initial. */
  readSlot: QuicKeysSlot
  /** The INVALID_TOKEN close's keys for sealing the server's Initial. */
  writeSlot: QuicKeysSlot
  private packet: QuicPacket
  /** The client's SCID and the DCID it sent to, copied out for `quicPutLongHeader`, which reads IDs from 0. */
  private peerCid: u8[]
  private ownCid: u8[]
  /** An empty array: the INVALID_TOKEN close's token and reason. */
  private none: u8[]
  /** Version 1's fixed Retry key (RFC 9001 §5.8), expanded once. */
  private retryKey: AesKey
  /** What `handle` answers into before it copies the answer out. */
  spare: QuicListenerAnswer
  private counter: u64 = 0
  /** The latest time the caller gave, in milliseconds; time never runs backwards here. */
  private now: i64 = 0
  /** When the reset budget was last topped up (-1: never yet), and the stateless resets that may go now. */
  private resetRefilled: i64 = -1
  private resetBudget: i32 = 0
  /** Where the unused bytes of `pool` start: `QUIC_LISTENER_POOL` when it is spent. */
  poolHead: i32 = 0
  /** Stateless resets sent, held at 2147483647. */
  resetsSent: i32 = 0
  /**
   * Stateless resets the rate limit held back, held at 2147483647, which a
   * log or test reads to see the limit working.
   */
  resetsLimited: i32 = 0
  /** Whether the configuration and entropy were usable. */
  private usable: boolean = false

  /**
   * A listener under `config`; `entropy`'s `QUIC_LISTENER_ENTROPY_SIZE` bytes are copied, then wiped in
   * the caller's array.
   *
   * @param config The server's configuration, kept by reference: its static keys and Retry token lifetime.
   *   Keys of the wrong size, or a lifetime outside 1 to `QUIC_LISTENER_MAX_TOKEN_LIFETIME` ms, make a
   *   listener that drops every datagram. Its `workerIndex` and `workerCount` are checked here
   *   (`quicWorkerCheck`, which panics on a bad pair); a valid pair puts the worker in byte 0 of each
   *   Retry's connection ID and holds back the reset for an ID a sibling worker issued.
   * @param entropy `QUIC_LISTENER_ENTROPY_SIZE` (32) random bytes, the seed of every unpredictable byte
   *   the listener sends. Zeroed on return; any other length makes a listener that drops every datagram.
   */
  constructor(config: QuicServerConfig, entropy: u8[]) {
    quicWorkerCheck(config)
    this.config = config
    this.seed = new Array<u8>(QUIC_LISTENER_ENTROPY_SIZE)
    quicPacketCopy(this.seed, 0, entropy, 0, QUIC_LISTENER_ENTROPY_SIZE)
    this.pool = new Array<u8>(QUIC_LISTENER_POOL)
    this.poolHead = QUIC_LISTENER_POOL
    this.block = new Array<u8>(QUIC_LISTENER_BLOCK)
    this.header = new QuicHeader()
    this.kdf = new HkdfScratch()
    this.tag = new Array<u8>(QUIC_LISTENER_POOL)
    this.lengths = new Array<u8>(5)
    this.initialClient = new Array<u8>(32)
    this.initialServer = new Array<u8>(32)
    this.readSlot = new QuicKeysSlot()
    this.writeSlot = new QuicKeysSlot()
    this.packet = new QuicPacket()
    this.peerCid = new Array<u8>(QUIC_MAX_CID_LENGTH)
    this.ownCid = new Array<u8>(QUIC_MAX_CID_LENGTH)
    this.none = []
    this.spare = new QuicListenerAnswer(QUIC_LISTENER_ANSWER_SIZE)
    this.retryKey = new AesKey(10, new Array<u64>(88))
    aesKeyInto(quicListenerRetryKey(), this.retryKey)
    this.usable =
      toI32(entropy.length) === QUIC_LISTENER_ENTROPY_SIZE &&
      toI32(config.statelessResetKey.length) === QUIC_CONN_STATIC_KEY_SIZE &&
      toI32(config.retryTokenKey.length) === QUIC_CONN_STATIC_KEY_SIZE &&
      config.retryTokenLifetime >= 1 &&
      config.retryTokenLifetime <= QUIC_LISTENER_MAX_TOKEN_LIFETIME
    secureZero(entropy)
  }

  /**
   * Ends the listener: wipes the seed and the generator's unused bytes, the
   * tag and the HMAC and HKDF scratch, the INVALID_TOKEN close's Initial
   * secrets and key slots, and `handle`'s spare answer, which holds the last
   * one; `handle` and `handleWindow` then drop every datagram they are
   * handed. The other methods still run, under the zeroed seed, and are the
   * caller's not to call. What `handle` returned is the caller's to wipe. The
   * configuration's keys are not the listener's to wipe: `Http3Server.stop`
   * wipes them with the rest of the server.
   */
  release(): void {
    this.usable = false
    secureZero(this.seed)
    secureZero(this.pool)
    this.poolHead = QUIC_LISTENER_POOL
    secureZero(this.tag)
    this.kdf.wipe()
    secureZero(this.initialClient)
    secureZero(this.initialServer)
    this.readSlot.wipe()
    this.writeSlot.wipe()
    this.spare.wipe()
  }

  /**
   * One unpredictable value in 0 to 255: the next byte of HMAC-SHA256 under
   * the seed of a counter, a block at a time, each byte wiped once taken.
   */
  private randomByte(): i32 {
    if (this.poolHead >= QUIC_LISTENER_POOL) {
      this.refill()
    }
    const pool: u8[] = this.pool
    const head: i32 = this.poolHead
    // Never taken: `refill` leaves the head at 0 of a pool `QUIC_LISTENER_POOL` long.
    if (head < 0 || head >= toI32(pool.length)) {
      this.poolHead = QUIC_LISTENER_POOL
      return 0
    }
    const b: i32 = toI32(pool[head])
    pool[head] = toU8(0)
    this.poolHead = head + 1
    return b
  }

  /** Writes `count` unpredictable bytes into `out` at `at`. */
  private randomInto(out: u8[], at: i32, count: i32): void {
    let i: i32 = at
    for (let k: i32 = 0; k < count; k += 1) {
      const b: i32 = this.randomByte()
      if (i < toI32(out.length)) {
        if (i >= 0) {
          out[i] = toU8(b)
        }
        i += 1
      }
    }
  }

  /** The generator's next block, HMAC-SHA256 under the seed of the counter, into `pool`. */
  private refill(): void {
    const counter: u64 = this.counter
    quicListenerPutNumber(this.block, 0, toI64(counter), QUIC_LISTENER_BLOCK)
    this.counter = counter + toU64(1)
    const mac: HmacSha256Scratch = this.kdf.sha256
    {
      using _scope = arena()
      // The seed and the block are their sizes long and the pool is 32
      // bytes, so none of the three answers `false`.
      mac.begin(this.seed, QUIC_LISTENER_FROM, QUIC_LISTENER_ENTROPY_SIZE)
      mac.update(this.block, QUIC_LISTENER_FROM, QUIC_LISTENER_BLOCK)
      mac.finishInto(this.pool, QUIC_LISTENER_FROM)
    }
    mac.wipe()
    this.poolHead = 0
  }

  /**
   * Decides what to answer a datagram whose first packet no connection
   * owns, `datagram[at .. at + len)`, read where it lies, from `address`
   * (the client's address as the caller's socket reports it, port included)
   * at `now` (the caller's monotonic time in milliseconds), into `answer`,
   * whose arrays are refilled in their own room. Answers `answer.kind`. See
   * the module header for the rules; nothing a peer sends makes it panic,
   * and nothing it does keeps arena memory. A window outside `datagram` is
   * dropped unread, with no reply.
   *
   * @param datagram The array the datagram lies in; read, not kept.
   * @param at The index in `datagram` of its first byte.
   * @param len The datagram's length in bytes.
   * @param address The client's address and port, as bytes; bound into a Retry token.
   * @param now The caller's monotonic time in milliseconds; an earlier time than the last is taken as the
   *   last.
   * @param answer Where the answer goes, overwritten each call and owned by the caller.
   * @returns `answer.kind`: `QUIC_LISTEN_DROP`, `QUIC_LISTEN_ACCEPT`, `QUIC_LISTEN_VERSION_NEGOTIATION`,
   *   `QUIC_LISTEN_RETRY`, `QUIC_LISTEN_INVALID_TOKEN` or `QUIC_LISTEN_STATELESS_RESET`.
   */
  handleWindow(datagram: u8[], at: i32, len: i32, address: u8[], now: i64, answer: QuicListenerAnswer): i32 {
    answer.kind = QUIC_LISTEN_DROP
    answer.retried = false
    quicListenerResize(answer.reply, 0)
    quicListenerResize(answer.originalDcid, 0)
    quicListenerResize(answer.retryScid, 0)
    // `[at, at + len)` inside `datagram`: `p256WindowFits`' test. Outside it,
    // nothing is read and nothing is answered.
    if (at < 0 || len < 0 || at > toI32(datagram.length) - len) {
      return QUIC_LISTEN_DROP
    }
    if (now > this.now) {
      this.now = now
    }
    if (!this.usable) {
      return answer.kind
    }
    const header: QuicHeader = this.header
    const end: i32 = toI32(toI64(at) + toI64(len))
    quicParseHeaderInto(header, datagram, at, end, QUIC_CONN_CID_LENGTH)
    if (header.error === QUIC_ERR_VERSION) {
      // §5.2.2: answer an unsupported version only in a datagram that could
      // start a connection, and §6.1: never a Version Negotiation packet.
      if (header.version !== 0 && len >= QUIC_CONN_DATAGRAM_SIZE) {
        this.versionNegotiation(answer, datagram, header)
      }
      return answer.kind
    }
    if (header.error !== QUIC_PACKET_OK) {
      return answer.kind
    }
    if (header.type === QUIC_PACKET_SHORT) {
      // RFC 9000 §21.11: an ID whose worker byte names a sibling in the
      // steered group is that sibling's, and a reset under the shared key
      // would end its live connection. Byte 0 at or above N is no worker's.
      const dcidAt: i32 = header.dcidStart
      // Never taken: a short header the parser read has its DCID inside the datagram.
      if (dcidAt < 0 || dcidAt >= toI32(datagram.length)) {
        return answer.kind
      }
      const owner: i32 = toI32(datagram[dcidAt])
      if (
        quicWorkerByte(this.config) >= 0 &&
        owner < this.config.workerCount &&
        owner !== this.config.workerIndex
      ) {
        return answer.kind
      }
      this.statelessReset(answer, len, datagram, dcidAt, header.dcidLength)
      return answer.kind
    }
    // §14.1, §7.2, §5.2.2: only an Initial in a full-sized datagram, sent to
    // a DCID of at least 8 bytes, can start a connection; the rest is dropped.
    if (header.type !== QUIC_PACKET_INITIAL || len < QUIC_CONN_DATAGRAM_SIZE || header.dcidLength < 8) {
      return answer.kind
    }
    const tokenAt: i32 = header.tokenStart
    // A token the parser read lies inside the datagram, so the bounds test
    // fails only for no token.
    const marked: boolean =
      header.tokenLength !== 0 &&
      tokenAt >= 0 &&
      tokenAt < toI32(datagram.length) &&
      toI32(datagram[tokenAt]) === QUIC_LISTENER_TOKEN_MARKER
    if (!marked) {
      if (!this.config.retry) {
        answer.kind = QUIC_LISTEN_ACCEPT
        return answer.kind
      }
      this.retry(answer, datagram, header, address)
      return answer.kind
    }
    const odcidLength: i32 = this.tokenOdcid(datagram, header, address)
    // `tokenOdcid` answers a length only for a token whose head, 10 bytes
    // (`QUIC_LISTENER_TOKEN_HEAD`, as a literal the prover reads), lies inside the datagram.
    if (odcidLength >= 0 && tokenAt >= 0 && tokenAt <= toI32(datagram.length) - 10) {
      answer.kind = QUIC_LISTEN_ACCEPT
      answer.retried = true
      quicListenerRefill(answer.originalDcid, datagram, tokenAt + 10, odcidLength)
      quicListenerRefill(answer.retryScid, datagram, header.dcidStart, header.dcidLength)
      return answer.kind
    }
    this.invalidToken(answer, datagram, header)
    return answer.kind
  }

  /**
   * `handleWindow` over the whole of `datagram`, into an answer of its own,
   * made with exactly the room its reply takes: for a caller that keeps each
   * answer, at the cost of one `QuicListenerAnswer` a datagram. A carrier
   * makes one answer and calls `handleWindow`.
   *
   * @param datagram The whole datagram; read, not kept.
   * @param address The client's address and port, as bytes.
   * @param now The caller's monotonic time in milliseconds.
   * @returns A new answer, the caller's to keep and, once done with, to wipe.
   */
  handle(datagram: u8[], address: u8[], now: i64): QuicListenerAnswer {
    const spare: QuicListenerAnswer = this.spare
    this.handleWindow(datagram, QUIC_LISTENER_FROM, toI32(datagram.length), address, now, spare)
    const answer: QuicListenerAnswer = new QuicListenerAnswer(toI32(spare.reply.length))
    answer.kind = spare.kind
    answer.retried = spare.retried
    quicListenerRefill(answer.reply, spare.reply, QUIC_LISTENER_FROM, toI32(spare.reply.length))
    quicListenerRefill(
      answer.originalDcid,
      spare.originalDcid,
      QUIC_LISTENER_FROM,
      toI32(spare.originalDcid.length)
    )
    quicListenerRefill(answer.retryScid, spare.retryScid, QUIC_LISTENER_FROM, toI32(spare.retryScid.length))
    return answer
  }

  /**
   * A Version Negotiation packet (RFC 9000 §17.2.1) into `answer`, answering
   * a packet from the SCID `header` read to its DCID: the IDs swapped,
   * version 0, and version 1 as the only one supported. A random byte fills
   * the first byte's low six bits, under the 0x40 the RFC asks for so the
   * packet looks like QUIC to a demultiplexer. Each ID is at most 255 bytes,
   * so the packet is at most 521, inside `reply`'s room.
   *
   * TODO(WP34 Q1): every other packet format is `nish/net/quic-packet`'s; this
   * belongs beside `quicRetryPacket` there, which this stage may not edit.
   */
  private versionNegotiation(answer: QuicListenerAnswer, datagram: u8[], header: QuicHeader): void {
    const unused: i32 = this.randomByte()
    const dcidLength: i32 = header.dcidLength
    const scidLength: i32 = header.scidLength
    // Never taken: a long header's ID lengths are a byte each.
    if (dcidLength < 0 || dcidLength > 255 || scidLength < 0 || scidLength > 255) {
      return
    }
    const reply: u8[] = answer.reply
    quicListenerResize(reply, 11 + dcidLength + scidLength)
    quicListenerPutNumber(reply, 0, toI64((unused & 0x3f) | 0xc0), 1)
    quicListenerPutNumber(reply, 1, 0, 4)
    quicListenerPutNumber(reply, 5, toI64(scidLength), 1)
    quicPacketCopy(reply, 6, datagram, header.scidStart, scidLength)
    const dcidAt: i32 = 6 + scidLength
    quicListenerPutNumber(reply, dcidAt, toI64(dcidLength), 1)
    quicPacketCopy(reply, dcidAt + 1, datagram, header.dcidStart, dcidLength)
    quicListenerPutNumber(reply, dcidAt + 1 + dcidLength, 1, 4)
    answer.kind = QUIC_LISTEN_VERSION_NEGOTIATION
  }

  /**
   * The token MAC over `head[headAt .. headAt + headLength)`, the token's
   * own bytes before its MAC, the ID the client is to send to
   * (`scid[scidAt .. scidAt + scidLength)`) and its address, into `tag`:
   * what makes a token good for one address and one connection only. Its
   * first `QUIC_LISTENER_TOKEN_MAC_SIZE` bytes are the token's MAC; the
   * caller wipes `tag` once it has used them. Answers `false`, writing
   * nothing to `tag`, when a window lies outside its array.
   */
  private tokenMac(
    head: u8[],
    headAt: i32,
    headLength: i32,
    scid: u8[],
    scidAt: i32,
    scidLength: i32,
    address: u8[]
  ): boolean {
    const mac: HmacSha256Scratch = this.kdf.sha256
    const lengths: u8[] = this.lengths
    const one: i32 = 1
    const four: i32 = 4
    quicListenerPutNumber(lengths, QUIC_LISTENER_FROM, toI64(scidLength), one)
    quicListenerPutNumber(lengths, one, toI64(toI32(address.length)), four)
    let fed: boolean = false
    {
      using _scope = arena()
      fed =
        mac.begin(this.config.retryTokenKey, QUIC_LISTENER_FROM, toI32(this.config.retryTokenKey.length)) &&
        mac.update(head, headAt, headLength) &&
        mac.update(lengths, QUIC_LISTENER_FROM, one) &&
        mac.update(scid, scidAt, scidLength) &&
        mac.update(lengths, one, four) &&
        mac.update(address, QUIC_LISTENER_FROM, toI32(address.length))
      fed = fed && mac.finishInto(this.tag, QUIC_LISTENER_FROM)
    }
    mac.wipe()
    return fed
  }

  /**
   * Whether the token `header` read is one this listener issued for the
   * client at `address` that was told to send to the DCID `header` read,
   * and still within its lifetime: the lengths add up, the MAC matches
   * (compared in constant time), and it was issued no later than now and
   * less than `retryTokenLifetime` ago. The token is read in `datagram`.
   * Answers the length of the original DCID the token carries when it is
   * good, else -1.
   */
  private tokenOdcid(datagram: u8[], header: QuicHeader, address: u8[]): i32 {
    const tokenAt: i32 = header.tokenStart
    const length: i32 = header.tokenLength
    if (length < QUIC_LISTENER_TOKEN_HEAD + QUIC_LISTENER_TOKEN_MAC_SIZE) {
      return -1
    }
    // Never taken: the parser read the token inside the datagram. The prover
    // reads a literal, so 10 is `QUIC_LISTENER_TOKEN_HEAD` and 9 its last byte.
    if (tokenAt < 0 || tokenAt > toI32(datagram.length) - 10) {
      return -1
    }
    const odcidLength: i32 = toI32(datagram[tokenAt + 9])
    const timeAt: i32 = tokenAt + 1
    if (odcidLength > QUIC_MAX_CID_LENGTH) {
      return -1
    }
    const head: i32 = QUIC_LISTENER_TOKEN_HEAD + odcidLength
    if (head + QUIC_LISTENER_TOKEN_MAC_SIZE !== length) {
      return -1
    }
    if (!this.tokenMac(datagram, tokenAt, head, datagram, header.dcidStart, header.dcidLength, address)) {
      return -1
    }
    const same: boolean = timingSafeEqualAt(
      this.tag,
      0,
      datagram,
      toI32(toI64(tokenAt) + toI64(head)),
      QUIC_LISTENER_TOKEN_MAC_SIZE
    )
    secureZero(this.tag)
    if (!same) {
      return -1
    }
    let issued: u64 = 0
    let j: i32 = timeAt
    for (let k: i32 = 1; k < QUIC_LISTENER_TOKEN_HEAD - 1 && j < toI32(datagram.length); k += 1) {
      issued = (issued << toU64(8)) | toU64(datagram[j])
      j += 1
    }
    // `now` never falls below 0, where it starts, and the lifetime is 1 or more (the config checks it).
    const now: i64 = this.now
    const lifetime: i64 = this.config.retryTokenLifetime
    if (now < 0 || lifetime <= 0 || issued > toU64(now)) {
      return -1
    }
    return toU64(now) - issued < toU64(lifetime) ? odcidLength : -1
  }

  /**
   * A Retry for the client's first Initial (RFC 9000 §8.1.2, §17.2.5) into
   * `answer`: a new connection ID for the client to send to, and a token
   * binding it, the original DCID and the client's address to now — a
   * marker byte, the time, the DCID, then the MAC — under the integrity tag
   * of RFC 9001 §5.8. Each part is written where it goes in `reply`.
   */
  private retry(answer: QuicListenerAnswer, datagram: u8[], header: QuicHeader, address: u8[]): void {
    const scidLength: i32 = header.scidLength
    const odcidLength: i32 = header.dcidLength
    // Never taken: a long header's ID lengths are a byte each.
    if (scidLength < 0 || scidLength > 255 || odcidLength < 0 || odcidLength > 255) {
      return
    }
    const retryScidAt: i32 = 7 + scidLength
    const tokenAt: i32 = retryScidAt + QUIC_CONN_CID_LENGTH
    const macAt: i32 = tokenAt + QUIC_LISTENER_TOKEN_HEAD + odcidLength
    const tagAt: i32 = macAt + QUIC_LISTENER_TOKEN_MAC_SIZE
    const reply: u8[] = answer.reply
    quicListenerResize(reply, tagAt + QUIC_RETRY_TAG_SIZE)
    this.randomInto(reply, retryScidAt, QUIC_CONN_CID_LENGTH)
    const worker: i32 = quicWorkerByte(this.config)
    if (worker >= 0) {
      // The retried Initial is sent to this ID, so it steers back here.
      quicListenerPutNumber(reply, retryScidAt, toI64(worker), 1)
    }
    quicListenerPutNumber(reply, tokenAt, toI64(QUIC_LISTENER_TOKEN_MARKER), 1)
    quicListenerPutNumber(reply, tokenAt + 1, this.now, 8)
    quicListenerPutNumber(reply, tokenAt + QUIC_LISTENER_TOKEN_HEAD - 1, toI64(odcidLength), 1)
    quicPacketCopy(reply, tokenAt + QUIC_LISTENER_TOKEN_HEAD, datagram, header.dcidStart, odcidLength)
    if (!this.tokenMac(reply, tokenAt, macAt - tokenAt, reply, retryScidAt, QUIC_CONN_CID_LENGTH, address)) {
      quicListenerResize(reply, 0)
      return
    }
    quicPacketCopy(reply, macAt, this.tag, 0, QUIC_LISTENER_TOKEN_MAC_SIZE)
    secureZero(this.tag)
    quicListenerPutNumber(reply, 0, toI64((this.randomByte() & 15) | 0xf0), 1)
    quicListenerPutNumber(reply, 1, 1, 4)
    quicListenerPutNumber(reply, 5, toI64(scidLength), 1)
    quicPacketCopy(reply, 6, datagram, header.scidStart, scidLength)
    quicListenerPutNumber(reply, retryScidAt - 1, toI64(QUIC_CONN_CID_LENGTH), 1)
    if (this.retryTag(reply, tagAt, datagram, header.dcidStart, odcidLength)) {
      answer.kind = QUIC_LISTEN_RETRY
    } else {
      quicListenerResize(reply, 0)
    }
  }

  /**
   * The Retry integrity tag (RFC 9001 §5.8) over the pseudo-packet — the
   * original DCID `datagram[odcidAt .. odcidAt + odcidLength)`, its length
   * first, then `reply[0 .. tagAt)` — written at `reply[tagAt]`: AES-128-GCM
   * under the listener's copy of version 1's fixed key, over nothing. The
   * pseudo-packet and the AEAD's temporaries go with the arena block.
   * Answers whether it was made.
   */
  private retryTag(reply: u8[], tagAt: i32, datagram: u8[], odcidAt: i32, odcidLength: i32): boolean {
    // Never taken: `retry` holds the ID to a byte's length and its reply under 600 bytes.
    if (odcidLength < 0 || odcidLength > 255 || tagAt < 0 || tagAt > 1024) {
      return false
    }
    using _scope = arena()
    const pseudo: u8[] = new Array<u8>(toU16(1 + odcidLength + tagAt))
    quicListenerPutNumber(pseudo, 0, toI64(odcidLength), 1)
    quicPacketCopy(pseudo, 1, datagram, odcidAt, odcidLength)
    quicPacketCopy(pseudo, 1 + odcidLength, reply, 0, tagAt)
    const plain: u8[] = []
    const tag: u8[] | null = aesGcmSeal(this.retryKey, quicListenerRetryNonce(), pseudo, plain)
    if (tag === null || toI32(tag.length) !== QUIC_RETRY_TAG_SIZE) {
      return false
    }
    quicPacketCopy(reply, tagAt, tag, 0, QUIC_RETRY_TAG_SIZE)
    return true
  }

  /**
   * The answer to an Initial carrying an invalid Retry token (RFC 9000
   * §8.1.2), into `answer`: an Initial with CONNECTION_CLOSE and
   * INVALID_TOKEN, under the Initial keys of the DCID the client sent to,
   * from that DCID. It is sent only when the client's Initial
   * authenticates, so it answers a client and not noise; it is far smaller
   * than the datagram it answers. The keys are derived into the listener's
   * own slots, the Initial is opened in an arena block, and the close is
   * written and sealed in `reply`.
   */
  private invalidToken(answer: QuicListenerAnswer, datagram: u8[], header: QuicHeader): void {
    const secrets: boolean = quicInitialSecretsInto(
      this.kdf,
      datagram,
      header.dcidStart,
      header.dcidLength,
      this.initialClient,
      this.initialServer
    )
    if (!secrets) {
      return
    }
    const read: QuicKeys | null = quicKeysInto(
      this.kdf,
      this.readSlot,
      QUIC_AEAD_AES_128_GCM,
      this.initialClient
    )
    if (read === null || !this.opens(read, datagram, header)) {
      return
    }
    // The write keys are derived only for an Initial that opened, so a forged
    // token on noise costs one derivation, not two.
    const write: QuicKeys | null = quicKeysInto(
      this.kdf,
      this.writeSlot,
      QUIC_AEAD_AES_128_GCM,
      this.initialServer
    )
    if (write === null) {
      return
    }
    const peer: i32 = header.scidLength
    const own: i32 = header.dcidLength
    quicPacketCopy(this.peerCid, 0, datagram, header.scidStart, peer)
    quicPacketCopy(this.ownCid, 0, datagram, header.dcidStart, own)
    const reply: u8[] = answer.reply
    quicListenerResize(reply, QUIC_LISTENER_ANSWER_SIZE)
    const headerLength: i32 = quicLongHeaderSize(QUIC_PACKET_INITIAL, peer, own, 0, 0, 1, 0)
    const frameEnd: i32 = quicPutConnectionClose(
      reply,
      headerLength,
      QUIC_LISTENER_ANSWER_SIZE,
      false,
      QUIC_ERROR_INVALID_TOKEN,
      0,
      this.none
    )
    const payloadLength: i32 = headerLength > 0 && frameEnd > 0 ? frameEnd - headerLength : -1
    const put: i32 =
      headerLength > 0 && frameEnd > 0
        ? quicPutLongHeader(
            reply,
            0,
            QUIC_PACKET_INITIAL,
            this.peerCid,
            peer,
            this.ownCid,
            own,
            this.none,
            0,
            1,
            payloadLength
          )
        : -1
    const end: i32 =
      put === headerLength ? quicSealInPlace(write, reply, 0, headerLength, payloadLength, 0) : -1
    if (end > 0) {
      quicListenerResize(reply, end)
      answer.kind = QUIC_LISTEN_INVALID_TOKEN
    } else {
      quicListenerResize(reply, 0)
    }
  }

  /** Whether the Initial `header` read in `datagram` opens under `read`; what opening it allocates goes with the arena block. */
  private opens(read: QuicKeys, datagram: u8[], header: QuicHeader): boolean {
    using _scope = arena()
    const packet: QuicPacket = this.packet
    const clear: u8[] = quicUnprotectHeader(read, datagram, header, -1, packet)
    const payload: u8[] | null = quicDecryptPayload(read, datagram, header, clear, packet)
    return payload !== null && packet.error === QUIC_PACKET_OK
  }

  /** Takes one stateless reset from the rate limit's budget, topping it up first. Answers whether one was there. */
  private takeReset(): boolean {
    // `now` never falls below 0, where it starts, and `refilled` is never
    // after it, so the gap between them is a difference of two values at or
    // above 0, which cannot overflow.
    const now: i64 = this.now
    let refilled: i64 = this.resetRefilled
    let budget: i32 = this.resetBudget
    if (refilled < 0) {
      refilled = now
      budget = QUIC_LISTENER_RESET_BURST
    }
    if (now >= 0 && refilled >= 0 && now > refilled) {
      const gap: i64 = now - refilled
      // 100 is `QUIC_LISTENER_RESET_INTERVAL`, as a literal the prover reads.
      let earned: i64 = gap / 100
      while (earned > 0 && budget >= 0 && budget < QUIC_LISTENER_RESET_BURST) {
        budget += 1
        earned -= 1
      }
      // Advanced by every whole interval in the gap: `now` less what is left
      // over, which is at or above 0 because the gap is.
      const rest: i64 = gap % 100
      refilled = rest >= 0 ? now - rest : now
    }
    this.resetRefilled = refilled
    if (budget <= 0) {
      this.resetBudget = budget
      const limited: i32 = this.resetsLimited
      if (limited < 2147483647) {
        this.resetsLimited = limited + 1
      }
      return false
    }
    this.resetBudget = budget - 1
    const sent: i32 = this.resetsSent
    if (sent < 2147483647) {
      this.resetsSent = sent + 1
    }
    return true
  }

  /**
   * A stateless reset into `answer`, answering an `n`-byte datagram sent to
   * the ID `datagram[dcidAt .. dcidAt + dcidLength)` (RFC 9000 §10.3): a
   * short-header first byte, unpredictable bytes, and the token for that
   * ID, computed in place by `quicConnResetTokenInto`. It is one byte
   * shorter than a datagram of up to 43 bytes and between 43 bytes and one
   * byte short of the datagram (at most 1200) otherwise, so it is always
   * shorter; a datagram too short for that to leave 21 bytes, or one past
   * the rate limit, gets nothing.
   */
  private statelessReset(
    answer: QuicListenerAnswer,
    n: i32,
    datagram: u8[],
    dcidAt: i32,
    dcidLength: i32
  ): void {
    // The prover reads literals: 21 is `QUIC_LISTENER_MIN_RESET`, 43
    // `QUIC_LISTENER_SHORT_TRIGGER` and 1200 `QUIC_CONN_DATAGRAM_SIZE`.
    if (n <= 21 || !this.takeReset()) {
      return
    }
    let size: i32 = n - 1
    if (n > 43) {
      // The sizes from 43 to the smaller of n - 1 and 1200.
      const span: i32 = n <= 1200 ? n - 43 : 1158
      const high: i32 = this.randomByte()
      const r: i32 = ((high & 255) << 8) | this.randomByte()
      const extra: i32 = span > 0 ? r % span : 0
      size = toI32(toI64(QUIC_LISTENER_SHORT_TRIGGER) + toI64(extra))
    }
    const reply: u8[] = answer.reply
    const tokenAt: i32 = toI32(toI64(size) - toI64(QUIC_RESET_TOKEN_SIZE))
    quicListenerResize(reply, size)
    this.randomInto(reply, QUIC_LISTENER_FROM, tokenAt)
    // `size` is over 21 bytes, so the first is there.
    if (reply.length > 0) {
      reply[0] = toU8((toI32(reply[0]) & 0x3f) | 0x40)
    }
    if (
      !quicConnResetTokenInto(
        this.kdf.sha256,
        this.config.statelessResetKey,
        datagram,
        dcidAt,
        dcidLength,
        reply,
        tokenAt
      )
    ) {
      quicListenerResize(reply, 0)
      return
    }
    answer.kind = QUIC_LISTEN_STATELESS_RESET
  }
}

/**
 * The next datagram `conn` sends at `now`, as `takeDatagram` answers it,
 * but only when the connection's pacer has the credit for a full datagram
 * (RFC 9002 §7.7); `null` when it has not, or when nothing is due. The
 * datagram is charged to the pacer at its real size.
 *
 * @param conn The connection to send for.
 * @param now The caller's time in milliseconds.
 * @returns A new datagram to send, the caller's; or `null` when the pacer holds it back or nothing is due.
 */
export const quicListenerTakePaced = (conn: QuicConnection, now: i64): u8[] | null => {
  if (conn.recovery.pacerDelay(now, QUIC_CONN_DATAGRAM_SIZE) > 0) {
    return null
  }
  const out: u8[] | null = conn.takeDatagram(now)
  if (out !== null) {
    conn.recovery.onPaced(now, toI32(out.length))
  }
  return out
}

/**
 * `now + delay` for a pacer's delay, which is never below 0, held at the
 * largest `i64` when a `now` near it would carry past; no caller's clock comes
 * near. The sum is a `wrappingAdd` because the wrap is how that carry is seen:
 * a `now` at or above 0 plus a positive delay wraps below 0 only on overflow,
 * and then the answer is the cap, never the wrapped value.
 */
const quicListenerLater = (now: i64, delay: i64): i64 => {
  if (delay <= 0) {
    return now
  }
  const sum: i64 = wrappingAdd(now, delay)
  return now >= 0 && sum < 0 ? toI64(-1) >>> toI64(1) : sum
}

/**
 * When `quicListenerTakePaced` next lets `conn` send a full datagram, in the
 * caller's milliseconds: `now` when it may already.
 *
 * @param conn The connection to ask about.
 * @param now The caller's time in milliseconds.
 * @returns A time in milliseconds, `now` or later. It says nothing of whether a datagram is due.
 */
export const quicListenerPaceTime = (conn: QuicConnection, now: i64): i64 =>
  quicListenerLater(now, conn.recovery.pacerDelay(now, QUIC_CONN_DATAGRAM_SIZE))

/** The most credit a paced flight waits for before it starts: four datagrams. */
export const QUIC_LISTENER_FLIGHT_QUANTUM: i32 = 4800

/**
 * The credit `quicListenerTakeFlight` waits for before `conn` starts a
 * flight: what its pacer earns in a millisecond, from one datagram up to
 * `QUIC_LISTENER_FLIGHT_QUANTUM`.
 */
const quicListenerQuantum = (conn: QuicConnection): i32 =>
  conn.recovery.pacerQuantum(conn.datagramSize(), QUIC_LISTENER_FLIGHT_QUANTUM)

/**
 * When `quicListenerTakeFlight` next lets `conn` start a flight, in the
 * caller's milliseconds: `now` when it may already.
 *
 * @param conn The connection to ask about.
 * @param now The caller's time in milliseconds.
 * @returns A time in milliseconds, `now` or later. It says nothing of whether a datagram is due.
 */
export const quicListenerFlightTime = (conn: QuicConnection, now: i64): i64 =>
  quicListenerLater(now, conn.recovery.pacerDelay(now, quicListenerQuantum(conn)))

/** The most datagrams one GSO send carries: Linux's `UDP_MAX_SEGMENTS`. */
export const QUIC_LISTENER_FLIGHT_MAX: i32 = 64

/** What `quicListenerTakeFlight` wrote: how many datagrams, and the segment size to send them with. */
export class QuicFlight {
  /** The datagrams in the flight. */
  count: i32 = 0
  /** Every datagram's size but the last's, which may be shorter: the `UDP_SEGMENT` to send with. */
  segment: i32 = 0
  /** The ECN codepoint every datagram of the flight was marked with: the one to send with. */
  ecn: i32 = 0
}

/**
 * Writes the next flight `conn` sends at `now` into `buf[at .. at + cap)`,
 * datagram after datagram, for one GSO send, and answers its length in bytes (0
 * for none); `flight` says how many datagrams it holds and the segment size.
 *
 * A flight starts only once the pacer has the credit `quicListenerFlightTime`
 * waits for, a millisecond's earning of one to four datagrams; then each
 * datagram goes only when the pacer has credit for a full one (RFC 9002 §7.7)
 * and is charged at its real size, as `quicListenerTakePaced` does, so the
 * flight is the pacer's whole credit and no more. Every datagram after the
 * first is held to the first's size, the segment, and the flight stops at the
 * first datagram shorter than the segment or than the connection's
 * `datagramSize()`, which can only be the last of a segmented send, at
 * `QUIC_LISTENER_FLIGHT_MAX` datagrams, when `cap` has no room for another,
 * and before a datagram whose ECN codepoint would not be the first's. A path
 * MTU probe (see `QuicConnection.pathMtu`) goes only when `cap` has room for
 * it, so a carrier gives `QUIC_CONN_DATAGRAM_MAX` bytes or more to let the
 * connection discover a larger path.
 *
 * @param conn The connection to send for.
 * @param now The caller's time in milliseconds.
 * @param buf Where the flight is written.
 * @param at The index in `buf` of the flight's first byte.
 * @param cap The bytes of `buf` from `at` the flight may use; under `QUIC_CONN_DATAGRAM_SIZE` sends nothing.
 * @param flight Overwritten with the flight's datagram count, segment size and ECN codepoint; all 0
 *   when nothing was written.
 * @returns The flight's length in bytes, or 0 when the pacer holds it back or nothing is due.
 */
export const quicListenerTakeFlight = (
  conn: QuicConnection,
  now: i64,
  buf: u8[],
  at: i32,
  cap: i32,
  flight: QuicFlight
): i32 => {
  flight.count = 0
  flight.segment = 0
  flight.ecn = 0
  let length: i32 = 0
  if (conn.recovery.pacerDelay(now, quicListenerQuantum(conn)) > 0) {
    return length
  }
  // `length` counts up from 0 by datagrams `takeDatagramWithin` fitted in
  // `cap - length`, so it stays within `cap`; the sums are taken in `i64`,
  // where they cannot overflow. A window past the end of an `i32` sums to a
  // negative index, which `takeDatagramWithin` refuses, as it does any
  // window outside `buf`.
  let count: i32 = 0
  while (
    count < QUIC_LISTENER_FLIGHT_MAX &&
    toI64(length) + toI64(QUIC_CONN_DATAGRAM_SIZE) <= toI64(cap) &&
    conn.recovery.pacerDelay(now, conn.datagramSize()) <= 0
  ) {
    // The codepoint `takeDatagramInto` would mark the next datagram with: one send carries one.
    const next: i32 = conn.ecnMarking ? conn.recovery.ecnCodepoint() : 0
    if (count > 0 && next !== flight.ecn) {
      return length
    }
    const left: i32 = toI32(toI64(cap) - toI64(length))
    const room: i32 = count > 0 && flight.segment < left ? flight.segment : left
    const n: i32 = conn.takeDatagramWithin(buf, toI32(toI64(at) + toI64(length)), room, now)
    if (n <= 0) {
      return length
    }
    conn.recovery.onPaced(now, n)
    if (count === 0) {
      flight.segment = n
      flight.ecn = conn.datagramEcn
    }
    count += 1
    flight.count = count
    length = toI32(toI64(length) + toI64(n))
    if (n < flight.segment || n < conn.datagramSize()) {
      return length
    }
  }
  return length
}

/**
 * Hands `conn` the datagrams of one receive, `buf[off .. off + len)`, at
 * `now`: one datagram when `segment` is 0, else a GRO receive cut every
 * `segment` bytes (the last may be shorter). Each is read in place, with the
 * ECN bits the caller set in `conn.arrivalEcn`. Answers how many it handed
 * over.
 *
 * @param conn The connection the datagrams belong to.
 * @param buf The receive buffer; read, not kept.
 * @param off The index in `buf` of the first byte received.
 * @param len The bytes received.
 * @param segment The GRO segment size in bytes, or 0 (or less) for a single datagram.
 * @param now The caller's time in milliseconds.
 * @returns How many datagrams were handed over: always 1 when `segment` is 0 or less, whatever `len`;
 *   otherwise one per `segment` bytes of `len`, rounded up, which is 0 when `len` is 0 or less.
 */
export const quicListenerReceiveSegments = (
  conn: QuicConnection,
  buf: u8[],
  off: i32,
  len: i32,
  segment: i32,
  now: i64
): i32 => {
  if (segment <= 0) {
    conn.receiveWindow(buf, off, len, now)
    return 1
  }
  // `at` climbs from 0 to `len` by segments of at least a byte, so the sums,
  // taken in `i64`, fit, and `count` stays below `len`. A window past the end
  // of an `i32` sums to a negative index, which `receiveWindow` drops, as it
  // does any window outside `buf`.
  let count: i32 = 0
  let at: i32 = 0
  while (at < len && count < 2147483647) {
    const left: i32 = toI32(toI64(len) - toI64(at))
    const n: i32 = left < segment ? left : segment
    conn.receiveWindow(buf, toI32(toI64(off) + toI64(at)), n, now)
    at = toI32(toI64(at) + toI64(n))
    count += 1
  }
  return count
}
