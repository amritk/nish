// The TLS 1.3 side of httparena_entry's client: a `TlsRecordClient` over a
// connected, non-blocking socket, offering `http/1.1` as validate.sh's
// `curl --http1.1` and `openssl s_client -alpn http/1.1` do, or `h2` as its
// `curl --http2` and h2load do. It accepts the server only when the chain it
// sends is exactly the RSA-2048 certificate the test handed the entry, signed
// for with `rsa_pss_rsae_sha256` under that certificate's key, and keeps what
// it saw for the driver to check.
import { netRead, netWrite, pollWait } from "nish:net";
import { RSA_HASH_SHA256, RsaPublicKey, rsaParsePublicKey, rsaVerifyPss } from "nish/crypto/rsa";
import { RSA_PSS_SHA256_SALT_SIZE } from "nish/crypto/rsa-sign";
import { TLS_SIGNATURE_RSA_PSS_RSAE_SHA256 } from "nish/net/tls/codec";
import { TLS_CLIENT_STATE_CONNECTED, TlsClient, TlsClientConfig } from "nish/net/tls/client";
import { TLS_RECORD_AUTH, TlsRecordClient } from "nish/net/tls/record-client";
import { TLS_RECORD_DONE, TLS_RECORD_WANT_READ } from "nish/net/tls/record-server";
import { sameBytes } from "../crypto_x509/hex";
import { ZERO } from "../net_tls_record_common/bytes";
import { rsaCertificate, rsaPublicKey } from "../net_tls_rsa_server/fixtures";

/** What `netRead` and `netWrite` answer when the socket is not ready. */
const WOULD_BLOCK: i32 = -11;

/** 32 bytes for a client random or a private scalar; not secret here, only a test's. */
const bytes32 = (seed: i32): u8[] => {
  const out: u8[] = new Array<u8>(32);
  for (let k: i32 = 0; k < 32; k++) {
    out[k] = toU8((seed * 31 + k * 7 + 1) & 255);
  }
  return out;
};

/** The 64-byte ML-KEM seed a `TlsClient` takes, derived from `seed` as `bytes32` is. */
const bytes64 = (seed: i32): u8[] => {
  const out: u8[] = new Array<u8>(64);
  for (let k: i32 = 0; k < 64; k++) {
    out[k] = toU8((seed * 31 + k * 7 + 1) & 255);
  }
  return out;
};

/** A TLS 1.3 client on socket `fd`, offering `alpn`, whose readiness `loop` reports; every wait is five seconds at most. */
export class TlsPipe {
  fd: i32;
  loop: i32;
  conn: TlsRecordClient;
  buf: u8[];
  ready: i32[];
  /** Plaintext the server sent and the caller has not yet taken. */
  plain: u8[];
  ended: boolean = false;
  /** The server sent one certificate, the RSA-2048 one the entry was given. */
  leafIsRsa: boolean = false;
  /** The signature verified under the certificate's key. */
  signed: boolean = false;

  constructor(fd: i32, loop: i32, seed: i32, alpn: string) {
    this.fd = fd;
    this.loop = loop;
    this.buf = new Array<u8>(16384);
    this.ready = new Array<i32>(2);
    this.plain = [];
    const config = new TlsClientConfig("localhost", [alpn]);
    this.conn = new TlsRecordClient(new TlsClient(config, bytes32(seed), bytes32(seed + 1), bytes32(seed + 2), bytes64(seed + 3)));
  }

  /** The negotiated cipher suite, 0 before the ServerHello. */
  suite(): i32 {
    return this.conn.tls.suite;
  }

  /** The ALPN protocol the server chose, empty for none. */
  alpn(): string {
    return this.conn.tls.alpn();
  }

  /** Whether the handshake is done and the server authenticated. */
  open(): boolean {
    return this.conn.tls.state === TLS_CLIENT_STATE_CONNECTED;
  }

