/**
 * `nish/net/tls-tcp` — TLS over TCP (WP34 T2): a pool of TLS 1.3 server
 * connections on `nish:net`, each a `TlsRecordServer` driving a `TlsServer`,
 * for a program that owns its readiness loop; and `TlsTcpClient`, one
 * client connection that authenticates the server (`nish/net/tls/verify`)
 * and is driven by the same kind of loop or, through `tlsConnect`,
 * `readWait` and `writeAll`, by none (its own comment, below, says how). The
 * client speaks TLS 1.3 only, unless its config's `allowTls12` is set.
 *
 *     const listener = tcpListen("0.0.0.0", 8443, 128);
 *     const tls = new TlsTcpServer(config, listener, 64);
 *     pollAdd(loop, listener, 1, LISTENER);
 *     // when the listener is readable:
 *     const slot: i32 = tls.accept(random32(), random64());
 *     if (slot >= 0) { pollAdd(loop, tls.fd(slot), 1, slot); }
 *     // when a connection's token comes back:
 *     let wants: i32 = (events & 5) !== 0 ? tls.readable(slot) : tls.writable(slot);
 *     if ((wants & TLS_RECORD_SIGN) !== 0) { wants = tls.signKey(slot, leafKey); }
 *     if ((wants & TLS_RECORD_DATA) !== 0) { tls.read(slot, buf, 0, buf.length); ... }
 *     if ((wants & TLS_RECORD_DONE) !== 0) { tls.close(slot); }
 *     else { pollModify(loop, tls.fd(slot), wants & 3, slot); }
 *
 * **The program is the loop.** A function is not a value, so there are no
 * callbacks: every call answers what the connection wants next as the
 * `TLS_RECORD_*` bits of `nish/net/tls/record-server`, and the low two bits
 * are exactly the events `pollModify` takes — readable, writable — so the
 * program re-arms the descriptor with them after each call. The loop stays
 * level-triggered and never spins: a connection whose application data the
 * program has not read stops asking to be read, and one with nothing to send
 * stops asking to be written. An event with the hang-up bit (4) goes to
 * `readable`, which is where a closed or failed socket is noticed.
 *
 * **Slots, built on first use; record buffers, borrowed.** The pool's size is a
 * cap: the constructor builds no slot, and the first `accept` into a slot
 * builds its handshake state and keys (TLS-3) and keeps them, so a pool sized
 * for its peak costs at start-up only what does not depend on the size.
 * `accept` hands the next connection the slot closed last, or failing that the
 * next never used, and reuses it once the program `close`s it (WP34 N9).
 *
 *  The record buffers — the bytes to send, the plaintext waiting for the
 *  program, the record being opened and the record being read — are borrowed
 *  from pools this server owns while a connection uses the slot, and given back
 *  zeroed (`BufferPool.giveSecret`) when it ends, so a free slot holds none of
 *  them ("What moves between connections" in `docs/security/tls.md`). When every
 *  slot is busy a new connection is accepted and closed at once, so the listener
 *  does not stay readable; the program sees `TLS_TCP_POOL_FULL`.
 *
 *  Each slot keeps its own `TlsServer`, which `accept` restarts for the
 *  connection, so neither the handshake nor application data allocates anything
 *  that outlives a call: a thousand connections through one slot leave
 *  `Arena.mark()` where the first left it, under every suite (TLS-3 in
 *  `docs/security/tls.md`, `tests/link/net_tls_memory`).
 *
 * **Randomness is the caller's.** `accept` takes the 32-byte server random and
 * the 32-byte x25519 private key the handshake uses, as `TlsServer` does, so a
 * test replays RFC 8448's trace and a server draws them with
 * `crypto.getRandomValues`. `accept` copies both into the slot and wipes the
 * caller's key array, so one buffer of each refilled for every `accept` is
 * safe, and refuses either when it is not 32 bytes before taking a connection;
 * the slot's copy of the key is wiped once the ServerHello is written, when the
 * handshake fails, or when the slot is closed.
 *
 *  **Signing is the caller's**, as `TlsServer`'s is: `signKey` signs the
 *  CertificateVerify with the key the caller holds as a `Secret` and borrows
 *  for the call (P-256 or RSA, as the configuration's `signatureScheme`
 *  says), and `signatureInput` / `sign` hand the input out and take any
 *  signature back. Nothing checks that the key, the leaf certificate and
 *  `signatureScheme` agree: the signer refuses only a key not of its
 *  scheme's shape, and a key of the right shape that is not the leaf's signs,
 *  so the client's check of the CertificateVerify is what fails.
 *
 * **Resumption is opt-in, and its keys are the caller's.** After
 * `enableTickets`, a slot whose interest says `TLS_RECORD_TICKET` waits on
 * the program: in the handshake, `resume` reads the ClientHello's tickets
 * under the current and previous ticket keys and a strike register the
 * program lends for the call, and answers the hello resumed or in full; once
 * the connection is open, `issue` seals it one ticket. The pool keeps no
 * ticket key and no register of its own (`docs/security/tls.md`,
 * "Resumption").
 *
 * `read`, `write` and `close` answer as `nish:net`'s calls do — a count, `0`
 * at the end of the stream, `-11` to wait — so a program written against a
 * plain socket moves over with the `slot` in place of the descriptor.
 * `close` frees the slot at once; `shutdown` sends the `close_notify` as the
 * socket takes it, and the slot is done when its interest says so.
 *
 * **A closed connection lingers until the client hangs up.** Once a connection
 * the server closed has sent everything, the slot shuts the socket's write side
 * — the client reads the response, the `close_notify` and then the end of the
 * stream — and reads and throws away what the client still sends, until its own
 * end of stream, before its interest says `TLS_RECORD_DONE` (RFC 9112 §9.6's
 * staged close).
 *
 *  A socket closed with the client's bytes unread, or that the client writes to
 *  after the close, answers with a TCP reset, and a client may report that reset
 *  instead of the response it was sent: Chromium's `ERR_CONNECTION_RESET` after
 *  an HTTP/2 `GOAWAY`, when its SETTINGS acknowledgement crossed the server's
 *  close. A lingering slot holds no key and no record buffer, asks only to be
 *  read, and gives up past `lingerLimit` bytes, 64 KiB unless it is set.
 *
 *  A connection that failed, whose client sent its own `close_notify` (it writes
 *  nothing after it, RFC 8446 §6.1) or whose client's stream had already ended,
 *  is done at once. A client that never hangs up keeps its slot, as one that
 *  never sends does, until `expire` finds it idle past `idleTimeout`
 *  (`docs/security/tls.md`, TLS-6 and TLS-4).
 *
 * Written from RFC 8446 and docs/LANGUAGE.md's `nish:net`, not ported from
 * another implementation.
 */
import { Secret } from "nish:secret"
import {
  connectResult,
  netClose,
  netRead,
  netShutdown,
  netWrite,
  pollAdd,
  pollCreate,
  pollModify,
  pollWait,
  tcpAccept,
  tcpConnect,
} from "nish:net"
import { monotonicNanos, wallClockNanos } from "nish:process"
import { TLS_SERVER_EPHEMERAL_SIZE, TlsKeySigner, TlsServer, TlsServerConfig } from "nish/net/tls"
import { MLKEM768_SEED_SIZE } from "nish/crypto/mlkem"
import { TlsClient, TlsClientConfig } from "nish/net/tls/client"
import { TLS_RECORD_AUTH, TlsRecordClient } from "nish/net/tls/record-client"
import {
  TlsClientTrust,
  tlsClientAuthenticate,
  tlsClientChain,
  tlsClientSystemTrust,
} from "nish/net/tls/verify"
import { TLS_ALERT_INTERNAL_ERROR, TLS_LEGACY_VERSION } from "nish/net/tls/codec"
import { TLS_MAX_RECORD } from "nish/net/tls/record"
import { TlsTicketKeyInfo, TlsTicketStrikes } from "nish/net/tls/ticket"
import {
  TLS_RECORD_AGAIN,
  TLS_RECORD_DATA,
  TLS_RECORD_DONE,
  TLS_RECORD_INVALID,
  TLS_RECORD_PIPE,
  TLS_RECORD_RESET,
  TLS_RECORD_STATE_CLOSED,
  TLS_RECORD_STATE_FAILED,
  TLS_RECORD_STATE_OPEN,
  TLS_RECORD_WANT_READ,
  TLS_RECORD_WANT_WRITE,
  TlsRecordPools,
  TlsRecordServer,
} from "nish/net/tls/record-server"

/** What `accept` answers when every slot is busy: the connection was accepted and closed. Linux's ENOBUFS. */
export const TLS_TCP_POOL_FULL: i32 = -105

/** A free slot's descriptor. */
const TLS_TCP_FREE: i32 = -1

/** A typed zero for the offsets below: a bare literal is an `f64` under `--number-mode f64`. */
const TLS_TCP_FROM: i32 = 0

/** The length of an x25519 private key and of a server random. */
const TLS_TCP_KEY_SIZE: i32 = 32

