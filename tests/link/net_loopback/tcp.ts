// The TCP half of the loopback suite: one `pollWait` loop that holds a Nish
// server on one carrier — `nish/net/tls-tcp`, `nish/net/http1-server`'s TLS
// or plain pool, or `nish/net/http2-tls` — and the Nish clients that talk to
// it: raw sockets, or `nish/net/tls-tcp`'s own client driven in the loop. The
// kernel carries every byte: a client writes to its socket, the loop wakes
// the server's descriptor, and what the server sends is read off the client's
// socket when the loop wakes it.
//
// The server side is a program as the relay would write one: accept into a
// slot, re-arm each descriptor with the interest the carrier answers, sign
// when the handshake asks, answer the connection's events, close the slot
// when it is done. Its answers (`apps.ts`) allocate nothing per request or
// per byte, so the whole of a server wake, carrier and program together, is
// what the loop's `meter` measures. Every wait is bounded: five seconds without a wake
// is a failure, never a hang.
import { Secret, wipe } from "nish:secret";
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
  pollRemove,
  pollWait,
  tcpConnect,
  tcpListen,
} from "nish:net";
import { TLS_RECORD_DATA, TLS_RECORD_DONE, TLS_RECORD_SIGN } from "nish/net/tls/record-server";
import { TlsClientConfig } from "nish/net/tls/client";
import { TlsClientTrust } from "nish/net/tls/verify";
import { X509Certificate, x509ParseCertificate } from "nish/crypto/x509";
import { TLS_TCP_POOL_FULL, TlsTcpClient, TlsTcpServer } from "nish/net/tls-tcp";
import { H1_ALPN, H1_DONE, H1_ERROR, H1_NEED_MORE, Http1Config, Http1Connection, Http1Server, Http1TlsServer } from "nish/net/http1-server";
import { H2_ALPN, Http2TlsServer } from "nish/net/http2-tls";
import { H2_ERROR, H2_NEED_MORE, Http2Config } from "nish/net/http2";
import { leafPrivate, serverEphemeral, tcpConfig } from "../net_tls_common/server";
import { ZERO } from "../net_tls_record_common/bytes";
import { CLIENTS, LISTENER, Peer } from "../net_tls_record_tcp/harness";
import { chainConfig, goodLeaf, loopbackRoot } from "../net_tls_client_tcp/chain";
import { LbMeter, lbBegin, lbEnd, lbLeafKey } from "./common";
import { EchoSlots, H1App, H2App } from "./apps";

const WOULD_BLOCK: i32 = -11;

/** Which carrier the loop's server runs. */
export const CARRIER_TLS: i32 = 0;
export const CARRIER_H1: i32 = 1;
export const CARRIER_H2: i32 = 2;
export const CARRIER_H1_PLAIN: i32 = 3;

/** The token of the loop's `TlsTcpClient`, below `CLIENTS` so that it is not taken for a raw client. */
const TLS_CLIENT: i32 = 1500;

/** The slots every pool here has: one connection under test, and room for the next while the last closes. */
const POOL: i32 = 2;

/** The caps of the HTTP/1.1 server: buffers far smaller than any body the suite sends. */
export const h1Config = (): Http1Config => {
  const config = new Http1Config();
  config.maxTarget = 256;
  config.maxHeaderBytes = 1024;
  config.maxHeaders = 32;
  config.maxBody = 4194304;
  config.chunkSize = 4096;
  config.outputSize = 8192;
  config.maxMessage = 262144;
  config.idleTimeout = 5000;
  return config;
};