  /** Sends what the connection has sealed, as much as the socket takes now. */
  private flush(): void {
    while (!this.ended && this.conn.outputEnd > this.conn.outputStart) {
      const w: i32 = netWrite(this.fd, this.conn.output, this.conn.outputStart, this.conn.outputEnd - this.conn.outputStart);
      if (w > 0) {
        this.conn.consume(w);
      } else {
        if (w !== WOULD_BLOCK) {
          this.ended = true;
        }
        return;
      }
    }
  }

  /** Checks the server's chain and CertificateVerify and gives the verdict. */
  private judge(): void {
    const tls: TlsClient = this.conn.tls;
    const chain: u8[][] = tls.peerCertificates();
    this.leafIsRsa = toI32(chain.length) === 1 && sameBytes(chain[0], rsaCertificate());
    const scheme: i32 = tls.verifyScheme();
    const key: RsaPublicKey | null = rsaParsePublicKey(rsaPublicKey());
    this.signed =
      key !== null &&
      scheme === TLS_SIGNATURE_RSA_PSS_RSAE_SHA256 &&
      rsaVerifyPss(key, RSA_HASH_SHA256, RSA_PSS_SHA256_SALT_SIZE, tls.verifyContent(), tls.verifySignature());
    this.conn.authenticate(this.leafIsRsa && this.signed);
  }

  /** Moves the plaintext the connection holds into `plain`. */
  private drain(): void {
    let n: i32 = this.conn.read(this.buf, ZERO, toI32(this.buf.length));
    while (n > 0) {
      for (let k: i32 = 0; k < n; k++) {
        this.plain.push(this.buf[k]);
      }
      n = this.conn.read(this.buf, ZERO, toI32(this.buf.length));
    }
  }

  /**
   * One turn: sends what is sealed, judges the server when it is due, takes
   * the plaintext, and reads the socket, waiting up to `ms` for it when the
   * connection wants to read; false once the connection is over or the wait
   * ran out.
   */
  step(ms: i32): boolean {
    this.flush();
    if ((this.conn.interest() & TLS_RECORD_AUTH) !== 0) {
      this.judge();
      this.flush();
    }
    this.drain();
    const interest: i32 = this.conn.interest();
    if (this.ended || (interest & TLS_RECORD_DONE) !== 0) {
      this.ended = true;
      return false;
    }
    const room: i32 = this.conn.space();
    if ((interest & TLS_RECORD_WANT_READ) === 0 || room <= 0) {
      return true;
    }
    if (pollWait(this.loop, this.ready, ms) <= 0) {
      return ms === 0;
    }
    const n: i32 = netRead(this.fd, this.buf, ZERO, room < toI32(this.buf.length) ? room : toI32(this.buf.length));
    if (n > 0) {
      this.conn.receive(this.buf, ZERO, n);
    } else if (n !== WOULD_BLOCK) {
      this.conn.end();
    }
    this.flush();
    return true;
  }

  /** Runs the handshake, in 1000 turns at most; whether the connection opened. */
  handshake(): boolean {
    for (let turn: i32 = 0; turn < 1000 && !this.open() && this.step(5000); turn++) {}
    return this.open();
  }

  /** Seals and sends every byte of `data`, reading as it goes, so a server echoing back never blocks it. */
  send(data: u8[]): boolean {
    let done: i32 = 0;
    for (let turn: i32 = 0; turn < 100000 && done < toI32(data.length) && !this.ended; turn++) {
      const w: i32 = this.conn.write(data, done, toI32(data.length) - done);
      if (w > 0) {
        done = done + w;
      } else if (w !== WOULD_BLOCK) {
        this.ended = true;
      }
      this.step(ZERO);
    }
    this.flush();
    return done === toI32(data.length);
  }

  /** Waits up to five seconds for more plaintext; false on a timeout or an end. */
  fill(): boolean {
    const had: i32 = toI32(this.plain.length);
    for (let turn: i32 = 0; turn < 1000; turn++) {
      if (toI32(this.plain.length) > had) {
        return true;
      }
      if (!this.step(5000)) {
        return toI32(this.plain.length) > had;
      }
    }
    return toI32(this.plain.length) > had;
  }
}