/** `lingerLimit` until it is set: 64 KiB. */
const TLS_TCP_LINGER_LIMIT: i32 = 65536

/** In `lingered`: a slot that is not lingering. */
const TLS_TCP_LIVE: i32 = -1

/** In `lingered`: a slot whose linger is over, which is done. */
const TLS_TCP_LINGERED: i32 = -2

/** `netShutdown`'s write side. */
const TLS_TCP_SHUT_WRITE: i32 = 1

/** The address form's length, from `nish:net`. */
const TLS_TCP_ADDRESS_SIZE: i32 = 18

/**
 * A client's `failure()` when the operating system gave no randomness for its client random or
 * ephemeral keys: nothing was dialled and no ClientHello was written. Linux's ENODATA, an errno
 * connect(2) does not list, so it is not read as one of `tcpConnect`'s failures.
 */
export const TLS_TCP_NO_ENTROPY: i32 = -61

/** What `tlsConnect` answers when the connection did not open within its timeout. Linux's ETIMEDOUT. */
export const TLS_TCP_TIMED_OUT: i32 = -110

/** `pollWait`'s readable bit and its hang-up-or-error bit: the events `readable` takes. */
const TLS_TCP_READ_EVENTS: i32 = 5

/** The events `pollModify` takes, readable and writable: the low two `TLS_RECORD_*` bits. */
const TLS_TCP_POLL_EVENTS: i32 = 3

/** The token `tlsConnect`'s own loop watches its one socket under. */
const TLS_TCP_TOKEN: i32 = 1

/** Nanoseconds in a millisecond, for the clocks of `nish:process`. */
const TLS_TCP_NANOS_PER_MS: i64 = 1000000

/**
 * A pool of TLS 1.3 server connections on one listening socket. `slot`s are
 * the indices `accept` answers, from 0 to the pool's size; a slot is the
 * program's from `accept` until it calls `close`, and its descriptor is
 * `fd(slot)`.
 */
export class TlsTcpServer {
  private config: TlsServerConfig
  /**
   * The connections built so far, slot `k`'s at `k`: one per slot ever
   * accepted into. `connection` never adds to it; a slot never built reads
   * one shared vacant connection instead.
   */
  connections: TlsRecordServer[]
  /**
   * Each slot's descriptor, or -1 while the slot is free, for the slots
   * accepted into so far: its length is the high-water mark, and a slot past
   * it has never been used.
   */
  fds: i32[]
  /**
   * Each slot's linger, beside `fds`: `TLS_TCP_LIVE` until its connection is
   * over, then how many bytes it has thrown away while it waits for the
   * client's end of stream, then `TLS_TCP_LINGERED` once it is done.
   */
  private lingered: i32[]
  /**
   * Each slot's last activity beside `fds`, in `monotonicNanos()`: its
   * accept, and each time its socket was readable or writable while it was
   * not lingering. `expire` judges `idleTimeout` against it.
   */
  private lastActive: i64[]
  /**
   * The slots closed since they were used, a stack whose top `accept` takes
   * before it builds a slot past the high-water mark, so finding one costs
   * the same with every slot free as with all but one busy.
   */
  free: i32[]
  /** Where the socket is read into before a connection takes the bytes: the largest record. */
  private scratch: u8[]
  /** The last accepted peer's address, in `nish:net`'s 18-byte form. */
  peer: u8[]
  /**
   * Signs every slot's CertificateVerify in `signKey`, in the configuration's
   * scheme: one for the pool, keeping nothing per signature.
   */
  private signer: TlsKeySigner
  /**
   * Each slot's own copy of its connection's server random: `TlsServer`
   * keeps the array it is given and writes it into the ServerHello only once
   * the ClientHello arrives, so the program's array may be refilled for the
   * next one. The ephemeral key needs no copy here: `TlsServer.restart`
   * copies it into the server's own `Secret` and wipes the array it was
   * handed.
   */
  randoms: u8[][]
  /** How many slots the pool may hold, which `size` answers. */
  private slots: i32 = 1
  /** Whether `enableTickets` has run, so a slot built after it resumes too. */
  private tickets: boolean = false
  /**
   * What `connection` answers for every slot never built: one failed
   * connection no slot holds and every such slot shares, so the slot reads
   * as a free one does (no ALPN, not open) and never as another slot's live
   * session. Its first read allocates it, once per server; it has no
   * tickets, and a caller must not change it.
   */
  private vacant: TlsRecordServer | null = null
  /**
   * The pools every slot borrows its record buffers from, each with a
   * ceiling of one per slot: `lent()` is 0 once every connection has ended,
   * and `made()` is the most connections that were ever open at once.
   */
  pools: TlsRecordPools
  /** The listening socket, which the program made with `tcpListen` and still owns. */
  private listener: i32 = -1
  /**
   * How long, in milliseconds, a slot may go without activity before
   * `expire` closes it: a client that opens a connection and sends nothing,
   * stalls its handshake, or never hangs up after the close holds its slot
   * this long and no longer (`docs/security/tls.md`, TLS-4). 60 seconds by
   * default, as `nish/net/http1-server`'s `idleTimeout`; 0 or less turns the
   * timeout off.
   */
  idleTimeout: i32 = 60000
  /**
   * The most bytes a lingering slot reads and throws away before it is done
   * anyway, for every slot; below 0 counts as 0, which the first byte ends.
   *
   * @internal Set by `Http1TlsServer` (`nish/net/http1-server`) from its `lingerBytes`.
   */
  lingerLimit: i32 = TLS_TCP_LINGER_LIMIT

  /**
   * A pool of `size` slots, at least one, serving `config` on `listener`, a
   * socket `tcpListen` made. No slot is built here: a slot's handshake state
   * and its server random are allocated by the first `accept` into it and
   * kept, and its record buffers are borrowed from `pools` while a
   * connection uses them, so a pool sized for a peak costs at start-up only
   * the read scratch, the signer and the empty pools.
   *
   * @param config What every slot serves: certificate chain, ALPN and the rest; every slot shares it.
   * @param listener The listening socket from `tcpListen`; the program still owns it and closes it.
   * @param size How many connections may be open at once; anything below 1 is taken as 1.
   */
  constructor(config: TlsServerConfig, listener: i32, size: i32) {
    this.config = config
    this.listener = listener
    this.connections = []
    this.fds = []
    this.lingered = []
    this.lastActive = []
    this.free = []
    this.randoms = []
    this.slots = size < 1 ? 1 : size
    this.pools = new TlsRecordPools(this.slots)
    this.scratch = new Array<u8>(TLS_MAX_RECORD)
    this.peer = new Array<u8>(TLS_TCP_ADDRESS_SIZE)
    this.signer = new TlsKeySigner(config.signatureScheme)
  }

  /**
   * The next slot's connection and server random, for the slot built next.
   * Called by `accept` alone, as the pool's high-water mark rises: slot `k`'s
   * entry must sit at index `k` of `connections` and `randoms`. Its handshake
   * is never given a ClientHello: `accept` restarts it for a connection with
   * real randomness, and every later connection reuses its state.
   *
   * @returns The new slot's connection, failed until `accept` restarts it, already pushed onto `connections`.
   */
  build(): TlsRecordServer {
    const random: u8[] = new Array<u8>(TLS_TCP_KEY_SIZE)
    this.randoms.push(random)
    const conn: TlsRecordServer = this.make(random)
    if (this.tickets) {
      conn.tls.enableTickets()
    }
    this.connections.push(conn)
    return conn
  }

  /**
   * A connection over `random` that is marked failed without sealing an
   * alert, so a stray call on it fails closed, and that borrows no buffer
   * until a connection moves bytes through it.
   */
  private make(random: u8[]): TlsRecordServer {
    // Placeholder entropy for a first handshake, which never runs.
    const zeros: u8[] = new Array<u8>(TLS_SERVER_EPHEMERAL_SIZE)
    const conn: TlsRecordServer = new TlsRecordServer(new TlsServer(this.config, random, zeros))
    conn.borrowFrom(this.pools)
    conn.state = TLS_RECORD_STATE_FAILED
    return conn
  }

  /**
   * How many slots the pool has, built or not.
   *
   * @returns The slot count the constructor settled on, at least 1.
   */
  size(): i32 {
    return this.slots
  }

  /**
   * How many slots hold a connection.
   *
   * @returns The number of slots with an open descriptor, lingering ones included; 0 to `size()`.
   */
  busy(): i32 {
    // Counted unsigned: the count is at most `fds.length`, so it cannot wrap.
    let n: u32 = 0
    for (const fd of this.fds) {
      if (fd >= 0) {
        n = n + toU32(1)
      }
    }
    return toI32(n)
  }

  /**
   * Whether `slot` is a slot of this pool that holds a connection.
   *
   * @param slot A slot number, as `accept` answered it; any value is safe to ask about.
   * @returns True when `slot` is in range and holds a descriptor, lingering or live.
   */
  holds(slot: i32): boolean {
    return slot >= 0 && slot < toI32(this.fds.length) && this.fds[slot] >= 0
  }