/** The loop, the server of one carrier, its clients, and what happened. */
export class TcpLoop {
  carrier: i32 = 0;
  loop: i32 = -1;
  listener: i32 = -1;
  port: i32 = 0;
  /** The carrier's pool: only the one `carrier` names is used; the others are made with one slot and never accept. */
  tls: TlsTcpServer;
  h1: Http1TlsServer;
  h2: Http2TlsServer;
  plain: Http1Server;
  echo: EchoSlots;
  h1App: H1App;
  h2App: H2App;
  ready: i32[];
  peers: Peer[];
  buf: u8[];
  keyBuffer: u8[];
  randomBuffer: u8[];
  /** The server's ephemeral key every accept is handed, copied into `keyBuffer`, which accept wipes. */
  serverKey: u8[];
  /** The P-256 leaf key, as the program holds it. */
  leafKey: u8[];
  /** The `TlsTcpClient` `connectTls` made, what it has read, and whether its stream has ended and it is done. */
  client: TlsTcpClient | null = null;
  clientGot: u8[];
  clientEnded: boolean = false;
  clientDone: boolean = false;
  /** The first thing that went wrong, or empty. */
  failure: string = "";
  accepted: i32 = 0;
  closed: i32 = 0;
  /** While set, what every server wake — the accept, the carrier's calls and the program's answers — keeps in the arena. */
  meter: LbMeter | null = null;

  constructor(carrier: i32) {
    this.carrier = carrier;
    this.ready = new Array<i32>(32);
    this.peers = [];
    this.clientGot = [];
    this.buf = new Array<u8>(65536);
    this.keyBuffer = new Array<u8>(64);
    this.randomBuffer = new Array<u8>(32);
    this.serverKey = serverEphemeral();
    this.leafKey = leafPrivate();
    this.loop = pollCreate();
    this.listener = tcpListen("127.0.0.1", ZERO, toI32(16));
    this.port = netLocalPort(this.listener);
    const unused: i32 = -1;
    this.tls = new TlsTcpServer(tcpConfig([]), carrier === CARRIER_TLS ? this.listener : unused, carrier === CARRIER_TLS ? POOL : toI32(1));
    // The HTTP/1.1 pool sends a chain under `loopbackRoot`, so that `nish/net/tls-tcp`'s client can authenticate it.
    this.h1 = new Http1TlsServer(chainConfig([goodLeaf()], [H1_ALPN]), h1Config(), carrier === CARRIER_H1 ? this.listener : unused, carrier === CARRIER_H1 ? POOL : toI32(1));
    this.h2 = new Http2TlsServer(tcpConfig([H2_ALPN]), new Http2Config(), carrier === CARRIER_H2 ? this.listener : unused, carrier === CARRIER_H2 ? POOL : toI32(1));
    this.plain = new Http1Server(h1Config(), carrier === CARRIER_H1_PLAIN ? this.listener : unused, carrier === CARRIER_H1_PLAIN ? POOL : toI32(1));
    this.echo = new EchoSlots(POOL);
    this.h1App = new H1App(POOL);
    this.h2App = new H2App(carrier === CARRIER_H2 ? toI32(8) : ZERO);
    pollAdd(this.loop, this.listener, toI32(1), LISTENER);
  }

  /** Notes the first failure only. */
  fail(what: string): void {
    if (this.failure === "") {
      this.failure = what;
    }
  }

  /** A new client, connected through the loop; its index, or -1. */
  connect(): i32 {
    const addr: u8[] = new Array<u8>(18);
    netAddress(addr, "127.0.0.1", this.port);
    const index: i32 = toI32(this.peers.length);
    const peer = new Peer(CLIENTS + index);
    peer.fd = tcpConnect(addr);
    this.peers.push(peer);
    if (peer.fd < 0) {
      this.fail(`tcpConnect ${peer.fd}`);
      return -1;
    }
    pollAdd(this.loop, peer.fd, toI32(2), peer.token);
    let connected: boolean = false;
    for (let rounds: i32 = 0; rounds < 100 && !connected && this.failure === ""; rounds++) {
      connected = this.step(peer.token);
    }
    const result: i32 = connectResult(peer.fd);
    if (!connected || result !== 0) {
      this.fail(`connect: ${result}`);
      return -1;
    }
    pollModify(this.loop, peer.fd, toI32(1), peer.token);
    return index;
  }

