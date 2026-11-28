/**
 * The relay: WebTransport datagrams in, UDP out, one upstream socket per
 * session. A port of the session half of the Rust relay's `services/relay/src/main.rs`
 * (`Limits`, `SessionSlot`, `serve` and `pump`) onto `nish/net/http3-server`
 * and `nish/net/webtransport`, with the same caps, timeouts, close codes and
 * reasons.
 *
 *     const opened = openRelay(config, quicConfig, fd, verifier, entropy);
 *     // an `Err` names the cap out of range; `opened.value` is the relay
 *     // each time round the loop, `now` monotonic and `wall` Unix, both milliseconds:
 *     const signalled: boolean = relay.step(now, wall, key, grantKey, relay.timeout(now));
 *
 * **A session** is one QUIC connection carrying one WebTransport session on
 * `config.path`, and is counted against both caps the moment QUIC has
 * validated its address (a Handshake packet from it, or with `retry` a Retry
 * token), still before the handshake is done, as main.rs claims its global
 * place before it: at most `maxPerPeer` from one address, claimed first, and
 * at most `maxSessions` at once, given only to a connection inside its
 * address's cap. Until then the address is only where one UDP datagram says
 * it came from, which anyone can forge, so a handshake not yet validated
 * holds its slot and no place: forged Initials cannot use up a real
 * address's places. The cost is that nothing caps an address before
 * validation: with `retry` off, as here, one real address, forging nothing,
 * can open every slot of the pool (`maxSessions + spareSlots`, 4,160 by
 * default) and hold each for `helloTimeout`, where a cap claimed at the
 * first Initial held it to `maxPerPeer + spareSlots`; forged sources could
 * fill the pool before, and now no forging is needed. `retry` on closes
 * both, at a round trip's cost to every client: the listener gives an
 * Initial without a valid token a Retry and no slot. The pool has
 * `spareSlots` QUIC slots past `maxSessions`, so a client over either cap is
 * still told why — its session is accepted, sent CLOSE RATE_LIMITED and
 * closed with QUIC application code 1 — rather than dropped; at most
 * `spareSlots` connections over their address's cap wait so at once, and one
 * past that is closed with code 1 when its address is validated, so one
 * address holds at most `maxPerPeer + spareSlots` validated slots. A
 * client whose NAT rebinds keeps its session, QUIC following it to the new
 * address, and its places stay with the address they were claimed under:
 * the slot's own copy in `peerAddresses`, which the release reads. A
 * connection that has opened no session `helloTimeout` after its first
 * Initial is closed with code 1, so a handshake alone holds its slot, and
 * any place, for no longer. Then the session has `helloTimeout` to send a
 * HELLO carrying a grant (`grant.ts`); a first datagram that is not one,
 * another version, a grant that does not verify, or an upstream that cannot
 * be reached is answered with CLOSE and the code grant.rs or main.rs gives
 * it. A HELLO that holds opens the upstream socket and answers HELLO_OK, and
 * from then on DATA is forwarded both ways, PING answered with PONG, and
 * STATS sent every `statsInterval`; a CLOSE from the client, a
 * CLOSE_WEBTRANSPORT_SESSION or the end of its CONNECT stream ends it, and
 * so do `idleTimeout` without a datagram (CLOSE IDLE) and more than
 * `maxDatagramsPerSecond` in a one-second window (CLOSE RATE_LIMITED). Every
 * end closes the QUIC connection: code 0 after a session, 1 after a refusal,
 * as main.rs's `connection.close`.
 *
 * **Time** is two numbers the caller passes in, so a test drives them: `now`,
 * a monotonic millisecond the timers run on, and `wall`, the Unix millisecond
 * a grant's expiry is compared with.
 *
 * **Memory.** Every table is sized by the constructor from the caps: each
 * slot's session state in arrays, the per-peer table (`peers.ts`), the timer
 * wheel, and one receive buffer, one frame buffer and one GSO batch shared by
 * every session, which the single loop makes safe. A slot's connections are
 * the Http3Server's, built on the first Initial accepted into the slot, and
 * its `WebTransport` is bound on the first event served from it (`wt`), so
 * the caps are ceilings and an idle relay holds no slot's connection. A
 * datagram, a timer and a session's whole life, its handshake included, keep
 * nothing after warm-up (`tests/link/net_relay_soak`: 0 bytes over 100,000
 * sessions).
 *
 * **Offload.** The client side is the carrier's: GRO on the socket, a GSO
 * flight a send. With `config.offload`, each upstream socket asks for GRO
 * (one read may be several datagrams, cut at the segment size as offload.rs
 * cuts them), and the DATA a client sends in one pass, while it is the same
 * size, leaves in one GSO send; without it, one datagram a call, as main.rs.
 */
import {
  netAddress,
  netClose,
  pollAdd,
  pollCreate,
  pollRemove,
  pollWait,
  udpBind,
  udpRecvFrom,
  udpSendTo,
} from "nish:net"
import { monotonicNanos } from "nish:process"
import { write } from "nish:io"
import { Secret } from "nish:secret"
import { H3_ALPN, H3_ERROR, H3_NEED_MORE, H3_REQUEST, Http3Config } from "nish/net/http3"
import { h3Count } from "nish/net/http3-frame"
import { Http3Server, Http3Wheel, H3_SERVER_WHEEL, openHttp3Server } from "nish/net/http3-server"
import { QuicServerConfig } from "nish/net/quic"
import { quicPacketCopy } from "nish/net/quic-packet"
import { QUIC_RECOVERY_DEFAULT } from "nish/net/quic-recovery"
import { TLS_SIGNATURE_ECDSA_SECP256R1_SHA256 } from "nish/net/tls/codec"
import {
  WT_CLOSED,
  WT_DATAGRAM,
  WT_SESSION,
  WT_STREAM,
  WebTransport,
  WebTransportConfig,
  openWebTransport,
} from "nish/net/webtransport"
import {
  CLOSE_IDLE,
  CLOSE_PROTOCOL_ERROR,
  CLOSE_RATE_LIMITED,
  CLOSE_SHUTDOWN,
  CLOSE_UPSTREAM_UNREACHABLE,
  MAX_PAYLOAD_BYTES,
  RELAY_CLOSE,
  RELAY_DATA,
  RELAY_HELLO,
  RELAY_PING,
  RELAY_PROTOCOL_VERSION,
  RELAY_U32,
  RelayFrame,
  relayDecode,
  relayEncodeClose,
  relayEncodeData,
  relayEncodeHelloOk,
  relayEncodePong,
  relayEncodeStats,
} from "./frame"
import { GRANT_OK, GrantVerifier, RelayGrant } from "./grant"
import { RELAY_PEER_KEY, RelayPeers, openRelayPeers } from "./peers"

/** QUIC's idle timeout, main.rs's `max_idle_timeout`. */
export const RELAY_QUIC_IDLE: i64 = 30000

/**
 * main.rs's QUIC keep-alive interval. The QUIC layer here sends no PING of
 * its own, so the relay keeps the path warm itself: an accepted session sends
 * STATS every `statsInterval` (2 s), an ack-eliciting datagram, and the time
 * before it is the hello's 5 s; `RelayConfig` refuses a stats interval past
 * this.
 */
export const RELAY_KEEP_ALIVE: i64 = 3000