  /**
   * The descriptor of `slot`, for `pollAdd`; -1 for a free or unknown slot.
   *
   * @param slot A slot number, as `accept` answered it.
   * @returns The socket descriptor, which the pool still owns and closes in `close`; -1 when `slot`
   *   holds none.
   */
  fd(slot: i32): i32 {
    const fds: i32[] = this.fds
    return slot >= 0 && slot < toI32(fds.length) && fds[slot] >= 0 ? fds[slot] : -1
  }

  /**
   * The connection of `slot` while it holds one, or `null` for a free or
   * unknown slot. Every slot below the high-water mark has a connection, so
   * for a held slot this is never `null`; the guard is here, beside the
   * index, so the bounds proof sees it.
   */
  private live(slot: i32): TlsRecordServer | null {
    const fds: i32[] = this.fds
    const conns: TlsRecordServer[] = this.connections
    if (slot < 0 || slot >= toI32(fds.length) || slot >= toI32(conns.length) || fds[slot] < 0) {
      return null
    }
    return conns[slot]
  }

  /**
   * `slot`'s linger (`lingered`). `lingered` grows with `fds`, so a slot
   * past it was never used; it reads as `TLS_TCP_LINGERED`, done, which is
   * what every caller answers for a slot it does not hold.
   */
  private lingerOf(slot: i32): i32 {
    const lingered: i32[] = this.lingered
    return slot >= 0 && slot < toI32(lingered.length) ? lingered[slot] : TLS_TCP_LINGERED
  }

  /** Sets `slot`'s linger; a slot past `lingered`, never used, has none to set. */
  private setLinger(slot: i32, linger: i32): void {
    const lingered: i32[] = this.lingered
    if (slot >= 0 && slot < toI32(lingered.length)) {
      lingered[slot] = linger
    }
  }

  /** Records activity on `slot` at `now`; a slot past `lastActive`, never used, has no clock. */
  private touch(slot: i32, now: i64): void {
    const lastActive: i64[] = this.lastActive
    if (slot >= 0 && slot < toI32(lastActive.length)) {
      lastActive[slot] = now
    }
  }

  /**
   * Sets `slot`'s descriptor, a live linger and its last activity together,
   * for `accept` and `close`. Answers false, changing nothing, for a slot
   * past the per-slot arrays, which grow together in `accept` and so cover
   * every slot it answers.
   */
  private mark(slot: i32, fd: i32, now: i64): boolean {
    const fds: i32[] = this.fds
    const lingered: i32[] = this.lingered
    const lastActive: i64[] = this.lastActive
    if (
      slot < 0 ||
      slot >= toI32(fds.length) ||
      slot >= toI32(lingered.length) ||
      slot >= toI32(lastActive.length)
    ) {
      return false
    }
    fds[slot] = fd
    lingered[slot] = TLS_TCP_LIVE
    lastActive[slot] = now
    return true
  }

  /**
   * The connection in `slot`: its state, its handshake (`tls`: suite, ALPN,
   * server name) and the alerts sent and received. A free slot answers the
   * last connection it held. A slot never accepted into answers one shared
   * vacant connection, failed, as a free slot does, and builds no slot; a slot out of range
   * names slot 0's.
   *
   * @param slot A slot number, as `accept` answered it.
   * @returns The slot's connection, for reading; the pool keeps it and reuses it for the slot's next
   *   connection.
   */
  connection(slot: i32): TlsRecordServer {
    const index: i32 = slot >= 0 && slot < this.slots ? slot : 0
    if (index >= 0 && index < toI32(this.connections.length)) {
      return this.connections[index]
    }
    const vacant: TlsRecordServer | null = this.vacant
    if (vacant !== null) {
      return vacant
    }
    const made: TlsRecordServer = this.make(new Array<u8>(TLS_TCP_KEY_SIZE))
    this.vacant = made
    return made
  }

  /**
   * Accepts the next waiting connection into a free slot and starts its
   * handshake with `serverRandom` (32 bytes) and `ephemeralPrivate` (64),
   * and answers the slot. The peer's address is in `peer`. Both arrays are
   * copied into the slot, which reads them only when the ClientHello
   * arrives, and the key's array is then wiped, so the program may refill
   * one buffer of each for every call. Answers -11 when no connection is
   * waiting, `TLS_TCP_POOL_FULL` when one was but every slot is busy (it is
   * closed), or `tcpAccept`'s own failure; and `TLS_RECORD_INVALID` (-22),
   * before any connection is taken, for a random that is not 32 bytes or
   * entropy that is not 64. On any answer but a slot both arrays are left as they were.
   *
   * @param serverRandom 32 fresh random bytes for the ServerHello's random; copied, not kept.
   * @param ephemeralPrivate `TLS_SERVER_EPHEMERAL_SIZE` (64) fresh random bytes for this handshake: its 32-byte key share's private
   *   key, then the randomness an X25519MLKEM768 share is encapsulated with; when a slot is answered they have been copied into the
   *   slot's own `Secret`s and this array wiped.
   * @returns The slot, 0 or more, that now holds the connection; or one of the negative failures above.
   */
  accept(serverRandom: u8[], ephemeralPrivate: u8[]): i32 {
    if (
      toI32(serverRandom.length) !== TLS_TCP_KEY_SIZE ||
      toI32(ephemeralPrivate.length) !== TLS_SERVER_EPHEMERAL_SIZE
    ) {
      return TLS_RECORD_INVALID
    }
    const fd: i32 = tcpAccept(this.listener, this.peer)
    if (fd < 0) {
      return fd
    }
    // A slot closed before is taken first, then the next never used, so the
    // first accepts take slots 0, 1, 2 ... and a pool that never fills never
    // builds its last slots.
    let slot: i32 = TLS_TCP_POOL_FULL
    const free: i32[] = this.free
    const freeCount: i32 = toI32(free.length)
    if (freeCount > 0 && free.length > 0) {
      slot = free[freeCount - 1]
      free.pop()
    } else if (toI32(this.fds.length) < this.slots) {
      slot = toI32(this.fds.length)
      this.fds.push(TLS_TCP_FREE)
      this.lingered.push(TLS_TCP_LIVE)
      this.lastActive.push(toI64(0))
    }
    if (slot < 0 || slot >= toI32(this.fds.length)) {
      netClose(fd)
      return TLS_TCP_POOL_FULL
    }
    const conn: TlsRecordServer =
      slot < toI32(this.connections.length) ? this.connections[slot] : this.build()
    // `build` pushed this slot's random if it was new, so the guard never
    // fails; it sits here, after the call, so the bounds proof sees it.
    const randoms: u8[][] = this.randoms
    if (slot >= toI32(randoms.length)) {
      netClose(fd)
      return TLS_TCP_POOL_FULL
    }
    const random: u8[] = randoms[slot]
    if (!this.mark(slot, fd, monotonicNanos())) {
      netClose(fd)
      return TLS_TCP_POOL_FULL
    }
    for (
      let k: i32 = 0;
      k < TLS_TCP_KEY_SIZE && k < toI32(random.length) && k < toI32(serverRandom.length);
      k++
    ) {
      random[k] = serverRandom[k]
    }
    // `restart` copies the key into the server's own `Secret` and wipes this array.
    conn.tls.restart(random, ephemeralPrivate)
    conn.start(conn.tls)
    return slot
  }

  /**
   * The socket of `slot` is readable: reads it until it would block or the
   * connection has no room, handing each read to the connection, then sends
   * what that produced. Answers the connection's `interest`, or, while the
   * slot lingers (`lingering`), `TLS_RECORD_WANT_READ` until its linger is
   * over and then `TLS_RECORD_DONE`; a free slot answers `TLS_RECORD_DONE`.
   *
   * @param slot The slot whose socket `pollWait` reported readable.
   * @returns The slot's interest: `TLS_RECORD_*` bits saying what to wait for next.
   */
  readable(slot: i32): i32 {
    const conn: TlsRecordServer | null = this.live(slot)
    if (conn === null) {
      return TLS_RECORD_DONE
    }
    if (this.lingerOf(slot) !== TLS_TCP_LIVE) {
      return this.drain(slot)
    }
    this.touch(slot, monotonicNanos())
    const fd: i32 = this.fd(slot)
    while (true) {
      const room: i32 = conn.space()
      const want: i32 = room < toI32(this.scratch.length) ? room : toI32(this.scratch.length)
      if (
        want <= 0 ||
        want > toI32(this.scratch.length) ||
        conn.state === TLS_RECORD_STATE_FAILED ||
        conn.peerClosed
      ) {
        break
      }
      const n: i32 = netRead(fd, this.scratch, TLS_TCP_FROM, want)
      if (n <= 0) {
        if (n === 0) {
          conn.end()
        } else if (n !== TLS_RECORD_AGAIN) {
          conn.abort()
        }
        break
      }
      conn.receive(this.scratch, TLS_TCP_FROM, n)
    }
    return this.flush(slot)
  }

