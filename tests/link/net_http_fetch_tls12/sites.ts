// Loopback sites that speak TLS 1.2 and nothing later, over `net_tls12_client`'s
// sans-IO server: each has a certificate, or a defect in its handshake, of its
// own. One poll loop holds them all while a child of the program connects.
import { monotonicNanos, kill, waitPid } from "nish:process";
import { netClose, netLocalPort, netRead, netWrite, pollAdd, pollCreate, pollRemove, pollWait, tcpAccept, tcpListen } from "nish:net";
import { expiredLeaf, goodLeaf, strangerLeaf, wrongHostLeaf } from "../net_http_fetch_tls/certs";
import { asciiBytes } from "../net_http_fetch_tls/servers";
import { TLS_SIGNATURE_RSA_PKCS1_SHA256 } from "nish/net/tls/codec";
import { TLS12_ECDHE_RSA_AES_128_GCM_SHA256 } from "nish/net/tls/prf12";
import { bytesFrom, cat, vec24 } from "../net_tls_common/client";
import { serverRandom } from "../net_tls_common/server";
import { range } from "../net_tls_record_common/bytes";
import { CERTIFICATE, RECORD_ALERT, RECORD_CCS, RECORD_DATA, RECORD_HANDSHAKE, Server12, changeCipherSpec, message } from "../net_tls12_client/server";
import { rsaLeaf } from "./certs";

export const SITE_GOOD: i32 = 0;
export const SITE_EXPIRED: i32 = 1;
export const SITE_WRONG_HOST: i32 = 2;
export const SITE_STRANGER: i32 = 3;
/** Its ServerKeyExchange's signature has a bit flipped. */
export const SITE_BAD_SIGNATURE: i32 = 4;
/** Its random ends in the mark of a server that has TLS 1.3 and was asked for 1.2. */
export const SITE_DOWNGRADED: i32 = 5;
/** Its key is RSA and signs with PKCS#1 v1.5, which a TLS 1.3 CertificateVerify may not. */
export const SITE_RSA_PKCS1: i32 = 6;
export const SITES: i32 = 7;

/** A connection's token is this and its index in `Sites12.open`. */
const CONNECTION_TOKEN: i32 = 100;

const certificateOf = (site: i32): u8[] => {
  if (site === SITE_EXPIRED) {
    return expiredLeaf();
  }
  if (site === SITE_WRONG_HOST) {
    return wrongHostLeaf();
  }
  if (site === SITE_RSA_PKCS1) {
    return rsaLeaf();
  }
  return site === SITE_STRANGER ? strangerLeaf() : goodLeaf();
};

/** `random` ending in RFC 8446's mark for a server that negotiated TLS 1.2. */
const downgraded = (random: u8[]): u8[] => cat([range(random, 0, 24), asciiBytes("DOWNGRD"), [toU8(1)]]);

/** One connection: its server, what of the client's bytes is not a whole flight yet, and how far it has come. */
class Connection {
  fd: i32;
  site: i32;
  id: i32;
  server: Server12;
  pending: u8[] = [];
  flight: u8[] = [];
  /** 0 before the ClientHello, 1 before the client's Finished, 2 when it is open. */
  phase: i32 = 0;
  request: string = "";
  /** Whether the client's ChangeCipherSpec has come. */
  changed: boolean = false;

  constructor(fd: i32, site: i32, id: i32) {
    this.fd = fd;
    this.site = site;
    this.id = id;
    this.server = new Server12();
    this.server.spoilsSignature = site === SITE_BAD_SIGNATURE;
    if (site === SITE_RSA_PKCS1) {
      this.server.rsaLeaf = true;
      this.server.scheme = TLS_SIGNATURE_RSA_PKCS1_SHA256;
      this.server.suite = TLS12_ECDHE_RSA_AES_128_GCM_SHA256;
    }
    if (site === SITE_DOWNGRADED) {
      this.server.random = downgraded(serverRandom());
    }
  }

  send(bytes: u8[]): void {
    let at: i32 = 0;
    while (at < toI32(bytes.length)) {
      const n: i32 = netWrite(this.fd, bytes, at, toI32(bytes.length) - at);
      if (n <= 0) {
        return;
      }
      at += n;
    }
  }