/** The poll tokens: the client socket, the signal descriptor, then each slot's upstream socket from 2. */
export const RELAY_TOKEN_CLIENT: i32 = 0
export const RELAY_TOKEN_SIGNAL: i32 = 1
export const RELAY_TOKEN_UPSTREAM: i32 = 2

/** A session's states. */
export const RELAY_FREE: i32 = 0
/** The QUIC handshake, or a connection with no session yet. */
export const RELAY_CONNECTING: i32 = 1
/** Accepted, waiting for its HELLO. */
export const RELAY_HELLO_WAIT: i32 = 2
/** Forwarding. */
export const RELAY_PUMPING: i32 = 3
/** Closed by the relay; the QUIC slot is on its way back to the pool. */
export const RELAY_CLOSING: i32 = 4

/** main.rs's caps and timeouts, as start-up numbers. */
export class RelayConfig {
  /** How long an accepted session may go without its HELLO, ms. */
  helloTimeout: i64 = 5000
  /** How long a session may go without a datagram from its client, ms. */
  idleTimeout: i64 = 10000
  /** How often STATS goes to each session, and the idle timeout is checked, ms. */
  statsInterval: i64 = 2000
  /** Sessions at once, across every client. */
  maxSessions: i32 = 4096
  /** Sessions one remote address may hold at once. */
  maxPerPeer: i32 = 64
  /** Datagrams a session may send in a one-second window. */
  maxDatagramsPerSecond: i32 = 256
  /** QUIC slots past `maxSessions`, so that a client over a cap is told so. */
  spareSlots: i32 = 64
  /** The WebTransport path sessions are taken on; any other is answered 404. */
  path: string = "/cs"
  /** GRO on each upstream socket and GSO for each pass's DATA (offload.rs's `--offload`). */
  offload: boolean = false
  /** Whether each session's start and end is logged on stdout, as main.rs logs them. */
  verbose: boolean = true
}

/** Why `value` is outside `[low, high]`, or "" when it lies inside. */
const relayCheck = (what: string, value: i64, low: i64, high: i64): string =>
  value < low || value > high ? `Relay: ${what} of ${value}, outside ${low} to ${high}` : ""

/** The first cap of `config` out of range, or a path that does not start with /, as a message; "" when none is. */
const relayConfigFault = (config: RelayConfig): string => {
  const faults: string[] = [
    relayCheck("maxSessions", toI64(config.maxSessions), 1, 65536),
    relayCheck("spareSlots", toI64(config.spareSlots), 0, 4096),
    relayCheck("maxSessions + spareSlots", toI64(config.maxSessions) + toI64(config.spareSlots), 1, 65536),
    relayCheck("maxPerPeer", toI64(config.maxPerPeer), 1, toI64(config.maxSessions)),
    relayCheck("maxDatagramsPerSecond", toI64(config.maxDatagramsPerSecond), 1, 1000000),
    relayCheck("helloTimeout", config.helloTimeout, 1, RELAY_QUIC_IDLE),
    relayCheck("idleTimeout", config.idleTimeout, 1, RELAY_QUIC_IDLE),
    relayCheck("statsInterval", config.statsInterval, 1, RELAY_KEEP_ALIVE),
  ]
  for (const fault of faults) {
    if (fault.length > 0) {
      return fault
    }
  }
  const path: string = config.path
  // biome-ignore lint/style/useExplicitLengthCheck: `< 1` is the form that proves `charCodeAt(0)` below; the prover does not read `=== 0`
  if (path.length < 1 || path.charCodeAt(0) !== 0x2f) {
    return `Relay: the path "${path}" does not start with /`
  }
  return ""
}

/**
 * The relay on the UDP socket `fd`, already bound, serving under
 * `quicConfig` (`relayQuicConfig`) and checking grants with `verifier`.
 * `entropy` is the listener's `QUIC_LISTENER_ENTROPY_SIZE` random bytes;
 * its first eight also key the per-peer table, and the listener zeroes them.
 * @param config The caps, timeouts and path, kept.
 * @param quicConfig The QUIC configuration the listener serves under.
 * @param fd The bound UDP socket; the relay does not close it.
 * @param verifier What checks each HELLO's grant.
 * @param entropy `QUIC_LISTENER_ENTROPY_SIZE` random bytes.
 * @returns `Ok` with the relay, or `Err` naming the cap out of range, the
 *   path that does not start with /, or the readiness loop the system refused.
 */
export const openRelay = (
  config: RelayConfig,
  quicConfig: QuicServerConfig,
  fd: i32,
  verifier: GrantVerifier,
  entropy: u8[]
): Result<Relay, string> => {
  const fault: string = relayConfigFault(config)
  if (fault.length > 0) {
    return Err(fault)
  }
  // `relayConfigFault` has checked both; read into locals, the test is what proves the sum.
  const sessions: i32 = config.maxSessions
  const spare: i32 = config.spareSlots
  if (sessions < 1 || sessions > 65536 || spare < 0 || spare > 4096) {
    return Err(`Relay: maxSessions + spareSlots of ${sessions} + ${spare}, outside 1 to 65536`)
  }
  const slots: i32 = sessions + spare
  // The listener's entropy is wiped by its server, so the peer table is keyed first.
  const peers = openRelayPeers(slots * 2, entropy)
  if (!peers.ok) {
    return Err(peers.error)
  }
  const server = openHttp3Server(quicConfig, relayH3Config(), fd, slots, entropy)
  if (!server.ok) {
    return Err(server.error)
  }
  const loop: i32 = pollCreate()
  if (loop < 0) {
    return Err(`Relay: pollCreate answered ${loop}`)
  }
  return Ok(new Relay(config, server.value, peers.value, loop, fd, slots, verifier))
}

/**
 * The QUIC configuration the relay serves with: HTTP/3, DATAGRAM frames up
 * to 1,500 bytes, QUIC's 30-second idle timeout, and streams cut to what a
 * datagram-only WebTransport session needs (the CONNECT stream, and HTTP/3's
 * three unidirectional streams each way), so 4,096 slots stay small.
 * `retry` is off, saving every client a round trip: the relay places a
 * connection only once a Handshake packet has validated its address. Turned
 * on, the listener answers an Initial without a valid token with a Retry and
 * no slot, so forged Initials hold no slot either.
 */
export const relayQuicConfig = (chain: u8[][], resetKey: u8[], retryKey: u8[]): QuicServerConfig => ({
  certificateChain: chain,
  alpn: [H3_ALPN],
  signatureScheme: TLS_SIGNATURE_ECDSA_SECP256R1_SHA256,
  retry: false,
  maxData: toI64(16384),
  maxStreamData: toI64(2048),
  maxStreamsBidi: toI64(2),
  maxStreamsUni: toI64(4),
  localStreams: toI64(3),
  maxDatagramFrameSize: toI64(1500),
  maxIdleTimeout: RELAY_QUIC_IDLE,
  activeConnectionIdLimit: toI64(4),
  retryTokenLifetime: toI64(10000),
  statelessResetKey: resetKey,
  retryTokenKey: retryKey,
  workerIndex: toI32(-1),
  workerCount: toI32(0),
  congestion: QUIC_RECOVERY_DEFAULT,
})

/** The HTTP/3 configuration: one WebTransport session a connection, and a field section a CONNECT fits. */
export const relayH3Config = (): Http3Config => {
  const config = new Http3Config()
  config.maxFieldSectionSize = 1000
  config.bodyChunk = 1024
  config.writeChunk = 1024
  config.webtransportSessions = 1
  return config
}

