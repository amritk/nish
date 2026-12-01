// The HTTP/3 side of httparena_entry's client: one GET over QUIC to the
// entry's 8443/UDP, which runs in another process. It is net_tls_rsa_server's
// `RsaQuicClient` with the server's turn replaced by a wait on the client's
// own socket, so the handshake keys and packets come from `net_quic_conn`'s
// client, the Certificate the server sent must be exactly the RSA-2048
// certificate the driver handed the entry, and its CertificateVerify is
// checked under that certificate's key.
import { netAddress, netClose, pollAdd, pollCreate, pollWait, udpBind, udpRecvFrom, udpSendTo } from "nish:net";
import { QUIC_FRAME_STREAM, QuicFrame, quicParseFrame, quicPushStream } from "nish/net/quic-frame";
import {
  H3_FRAME_DATA,
  H3_FRAME_HEADERS,
  H3_STREAM_CONTROL,
  H3_STREAM_QPACK_DECODER,
  H3_STREAM_QPACK_ENCODER,
  Http3FrameHeader,
  h3ReadFrameHeader,
} from "nish/net/http3-frame";
import { QPACK_OK, QpackDecoder, QpackEncoder } from "nish/net/qpack";
import { TLS_AES_128_GCM_SHA256 } from "nish/net/tls/schedule";
import { n32, n64 } from "../net_quic_frame/typed";
import { ClientView, clientFinish } from "../net_tls_common/client";
import {
  CLIENT_SCID,
  QcClient,
  qcCrypto,
  qcFinishedPacket,
  qcHello,
  qcInitial,
  qcPushAppAck,
  qcReadFlight,
  qcReceive,
  qcShort,
} from "../net_quic_conn/client";
import {
  CLIENT_CONTROL,
  CLIENT_DECODER,
  CLIENT_ENCODER,
  H3Limits,
  h3Cat,
  h3ClientParams,
  h3ClientSettings,
  h3Frame,
  h3Section,
  h3Varint,
} from "../net_http3/peer";
import { Received, h3Answer } from "../net_tls_rsa_server/h3";
import { rsaCertificate, rsaPublicKey } from "../net_tls_rsa_server/fixtures";
import { ZERO, range } from "../net_tls_record_common/bytes";
import { fromHex, sameBytes } from "../crypto_x509/hex";

/** The most waits one exchange takes, at up to 5 ms each: five seconds. */
const WAITS: i32 = 1000;

/** A 24-bit big-endian length at `at` of `m`. */
const u24 = (m: u8[], at: i32): i32 => (toI32(m[at]) << 16) | (toI32(m[at + 1]) << 8) | toI32(m[at + 2]);

/**
 * Whether the Certificate handshake message `m` (RFC 8446 §4.4.2, header
 * included) carries exactly one entry, byte-equal to `leaf`: an empty request
 * context, a list holding that one certificate and its extensions, and
 * nothing after it.
 */
export const onlyCertificate = (m: u8[], leaf: u8[]): boolean => {
  const n: i32 = toI32(m.length);
  if (n < 13 || toI32(m[0]) !== 11 || u24(m, 1) !== n - 4 || toI32(m[4]) !== 0 || u24(m, 5) !== n - 8) {
    return false;
  }
  const length: i32 = u24(m, 8);
  if (11 + length + 2 > n) {
    return false;
  }
  const extensions: i32 = (toI32(m[11 + length]) << 8) | toI32(m[12 + length]);
  return 13 + length + extensions === n && sameBytes(range(m, toI32(11), 11 + length), leaf);
};

/** One HTTP/3 response as `ArenaQuicClient.ask` read it: its fields, lower-case, and its body. */
export class ArenaH3Answer {
  names: string[];
  values: string[];
  body: u8[];

  constructor() {
    this.names = [];
    this.values = [];
    this.body = [];
  }

  /** The value of the field `name` (lower-case), or `""` when the response has none. */
  field(name: string): string {
    for (let k: i32 = 0; k < toI32(this.names.length); k++) {
      if (this.names[k] === name) {
        return this.values[k];
      }
    }
    return "";
  }
}

/** `n` bytes of `b` from `at` as text, one character a byte. */
const textAt = (b: u8[], at: i32, n: i32): string => {
  let out: string = "";
  for (let k: i32 = at; k < at + n; k++) {
    out = out + String.fromCharCode(toI32(b[k]));
  }
  return out;
};