  /**
   * The socket of `slot` is writable: sends what the connection holds. Answers its `interest`.
   *
   * @param slot The slot whose socket `pollWait` reported writable.
   * @returns The slot's interest; `TLS_RECORD_DONE` for a free slot.
   */
  writable(slot: i32): i32 {
    if (!this.holds(slot)) {
      return TLS_RECORD_DONE
    }
    // What a lingering slot drains is not activity, so `idleTimeout` bounds
    // how long a client that never hangs up can hold it.
    if (this.lingerOf(slot) === TLS_TCP_LIVE) {
      this.touch(slot, monotonicNanos())
    }
    return this.flush(slot)
  }

  /**
   * Writes the connection's output until the socket would block or it is all
   * sent, and answers its `interest`; once the connection is over and the
   * program has read what the client sent, the slot lingers (`lingering`). A
   * free slot answers `TLS_RECORD_DONE`.
   *
   * @param slot The slot whose output to send.
   * @returns The slot's interest; once the connection is over, `TLS_RECORD_WANT_READ` while the slot
   *   lingers and `TLS_RECORD_DONE` after.
   */
  flush(slot: i32): i32 {
    if (!this.holds(slot)) {
      return TLS_RECORD_DONE
    }
    if (this.lingerOf(slot) !== TLS_TCP_LIVE) {
      return this.lingerInterest(slot)
    }
    const wants: i32 = this.send(slot)
    // Application data still unread keeps the connection, and its keys, until
    // the program reads it: lingering gives back the buffer that holds it.
    return (wants & TLS_RECORD_DONE) !== 0 && (wants & TLS_RECORD_DATA) === 0 ? this.linger(slot) : wants
  }

  /** Writes `slot`'s output until the socket would block or it is all sent; answers the connection's `interest`. */
  private send(slot: i32): i32 {
    const conn: TlsRecordServer | null = this.live(slot)
    if (conn === null) {
      return TLS_RECORD_DONE
    }
    const fd: i32 = this.fd(slot)
    while (true) {
      const start: i32 = conn.outputStart
      const end: i32 = conn.outputEnd
      if (end <= start) {
        break
      }
      const out: u8[] = conn.output
      if (start < 0 || end > toI32(out.length)) {
        conn.abort() // never taken: the record layer keeps its output window inside `output`
        break
      }
      const n: i32 = netWrite(fd, out, start, end - start)
      if (n <= 0) {
        if (n !== TLS_RECORD_AGAIN) {
          conn.abort()
        }
        break
      }
      conn.consume(n)
    }
    return conn.interest()
  }

  /**
   * `slot`'s connection is over and everything is sent. One the server
   * closed, whose client has neither sent its `close_notify` nor ended its
   * stream, lingers: the socket's write side is shut, every key wiped and
   * every record buffer given back, and what the client sends is drained
   * (`drain`). Any other is done.
   */
  private linger(slot: i32): i32 {
    const conn: TlsRecordServer | null = this.live(slot)
    if (
      conn === null ||
      conn.state !== TLS_RECORD_STATE_CLOSED ||
      conn.peerClosed ||
      conn.ended ||
      netShutdown(this.fd(slot), TLS_TCP_SHUT_WRITE) < 0
    ) {
      this.setLinger(slot, TLS_TCP_LINGERED)
      return TLS_RECORD_DONE
    }
    this.setLinger(slot, toI32(0))
    conn.wipeKeys()
    conn.release()
    return this.drain(slot)
  }

  /**
   * Reads what a lingering `slot`'s client sends and throws it away, until
   * the socket would block (`TLS_RECORD_WANT_READ`), or its stream ends, the
   * socket fails or more than `lingerLimit` bytes came (`TLS_RECORD_DONE`).
   */
  private drain(slot: i32): i32 {
    const fd: i32 = this.fd(slot)
    const most: i32 = this.lingerLimit > 0 ? this.lingerLimit : 0
    let seen: i32 = this.lingerOf(slot)
    while (seen >= 0) {
      const n: i32 = netRead(fd, this.scratch, TLS_TCP_FROM, toI32(this.scratch.length))
      if (n === TLS_RECORD_AGAIN) {
        this.setLinger(slot, seen)
        return TLS_RECORD_WANT_READ
      }
      // Summed unsigned: `seen` is not negative in the loop and `n` is a
      // positive count, so the sum is below 2^32 and cannot wrap.
      const sum: u32 = n > 0 ? toU32(seen) + toU32(n) : toU32(0)
      seen = n > 0 && sum <= toU32(most) ? toI32(sum) : TLS_TCP_LINGERED
    }
    this.setLinger(slot, seen)
    return TLS_RECORD_DONE
  }

  /**
   * Whether `slot` lingers: its connection is over and it waits for the
   * client to hang up. A carrier's idle clock does not move for what a
   * lingering slot drains, so its idle timeout bounds the wait.
   *
   * @param slot A slot number, as `accept` answered it.
   * @returns True while the slot holds a connection that is draining its client before `close`.
   */
  lingering(slot: i32): boolean {
    return this.holds(slot) && this.lingerOf(slot) >= 0
  }

  /**
   * How many bytes a lingering `slot` has read and thrown away.
   *
   * @param slot A slot number, as `accept` answered it.
   * @returns The count, 0 when the client has sent nothing since; below 0 for a slot that does not linger.
   * @internal Called by `Http1TlsServer` (`nish/net/http1-server`) to tell a quiet client from one still sending.
   */
  drained(slot: i32): i32 {
    return this.holds(slot) ? this.lingerOf(slot) : TLS_TCP_LINGERED
  }

  /** A lingering `slot`'s interest: to be read, or `TLS_RECORD_DONE` once its linger is over. */
  private lingerInterest(slot: i32): i32 {
    return this.lingerOf(slot) >= 0 ? TLS_RECORD_WANT_READ : TLS_RECORD_DONE
  }

  /**
   * What `slot`'s connection wants now, without touching the socket; `TLS_RECORD_DONE` for a free slot.
   *
   * @param slot A slot number, as `accept` answered it.
   * @returns The slot's `TLS_RECORD_*` interest bits; the low two are the events for `pollModify`.
   */
  interest(slot: i32): i32 {
    const conn: TlsRecordServer | null = this.live(slot)
    if (conn === null) {
      return TLS_RECORD_DONE
    }
    return this.lingerOf(slot) !== TLS_TCP_LIVE ? this.lingerInterest(slot) : conn.interest()
  }

  /**
   * What `slot`'s CertificateVerify signs, while its `interest` says `TLS_RECORD_SIGN`; `null` otherwise.
   *
   * @param slot A slot number, as `accept` answered it.
   * @returns The bytes to sign with the certificate's private key, or `null` for a free slot or one not
   *   waiting for a signature.
   */
  signatureInput(slot: i32): u8[] | null {
    const conn: TlsRecordServer | null = this.live(slot)
    return conn?.signatureInput() ?? null
  }

  /**
   * Hands `slot` the signature over `signatureInput(slot)`, seals the rest of its flight and sends it.
   * Answers its `interest`.
   *
   * @param slot The slot whose interest says `TLS_RECORD_SIGN`.
   * @param signature The signature the certificate's private key made over `signatureInput(slot)`.
   * @returns The slot's interest after sending; `TLS_RECORD_DONE` for a free slot.
   */
  sign(slot: i32, signature: u8[]): i32 {
    const conn: TlsRecordServer | null = this.live(slot)
    if (conn === null) {
      return TLS_RECORD_DONE
    }
    conn.sign(signature)
    return this.flush(slot)
  }

  /**
   * Signs `slot`'s CertificateVerify with `key` in the configuration's
   * `signatureScheme` — a P-256 key for `ecdsa_secp256r1_sha256`, an RSA key
   * for `rsa_pss_rsae_sha256` — and hands it over, as `sign` does, through
   * the pool's `TlsKeySigner`, so a handshake's signature keeps nothing. The
   * key is borrowed: the caller made the `Secret`, and wipes it. A key of the
   * wrong kind or a malformed one fails the connection with `internal_error`.
   *
   * @param slot The slot whose interest says `TLS_RECORD_SIGN`.
   * @param key The certificate's private key; borrowed, still the caller's to wipe.
   * @returns The slot's interest after sending; the current interest when the slot wants no signature.
   */
  signKey(slot: i32, key: Secret<u8[]>): i32 {
    const input: u8[] | null = this.signatureInput(slot)
    if (input === null) {
      return this.interest(slot)
    }
    const signature: u8[] | null = this.signer.sign(key, input)
    const conn: TlsRecordServer | null = this.live(slot)
    if (conn === null) {
      return TLS_RECORD_DONE
    }
    if (signature === null) {
      conn.fail(TLS_ALERT_INTERNAL_ERROR)
      return this.flush(slot)
    }
    return this.sign(slot, signature)
  }

  /**
   * `signKey`, under the name it had when P-256 was the only scheme: it signs
   * in whatever scheme the configuration names.
   *
   * @param slot The slot whose interest says `TLS_RECORD_SIGN`.
   * @param key The certificate's private key; borrowed, still the caller's to wipe.
   * @returns The slot's interest after sending.
   */
  signP256(slot: i32, key: Secret<u8[]>): i32 {
    return this.signKey(slot, key)
  }