/** `n` plus one, stopping at a u32's top: a STATS counter, which the frame writes in 32 bits. */
const relayCount32 = (n: i64): i64 => {
  if (n < 0 || n >= RELAY_U32) {
    return RELAY_U32
  }
  // Put back together from 16-bit halves, whose ranges show the sum fits:
  // the checker carries no bound past an i32's.
  const high: i64 = n / 65536
  const low: i64 = n % 65536
  if (high >= 65536) {
    // Never taken: `n` is below 2^32.
    return RELAY_U32
  }
  return high * 65536 + low + 1
}

/**
 * The deadline that never comes, 2^50 milliseconds: a monotonic millisecond
 * clock reaches it after 35,000 years.
 */
const RELAY_NEVER: i64 = 1125899906842624

/** The longest delay `relayAfter` adds, 2^20 ms: every timeout `relayConfigCheck` lets through is below it. */
const RELAY_DELAY_MAX: i64 = 1048576

/** The most slots a relay has: `relayConfigCheck` holds `maxSessions + spareSlots` to it. */
const RELAY_SLOT_MAX: i32 = 65536

/**
 * The one-character string for byte `b`, from the verifier's table of all 256;
 * a byte past a shorter table, which `GrantVerifier` never builds, reads as "".
 */
const relayChar = (chars: string[], b: u8): string => {
  const at: i32 = toI32(b)
  return at < toI32(chars.length) ? chars[at] : ""
}

/** `MAX_PAYLOAD_BYTES` as a literal, which the checker reads as a bound. */
const RELAY_PAYLOAD_MAX: i32 = 1200

/** Above any datagram's offset, and below an i32's top by more than any payload. */
const RELAY_WINDOW_MAX: i32 = 0x3fff0000

/**
 * The deadline `ms` after `now`, put back together from the millisecond's
 * high and low parts, whose ranges show the sum fits, as `Http3Server.tick`
 * does. A negative `now` or a delay past `RELAY_DELAY_MAX`, which no clock or
 * checked timeout gives, schedules at `RELAY_NEVER`.
 */
const relayAfter = (now: i64, ms: i64): i64 => {
  if (now < 0 || ms < 0 || ms >= RELAY_DELAY_MAX) {
    return RELAY_NEVER
  }
  const high: i64 = now / 1048576
  const low: i64 = now % 1048576
  if (high >= 1073741824) {
    // Never taken: a millisecond of `monotonicNanos() / 1000000` is under 2^44.
    return RELAY_NEVER
  }
  return high * 1048576 + (low + ms)
}

/**
 * The time from `then` to `now`, two readings of the same clock and so both
 * non-negative, where the difference fits; a negative one, which no clock
 * gives, answers 0.
 */
const relaySince = (now: i64, then: i64): i64 => {
  if (now >= 0 && then >= 0) {
    return now - then
  }
  return 0
}

/** Typed constants, since a bare literal handed to a method is an `f64` under `--number-mode f64`. */
const RELAY_ZERO: i32 = 0
const RELAY_NONE: i32 = -1
const RELAY_NONE64: i64 = -1
const RELAY_QUIC_NO_ERROR: i64 = 0
const RELAY_QUIC_REFUSED: i64 = 1
const RELAY_NOT_FOUND: i32 = 404
const RELAY_ADDRESS: i32 = 18
/** How often a slot with nothing timed is looked at again, to notice its connection has gone, ms. */
const RELAY_RECHECK: i64 = 1000
/** The most datagrams one GSO send carries, and the most one upstream readiness reads. */
const RELAY_BATCH: i32 = 64

/** `step`'s poll buffer: a token and its events for each of `RELAY_BATCH` descriptors. */
const RELAY_READY: i32 = 128

/** The batch buffer: `RELAY_BATCH` datagrams of `MAX_PAYLOAD_BYTES` (1200). */
const RELAY_BATCH_BYTES: i32 = 76800

/** The frame buffer: a payload of `MAX_PAYLOAD_BYTES` (1200) and 64 bytes of header room. */
const RELAY_OUT_BYTES: i32 = 1264
/** What a read without GRO is handed, as main.rs's 2 kB; with GRO, the kernel's ceiling. */
const RELAY_READ_PLAIN: i32 = 2048
const RELAY_READ_COALESCED: i32 = 65536
/** What `udpSendTo` answers where the platform has no segmentation offload. */
const RELAY_NO_GSO: i32 = -95

/** One QUIC slot's relay state: what `Relay` keeps per slot, in one row so a method finds it with one bounds check. */
export class RelaySlot {
  /** The slot's own copy of the address it holds a place in `peers` under. */
  peerAddress: u8[]
  /** The address the grant named. */
  upstreamAddress: u8[]
  /** The relay's id for the session, for its log and HELLO_OK, and its CONNECT stream, or -1. */
  id: i64 = 0
  session: i64 = -1
  /** When a connection with no session yet is closed: its first Initial plus `helloTimeout`. */
  connectBy: i64 = 0
  /** When its client was last heard, and its rate window's start. */
  lastHeard: i64 = 0
  windowStart: i64 = 0
  /** The datagrams each way since the last STATS, for STATS. */
  fromClient: i64 = 0
  fromUpstream: i64 = 0
  /** The QUIC application code the slot closes with once its CLOSE is out. */
  closeCode: i64 = 0
  state: i32 = 0
  /** The `Http3Connection.generation` the slot's state belongs to. */
  generation: i32 = 0
  /** Datagrams in the rate window. */
  windowCount: i32 = 0
  /** The next downstream DATA's sequence number. */
  seq: i32 = 0
  /** The upstream socket, or -1. */
  upstream: i32 = -1
  /** Whether the slot holds a place in `maxSessions`, and one in `peers` under `peerAddress`. */
  counted: boolean = false
  peerHeld: boolean = false
  /** Whether the slot holds neither place, and counts against `spareSlots` while it waits to be told why. */
  unplaced: boolean = false

  /** A free slot's row. */
  constructor() {
    this.peerAddress = new Array<u8>(RELAY_PEER_KEY)
    this.upstreamAddress = new Array<u8>(RELAY_ADDRESS)
  }
}