  /** One wait of the loop; true when `token` was among those ready. Five seconds with nothing is a failure. */
  step(token: i32): boolean {
    const n: i32 = pollWait(this.loop, this.ready, toI32(5000));
    if (n <= 0) {
      this.fail("timed out: a wake was lost");
      return false;
    }
    let seen: boolean = false;
    for (let i: i32 = 0; i < n; i++) {
      const who: i32 = this.ready[2 * i];
      const events: i32 = this.ready[2 * i + 1];
      seen = seen || who === token;
      if (who === LISTENER) {
        this.acceptAll();
      } else if (who === TLS_CLIENT) {
        this.driveClient(events);
      } else if (who >= CLIENTS) {
        this.readPeer(who - CLIENTS);
      } else {
        this.serve(who, events);
      }
    }
    return seen;
  }

  /** Everything waiting on a client's socket into its `got`. */
  readPeer(index: i32): void {
    const peer: Peer = this.peers[index];
    if (peer.ended || peer.fd < 0) {
      return;
    }
    while (true) {
      const n: i32 = netRead(peer.fd, this.buf, ZERO, toI32(this.buf.length));
      if (n <= 0) {
        if (n !== WOULD_BLOCK) {
          peer.ended = true;
          peer.failure = n;
          pollRemove(this.loop, peer.fd);
        }
        return;
      }
      for (let k: i32 = 0; k < n; k++) {
        peer.got.push(this.buf[k]);
      }
    }
  }

  /**
   * A `TlsTcpClient` for "localhost" offering http/1.1, authenticating the
   * server against `loopbackRoot`, run in the loop until it has opened; false
   * when it did not.
   */
  connectTls(): boolean {
    const addr: u8[] = new Array<u8>(18);
    netAddress(addr, "127.0.0.1", this.port);
    const roots: X509Certificate[] = [];
    const root: X509Certificate | null = x509ParseCertificate(loopbackRoot());
    if (root !== null) {
      roots.push(root);
    }
    const trust = new TlsClientTrust(roots);
    const c = new TlsTcpClient(addr, new TlsClientConfig("localhost", [H1_ALPN]), trust);
    this.client = c;
    this.clientGot = [];
    this.clientEnded = false;
    this.clientDone = c.fd() < 0;
    if (this.clientDone) {
      this.fail(`TlsTcpClient: ${c.failure()}`);
      return false;
    }
    pollAdd(this.loop, c.fd(), c.interest() & 3, TLS_CLIENT);
    for (let rounds: i32 = 0; rounds < 100 && !c.open() && !this.clientDone && this.failure === ""; rounds++) {
      this.step(TLS_CLIENT);
    }
    if (!c.open()) {
      this.fail(`TlsTcpClient did not open: ${c.failure()}`);
      return false;
    }
    return true;
  }

  /** The client's socket is ready: drives it, reads what it opened into `clientGot`, and re-arms it. */
  driveClient(events: i32): void {
    const c: TlsTcpClient | null = this.client;
    if (c === null || this.clientDone) {
      return;
    }
    let wants: i32 = (events & 5) !== 0 ? c.readable() : c.writable();
    while ((wants & TLS_RECORD_DATA) !== 0) {
      const n: i32 = c.read(this.buf, ZERO, toI32(this.buf.length));
      if (n === 0) {
        // The server's close_notify: the client answers with its own.
        this.clientEnded = true;
        wants = c.shutdown();
        break;
      }
      if (n < 0) {
        wants = c.interest();
        break;
      }
      for (let k: i32 = 0; k < n; k++) {
        this.clientGot.push(this.buf[k]);
      }
      wants = c.interest();
    }
    this.rearmClient(c, wants);
  }

  /** Re-arms the client with `wants`, or, once it wants nothing more, takes it out of the loop. */
  rearmClient(c: TlsTcpClient, wants: i32): void {
    if ((wants & TLS_RECORD_DONE) !== 0) {
      this.clientDone = true;
      pollRemove(this.loop, c.fd());
      return;
    }
    pollModify(this.loop, c.fd(), wants & 3, TLS_CLIENT);
  }