  /**
   * Turns session resumption on for every slot (`TlsServer.enableTickets`):
   * from the next `accept`, a connection offering a ticket, or one that may
   * be issued one, says `TLS_RECORD_TICKET` in its interest. A slot built
   * later is built with them on.
   */
  enableTickets(): void {
    this.tickets = true
    for (const x of this.connections) {
      x.tls.enableTickets()
    }
  }

  /**
   * While `slot`'s interest says `TLS_RECORD_TICKET` in the handshake: reads
   * its ClientHello's tickets under `current` and `previous`, with what each
   * `info` says of them, records the one it resumes in `strikes`, and sends
   * the flight that answers the hello, resumed or in full
   * (`TlsRecordServer.resume`). The keys and the register are borrowed for
   * the call. Answers the slot's interest.
   *
   * @param slot The slot whose interest says `TLS_RECORD_TICKET` during its handshake.
   * @param current The ticket key that seals new tickets; borrowed, still the caller's to wipe.
   * @param currentInfo The public record of `current`: its id, when it was drawn and how much it has sealed.
   * @param previous The key before `current`, so tickets sealed under it still resume; borrowed.
   * @param previousInfo The public record of `previous`.
   * @param strikes The register of tickets already resumed, so a ticket resumes at most once.
   * @param now The time now, in `monotonicNanos()`, which key windows and ticket ages are judged against.
   * @returns The slot's interest after sending; `TLS_RECORD_DONE` for a free slot.
   */
  resume(
    slot: i32,
    current: Secret<u8[]>,
    currentInfo: TlsTicketKeyInfo,
    previous: Secret<u8[]>,
    previousInfo: TlsTicketKeyInfo,
    strikes: TlsTicketStrikes,
    now: i64
  ): i32 {
    const conn: TlsRecordServer | null = this.live(slot)
    if (conn === null) {
      return TLS_RECORD_DONE
    }
    conn.resume(current, currentInfo, previous, previousInfo, strikes, now)
    return this.flush(slot)
  }

  /**
   * While `slot`'s interest says `TLS_RECORD_TICKET` on an open connection:
   * seals one ticket under the borrowed `key` and sends its
   * NewSessionTicket (`TlsRecordServer.issue`). Answers the slot's interest.
   *
   * @param slot The slot whose interest says `TLS_RECORD_TICKET` on an open connection.
   * @param key The ticket key to seal under; borrowed, still the caller's to wipe.
   * @param info The public record of `key`, whose sealed count the ticket adds to.
   * @param now The time now, in `monotonicNanos()`, sealed into the ticket as its issue time.
   * @returns The slot's interest after sending; `TLS_RECORD_DONE` for a free slot.
   */
  issue(slot: i32, key: Secret<u8[]>, info: TlsTicketKeyInfo, now: i64): i32 {
    const conn: TlsRecordServer | null = this.live(slot)
    if (conn === null) {
      return TLS_RECORD_DONE
    }
    conn.issue(key, info, now)
    return this.flush(slot)
  }

  /**
   * Application data from `slot`'s client into `buf[off .. off + len)`: the
   * count, 0 at the end of its stream, -11 when nothing is waiting, -104 once
   * the connection has failed, as `TlsRecordServer.read` says. Reading makes
   * room, and the records that were waiting for it may be handled and
   * answered (a KeyUpdate), which is sent here; the connection may then want
   * the socket read again, so re-arm it with `interest(slot)`.
   *
   * @param slot The slot to read from.
   * @param buf The program's buffer the plaintext is copied into.
   * @param off Where in `buf` the first byte goes.
   * @param len The most bytes to take.
   * @returns The bytes copied, or 0, -11 or -104 as above; `TLS_RECORD_INVALID` (-22) for a free slot.
   */
  read(slot: i32, buf: u8[], off: i32, len: i32): i32 {
    const conn: TlsRecordServer | null = this.live(slot)
    if (conn === null) {
      return TLS_RECORD_INVALID
    }
    const n: i32 = conn.read(buf, off, len)
    this.flush(slot)
    return n
  }

  /**
   * Application data for `slot`'s client, `data[off .. off + len)`: seals as
   * much as fits and sends what the socket takes, and answers how much was
   * taken, -11 when nothing fits yet or the handshake is under way, -32 once
   * the server has closed, as `TlsRecordServer.write` says.
   *
   * @param slot The slot to write to.
   * @param data The program's plaintext; it is sealed into the connection's own buffer, not kept.
   * @param off Where in `data` the bytes to send start.
   * @param len How many bytes, from `off`, to send.
   * @returns The bytes taken, fewer than `len` when the rest does not fit yet, or -11 or -32 as above;
   *   `TLS_RECORD_INVALID` (-22) for a free slot.
   */
  write(slot: i32, data: u8[], off: i32, len: i32): i32 {
    const conn: TlsRecordServer | null = this.live(slot)
    if (conn === null) {
      return TLS_RECORD_INVALID
    }
    const n: i32 = conn.write(data, off, len)
    this.flush(slot)
    return n
  }

  /**
   * Sends a KeyUpdate on `slot`, asking the client for one too when `requestPeer`; answers as
   * `TlsRecordServer.keyUpdate`.
   *
   * @param slot The slot whose sending keys to update.
   * @param requestPeer True to ask the client to update its sending keys as well (§4.6.3).
   * @returns 0 once the KeyUpdate is sealed, or a negative `TLS_RECORD_*` failure as
   *   `TlsRecordServer.keyUpdate` says; `TLS_RECORD_INVALID` (-22) for a free slot.
   */
  keyUpdate(slot: i32, requestPeer: boolean): i32 {
    const conn: TlsRecordServer | null = this.live(slot)
    if (conn === null) {
      return TLS_RECORD_INVALID
    }
    const r: i32 = conn.keyUpdate(requestPeer)
    this.flush(slot)
    return r
  }

  /**
   * Closes the server's side of `slot`'s connection (§6.1): a `close_notify`
   * after whatever is already written, sent as the socket takes it. The slot
   * stays the program's until its interest says `TLS_RECORD_DONE` — every
   * byte is sent and, once the slot lingers (`lingering`), the client has hung
   * up — and the program calls `close`. Meanwhile the interest asks for the
   * socket to be read. Answers the interest.
   *
   * @param slot The slot whose connection to close.
   * @returns The slot's interest; `TLS_RECORD_DONE` for a free slot, or once there is nothing left to
   *   wait for.
   */
  shutdown(slot: i32): i32 {
    const conn: TlsRecordServer | null = this.live(slot)
    if (conn === null) {
      return TLS_RECORD_DONE
    }
    conn.close()
    return this.flush(slot)
  }

  /**
   * Ends `slot`'s connection and frees the slot at once: a `close_notify`
   * unless the connection already failed or closed, one attempt to send what
   * is left, every key wiped, and the descriptor closed, which also takes it
   * out of every loop. A program that must know every byte and the
   * `close_notify` arrived calls `shutdown` instead, and `close` once the
   * slot's interest says `TLS_RECORD_DONE`.
   *
   * @param slot The slot to free; a free or unknown slot is left alone.
   */
  close(slot: i32): void {
    const conn: TlsRecordServer | null = this.live(slot)
    if (conn === null) {
      return
    }
    if (this.lingerOf(slot) === TLS_TCP_LIVE) {
      conn.close()
      this.send(slot)
    }
    netClose(this.fd(slot))
    this.mark(slot, TLS_TCP_FREE, toI64(0))
    this.free.push(slot)
    conn.wipeKeys()
    // Whatever the last flush could not send is dropped with its buffer.
    conn.release()
  }

  /**
   * Closes, as `close` does, every slot that has had no activity for longer
   * than `idleTimeout` at `now`, and answers how many it closed. The pool
   * reads no clock of its own for this: a program calls it from its loop,
   * between `pollWait`s whose timeout is at most `idleTimeout`, so a slot
   * idles out within about twice the timeout. Call it once a batch of events
   * from `pollWait` has been dispatched, not in the middle of one: an event
   * already taken for a slot this closes would otherwise be read as the next
   * connection's, once `accept` reuses the slot. It is an idle limit, not a
   * handshake deadline: a client that sends a byte inside every
   * `idleTimeout` keeps its slot. A `now` before a slot's last activity
   * does not idle it.
   *
   * @param now The time now, in `monotonicNanos()`, which each slot's last activity is judged against.
   * @returns How many slots this call closed; 0 while `idleTimeout` is 0 or less.
   */
  expire(now: i64): i32 {
    if (this.idleTimeout <= 0) {
      return 0
    }
    const limit: i64 = toI64(this.idleTimeout) * TLS_TCP_NANOS_PER_MS
    // Counted unsigned: at most one per slot, so it cannot wrap.
    let n: u32 = 0
    for (let k: i32 = 0; k < toI32(this.fds.length); k++) {
      if (this.idle(k, now, limit)) {
        this.close(k)
        n = n + toU32(1)
      }
    }
    return toI32(n)
  }