/** The relay's sessions, their caps and timers, over one `Http3Server`. */
export class Relay {
  config: RelayConfig
  server: Http3Server
  /** Each slot's `WebTransport`, bound by `wt` on the first ask for the slot: the slots asked for so far, 0 up. */
  wts: WebTransport[]
  wtConfig: WebTransportConfig
  verifier: GrantVerifier
  peers: RelayPeers
  wheel: Http3Wheel
  /** What the readiness loop answers. */
  ready: i32[]
  /** Each slot's relay state, one row per QUIC slot. */
  rows: RelaySlot[]
  /** Slots whose QUIC close waits for the next flush. */
  pending: i32[]
  /** Slots this step served, looked at again after its flush: a slot freed by that flush gives its places back at once. */
  served: i32[]
  // Shared by every session: the single loop is what makes that safe.
  frame: RelayFrame
  grant: RelayGrant
  /** One frame being written, one upstream read, and a GSO batch for one session. */
  out: u8[]
  rx: u8[]
  from: u8[]
  meta: i32[]
  batch: u8[]
  /** The last id handed out. */
  nextId: i64 = 0
  /** The monotonic microsecond the current step began: PING's dwell is measured from it. */
  stepMicros: i64 = 0
  /** The readiness loop the relay waits in. */
  loop: i32 = -1
  pendingCount: i32 = 0
  servedCount: i32 = 0
  /** The GSO batch's session, its bytes, its segment size and its datagrams. */
  batchSlot: i32 = -1
  batchLength: i32 = 0
  batchSegment: i32 = 0
  batchCount: i32 = 0
  /** Sessions holding a place in `maxSessions`, and slots holding neither place (`unplaced`). */
  live: i32 = 0
  unplacedCount: i32 = 0
  /** Counters for a log or a test, each saturating. */
  accepted: i32 = 0
  refusedFull: i32 = 0
  refusedPeer: i32 = 0
  refusedPath: i32 = 0
  refusedHello: i32 = 0
  refusedGrant: i32 = 0
  refusedUpstream: i32 = 0
  helloTimeouts: i32 = 0
  connectTimeouts: i32 = 0
  /** Connections closed once their address is validated (`place`): over its cap with every spare slot already waiting. */
  shed: i32 = 0
  idleClosed: i32 = 0
  rateLimited: i32 = 0
  clientClosed: i32 = 0
  disconnected: i32 = 0
  forwardedUp: i32 = 0
  forwardedDown: i32 = 0
  oversized: i32 = 0
  droppedDown: i32 = 0
  foreign: i32 = 0
  badFrames: i32 = 0
  gsoSends: i32 = 0
  groReads: i32 = 0

  /**
   * The relay on the UDP socket `fd`, already bound, over `server` and
   * `peers`, waiting in the readiness loop `loop`, and checking grants with
   * `verifier`. Made by `openRelay`, which checks `config` and builds the
   * parts first.
   */
  constructor(
    config: RelayConfig,
    server: Http3Server,
    peers: RelayPeers,
    loop: i32,
    fd: i32,
    slots: i32,
    verifier: GrantVerifier
  ) {
    this.config = config
    this.peers = peers
    this.server = server
    this.verifier = verifier
    this.wheel = new Http3Wheel(slots)
    this.wtConfig = new WebTransportConfig()
    this.wtConfig.maxStreams = 1
    this.wtConfig.maxPending = 0
    this.wts = []
    this.rows = []
    this.pending = []
    this.served = []
    for (let k: i32 = 0; k < slots; k++) {
      this.rows.push(new RelaySlot())
      this.pending.push(RELAY_ZERO)
      this.served.push(RELAY_ZERO)
    }
    this.frame = new RelayFrame()
    this.grant = new RelayGrant()
    this.out = new Array<u8>(RELAY_OUT_BYTES)
    this.rx = new Array<u8>(RELAY_READ_COALESCED)
    this.from = new Array<u8>(RELAY_ADDRESS)
    this.meta = [RELAY_ZERO, RELAY_ZERO]
    this.batch = new Array<u8>(RELAY_BATCH_BYTES)
    this.loop = loop
    this.ready = new Array<i32>(RELAY_READY)
    pollAdd(this.loop, fd, 1, RELAY_TOKEN_CLIENT)
  }

  /** Watches the signal descriptor `fd` (`signalFd()`) in the relay's loop: `step` answers true once it is readable. */
  watchSignals(fd: i32): void {
    pollAdd(this.loop, fd, 1, RELAY_TOKEN_SIGNAL)
  }

  /** How many QUIC slots the relay has. */
  size(): i32 {
    return toI32(this.rows.length)
  }

  /** `slot`'s row, or null for a slot the relay does not have. */
  row(slot: i32): RelaySlot | null {
    const rows: RelaySlot[] = this.rows
    return slot >= 0 && slot < toI32(rows.length) ? rows[slot] : null
  }

  /** `slot`'s state, `RELAY_FREE` for a slot the relay does not have. */
  state(slot: i32): i32 {
    const row: RelaySlot | null = this.row(slot)
    return row === null ? RELAY_FREE : row.state
  }

  /** A line of the relay's log, when it is verbose. */
  log(line: string): void {
    if (this.config.verbose) {
      write(`[relay] ${line}\n`)
    }
  }

  // ---- The loop ---------------------------------------------------------------------

  /**
   * One turn of the loop: waits up to `waitMs` (0 does not wait, negative
   * forever) for a socket or a signal, then reads every upstream that is
   * ready, every client datagram (signing a handshake with `key`; a HELLO's
   * grant is checked against `grantKey`), runs the
   * QUIC and relay timers, serves every slot with news and sends what all of
   * it produced. Answers whether a signal arrived.
   */
  step(now: i64, wall: i64, key: Secret<u8[]>, grantKey: Secret<u8[]>, waitMs: i32): boolean {
    this.stepMicros = monotonicNanos() / 1000
    const n: i32 = pollWait(this.loop, this.ready, waitMs)
    let signalled: boolean = false
    const ready: i32[] = this.ready
    for (let k: i32 = 0; k < n && k < RELAY_BATCH; k++) {
      const at: i32 = 2 * k
      const token: i32 = at < toI32(ready.length) ? ready[at] : RELAY_NONE
      if (token === RELAY_TOKEN_SIGNAL) {
        signalled = true
      } else if (token >= RELAY_TOKEN_UPSTREAM) {
        this.upstreamReady(token - RELAY_TOKEN_UPSTREAM)
      }
    }
    this.server.receive(now, key)
    this.server.tick(now)
    this.timers(now)
    let slot: i32 = this.server.ready()
    while (slot >= 0) {
      this.serveSlot(slot, now, wall, grantKey)
      slot = this.server.ready()
    }
    this.flush(now)
    return signalled
  }

  /** Milliseconds until the relay or a connection has a timer due, for `step`'s wait; -1 for none. */
  timeout(now: i64): i32 {
    const quic: i32 = this.server.timeout(now)
    const own: i32 = this.wheel.next(now)
    if (quic < 0) {
      return own
    }
    return own >= 0 && own < quic ? own : quic
  }

  /** Sends what every slot has, then closes the slots whose CLOSE frame went out, and sends their CONNECTION_CLOSE. */
  flush(now: i64): void {
    this.server.flush(now)
    if (this.pendingCount > 0) {
      const pending: i32[] = this.pending
      let at: i32 = this.pendingCount
      while (at > 0) {
        at = at - 1
        this.pendingCount = at
        const slot: i32 = at >= 0 && at < toI32(pending.length) ? pending[at] : RELAY_NONE
        const row: RelaySlot | null = this.row(slot)
        if (row !== null && this.server.holds(slot)) {
          this.server.quic(slot).close(row.closeCode)
          this.server.touch(slot)
        }
      }
      this.server.flush(now)
    }
    // `Http3Server` frees a slot inside `flush` and says nothing; a slot it
    // freed was one this step touched, so looking at those is enough, and
    // costs what the step's own work did. A connection that times out on its
    // own is noticed by the slot's next relay timer instead.
    const served: i32[] = this.served
    let at: i32 = this.servedCount
    while (at > 0) {
      at = at - 1
      this.servedCount = at
      if (at >= 0 && at < toI32(served.length)) {
        this.reconcile(served[at], now)
      }
    }
  }

