// The two drivers of the `nish/net/http2-client` tests. `Scripted` puts a
// client connection in front of a server whose frames the test writes one at a
// time, with the `Wire` and the `FrameLog` of `tests/link/net_http2/peer.ts`,
// and renders the events the program sees and the frames the client sends as
// text. `Pair` joins the client to a real `nish/net/http2` server connection,
// both in memory, and carries the bytes between them.
import { H2_NEED_MORE, Http2Config, Http2Connection } from "nish/net/http2";
import {
  H2_CLIENT_DATA,
  H2_CLIENT_ERROR,
  H2_CLIENT_GOAWAY,
  H2_CLIENT_NEED_MORE,
  H2_CLIENT_RESET,
  H2_CLIENT_RESPONSE,
  H2_CLIENT_TRAILERS,
  H2_CLIENT_WINDOW,
  Http2ClientConfig,
  Http2ClientConnection,
} from "nish/net/http2-client";
import { H2_FLAG_END_HEADERS } from "nish/net/http2-frame";
import { HPACK_INDEX_INCREMENTAL } from "nish/net/hpack";
import { FrameLog, Wire, ZERO, getOf, namesOf, textAt, valuesOf } from "../net_http2/peer";

/** The length of the client's connection preface, which comes before its first frame. */
export const PREFACE_LENGTH: i32 = 24;

/** The event a client connection just answered, as text. */
export const renderEvent = (c: Http2ClientConnection, event: i32): string => {
  const end: string = c.endStream ? " end" : "";
  switch (event) {
    case H2_CLIENT_RESPONSE:
      return `response ${c.stream} ${c.status}${end}`;
    case H2_CLIENT_DATA:
      return `data ${c.stream} ${c.dataLength > 20 ? `(${c.dataLength})` : `"${textAt(c.data, c.dataStart, c.dataLength)}"`}${end}`;
    case H2_CLIENT_TRAILERS:
      return `trailers ${c.stream} ${c.fields.names.length}`;
    case H2_CLIENT_RESET:
      return `reset ${c.stream} ${c.errorCode} ${c.resetByPeer ? "peer" : "rule"}${c.notProcessed ? " unprocessed" : ""}`;
    case H2_CLIENT_WINDOW:
      return `window ${c.stream}`;
    case H2_CLIENT_GOAWAY:
      return `goaway ${c.lastStreamId} ${c.errorCode}`;
    default:
      return `error ${c.errorCode}`;
  }
};

/** A client connection and the scripted server behind it. */
export class Scripted {
  conn: Http2ClientConnection;
  /** What the server is about to say. */
  wire: Wire;
  /** What the client sent. */
  log: FrameLog;
  /** The client's connection preface, taken off the front of what it sent. */
  preface: u8[];
  events: string[];
  /** Whether the server reads what the client sends after each step. */
  reading: boolean = true;
  /** Whether H2_CLIENT_ERROR has been logged. */
  failed: boolean = false;

  constructor(config: Http2ClientConfig) {
    this.conn = new Http2ClientConnection(config);
    this.wire = new Wire();
    this.log = new FrameLog();
    this.preface = [];
    this.events = [];
  }

  /** Runs `next` until it needs more, logging each event; the final error is logged the first time only. */
  run(): void {
    let event: i32 = this.conn.next();
    while (event !== H2_CLIENT_NEED_MORE) {
      const error: boolean = event === H2_CLIENT_ERROR;
      if (!error || !this.failed) {
        this.events.push(renderEvent(this.conn, event));
      }
      if (error) {
        this.failed = true;
        return;
      }
      event = this.conn.next();
    }
  }

  /** Hands the client everything `wire` holds, `step` bytes at most at a time, running it as it goes. */
  sendBy(step: i32): void {
    const bytes: u8[] = this.wire.take();
    let at: i32 = 0;
    let stalled: i32 = 0;
    while (at < toI32(bytes.length) && stalled < 4) {
      const left: i32 = toI32(bytes.length) - at;
      const n: i32 = this.conn.feed(bytes, at, left < step ? left : step);
      at = at + n;
      this.run();
      if (this.reading) {
        this.drain();
      }
      stalled = n === 0 ? stalled + 1 : 0;
    }
    this.run();
    if (this.reading) {
      this.drain();
    }
  }