  /**
   * Whether `slot` holds a connection whose last activity is more than
   * `limit` nanoseconds before `now`. The gap is taken unsigned once `now`
   * is past the last activity, where it is exact, so a `now` from far
   * outside the clock's range cannot overflow it.
   */
  private idle(slot: i32, now: i64, limit: i64): boolean {
    const fds: i32[] = this.fds
    const lastActive: i64[] = this.lastActive
    if (slot < 0 || slot >= toI32(fds.length) || slot >= toI32(lastActive.length) || fds[slot] < 0) {
      return false
    }
    const last: i64 = lastActive[slot]
    return now > last && toU64(now) - toU64(last) > toU64(limit)
  }
}

/**
 * One TLS client connection over TCP: a `TlsRecordClient` driving a
 * `TlsClient` on a socket `tcpConnect` opened, for a program that owns its
 * readiness loop, as `TlsTcpServer` is for a server. It speaks TLS 1.3, and
 * TLS 1.2 too when its `TlsClientConfig.allowTls12` is set.
 *
 *     const client = new TlsTcpClient(addr, new TlsClientConfig("example.com", ["h2"]), trust);
 *     pollAdd(loop, client.fd(), client.interest() & 3, TOKEN);
 *     // when the token comes back:
 *     let wants: i32 = (events & 5) !== 0 ? client.readable() : client.writable();
 *     if ((wants & TLS_RECORD_DATA) !== 0) { client.read(buf, 0, buf.length); ... }
 *     if ((wants & TLS_RECORD_DONE) !== 0) { client.close(); }
 *     else { pollModify(loop, client.fd(), wants & 3, TOKEN); }
 *
 * **The server is always authenticated.** When the handshake reaches the
 * server's certificate chain and CertificateVerify, the client gives its own
 * verdict at once (`tlsClientAuthenticate` in `nish/net/tls/verify`) under
 * `trust` and the wall clock, before it reads the server's Finished. Under
 * TLS 1.2, where the server signs its key exchange instead, the chain and that
 * signature are checked before the client's own Finished is sent. So
 * `interest` never says `TLS_RECORD_AUTH` and there is no way to open a
 * connection to a server the trust does not vouch for. A refusal fails the
 * connection with its alert sent: `failure()` names it.
 *
 * **Randomness is the CSPRNG's.** The client random and both ephemeral keys
 * (x25519, and P-256 for a server that asks for that group) are drawn from
 * `crypto.getRandomValues` in the constructor; `TlsClient` copies the keys
 * into its own `Secret`s and the arrays they were drawn into are zeroed. A
 * draw the operating system refuses leaves the client failed before any
 * socket is made, `failure()` `TLS_TCP_NO_ENTROPY`.
 *
 * The socket is still connecting when the constructor returns, so the first
 * interest is writable alone; the first event on it, writable or a hang-up,
 * says how the connection went (`connectResult`), and a socket that did not
 * connect leaves the client done, its failure in `failure()`.
 */
export class TlsTcpClient {
  /** The TLS record layer over the socket: its `tls` is the handshake, read for the negotiated suite and `alpnChosen`. */
  conn: TlsRecordClient
  private trust: TlsClientTrust
  /** The socket, -1 once `close` has run or when `tcpConnect` refused at once. */
  private socket: i32 = -1
  /** Whether the socket has yet to say how its connection went. */
  private connecting: boolean = true
  /**
   * Why the connection failed below TLS, or 0: `tcpConnect`'s or
   * `connectResult`'s failure, or what ended `tlsConnect`'s wait — its
   * timeout (`TLS_TCP_TIMED_OUT`) or its loop's failure — or `TLS_TCP_NO_ENTROPY` when
   * the constructor drew no randomness.
   *
   * @internal Read by the free functions of this module.
   */
  connectError: i32 = 0
  /** Where the socket is read into before the connection takes the bytes: the largest record. */
  private scratch: u8[]

  /**
   * A connection to the server at `addr` (`nish:net`'s 18-byte form, which
   * `netAddress` writes) under `config`, authenticated against `trust`. The
   * name the certificate must carry is `config.serverName`, never one taken
   * from `addr`. The ClientHello is sealed here and waits for the socket.
   *
   * @param addr The server's address and port in `nish:net`'s 18-byte form; a shorter array fails the
   *   client with `failure()` -22 and nothing dialled. A failed draw of the client's randomness fails it
   *   the same way, with `TLS_TCP_NO_ENTROPY`.
   * @param config The server name, ALPN protocols and the rest of the ClientHello; a config `TlsClient`
   *   refuses leaves the client failed before any socket is made.
   * @param trust The roots and policy the server's certificate chain is checked against.
   */
  constructor(addr: u8[], config: TlsClientConfig, trust: TlsClientTrust) {
    const random: u8[] = new Array<u8>(TLS_TCP_KEY_SIZE)
    const x25519: u8[] = new Array<u8>(TLS_TCP_KEY_SIZE)
    const p256: u8[] = new Array<u8>(TLS_TCP_KEY_SIZE)
    const mlkem: u8[] = new Array<u8>(MLKEM768_SEED_SIZE)
    const drawn: boolean =
      crypto.getRandomValues(random).isOk() &&
      crypto.getRandomValues(x25519).isOk() &&
      crypto.getRandomValues(p256).isOk() &&
      crypto.getRandomValues(mlkem).isOk()
    // `TlsClient` copies the keys and the seed and zeroes these arrays, drawn or not.
    this.conn = new TlsRecordClient(new TlsClient(config, random, x25519, p256, mlkem))
    this.trust = trust
    this.scratch = new Array<u8>(TLS_MAX_RECORD)
    // Keys the source did not give are never used: the client fails undialled.
    if (!drawn) {
      this.connecting = false
      this.connectError = TLS_TCP_NO_ENTROPY
      this.conn.abort()
      return
    }
    // A config `TlsClient` refused (a bad name or protocol) is never dialled:
    // the client is failed already, its alert in `failure()`.
    if (this.conn.state === TLS_RECORD_STATE_FAILED) {
      this.connecting = false
      return
    }
    const fd: i32 = toI32(addr.length) < TLS_TCP_ADDRESS_SIZE ? TLS_RECORD_INVALID : tcpConnect(addr)
    if (fd < 0) {
      this.connecting = false
      this.connectError = fd
      this.conn.abort()
      return
    }
    this.socket = fd
  }

  /**
   * The socket, for `pollAdd`; -1 when there is none.
   *
   * @returns The socket descriptor, which the client still owns and closes in `close`; -1 when there is none.
   */
  fd(): i32 {
    return this.socket
  }

  /**
   * Whether the handshake is done and the server authenticated, so application data flows.
   *
   * @returns True from the server's Finished until the connection fails or `shutdown` or `close` closes it.
   */
  open(): boolean {
    return this.conn.state === TLS_RECORD_STATE_OPEN
  }

  /**
   * Why a failed connection failed: the TCP failure when TCP did not connect, else the alert
   * (`TlsRecordClient.failure`).
   *
   * @returns A negative `nish:net` failure, `TLS_TCP_TIMED_OUT` or `TLS_TCP_NO_ENTROPY` when the trouble was below TLS,
   *   otherwise what `TlsRecordClient.failure` answers.
   */
  failure(): i32 {
    return this.connectError !== 0 ? this.connectError : this.conn.failure()
  }

  /**
   * What the connection wants now, as `TLS_RECORD_*` bits, without touching the socket.
   *
   * @returns The interest bits; the low two are the events for `pollModify`, and `TLS_RECORD_DONE` once
   *   there is no socket.
   */
  interest(): i32 {
    if (this.socket < 0) {
      return TLS_RECORD_DONE
    }
    return this.connecting ? TLS_RECORD_WANT_WRITE : this.conn.interest()
  }

  /**
   * The first event on a connecting socket: whether it connected. One that
   * did not leaves the client failed with nothing sent, its reason in
   * `connectError`.
   */
  private connected(): boolean {
    this.connecting = false
    const result: i32 = connectResult(this.socket)
    if (result !== 0) {
      this.connectError = result
      this.conn.abort()
      return false
    }
    return true
  }

  /**
   * The socket is readable, or hung up: reads it until it would block or the
   * connection has no room, handing each read to the connection, then sends
   * what that produced. Answers the `interest`.
   *
   * @returns The interest after reading and sending; `TLS_RECORD_DONE` when there is no socket or it
   *   did not connect.
   */
  readable(): i32 {
    if (this.socket < 0) {
      return TLS_RECORD_DONE
    }
    if (this.connecting && !this.connected()) {
      return TLS_RECORD_DONE
    }
    const conn: TlsRecordClient = this.conn
    while (true) {
      const room: i32 = conn.space()
      const want: i32 = room < toI32(this.scratch.length) ? room : toI32(this.scratch.length)
      if (
        want <= 0 ||
        want > toI32(this.scratch.length) ||
        conn.state === TLS_RECORD_STATE_FAILED ||
        conn.peerClosed
      ) {
        break
      }
      const n: i32 = netRead(this.socket, this.scratch, TLS_TCP_FROM, want)
      if (n <= 0) {
        if (n === 0) {
          conn.end()
        } else if (n !== TLS_RECORD_AGAIN) {
          conn.abort()
        }
        break
      }
      conn.receive(this.scratch, TLS_TCP_FROM, n)
    }
    return this.flush()
  }