  /** Closes every session with CLOSE SHUTDOWN, as a clean stop on a signal does, and sends it all. */
  shutdown(now: i64): void {
    for (let slot: i32 = 0; slot < this.size(); slot++) {
      const state: i32 = this.state(slot)
      if (state === RELAY_HELLO_WAIT || state === RELAY_PUMPING) {
        this.close(slot, CLOSE_SHUTDOWN, "the relay is shutting down", RELAY_QUIC_NO_ERROR, now)
      } else if (state === RELAY_CONNECTING) {
        this.close(slot, RELAY_NONE, "", RELAY_QUIC_NO_ERROR, now)
      }
    }
    this.flush(now)
  }

  // ---- A slot's life ----------------------------------------------------------------

  /**
   * Brings `slot`'s relay state up to its connection's: a slot whose
   * connection has gone gives its places back, and one holding a new
   * connection takes them once its address is validated (`place`). Called
   * whenever the slot has news and whenever its timer fires, so a connection
   * the carrier freed is noticed within `RELAY_RECHECK`.
   */
  reconcile(slot: i32, now: i64): void {
    const row: RelaySlot | null = this.row(slot)
    if (row === null) {
      return
    }
    const generation: i32 = this.server.connection(slot).generation
    const holds: boolean = this.server.holds(slot)
    if (generation === row.generation && (holds || row.state === RELAY_FREE)) {
      this.place(slot, now)
      return
    }
    if (row.state !== RELAY_FREE) {
      this.release(slot)
      row.state = RELAY_FREE
    }
    row.generation = generation
    if (!holds) {
      return
    }
    row.state = RELAY_CONNECTING
    const last: i64 = this.nextId
    let id: i64 = 1
    if (last >= 0 && last < RELAY_U32) {
      id = relayCount32(last)
    }
    this.nextId = id
    row.id = id
    row.session = RELAY_NONE64
    // A connection that never opens a session goes at the hello deadline, counted from here.
    row.connectBy = relayAfter(now, this.config.helloTimeout)
    this.wheel.file(slot, this.recheck(slot, now), now)
    this.place(slot, now)
  }

  /**
   * Claims `slot`'s places once QUIC has validated its client's address (RFC
   * 9000 §8.1): a Retry token the listener checked, or a Handshake packet
   * from it. Before then the address is the source of one UDP datagram, which
   * anyone can forge, so a handshake in progress holds only its slot, until
   * the hello deadline; counted against an address it may not have, it would
   * let forged Initials use up a real client's places. Both places are then
   * claimed, the address's first: a global place goes only to a connection
   * inside its address's cap, so validated handshakes from one address hold
   * at most `maxPerPeer` of them. The slot keeps its own copy of the address,
   * which `release` gives back by.
   */
  place(slot: i32, now: i64): void {
    const row: RelaySlot | null = this.row(slot)
    if (row === null) {
      return
    }
    if (
      row.state !== RELAY_CONNECTING ||
      row.peerHeld ||
      row.unplaced ||
      !this.server.quic(slot).addressValidated
    ) {
      return
    }
    const peer: u8[] = row.peerAddress
    const addresses: u8[][] = this.server.addresses
    if (slot < 0 || slot >= toI32(addresses.length)) {
      return
    }
    const from: u8[] = addresses[slot]
    for (let k: i32 = 0; k < RELAY_PEER_KEY && k < toI32(from.length) && k < toI32(peer.length); k++) {
      peer[k] = from[k]
    }
    row.peerHeld = this.peers.claim(peer, this.config.maxPerPeer)
    const live: i32 = this.live
    const sessions: i32 = this.config.maxSessions
    // `relayConfigCheck` holds `maxSessions` to `RELAY_SLOT_MAX`, so the count stays below it.
    row.counted = false
    if (row.peerHeld && live >= 0 && live < sessions && live < RELAY_SLOT_MAX) {
      row.counted = true
      this.live = live + 1
    }
    if (!row.peerHeld) {
      // Over its address's cap: it may wait in a spare slot to be told why, but no more of them wait than
      // there are spare slots, so one address holds at most `maxPerPeer + spareSlots` validated slots.
      const unplaced: i32 = this.unplacedCount
      if (unplaced < 0 || unplaced >= this.config.spareSlots) {
        this.shed = h3Count(this.shed)
        this.close(slot, RELAY_NONE, "", RELAY_QUIC_REFUSED, now)
        return
      }
      row.unplaced = true
      this.unplacedCount = unplaced + 1
    }
  }

  /** When a connecting slot is looked at next: in `RELAY_RECHECK`, or at its deadline if that is sooner. */
  recheck(slot: i32, now: i64): i64 {
    const row: RelaySlot | null = this.row(slot)
    if (row === null) {
      return relayAfter(now, RELAY_RECHECK)
    }
    const next: i64 = relayAfter(now, RELAY_RECHECK)
    return row.connectBy < next ? row.connectBy : next
  }

  /** Gives back what `slot` holds: its place in both caps, its upstream socket and its timer. */
  release(slot: i32): void {
    const row: RelaySlot | null = this.row(slot)
    if (row === null) {
      return
    }
    if (row.counted) {
      row.counted = false
      const live: i32 = this.live
      if (live > 0) {
        this.live = live - 1
      }
    }
    if (row.unplaced) {
      row.unplaced = false
      const unplaced: i32 = this.unplacedCount
      if (unplaced > 0) {
        this.unplacedCount = unplaced - 1
      }
    }
    if (row.peerHeld) {
      // The slot's own copy of its address: by now the carrier may have handed the slot to another client.
      this.peers.release(row.peerAddress)
      row.peerHeld = false
    }
    const fd: i32 = row.upstream
    if (fd >= 0) {
      pollRemove(this.loop, fd)
      netClose(fd)
      row.upstream = RELAY_NONE
    }
    if (this.batchSlot === slot) {
      this.batchSlot = RELAY_NONE
      this.batchCount = 0
      this.batchLength = 0
    }
    this.wheel.unfile(slot)
  }

  /**
   * Ends `slot`'s session: a CLOSE frame with `code` and `reason` when `code`
   * is not -1 and the session was accepted, then, once that has been sent,
   * the QUIC connection closed with application code `quicCode`.
   */
  close(slot: i32, code: i32, reason: string, quicCode: i64, now: i64): void {
    const row: RelaySlot | null = this.row(slot)
    if (row === null) {
      return
    }
    const state: i32 = row.state
    if (state === RELAY_FREE || state === RELAY_CLOSING) {
      return
    }
    this.flushBatch()
    const session: i64 = row.session
    if (code >= 0 && session >= 0) {
      const n: i32 = relayEncodeClose(this.out, RELAY_ZERO, code, reason)
      const wt: WebTransport | null = this.wt(slot)
      if (n > 0 && wt !== null) {
        wt.sendDatagram(session, this.out, RELAY_ZERO, n)
      }
    }
    this.release(slot)
    row.state = RELAY_CLOSING
    row.closeCode = quicCode
    const pending: i32[] = this.pending
    const at: i32 = this.pendingCount
    if (at >= 0 && at < toI32(pending.length)) {
      pending[at] = slot
      this.pendingCount = at + 1
    }
    this.server.touch(slot)
    // Looked at again until the carrier has freed the slot.
    this.wheel.file(slot, relayAfter(now, RELAY_RECHECK), now)
    if (this.config.verbose) {
      // The line dies here: a session's end allocates nothing that outlives it.
      using a = arena()
      this.log(`session ${row.id} closed (${code}${reason.length > 0 ? `, ${reason}` : ""})`)
    }
  }