  /** Writes every byte of `bytes` from the `TlsTcpClient`, running the loop while it cannot take them. */
  clientSend(bytes: u8[]): void {
    const c: TlsTcpClient | null = this.client;
    if (c === null) {
      this.fail("clientSend: no client");
      return;
    }
    const len: i32 = toI32(bytes.length);
    let sent: i32 = 0;
    for (let rounds: i32 = 0; sent < len && rounds < 100000 && this.failure === ""; rounds++) {
      const w: i32 = c.write(bytes, sent, len - sent);
      if (w > 0) {
        sent = sent + w;
      } else if (w !== WOULD_BLOCK) {
        this.fail(`TlsTcpClient write ${w}`);
        return;
      }
      this.rearmClient(c, c.interest());
      if (sent < len) {
        this.step(toI32(-1));
      }
    }
  }

  /** Runs the loop until the `TlsTcpClient` has read at least `n` bytes, or its stream has ended; false short of them. */
  awaitClientBytes(n: i32): boolean {
    while (toI32(this.clientGot.length) < n && !this.clientEnded && !this.clientDone) {
      this.step(toI32(-1));
      if (this.failure !== "") {
        return false;
      }
    }
    return toI32(this.clientGot.length) >= n;
  }

  /** Takes everything the `TlsTcpClient` has read. */
  takeClient(): u8[] {
    const got: u8[] = this.clientGot;
    this.clientGot = [];
    return got;
  }

  /** Runs the loop until the `TlsTcpClient` is done, then closes it; false on a timeout. */
  awaitClientDone(): boolean {
    while (!this.clientDone) {
      this.step(toI32(-1));
      if (this.failure !== "") {
        return false;
      }
    }
    const c: TlsTcpClient | null = this.client;
    if (c !== null) {
      c.close();
    }
    return true;
  }

  /** Accepts every waiting connection into the carrier's pool, with the test randomness. */
  acceptAll(): void {
    while (true) {
      for (let k: i32 = 0; k < 64; k++) {
        this.keyBuffer[k] = this.serverKey[k];
      }
      for (let k: i32 = 0; k < 32; k++) {
        this.randomBuffer[k] = toU8(0x40 + this.accepted);
      }
      lbBegin(this.meter);
      let slot: i32 = -1;
      if (this.carrier === CARRIER_TLS) {
        slot = this.tls.accept(this.randomBuffer, this.keyBuffer);
      } else if (this.carrier === CARRIER_H1) {
        slot = this.h1.accept(this.randomBuffer, this.keyBuffer);
      } else if (this.carrier === CARRIER_H1_PLAIN) {
        slot = this.plain.accept();
      } else {
        slot = this.h2.accept(this.randomBuffer, this.keyBuffer);
      }
      if (slot >= 0) {
        lbEnd(this.meter);
        this.accepted = this.accepted + 1;
        this.echo.reset(slot);
        this.h1App.reset(slot);
        this.h2App.table.forget(slot);
        pollAdd(this.loop, this.fd(slot), toI32(1), slot);
      } else if (slot !== TLS_TCP_POOL_FULL) {
        // A connection the full pool shed is closed by accept; any other answer means none is waiting.
        return;
      }
    }
  }

  /** The descriptor of `slot` in the carrier's pool. */
  fd(slot: i32): i32 {
    if (this.carrier === CARRIER_TLS) {
      return this.tls.fd(slot);
    }
    if (this.carrier === CARRIER_H1_PLAIN) {
      return this.plain.fd(slot);
    }
    return this.carrier === CARRIER_H1 ? this.h1.fd(slot) : this.h2.fd(slot);
  }