  /**
   * The socket is writable: on the first event, how the connection went; then sends what the
   * connection holds. Answers the `interest`.
   *
   * @returns The interest after sending; `TLS_RECORD_DONE` when there is no socket or it did not connect.
   */
  writable(): i32 {
    if (this.socket < 0) {
      return TLS_RECORD_DONE
    }
    if (this.connecting && !this.connected()) {
      return TLS_RECORD_DONE
    }
    return this.flush()
  }

  /** Gives the connection its verdict on the server at `nowMs`, a Unix time in milliseconds. */
  private judge(nowMs: i64): void {
    const conn: TlsRecordClient = this.conn
    if (conn.tls.version() !== TLS_LEGACY_VERSION) {
      tlsClientAuthenticate(conn, this.trust, nowMs)
      return
    }
    // TLS 1.2 has no CertificateVerify: the server signed its key exchange, and
    // `authenticate(true)` checks that. It takes RSA PKCS#1 v1.5, which
    // `tlsClientAuthenticate`, holding to TLS 1.3's schemes, refuses.
    const alert: i32 = tlsClientChain(
      conn.tls.peerCertificates(),
      conn.tls.config.serverName,
      nowMs,
      this.trust
    )
    if (alert === 0) {
      conn.authenticate(true)
    } else {
      conn.reject(alert)
    }
  }

  /**
   * Authenticates the server once the handshake asks for it, then writes the
   * connection's output until the socket would block or it is all sent, and
   * answers the `interest`.
   */
  private flush(): i32 {
    if (this.socket < 0) {
      return TLS_RECORD_DONE
    }
    if (this.connecting) {
      return TLS_RECORD_WANT_WRITE
    }
    if ((this.conn.interest() & TLS_RECORD_AUTH) !== 0) {
      this.judge(wallClockNanos() / TLS_TCP_NANOS_PER_MS)
    }
    const conn: TlsRecordClient = this.conn
    while (true) {
      const start: i32 = conn.outputStart
      const end: i32 = conn.outputEnd
      if (end <= start) {
        break
      }
      const out: u8[] = conn.output
      if (start < 0 || end > toI32(out.length)) {
        conn.abort() // never taken: the record layer keeps its output window inside `output`
        break
      }
      const n: i32 = netWrite(this.socket, out, start, end - start)
      if (n <= 0) {
        if (n !== TLS_RECORD_AGAIN) {
          conn.abort()
        }
        break
      }
      conn.consume(n)
    }
    return conn.interest()
  }

  /**
   * Application data from the server into `buf[off .. off + len)`: the count,
   * 0 at the end of its stream, -11 when nothing is waiting, -104 once the
   * connection has failed, as `TlsRecordClient.read` says, and -32 once
   * `close` has run. What reading makes room for is answered and sent here;
   * re-arm with `interest()`.
   *
   * @param buf The program's buffer the plaintext is copied into.
   * @param off Where in `buf` the first byte goes.
   * @param len The most bytes to take.
   * @returns The bytes copied, or 0, -11, -104 or -32 as above.
   */
  read(buf: u8[], off: i32, len: i32): i32 {
    if (this.socket < 0) {
      return this.ended()
    }
    const n: i32 = this.conn.read(buf, off, len)
    this.flush()
    return n
  }

  /** What a call on a client that is done answers: -104 when it failed, else -32. */
  private ended(): i32 {
    return this.conn.state === TLS_RECORD_STATE_FAILED ? TLS_RECORD_RESET : TLS_RECORD_PIPE
  }

  /**
   * Application data from the server, waiting for it up to `timeoutMs`
   * milliseconds in a loop of the client's own, for a program with no loop:
   * the count, 0 at the end of the server's stream, `TLS_TCP_TIMED_OUT` when
   * nothing came in time (the connection stays usable), -104 once it has
   * failed, -32 once it is done otherwise, or the loop's failure. It drives
   * the handshake too, so it may follow `new TlsTcpClient` directly.
   *
   * @param buf The program's buffer the plaintext is copied into.
   * @param off Where in `buf` the first byte goes.
   * @param len The most bytes to take.
   * @param timeoutMs How long to wait, in milliseconds on the monotonic clock, from the call.
   * @returns The bytes copied, or 0, `TLS_TCP_TIMED_OUT`, -104, -32 or the loop's failure as above.
   */
  readWait(buf: u8[], off: i32, len: i32, timeoutMs: i32): i32 {
    const end: i64 = tlsTcpDeadline(timeoutMs)
    let n: i32 = this.read(buf, off, len)
    if (n !== TLS_RECORD_AGAIN) {
      return n
    }
    const loop: i32 = this.ownLoop()
    if (loop < 0) {
      return loop
    }
    while (n === TLS_RECORD_AGAIN) {
      const turned: i32 = this.turn(loop, end, false)
      if (turned === TLS_RECORD_DONE) {
        n = this.read(buf, off, len)
        if (n === TLS_RECORD_AGAIN) {
          n = this.ended()
        }
        break
      }
      if (turned < 0) {
        n = turned
        break
      }
      n = this.read(buf, off, len)
    }
    netClose(loop)
    return n
  }

  /**
   * Writes all of `data[off .. off + len)` and waits up to `timeoutMs`
   * milliseconds, in a loop of the client's own, until the socket has taken
   * every byte of it: `len`, or — some of it perhaps sent — `TLS_TCP_TIMED_OUT`,
   * -32 when the client had closed or failed before the call, -104 when the
   * connection fails during it, -22 for a window outside `data`, or the
   * loop's failure. It drives the handshake too, so it may follow
   * `new TlsTcpClient` directly. A timed-out call does not say how much was
   * sent, and the same bytes written again would reach the server twice:
   * once the handshake is done, a timeout leaves the stream unusable, and
   * the client is for `close`.
   *
   * @param data The program's plaintext; it is sealed into the connection's own buffer, not kept.
   * @param off Where in `data` the bytes to send start.
   * @param len How many bytes, from `off`, to send.
   * @param timeoutMs How long to wait for all of it, in milliseconds on the monotonic clock, from the call.
   * @returns `len` once the socket has taken every byte, or one of the negative failures above.
   */
  writeAll(data: u8[], off: i32, len: i32, timeoutMs: i32): i32 {
    const end: i64 = tlsTcpDeadline(timeoutMs)
    let done: i32 = 0
    let loop: i32 = -1
    let result: i32 = 0
    while (true) {
      // `data` holds more and nothing the server sends has to come first, so
      // the turn waits for the socket to take it.
      let more: boolean = false
      if (len > 0 && done >= 0 && done < len) {
        // `done` runs from 0 up to `len`, so the rest is exact; an
        // `off + done` past `i32` is -1, a window `write` refuses with -22.
        const rest: i32 = len - done
        const from: i64 = toI64(off) + toI64(done)
        const n: i32 = this.write(data, from > toI64(2147483647) ? toI32(-1) : toI32(from), rest)
        if (n >= 0) {
          // `write` takes at most `rest`; counted down from `len`.
          const left: i32 = rest >= 0 ? rest - n : 0
          done = left > 0 ? len - left : len
          more = n > 0 && left > 0
        } else if (n === TLS_RECORD_AGAIN) {
          // No room when `write` sealed, and its own flush then sent
          // everything: only the next write is left to do. It cannot answer
          // AGAIN from here twice in a row: on an open connection with an
          // empty buffer it first seals whatever the client still owes (its
          // Finished, a KeyUpdate), all of which fits, and then a record of
          // `data` or fails. Before the handshake is done the server does
          // have to speak first.
          more = this.open() && !this.sending()
        } else {
          result = n
          break
        }
      }
      if (done >= len && !this.sending()) {
        break
      }
      if (loop < 0) {
        loop = this.ownLoop()
        if (loop < 0) {
          result = loop
          break
        }
      }
      const turned: i32 = this.turn(loop, end, more)
      if (turned === TLS_RECORD_DONE) {
        result = this.ended()
        break
      }
      if (turned < 0) {
        result = turned
        break
      }
    }
    if (loop >= 0) {
      netClose(loop)
    }
    return result < 0 ? result : done
  }

  /**
   * Whether sealed bytes are still waiting for the socket.
   *
   * @returns True while the connection's output holds bytes the socket has not taken yet.
   */
  sending(): boolean {
    return this.conn.outputEnd > this.conn.outputStart
  }

  /**
   * A readiness loop of the client's own holding its socket, for the waiting calls, or the loop's failure.
   *
   * @internal Read by the free functions of this module.
   */
  ownLoop(): i32 {
    const loop: i32 = pollCreate()
    if (loop >= 0) {
      pollAdd(loop, this.socket, this.interest() & TLS_TCP_POLL_EVENTS, TLS_TCP_TOKEN)
    }
    return loop
  }