  /**
   * `slot`'s `WebTransport`, bound here on the first ask for the slot, with
   * every slot's before it: `Http3Server` builds a slot's connection on the
   * first Initial accepted into it, slots 0 up, and `connection` would build
   * one asked for before then, so binding them all at start-up would build
   * every slot before the relay listens. Null only if `openWebTransport`
   * refused the relay's own caps or an HTTP/3 connection with WebTransport
   * off, neither of which `relayH3Config` and the constructor's `wtConfig`
   * make: a slot it answers null for is served nothing.
   */
  wt(slot: i32): WebTransport | null {
    const wts: WebTransport[] = this.wts
    while (toI32(wts.length) <= slot) {
      const opened = openWebTransport(this.wtConfig, this.server.connection(toI32(wts.length)))
      if (!opened.ok) {
        return null
      }
      wts.push(opened.value)
    }
    return slot >= 0 && slot < toI32(wts.length) ? wts[slot] : null
  }

  /** Every event `slot`'s connection has, handled. */
  serveSlot(slot: i32, now: i64, wall: i64, grantKey: Secret<u8[]>): void {
    const row: RelaySlot | null = this.row(slot)
    if (row === null) {
      return
    }
    this.reconcile(slot, now)
    const served: i32[] = this.served
    const at: i32 = this.servedCount
    if (at >= 0 && at < toI32(served.length)) {
      served[at] = slot
      this.servedCount = at + 1
    }
    const wt: WebTransport | null = this.wt(slot)
    if (wt === null) {
      return
    }
    let event: i32 = wt.next()
    for (let guard: i32 = 0; guard < 100000 && event !== H3_NEED_MORE && event !== H3_ERROR; guard++) {
      if (event === WT_DATAGRAM) {
        const state: i32 = row.state
        if (state === RELAY_PUMPING) {
          this.pump(slot, wt, now)
        } else if (state === RELAY_HELLO_WAIT) {
          this.hello(slot, wt, now, wall, grantKey)
        }
      } else if (event === WT_SESSION) {
        this.session(slot, wt, now)
      } else if (event === WT_CLOSED) {
        if (wt.sessionId === row.session) {
          this.disconnected = h3Count(this.disconnected)
          this.close(slot, RELAY_NONE, "", RELAY_QUIC_NO_ERROR, now)
        }
      } else if (event === WT_STREAM) {
        // The relay uses datagrams alone (wp34 §2): a stream is turned away.
        wt.resetStream(wt.stream, RELAY_QUIC_NO_ERROR)
        wt.stopSending(wt.stream, RELAY_QUIC_NO_ERROR)
      } else if (event === H3_REQUEST) {
        const h3 = this.server.connection(slot)
        const none: u8[][] = []
        h3.respond(h3.stream, RELAY_NOT_FOUND, none, none, true)
      }
      event = wt.next()
    }
    this.flushBatch()
  }

  /** WT_SESSION: the path, then both caps (claimed once the address was validated), before the hello rather than after the grant. */
  session(slot: i32, wt: WebTransport, now: i64): void {
    const row: RelaySlot | null = this.row(slot)
    if (row === null) {
      return
    }
    const id: i64 = wt.sessionId
    if (row.state !== RELAY_CONNECTING || !this.isPath(wt.fields.path)) {
      // Refused rather than accepted then closed, so a misdirected client gets a status it can read.
      wt.refuse(id, RELAY_NOT_FOUND)
      this.refusedPath = h3Count(this.refusedPath)
      return
    }
    wt.accept(id)
    row.session = id
    // The address's cap first: a connection over it was given no global place either. One whose address
    // is not validated holds neither place and is refused here too, though 1-RTT data, a session's only
    // carrier, cannot arrive before the Handshake packet that validates it.
    if (!row.peerHeld) {
      this.refusedPeer = h3Count(this.refusedPeer)
      this.close(slot, CLOSE_RATE_LIMITED, "too many sessions from this address", RELAY_QUIC_REFUSED, now)
      return
    }
    if (!row.counted) {
      this.refusedFull = h3Count(this.refusedFull)
      this.close(
        slot,
        CLOSE_RATE_LIMITED,
        "the relay is holding as many sessions as it will",
        RELAY_QUIC_REFUSED,
        now
      )
      return
    }
    this.accepted = h3Count(this.accepted)
    row.state = RELAY_HELLO_WAIT
    this.wheel.file(slot, relayAfter(now, this.config.helloTimeout), now)
  }

  /** Whether `path` is the configured path, byte for byte. */
  isPath(path: u8[]): boolean {
    const want: string = this.config.path
    const n: i32 = toI32(want.length)
    if (toI32(path.length) !== n) {
      return false
    }
    for (let k: i32 = 0; k < n && k < toI32(path.length); k++) {
      if (toI32(path[k]) !== toI32(want.charCodeAt(k))) {
        return false
      }
    }
    return true
  }

  /** The first datagram of an accepted session: a HELLO of this version with a grant, or a refusal. */
  hello(slot: i32, wt: WebTransport, now: i64, wall: i64, grantKey: Secret<u8[]>): void {
    const row: RelaySlot | null = this.row(slot)
    if (row === null) {
      return
    }
    const f: RelayFrame = this.frame
    const type: i32 = relayDecode(f, wt.data, wt.dataStart, wt.dataLength)
    if (type !== RELAY_HELLO || f.fromRelay) {
      this.refusedHello = h3Count(this.refusedHello)
      this.close(slot, CLOSE_PROTOCOL_ERROR, "expected a hello", RELAY_QUIC_REFUSED, now)
      return
    }
    if (f.version !== RELAY_PROTOCOL_VERSION) {
      this.refusedHello = h3Count(this.refusedHello)
      this.close(slot, CLOSE_PROTOCOL_ERROR, "unsupported relay protocol version", RELAY_QUIC_REFUSED, now)
      return
    }
    const g: RelayGrant = this.grant
    if (this.verifier.verify(wt.data, f.textStart, f.textLength, wall, grantKey, g) !== GRANT_OK) {
      this.refusedGrant = h3Count(this.refusedGrant)
      this.close(slot, g.code, g.reason, RELAY_QUIC_REFUSED, now)
      return
    }
    // The upstream comes from the signed grant and nowhere else: the line that stops the relay being a reflector.
    const fd: i32 = this.openUpstream(slot, g)
    if (fd < 0) {
      this.refusedUpstream = h3Count(this.refusedUpstream)
      this.close(slot, CLOSE_UPSTREAM_UNREACHABLE, "cannot resolve the game server", RELAY_QUIC_REFUSED, now)
      return
    }
    row.upstream = fd
    // Below `RELAY_SLOT_MAX`, as every slot is, so the token fits.
    if (slot >= 0 && slot < RELAY_SLOT_MAX) {
      pollAdd(this.loop, fd, 1, slot + RELAY_TOKEN_UPSTREAM)
    }
    const n: i32 = relayEncodeHelloOk(this.out, RELAY_ZERO, row.id, MAX_PAYLOAD_BYTES)
    wt.sendDatagram(row.session, this.out, RELAY_ZERO, n)
    row.state = RELAY_PUMPING
    row.lastHeard = now
    row.windowStart = now
    row.windowCount = 0
    row.fromClient = 0
    row.fromUpstream = 0
    row.seq = 0
    this.wheel.file(slot, relayAfter(now, this.config.statsInterval), now)
    if (this.config.verbose) {
      using a = arena()
      const host: string[] = []
      const chars: string[] = this.verifier.chars
      for (let k: i32 = 0; k < g.hostLength && k < toI32(g.host.length); k++) {
        host.push(relayChar(chars, g.host[k]))
      }
      this.log(
        `session ${row.id} -> ${host.join("")}:${g.port}${this.config.offload ? " (offload asked)" : ""}`
      )
    }
  }

