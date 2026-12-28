// One opted-in `nish/net/tls/record-client` against `Server12`, with each
// step of the handshake a call of its own, so a test can leave one out, do it
// twice or change what it sends.
import { TlsClient, TlsClientConfig } from "nish/net/tls/client";
import { TLS_RECORD_AUTH, TlsRecordClient } from "nish/net/tls/record-client";
import { TLS_RECORD_STATE_OPEN } from "nish/net/tls/record-server";
import { bytesFrom } from "../net_tls_common/client";
import { ZERO, range } from "../net_tls_record_common/bytes";
import { Server12, changeCipherSpec } from "./server";

/** `n` bytes: `start`, `start + 1`, ... */
export const counted = (start: i32, n: i32): u8[] => {
  const out: u8[] = [];
  for (let k: i32 = 0; k < n; k++) {
    out.push(toU8((start + k) & 255));
  }
  return out;
};

export const newClient = (config: TlsClientConfig): TlsClient =>
  new TlsClient(config, counted(1, 32), counted(0x40, 32), counted(0x60, 32), counted(0x80, 64));

/** A configuration for `localhost` that allows TLS 1.2. */
export const optedIn = (): TlsClientConfig => {
  const none: string[] = [];
  const config: TlsClientConfig = new TlsClientConfig("localhost", none);
  config.allowTls12 = true;
  return config;
};

export class Session {
  client: TlsRecordClient;
  server: Server12;
  /** The ClientHello, whole. */
  hello: u8[];

  constructor(config: TlsClientConfig, server: Server12) {
    this.client = new TlsRecordClient(newClient(config));
    this.server = server;
    this.hello = [];
    this.hello = bytesFrom(this.take(), 5);
  }

  /** Everything the client has to send. */
  take(): u8[] {
    const out: u8[] = range(this.client.output, this.client.outputStart, this.client.outputEnd);
    this.client.consume(toI32(out.length));
    return out;
  }

  /** Hands the client `data`, however many calls that takes, and answers its alert so far (0 for none). */
  feed(data: u8[]): i32 {
    let at: i32 = 0;
    for (let round: i32 = 0; round < 100000 && at < toI32(data.length); round++) {
      const n: i32 = this.client.receive(data, at, toI32(data.length) - at);
      if (n <= 0) {
        break;
      }
      at = at + n;
    }
    return this.client.alert;
  }

  asksVerdict(): boolean {
    return (this.client.interest() & TLS_RECORD_AUTH) !== 0;
  }

  /** The server's flight, one record a message. */
  flight(): i32 {
    return this.feed(this.server.send(this.server.flight(this.hello)));
  }

  /** The verdict, and the client's second flight handed to the server. */
  accept(): i32 {
    this.client.authenticate(true);
    if (this.client.alert === 0) {
      this.server.finish(this.take());
    }
    return this.client.alert;
  }

  /** Up to the point where the server owes its ChangeCipherSpec and Finished. */
  untilFinished(): i32 {
    this.flight();
    return this.client.alert === 0 ? this.accept() : this.client.alert;
  }

  /** The whole handshake: 0 when the connection opened, its alert when it was refused, -1 for neither. */
  run(): i32 {
    if (this.untilFinished() === 0) {
      this.feed(changeCipherSpec());
      this.feed(this.server.finished());
    }
    return this.client.alert !== 0 ? this.client.alert : this.client.state === TLS_RECORD_STATE_OPEN ? 0 : -1;
  }

  /** Every application byte the client holds. */
  read(): u8[] {
    const out: u8[] = [];
    const buf: u8[] = new Array<u8>(256);
    let n: i32 = this.client.read(buf, ZERO, toI32(buf.length));
    while (n > 0) {
      for (let k: i32 = 0; k < n && k < toI32(buf.length); k++) {
        out.push(buf[k]);
      }
      n = this.client.read(buf, ZERO, toI32(buf.length));
    }
    return out;
  }

  wipe(): void {
    this.client.wipe();
    this.server.read.clear();
    this.server.write.clear();
  }
}