  /** A connection's descriptor is ready: the carrier's own wake. */
  serve(slot: i32, events: i32): void {
    lbBegin(this.meter);
    let wants: i32 = 0;
    let holds: boolean = false;
    let done: boolean = false;
    if (this.carrier === CARRIER_TLS) {
      wants = this.serveTls(slot, events);
      holds = this.tls.holds(slot);
      done = (wants & TLS_RECORD_DONE) !== 0;
    } else if (this.carrier === CARRIER_H1) {
      wants = this.serveH1(slot, events);
      holds = this.h1.holds(slot);
      done = (wants & H1_DONE) !== 0;
    } else if (this.carrier === CARRIER_H1_PLAIN) {
      wants = this.servePlain(slot, events);
      holds = this.plain.holds(slot);
      done = (wants & H1_DONE) !== 0;
    } else {
      wants = this.serveH2(slot, events);
      holds = this.h2.holds(slot);
      done = (wants & TLS_RECORD_DONE) !== 0;
    }
    lbEnd(this.meter);
    if (!holds) {
      return;
    }
    if (done) {
      this.closeSlot(slot);
      return;
    }
    pollModify(this.loop, this.fd(slot), wants & 3, slot);
  }

  /** Closes `slot` once its connection is done, as the program does. */
  closeSlot(slot: i32): void {
    if (this.carrier === CARRIER_TLS) {
      this.tls.close(slot);
    } else if (this.carrier === CARRIER_H1) {
      this.h1.close(slot);
    } else if (this.carrier === CARRIER_H1_PLAIN) {
      this.plain.close(slot);
    } else {
      this.h2.close(slot);
    }
    this.closed = this.closed + 1;
  }

  /** TLS over TCP: an echo of everything the client sends, held when the carrier cannot take it yet. */
  serveTls(slot: i32, events: i32): i32 {
    let wants: i32 = (events & 5) !== 0 ? this.tls.readable(slot) : this.tls.writable(slot);
    if ((wants & TLS_RECORD_SIGN) !== 0) {
      const key: Secret<u8[]> = lbLeafKey(this.leafKey);
      wants = this.tls.signP256(slot, key);
      wipe(key);
    }
    if (this.tls.holds(slot) && (wants & TLS_RECORD_DONE) === 0) {
      wants = this.echo.pump(this.tls, slot);
    }
    return wants;
  }

  /** HTTP/1.1 and WebSocket over TLS: the carrier's events, answered by `H1App`. */
  serveH1(slot: i32, events: i32): i32 {
    const wants: i32 = (events & 5) !== 0 ? this.h1.readable(slot) : this.h1.writable(slot);
    if ((wants & TLS_RECORD_SIGN) !== 0) {
      const key: Secret<u8[]> = lbLeafKey(this.leafKey);
      this.h1.signP256(slot, key);
      wipe(key);
    }
    const conn: Http1Connection = this.h1.connection(slot);
    let event: i32 = this.h1.next(slot);
    while (event !== H1_NEED_MORE) {
      this.h1App.handle(conn, event, slot);
      if (event === H1_ERROR) {
        break;
      }
      event = this.h1.next(slot);
    }
    return this.h1.flush(slot);
  }

  /** HTTP/1.1 and WebSocket over plain TCP: the carrier's events, answered by `H1App`. */
  servePlain(slot: i32, events: i32): i32 {
    const wants: i32 = (events & 5) !== 0 ? this.plain.readable(slot) : this.plain.writable(slot);
    if ((wants & H1_DONE) !== 0) {
      return wants;
    }
    const conn: Http1Connection = this.plain.connection(slot);
    let event: i32 = this.plain.next(slot);
    while (event !== H1_NEED_MORE) {
      this.h1App.handle(conn, event, slot);
      if (event === H1_ERROR) {
        break;
      }
      event = this.plain.next(slot);
    }
    return this.plain.flush(slot);
  }

  /** HTTP/2 over TLS: the carrier's events, answered by `H2App`. */
  serveH2(slot: i32, events: i32): i32 {
    const wants: i32 = (events & 5) !== 0 ? this.h2.readable(slot) : this.h2.writable(slot);
    if ((wants & TLS_RECORD_SIGN) !== 0) {
      const key: Secret<u8[]> = lbLeafKey(this.leafKey);
      this.h2.signP256(slot, key);
      wipe(key);
    }
    let event: i32 = this.h2.next(slot);
    while (event !== H2_NEED_MORE && event !== H2_ERROR) {
      this.h2App.handle(this.h2.connection(slot), event, slot);
      event = this.h2.next(slot);
    }
    // A window may have opened, or the output drained, without an event that says so.
    this.h2App.resume(this.h2.connection(slot), slot);
    return this.h2.flush(slot);
  }