/** The frames stream `r` carried, read as a response: every HEADERS frame's fields and every DATA frame's bytes. */
const h3Response = (r: Received): ArenaH3Answer => {
  const out = new ArenaH3Answer();
  const header = new Http3FrameHeader();
  const dec = new QpackDecoder(n32(4096));
  let at: i32 = 0;
  const n: i32 = toI32(r.data.length);
  while (at < n) {
    const size: i32 = h3ReadFrameHeader(header, r.data, at, n - at);
    const length: i32 = toI32(header.length);
    if (size === 0 || at + size + length > n) {
      break;
    }
    const start: i32 = at + size;
    if (header.type === H3_FRAME_HEADERS && dec.decode(r.data, start, length) === QPACK_OK) {
      for (let k: i32 = 0; k < dec.count; k++) {
        out.names.push(textAt(dec.bytes, dec.nameStart[k], dec.nameLength[k]));
        out.values.push(textAt(dec.bytes, dec.valueStart[k], dec.valueLength[k]));
      }
    } else if (header.type === H3_FRAME_DATA) {
      for (let k: i32 = start; k < start + length; k++) {
        out.body.push(r.data[k]);
      }
    }
    at = start + length;
  }
  return out;
};

/** One QUIC client of the entry's HTTP/3 port, on its own UDP socket. */
export class ArenaQuicClient {
  c: QcClient;
  frame: QuicFrame;
  received: Received[];
  sendIds: i64[];
  sendOffsets: i64[];
  to: u8[];
  rx: u8[];
  from: u8[];
  meta: i32[];
  ready: i32[];
  fd: i32 = -1;
  loop: i32 = -1;
  seen: i32 = 0;
  /** The handshake as the client read it, verified under the RSA-2048 key. */
  view: ClientView;
  /** Whether the server's Certificate held exactly the RSA-2048 certificate, once `connect` has read it. */
  leafIsRsa: boolean = false;
  /** Whether the control and QPACK streams are open, which the first request does. */
  opened: boolean = false;

  constructor(port: i32) {
    this.c = new QcClient(TLS_AES_128_GCM_SHA256, fromHex(CLIENT_SCID));
    this.frame = new QuicFrame();
    this.received = [];
    this.sendIds = [];
    this.sendOffsets = [];
    this.fd = udpBind("127.0.0.1", n32(0), n32(0));
    this.loop = pollCreate();
    pollAdd(this.loop, this.fd, n32(1), ZERO);
    this.to = new Array<u8>(18);
    netAddress(this.to, "127.0.0.1", port);
    this.rx = new Array<u8>(65536);
    this.from = new Array<u8>(18);
    this.meta = [n32(0), n32(0)];
    this.ready = new Array<i32>(2);
    this.view = new ClientView();
  }

  /**
   * The handshake, offering `h3`, then the server's flight checked: its
   * Certificate must hold exactly the RSA-2048 certificate, and its
   * CertificateVerify must verify under that key. `qcReadFlight` derives the
   * keys whatever its own P-256 check answers, so its verdict is not read:
   * `view` holds the one under the RSA key.
   */
  connect(): boolean {
    const hello: u8[] = qcHello([TLS_AES_128_GCM_SHA256], "h3", h3ClientParams(new H3Limits()));
    this.c.before = hello;
    const from: i32 = toI32(this.c.datagrams.length);
    this.transmit(qcInitial(this.c, qcCrypto(n64(0), hello), n32(1200)));
    this.waitUntil(n64(-1));
    qcReadFlight(this.c, from, n32(0));
    this.view = clientFinish(this.c.hashLength, this.c.before, this.c.cryptoInitial, this.c.cryptoHandshake, rsaPublicKey());
    this.leafIsRsa = toI32(this.view.messages.length) === 4 && onlyCertificate(this.view.messages[1], rsaCertificate());
    if (!this.leafIsRsa || !this.view.signatureVerifies || !this.view.serverFinishedVerifies) {
      return false;
    }
    this.transmit(qcFinishedPacket(this.c));
    this.waitUntil(n64(-1));
    return true;
  }

  /** Closes the client's UDP socket and its poll loop. */
  close(): void {
    netClose(this.fd);
    netClose(this.loop);
  }

  /**
   * Opens the client's control and QPACK streams and sends a GET of `path`
   * on stream 0, ended; the response as `h3Answer` gives it, or empty when it
   * did not end within five seconds.
   */
  get(path: string): string {
    return this.request(n64(0), path, "") ? h3Answer(this.stream(n64(0))) : "";
  }

  /**
   * A GET of `path` on request stream `id` (0, 4, 8, ...), with an
   * `accept-encoding` of `accept` when it is not empty: the response, or an
   * empty one (no fields) when it did not end within five seconds.
   */
  ask(id: i64, path: string, accept: string): ArenaH3Answer {
    return this.request(id, path, accept) ? h3Response(this.stream(id)) : new ArenaH3Answer();
  }