  /**
   * The grant's upstream as an address in the slot's buffer, and a UDP
   * socket for it on the unspecified address of its family: the socket, or
   * -1. There is no DNS in `nish:net`, so the host is an address literal or
   * `localhost`; a name is unreachable, as one that will not resolve is in
   * main.rs.
   */
  openUpstream(slot: i32, g: RelayGrant): i32 {
    const row: RelaySlot | null = this.row(slot)
    if (row === null) {
      return RELAY_NONE
    }
    const to: u8[] = row.upstreamAddress
    if (!this.address(g, to)) {
      return RELAY_NONE
    }
    // A v4-mapped address: ten zero bytes, then two of 255.
    let v4: boolean = toI32(to.length) >= 12
    for (let k: i32 = 0; k < 12 && k < toI32(to.length); k++) {
      v4 = v4 && to[k] === (k < 10 ? 0 : 255)
    }
    const bind: string = v4 ? "0.0.0.0" : "::"
    let fd: i32 = udpBind(bind, RELAY_ZERO, this.config.offload ? 2 : 0)
    if (fd < 0 && this.config.offload) {
      // No GRO here (Darwin, or an old kernel): the socket works one datagram at a time.
      fd = udpBind(bind, RELAY_ZERO, RELAY_ZERO)
    }
    return fd
  }

  /**
   * The grant's upstream as an address in `to`. The host text `netAddress`
   * reads is built from the verifier's one-character strings, which are older
   * than the block, so it dies with the block.
   */
  address(g: RelayGrant, to: u8[]): boolean {
    using a = arena()
    const parts: string[] = []
    const chars: string[] = this.verifier.chars
    for (let k: i32 = 0; k < g.hostLength && k < toI32(g.host.length); k++) {
      parts.push(relayChar(chars, g.host[k]))
    }
    const host: string = parts.join("")
    return netAddress(to, host === "localhost" ? "127.0.0.1" : host, g.port) === 0
  }

  /** A datagram of a forwarding session: the rate window, then the frame. */
  pump(slot: i32, wt: WebTransport, now: i64): void {
    const row: RelaySlot | null = this.row(slot)
    if (row === null) {
      return
    }
    row.lastHeard = now
    // A fixed window rather than a token bucket: the client sends at a constant tick rate.
    if (relaySince(now, row.windowStart) >= 1000) {
      row.windowStart = now
      row.windowCount = 0
    }
    row.windowCount = h3Count(row.windowCount)
    if (row.windowCount > this.config.maxDatagramsPerSecond) {
      this.rateLimited = h3Count(this.rateLimited)
      this.close(slot, CLOSE_RATE_LIMITED, "sending far faster than the tick rate", RELAY_QUIC_NO_ERROR, now)
      return
    }
    const f: RelayFrame = this.frame
    const type: i32 = relayDecode(f, wt.data, wt.dataStart, wt.dataLength)
    if (type === RELAY_DATA) {
      if (f.payloadLength > MAX_PAYLOAD_BYTES) {
        this.oversized = h3Count(this.oversized)
        return
      }
      row.fromClient = relayCount32(row.fromClient)
      this.sendUp(slot, wt.data, f.payloadStart, f.payloadLength)
    } else if (type === RELAY_PING) {
      // Dwell is how long the PING spent inside the relay, which the client subtracts from its round trip.
      const dwell: i64 = relaySince(monotonicNanos() / 1000, this.stepMicros)
      const n: i32 = relayEncodePong(this.out, RELAY_ZERO, f.id, f.sentAtMicros, dwell > 0 ? dwell : 0)
      wt.sendDatagram(row.session, this.out, RELAY_ZERO, n)
    } else if (type === RELAY_CLOSE) {
      this.clientClosed = h3Count(this.clientClosed)
      this.close(slot, RELAY_NONE, "", RELAY_QUIC_NO_ERROR, now)
    } else if (type !== RELAY_HELLO) {
      // A frame only a relay sends, or one that does not decode: counted, not fatal.
      this.badFrames = h3Count(this.badFrames)
    }
  }

  /**
   * Forwards `buf[off .. off + len)` upstream. Without offload, one send;
   * with it, into the pass's batch while the payloads are the same size, a
   * shorter one ending it, so one GSO send carries them.
   */
  sendUp(slot: i32, buf: u8[], off: i32, len: i32): void {
    const row: RelaySlot | null = this.row(slot)
    if (row === null) {
      return
    }
    const fd: i32 = row.upstream
    if (fd < 0) {
      return
    }
    this.forwardedUp = h3Count(this.forwardedUp)
    if (!this.config.offload || len === 0) {
      this.flushBatch()
      // A failed send is dropped rather than fatal: the path is unreliable by construction.
      if (off >= 0 && off < RELAY_WINDOW_MAX && len >= 0 && len <= RELAY_PAYLOAD_MAX) {
        const end: i32 = off + len
        if (off <= end && end <= toI32(buf.length)) {
          udpSendTo(fd, buf, off, end - off, row.upstreamAddress, RELAY_ZERO, RELAY_ZERO)
        }
      }
      return
    }
    if (this.batchSlot !== slot || len > this.batchSegment || this.batchCount >= RELAY_BATCH) {
      this.flushBatch()
      this.batchSlot = slot
      this.batchSegment = len
    }
    const length: i32 = this.batchLength
    const count: i32 = this.batchCount
    // `pump` drops a payload past `MAX_PAYLOAD_BYTES` and a batch holds fewer than `RELAY_BATCH`, so both sums fit.
    if (
      length < 0 ||
      length > RELAY_BATCH_BYTES ||
      count < 0 ||
      count >= RELAY_BATCH ||
      len < 0 ||
      len > RELAY_PAYLOAD_MAX
    ) {
      return
    }
    quicPacketCopy(this.batch, length, buf, off, len)
    this.batchLength = length + len
    this.batchCount = count + 1
    if (len < this.batchSegment) {
      this.flushBatch()
    }
  }

  /** Sends the batch: one GSO send when it holds more than one, one datagram at a time where there is no GSO. */
  flushBatch(): void {
    const slot: i32 = this.batchSlot
    const count: i32 = this.batchCount
    const length: i32 = this.batchLength
    this.batchSlot = RELAY_NONE
    this.batchCount = 0
    this.batchLength = 0
    const row: RelaySlot | null = this.row(slot)
    if (row === null || count === 0) {
      return
    }
    const fd: i32 = row.upstream
    const to: u8[] = row.upstreamAddress
    const batch: u8[] = this.batch
    const segment: i32 = this.batchSegment
    if (length < 0 || length > toI32(batch.length) || segment <= 0 || segment > RELAY_PAYLOAD_MAX) {
      return
    }
    let sent: i32 = -1
    if (length >= 0 && length <= toI32(batch.length)) {
      if (count === 1) {
        udpSendTo(fd, batch, 0, length, to, RELAY_ZERO, RELAY_ZERO)
        return
      }
      sent = udpSendTo(fd, batch, 0, length, to, segment, RELAY_ZERO)
    }
    if (sent >= 0) {
      this.gsoSends = h3Count(this.gsoSends)
      return
    }
    if (sent !== RELAY_NO_GSO) {
      return
    }
    let at: i32 = 0
    while (at >= 0 && at < length && at < RELAY_BATCH_BYTES) {
      let end: i32 = at + segment
      if (end > length) {
        end = length
      }
      if (at <= end && end <= toI32(batch.length)) {
        udpSendTo(fd, batch, at, end - at, to, RELAY_ZERO, RELAY_ZERO)
      }
      at = end
    }
  }