  /**
   * One turn of `loop` (from `ownLoop`): waits until the socket is ready, or
   * until `end` on the monotonic clock, and handles what came. Answers 0,
   * `TLS_RECORD_DONE` once the connection wants nothing more,
   * `TLS_TCP_TIMED_OUT`, or the loop's failure. With `more` the caller has
   * bytes still to write, so it waits until the socket takes some even when
   * everything sealed so far is sent.
   *
   * @internal Read by the free functions of this module.
   */
  turn(loop: i32, end: i64, more: boolean): i32 {
    const wants: i32 = this.interest()
    if ((wants & TLS_RECORD_DONE) !== 0) {
      return TLS_RECORD_DONE
    }
    const now: i64 = monotonicNanos()
    if (now >= end) {
      return TLS_TCP_TIMED_OUT
    }
    pollModify(
      loop,
      this.socket,
      (more ? wants | TLS_RECORD_WANT_WRITE : wants) & TLS_TCP_POLL_EVENTS,
      TLS_TCP_TOKEN
    )
    const ready: i32[] = new Array<i32>(2)
    // The wait rounded up to whole milliseconds, taken unsigned: `end` is
    // past `now`, so the gap is exact, and dividing first cannot overflow.
    // The divisor is the literal of `TLS_TCP_NANOS_PER_MS`, which the
    // divide proof needs to see.
    const wait: u64 = toU64(end) - toU64(now)
    const ms: u64 = wait / toU64(1000000) + (wait % toU64(1000000) !== toU64(0) ? toU64(1) : toU64(0))
    const count: i32 = pollWait(loop, ready, toI32(ms))
    if (count < 0) {
      return count
    }
    // `ready` is the two entries made above; the length is checked again
    // because `pollWait` wrote it.
    if (count > 0 && toI32(ready.length) > 1) {
      if ((ready[1] & TLS_TCP_READ_EVENTS) !== 0) {
        this.readable()
      } else {
        this.writable()
      }
    }
    return 0
  }

  /**
   * Application data for the server, `data[off .. off + len)`: seals as much
   * as fits and sends what the socket takes, and answers how much was taken,
   * -11 when nothing fits yet or the handshake is under way, -32 once the
   * client has closed, as `TlsRecordClient.write` says.
   *
   * @param data The program's plaintext; it is sealed into the connection's own buffer, not kept.
   * @param off Where in `data` the bytes to send start.
   * @param len How many bytes, from `off`, to send.
   * @returns The bytes taken, fewer than `len` when the rest does not fit yet, or a negative failure as
   *   `TlsRecordClient.write` says.
   */
  write(data: u8[], off: i32, len: i32): i32 {
    const n: i32 = this.conn.write(data, off, len)
    this.flush()
    return n
  }

  /**
   * Sends a KeyUpdate, asking the server for one too when `requestPeer`; answers as
   * `TlsRecordClient.keyUpdate`.
   *
   * @param requestPeer True to ask the server to update its sending keys as well (§4.6.3).
   * @returns 0 once the KeyUpdate is sealed, or a negative failure as `TlsRecordClient.keyUpdate` says.
   */
  keyUpdate(requestPeer: boolean): i32 {
    const r: i32 = this.conn.keyUpdate(requestPeer)
    this.flush()
    return r
  }

  /**
   * Closes the client's side (§6.1): a `close_notify` after whatever is
   * already written, sent as the socket takes it. The client does not wait
   * for the server's own `close_notify`: data already read off the socket
   * still reads, and once the `close_notify` is sent the interest says
   * `TLS_RECORD_DONE` and `readWait` answers -32; call `close` then.
   * Answers the interest.
   *
   * @returns The interest after sending what the socket takes; `TLS_RECORD_DONE` once nothing is left.
   */
  shutdown(): i32 {
    this.conn.close()
    return this.flush()
  }

  /**
   * Ends the connection at once: a `close_notify` unless it already failed
   * or closed, one attempt to send what is left, every key wiped and the
   * socket closed, which also takes it out of every loop.
   */
  close(): void {
    if (this.socket < 0) {
      this.conn.wipe()
      return
    }
    if (!this.connecting) {
      this.conn.close()
      this.flush()
    }
    netClose(this.socket)
    this.socket = -1
    this.conn.wipe()
  }
}

/** 2^62 - 1, where a deadline stops: centuries past any clock reading. */
const TLS_TCP_CLOCK_MAX: i64 = 1073741824 * 4294967296 - 1

/**
 * The monotonic clock `timeoutMs` milliseconds from now. The clock counts up
 * from boot, far below 2^62, and an `i32` of milliseconds is below 2^52
 * nanoseconds, so the sum is exact; it is taken below `TLS_TCP_CLOCK_MAX`,
 * which it would stop at. A negative timeout is a deadline already passed: now.
 */
const tlsTcpDeadline = (timeoutMs: i32): i64 => {
  const now: i64 = monotonicNanos()
  const span: i64 = toI64(timeoutMs) * TLS_TCP_NANOS_PER_MS
  if (now < 0 || span < 0) {
    return now
  }
  const room: i64 = TLS_TCP_CLOCK_MAX - now
  if (room < 0) {
    return TLS_TCP_CLOCK_MAX
  }
  const left: i64 = room - span
  return left > 0 ? TLS_TCP_CLOCK_MAX - left : TLS_TCP_CLOCK_MAX
}

/**
 * Opens a TLS 1.3 connection to the server at `addr` (`nish:net`'s 18-byte
 * form) for `serverName`, offering `alpn`, authenticated against the system's
 * roots, and waits in a loop of its own until the handshake is done and the
 * client's last flight sent, or it fails, or `timeoutMs` milliseconds pass,
 * reading the roots included. Answers the client either way: `open()` says
 * whether it opened; otherwise `failure()` says why — the TCP failure, the
 * alert, `TLS_TCP_TIMED_OUT` or `TLS_TCP_NO_ENTROPY`, the client closed.
 *
 * Nothing is looked up: to reach a name, resolve it first with `nish/net/dns`'s
 * `resolveHost`; the name the certificate must carry is always `serverName`,
 * never one taken from `addr`. The open client's socket is in no loop: the
 * program adds it to its own, or uses `writeAll` and `readWait`. The roots are
 * read on every call; a program that connects often reads them once with
 * `tlsClientSystemTrust` and passes them to `tlsConnectWith`.
 *
 * @param addr The server's address and port in `nish:net`'s 18-byte form.
 * @param serverName The name the server's certificate must carry, sent as `server_name` unless it is an
 *   IP literal.
 * @param alpn The ALPN protocols to offer, most preferred first, each 1 to 255 bytes; empty offers none.
 * @param timeoutMs How long the whole connect may take, in milliseconds on the monotonic clock.
 * @returns The client, open or failed; the caller owns it and calls `close` when done with it.
 */
export const tlsConnect = (addr: u8[], serverName: string, alpn: string[], timeoutMs: i32): TlsTcpClient => {
  const end: i64 = tlsTcpDeadline(timeoutMs)
  return tlsConnectBy(addr, new TlsClientConfig(serverName, alpn), tlsClientSystemTrust(), end)
}

/**
 * `tlsConnect` under a `config` and `trust` of the caller's.
 *
 * @param addr The server's address and port in `nish:net`'s 18-byte form.
 * @param config The server name, ALPN protocols and the rest of the ClientHello; `allowTls12` is off unless it sets it.
 * @param trust The roots the server's chain is checked against, such as one `tlsClientSystemTrust` read.
 * @param timeoutMs How long the whole connect may take, in milliseconds on the monotonic clock.
 * @returns The client, open or failed; the caller owns it and calls `close` when done with it.
 */
export const tlsConnectWith = (
  addr: u8[],
  config: TlsClientConfig,
  trust: TlsClientTrust,
  timeoutMs: i32
): TlsTcpClient => tlsConnectBy(addr, config, trust, tlsTcpDeadline(timeoutMs))

/** `tlsConnectWith`, waiting until `end` on the monotonic clock. */
const tlsConnectBy = (addr: u8[], config: TlsClientConfig, trust: TlsClientTrust, end: i64): TlsTcpClient => {
  const client: TlsTcpClient = new TlsTcpClient(addr, config, trust)
  if (client.fd() < 0) {
    return client
  }
  const loop: i32 = client.ownLoop()
  if (loop < 0) {
    client.connectError = loop
    client.close()
    return client
  }
  // The connection opens on the server's Finished, with the client's own
  // perhaps still queued: it is sent before the client is handed back.
  while (!client.open() || client.sending()) {
    const turned: i32 = client.turn(loop, end, false)
    if (turned === TLS_RECORD_DONE) {
      break
    }
    // A refusal whose alert could not be flushed in time is still the
    // refusal: the timeout is the reason only while the handshake lives.
    if (turned < 0) {
      if (client.conn.state !== TLS_RECORD_STATE_FAILED) {
        client.connectError = turned
      }
      break
    }
  }
  netClose(loop)
  if (!client.open() || client.connectError !== 0) {
    client.close()
  }
  return client
}