  /**
   * Opens the control and QPACK streams on the first call, sends a GET of
   * `path` on stream `id`, ended, with an `accept-encoding` of `accept` when
   * it is not empty, and answers whether the response ended within five seconds.
   */
  request(id: i64, path: string, accept: string): boolean {
    if (!this.opened) {
      this.send(CLIENT_CONTROL, h3Cat([h3Varint(H3_STREAM_CONTROL), h3ClientSettings(n64(-1))]), false);
      this.send(CLIENT_ENCODER, h3Varint(H3_STREAM_QPACK_ENCODER), false);
      this.send(CLIENT_DECODER, h3Varint(H3_STREAM_QPACK_DECODER), false);
      this.opened = true;
    }
    const names: string[] = [":method", ":scheme", ":authority", ":path"];
    const values: string[] = ["GET", "https", "localhost", path];
    if (accept !== "") {
      names.push("accept-encoding");
      values.push(accept);
    }
    this.send(id, h3Frame(H3_FRAME_HEADERS, h3Section(new QpackEncoder(), names, values)), true);
    return this.waitUntil(id);
  }

  /** Sends `datagram` from the client's socket. */
  transmit(datagram: u8[]): void {
    udpSendTo(this.fd, datagram, n32(0), toI32(datagram.length), this.to, n32(0), n32(0));
  }

  /** `bytes` on stream `id`, with its FIN when `fin`, in one 1-RTT packet that acknowledges what was read. */
  send(id: i64, bytes: u8[], fin: boolean): void {
    let offset: i64 = n64(0);
    let found: boolean = false;
    for (let k: i32 = 0; k < toI32(this.sendIds.length); k++) {
      if (this.sendIds[k] === id) {
        offset = this.sendOffsets[k];
        this.sendOffsets[k] = offset + toI64(toI32(bytes.length));
        found = true;
      }
    }
    if (!found) {
      this.sendIds.push(id);
      this.sendOffsets.push(toI64(toI32(bytes.length)));
    }
    const frames: u8[] = [];
    if (this.c.largestApp >= 0) {
      qcPushAppAck(frames, this.c);
    }
    quicPushStream(frames, id, offset, bytes, n32(0), toI32(bytes.length), fin);
    this.transmit(qcShort(this.c, frames));
  }

  /** What stream `id` has carried. */
  stream(id: i64): Received {
    for (const r of this.received) {
      if (r.id === id) {
        return r;
      }
    }
    const fresh = new Received(id);
    this.received.push(fresh);
    return fresh;
  }

  /** Files the STREAM frames of every packet opened since the last call. */
  absorb(): void {
    while (this.seen < toI32(this.c.appPayloads.length)) {
      const payload: u8[] = this.c.appPayloads[this.seen];
      this.seen = this.seen + 1;
      let at: i32 = 0;
      while (at < toI32(payload.length)) {
        const f: QuicFrame = this.frame;
        if (quicParseFrame(f, payload, at, toI32(payload.length)) !== n64(0) || f.end <= at) {
          break;
        }
        if (f.type === QUIC_FRAME_STREAM) {
          const r: Received = this.stream(f.streamId);
          const have: i64 = toI64(toI32(r.data.length));
          if (f.offset <= have) {
            for (let k: i32 = toI32(have - f.offset); k < f.dataLength; k++) {
              r.data.push(payload[f.dataStart + k]);
            }
            r.fin = r.fin || (f.fin && f.offset + toI64(f.dataLength) <= toI64(toI32(r.data.length)));
          }
        }
        at = f.end;
      }
    }
  }

  /**
   * Waits on the socket and reads what the server sends until stream `id`
   * has ended (with `id` -1, until twenty 5 ms waits in a row bring nothing
   * after something came); answers whether it got there.
   */
  waitUntil(id: i64): boolean {
    let quiet: i32 = 0;
    let heard: boolean = false;
    for (let wait: i32 = 0; wait < WAITS; wait++) {
      pollWait(this.loop, this.ready, n32(5));
      let read: i32 = 0;
      let n: i32 = udpRecvFrom(this.fd, this.rx, n32(0), n32(65536), this.from, this.meta);
      while (n >= 0) {
        const d: u8[] = range(this.rx, ZERO, n);
        this.c.datagrams.push(d);
        qcReceive(this.c, d);
        read++;
        n = udpRecvFrom(this.fd, this.rx, n32(0), n32(65536), this.from, this.meta);
      }
      this.absorb();
      if (id >= 0 && this.stream(id).fin) {
        return true;
      }
      heard = heard || read > 0;
      quiet = read === 0 ? quiet + 1 : 0;
      if (id < 0 && heard && quiet >= 20) {
        return true;
      }
    }
    return false;
  }
}