  /**
   * `slot`'s upstream socket is readable: every datagram waiting, at most
   * `RELAY_BATCH` reads, each from the granted address alone and cut at the
   * GRO segment size, framed as DATA and sent to the client. A datagram that
   * will not fit the client's path is dropped and counted: a snapshot is
   * worth nothing late.
   */
  upstreamReady(slot: i32): void {
    const row: RelaySlot | null = this.row(slot)
    if (row === null) {
      return
    }
    if (row.state !== RELAY_PUMPING || !this.server.holds(slot)) {
      return
    }
    const fd: i32 = row.upstream
    const to: u8[] = row.upstreamAddress
    const wt: WebTransport | null = this.wt(slot)
    if (wt === null) {
      return
    }
    const session: i64 = row.session
    let cap: i32 = RELAY_READ_PLAIN
    if (this.config.offload) {
      cap = RELAY_READ_COALESCED
    }
    const rx: u8[] = this.rx
    const meta: i32[] = this.meta
    if (cap < 0 || cap > toI32(rx.length)) {
      return
    }
    for (let reads: i32 = 0; reads < RELAY_BATCH; reads++) {
      let n: i32 = -1
      if (cap >= 0 && cap <= toI32(rx.length)) {
        n = udpRecvFrom(fd, rx, 0, cap, this.from, meta)
      }
      // A read answers at most `cap`, which is at most `RELAY_READ_COALESCED`.
      if (n < 0 || n > RELAY_READ_COALESCED) {
        break
      }
      if (!this.cameFrom(to)) {
        this.foreign = h3Count(this.foreign)
        continue
      }
      let segment: i32 = n
      const gro: i32 = toI32(meta.length) > 0 ? meta[0] : 0
      if (gro > 0 && gro <= RELAY_READ_COALESCED) {
        segment = gro
        this.groReads = h3Count(this.groReads)
      }
      // An empty read carries no datagram, as offload.rs's `segments` yields none for one.
      for (let at: i32 = 0; at >= 0 && at < n && segment > 0; at = at + segment) {
        let len: i32 = n - at
        if (len > segment) {
          len = segment
        }
        row.fromUpstream = relayCount32(row.fromUpstream)
        const seq: i32 = row.seq
        let next: i32 = 0
        if (seq >= 0 && seq < 0xffff) {
          next = seq + 1
        }
        row.seq = next
        const framed: i32 = relayEncodeData(this.out, RELAY_ZERO, next, rx, at, len)
        if (framed < 0 || wt.sendDatagram(session, this.out, RELAY_ZERO, framed) !== 0) {
          this.droppedDown = h3Count(this.droppedDown)
        } else {
          this.forwardedDown = h3Count(this.forwardedDown)
        }
      }
    }
    this.server.touch(slot)
  }

  /** Whether the last read came from `to`, port included: the socket is not connected, so the relay filters. */
  cameFrom(to: u8[]): boolean {
    for (let k: i32 = 0; k < RELAY_ADDRESS && k < toI32(to.length) && k < toI32(this.from.length); k++) {
      if (this.from[k] !== to[k]) {
        return false
      }
    }
    return true
  }

  // ---- Timers -----------------------------------------------------------------------

  /** Runs the relay timers due by `now`, as `Http3Server.tick` runs the connections'. */
  timers(now: i64): void {
    const wheel: Http3Wheel = this.wheel
    // Every `now` is a reading of the monotonic clock, and so non-negative,
    // and the cursor is one too, or -1 before the first call.
    if (now < 0) {
      return
    }
    const span: i32 = H3_SERVER_WHEEL
    let cursor: i64 = wheel.cursor
    if (cursor < 0) {
      cursor = now
    }
    if (span <= 0 || span > 1048576) {
      return
    }
    if (now - cursor >= toI64(span)) {
      cursor = now - toI64(span - 1)
    }
    let steps: i32 = 0
    while (cursor >= 0 && cursor <= now && steps < span) {
      wheel.cursor = cursor
      let slot: i32 = wheel.take(cursor)
      while (slot >= 0) {
        const dueAt: i64[] = wheel.dueAt
        const due: i64 = slot < toI32(dueAt.length) ? dueAt[slot] : now
        if (due > now) {
          // Filed at the horizon: not due yet, so filed again.
          wheel.file(slot, due, now)
        } else {
          this.timer(slot, now)
        }
        slot = wheel.take(cursor)
      }
      cursor = relayAfter(cursor, 1)
      steps++
    }
    wheel.cursor = cursor
    if (cursor <= now) {
      wheel.cursor = relayAfter(now, 1)
    }
  }

  /** `slot`'s timer: the connect and hello deadlines, the stats tick and idle check, or a look at a slot on its way out. */
  timer(slot: i32, now: i64): void {
    const row: RelaySlot | null = this.row(slot)
    if (row === null) {
      return
    }
    this.reconcile(slot, now)
    const state: i32 = row.state
    if (state === RELAY_HELLO_WAIT) {
      // main.rs closes a silent session without a CLOSE frame: there is nobody to read one.
      this.helloTimeouts = h3Count(this.helloTimeouts)
      this.close(slot, RELAY_NONE, "", RELAY_QUIC_REFUSED, now)
    } else if (state === RELAY_PUMPING) {
      if (relaySince(now, row.lastHeard) > this.config.idleTimeout) {
        this.idleClosed = h3Count(this.idleClosed)
        this.close(slot, CLOSE_IDLE, "idle", RELAY_QUIC_NO_ERROR, now)
        return
      }
      // STATS carries the round trip in 32 bits of microseconds, so one past 71 minutes reads as the top.
      const smoothed: i64 = this.server.quic(slot).recovery.smoothedRtt
      const rtt: i64 = smoothed >= 0 && smoothed < 4294967 ? smoothed * 1000 : RELAY_U32
      const n: i32 = relayEncodeStats(this.out, RELAY_ZERO, rtt, row.fromClient, row.fromUpstream)
      const wt: WebTransport | null = this.wt(slot)
      if (wt !== null) {
        wt.sendDatagram(row.session, this.out, RELAY_ZERO, n)
      }
      row.fromClient = 0
      row.fromUpstream = 0
      this.server.touch(slot)
      this.wheel.file(slot, relayAfter(now, this.config.statsInterval), now)
    } else if (state === RELAY_CONNECTING) {
      if (now >= row.connectBy) {
        // A handshake, or a connection that pings on, with no session by the hello deadline: closed as a silent session is.
        this.connectTimeouts = h3Count(this.connectTimeouts)
        this.close(slot, RELAY_NONE, "", RELAY_QUIC_REFUSED, now)
      } else {
        this.wheel.file(slot, this.recheck(slot, now), now)
      }
    } else if (state !== RELAY_FREE) {
      this.wheel.file(slot, relayAfter(now, RELAY_RECHECK), now)
    }
  }
}