  /** Hands the client everything `wire` holds. */
  send(): void {
    this.sendBy(toI32(1048576));
  }

  /** Takes everything the client has to send, and renders each whole frame after the preface. */
  drain(): void {
    const c: Http2ClientConnection = this.conn;
    let from: i32 = c.outputStart;
    while (toI32(this.preface.length) < PREFACE_LENGTH && from < c.outputEnd && from < toI32(c.output.length)) {
      this.preface.push(c.output[from]);
      from = from + 1;
    }
    this.log.push(c.output, from, c.outputEnd - from);
    c.consume(c.outputEnd - c.outputStart);
  }

  /** The events since the last call, joined. */
  takeEvents(): string {
    const text: string = this.events.join("; ");
    this.events = [];
    return text;
  }

  /** The frames the client sent since the last call, joined. */
  takeFrames(): string {
    this.drain();
    return this.log.take();
  }

  /** Sends what the server holds and answers `events | frames`. */
  outcome(): string {
    this.send();
    const events: string = this.takeEvents();
    return `${events} | ${this.takeFrames()}`;
  }

  /** Both prefaces and both acknowledgements: a connection ready for requests. */
  open(): void {
    const ids: i32[] = [];
    const values: i64[] = [];
    this.conn.start();
    this.wire.settings(ids, values);
    this.wire.settingsAck();
    this.send();
    this.takeEvents();
    this.takeFrames();
  }

  /** Sends a request of these name and value pairs, and answers its stream. */
  request(pairs: string[], endStream: boolean): i32 {
    return this.conn.request(namesOf(pairs), valuesOf(pairs), endStream);
  }

  /** Puts a header block on the wire whose fields all enter the compression table, or name what is there. */
  indexed(stream: i32, pairs: string[], flags: i32): void {
    const names: u8[][] = namesOf(pairs);
    const values: u8[][] = valuesOf(pairs);
    const block: u8[] = [];
    for (let k: i32 = 0; k < toI32(names.length) && k < toI32(values.length); k++) {
      this.wire.enc.encodeField(block, names[k], values[k], HPACK_INDEX_INCREMENTAL, false);
    }
    this.wire.headersPart(stream, block, ZERO, toI32(block.length), flags | H2_FLAG_END_HEADERS);
  }

  /** The value of the field `name` of the last head or trailers, "" when there is none. */
  field(name: string): string {
    const value: u8[] | null = this.conn.fields.get(name);
    return value === null ? "" : textAt(value, ZERO, toI32(value.length));
  }

  /** Sends a GET of `/` and drops what it wrote. */
  get(): i32 {
    const id: i32 = this.request(getOf("/"), true);
    this.takeFrames();
    return id;
  }
}

/** A client connection in front of a real server connection. */
export class Pair {
  client: Http2ClientConnection;
  server: Http2Connection;

  constructor(client: Http2ClientConfig, server: Http2Config) {
    this.client = new Http2ClientConnection(client);
    this.server = new Http2Connection(server);
  }

  /** Hands the server what the client has to send, as much as it takes; whether anything moved. */
  toServer(): boolean {
    const c: Http2ClientConnection = this.client;
    const n: i32 = this.server.feed(c.output, c.outputStart, c.outputEnd - c.outputStart);
    c.consume(n);
    return n > 0;
  }

  /** Hands the client what the server has to send, as much as it takes; whether anything moved. */
  toClient(): boolean {
    const s: Http2Connection = this.server;
    // Asked first, as a carrier asks: the SETTINGS a connection owes are written then.
    s.wantsWrite();
    const n: i32 = this.client.feed(s.output, s.outputStart, s.outputEnd - s.outputStart);
    s.consume(n);
    return n > 0;
  }

  /** Exchanges the prefaces and their acknowledgements, which are no event on either side. */
  open(): boolean {
    this.client.start();
    let quiet: boolean = true;
    for (let round: i32 = ZERO; round < 3; round++) {
      this.toServer();
      quiet = this.server.next() === H2_NEED_MORE && quiet;
      this.toClient();
      quiet = this.client.next() === H2_CLIENT_NEED_MORE && quiet;
    }
    return quiet;
  }
}