  /** Answers one whole record; false when the connection is over. */
  answer(whole: u8[]): boolean {
    const type: i32 = toI32(whole[0]);
    if (type === RECORD_ALERT) {
      return false;
    }
    if (this.phase === 0) {
      const messages: u8[][] = this.server.flight(bytesFrom(whole, 5));
      messages[1] = message(CERTIFICATE, vec24(vec24(certificateOf(this.site))));
      this.send(this.server.send(messages));
      this.phase = 1;
      return true;
    }
    if (this.phase === 1) {
      const last: boolean = type === RECORD_HANDSHAKE && this.changed;
      this.changed = this.changed || type === RECORD_CCS;
      this.flight = cat([this.flight, whole]);
      if (last) {
        this.server.finish(this.flight);
        this.send(cat([changeCipherSpec(), this.server.finished()]));
        this.phase = 2;
      }
      return this.server.problem === "";
    }
    const text: u8[] = this.server.openRecord(whole);
    this.request = this.request + String.fromBytes(text, 0, toI32(text.length));
    if (this.request.indexOf("\r\n\r\n") >= 0) {
      const line: string = this.request.substring(0, this.request.indexOf("\r\n"));
      const head: string = `HTTP/1.1 200 OK\r\nX-Conn: ${this.id}\r\nContent-Length: ${line.length}\r\n\r\n`;
      this.request = "";
      this.send(this.server.seal(RECORD_DATA, asciiBytes(head + line)));
    }
    return this.server.problem === "";
  }

  /** Reads what has arrived; false when the connection is over. */
  readable(): boolean {
    const buf: u8[] = new Array<u8>(16384);
    const n: i32 = netRead(this.fd, buf, 0, toI32(buf.length));
    if (n <= 0) {
      return n === -11;
    }
    this.pending = cat([this.pending, range(buf, 0, n)]);
    while (toI32(this.pending.length) >= 5) {
      const end: i32 = 5 + (toI32(this.pending[3]) << 8) + toI32(this.pending[4]);
      if (toI32(this.pending.length) < end) {
        return true;
      }
      const whole: u8[] = range(this.pending, 0, end);
      this.pending = bytesFrom(this.pending, end);
      if (!this.answer(whole)) {
        if (this.server.problem !== "") {
          console.log(`FAIL  site ${this.site}: ${this.server.problem}`);
        }
        return false;
      }
    }
    return true;
  }
}

export class Sites12 {
  loop: i32;
  listeners: i32[] = [];
  open: Connection[] = [];

  constructor() {
    this.loop = pollCreate();
    for (let i: i32 = 0; i < SITES; i++) {
      const listener: i32 = tcpListen("127.0.0.1", 0, 8);
      this.listeners.push(listener);
      pollAdd(this.loop, listener, 1, i);
    }
  }

  ports(): string[] {
    return this.listeners.map((listener) => `${netLocalPort(listener)}`);
  }

  accept(site: i32): void {
    const peer: u8[] = new Array<u8>(18);
    const fd: i32 = tcpAccept(this.listeners[site], peer);
    if (fd >= 0) {
      this.open.push(new Connection(fd, site, toI32(this.open.length) + 1));
      pollAdd(this.loop, fd, 1, CONNECTION_TOKEN + toI32(this.open.length) - 1);
    }
  }

  /** Serves until the child `pid` exits, and answers its exit code. */
  serve(pid: i32): i32 {
    const ready: i32[] = new Array<i32>(64);
    const until: i64 = monotonicNanos() + toI64(60000) * toI64(1000000);
    while (monotonicNanos() < until) {
      const status: i32[] = waitPid(pid, 1);
      if (status[0] === pid) {
        return status[1];
      }
      const count: i32 = pollWait(this.loop, ready, 20);
      for (let i: i32 = 0; i < count; i++) {
        const token: i32 = ready[i * 2];
        if (token < CONNECTION_TOKEN) {
          this.accept(token);
          continue;
        }
        const one: Connection = this.open[token - CONNECTION_TOKEN];
        if (one.fd >= 0 && !one.readable()) {
          pollRemove(this.loop, one.fd);
          netClose(one.fd);
          one.fd = -1;
        }
      }
    }
    kill(pid, 9);
    waitPid(pid, 0);
    console.log("FAIL  the client ran past 60 s");
    return 99;
  }
}