  /** Sends `bytes[from .. to)` from client `index`, running the loop while its socket is full. */
  sendRange(index: i32, bytes: u8[], from: i32, to: i32): void {
    const peer: Peer = this.peers[index];
    let sent: i32 = from;
    for (let rounds: i32 = 0; sent < to && rounds < 100000 && this.failure === ""; rounds++) {
      const w: i32 = netWrite(peer.fd, bytes, sent, to - sent);
      if (w > 0) {
        sent = sent + w;
      } else if (w !== WOULD_BLOCK) {
        this.fail(`client write ${w}`);
        return;
      } else {
        this.step(toI32(-1));
      }
    }
  }

  /** Sends every byte of `bytes` from client `index`. */
  send(index: i32, bytes: u8[]): void {
    this.sendRange(index, bytes, ZERO, toI32(bytes.length));
  }

  /** Runs the loop until client `index` holds at least `n` bytes, or its stream has ended; false on a timeout. */
  awaitBytes(index: i32, n: i32): boolean {
    const peer: Peer = this.peers[index];
    while (toI32(peer.got.length) < n && !peer.ended) {
      this.step(toI32(-1));
      if (this.failure !== "") {
        return false;
      }
    }
    return toI32(peer.got.length) >= n;
  }

  /** The next whole TLS record client `index` receives, header and all; empty on a timeout or the end of its stream. */
  nextRecord(index: i32): u8[] {
    const none: u8[] = [];
    if (!this.awaitBytes(index, toI32(5))) {
      return none;
    }
    const got: u8[] = this.peers[index].got;
    const length: i32 = (toI32(got[3]) << 8) | toI32(got[4]);
    if (!this.awaitBytes(index, 5 + length)) {
      return none;
    }
    return this.peers[index].take(5 + length);
  }

  /** Runs the loop until client `index`'s stream ends; false on a timeout. */
  awaitEnd(index: i32): boolean {
    const peer: Peer = this.peers[index];
    while (!peer.ended) {
      this.step(toI32(-1));
      if (this.failure !== "") {
        return false;
      }
    }
    return true;
  }

  /** Runs the loop until the server has closed `count` connections in all. */
  awaitClosed(count: i32): boolean {
    while (this.closed < count) {
      this.step(toI32(-1));
      if (this.failure !== "") {
        return false;
      }
    }
    return true;
  }

  /** How many slots of the carrier's pool hold a connection. */
  busy(): i32 {
    if (this.carrier === CARRIER_TLS) {
      return this.tls.busy();
    }
    if (this.carrier === CARRIER_H1_PLAIN) {
      return this.plain.busy();
    }
    return this.carrier === CARRIER_H1 ? this.h1.busy() : this.h2.busy();
  }

  /** Closes client `index`'s socket, as a client does once it has read the server's end of the stream. */
  hangUp(index: i32): void {
    const peer: Peer = this.peers[index];
    if (peer.fd >= 0) {
      netClose(peer.fd);
      peer.fd = -1;
      peer.ended = true;
    }
  }

  /** Closes every socket the loop made. */
  shutdown(): void {
    for (const peer of this.peers) {
      if (peer.fd >= 0) {
        netClose(peer.fd);
        peer.fd = -1;
      }
    }
    const c: TlsTcpClient | null = this.client;
    if (c !== null) {
      c.close();
    }
    for (let slot: i32 = 0; slot < POOL; slot++) {
      this.tls.close(slot);
      this.h1.close(slot);
      this.h2.close(slot);
      this.plain.close(slot);
    }
    netClose(this.listener);
    netClose(this.loop);
  }
}
