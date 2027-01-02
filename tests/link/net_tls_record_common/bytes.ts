// Byte helpers for the `nish/net/tls` record-layer tests: one record sealed or
// opened into a fresh array, windows of arrays, and what a `TlsRecordServer`
// has to send, taken out of it as the socket would take it.
import { AesKey, aesGcmSeal } from "nish/crypto/aes";
import { TLS_MAX_RECORD, TlsRecordProtection } from "nish/net/tls/record";
import { TlsRecordServer } from "nish/net/tls/record-server";

/** A typed zero for offsets: a bare literal is an `f64` under `--number-mode f64`. */
export const ZERO: i32 = 0;

/** `bytes[from .. to)`, in a fresh array; out-of-range ends are clamped. */
export const range = (bytes: u8[], from: i32, to: i32): u8[] => {
  const out: u8[] = [];
  const end: i32 = to < toI32(bytes.length) ? to : toI32(bytes.length);
  for (let k: i32 = from < 0 ? 0 : from; k < end && k < toI32(bytes.length); k++) {
    out.push(bytes[k]);
  }
  return out;
};

/** Every array of `parts`, one after another, in a fresh array. */
export const join = (parts: u8[][]): u8[] => {
  const out: u8[] = [];
  for (const part of parts) {
    for (const b of part) {
      out.push(b);
    }
  }
  return out;
};

/**
 * A protected record whose decrypted contents are exactly `inner` — no type
 * byte added — sealed under `p` at its sequence number, which then moves on.
 * For contents `seal` refuses to write: all padding, or longer than §5.4 allows.
 */
export const craft = (p: TlsRecordProtection, inner: u8[]): u8[] => {
  const body: i32 = toI32(inner.length) + 16;
  const aad: u8[] = [toU8(23), toU8(3), toU8(3), toU8(body >> 8), toU8(body & 255)];
  const nonce: u8[] = new Array<u8>(12);
  p.nonceInto(nonce);
  const key: AesKey | null = p.aes;
  const sealed: u8[] | null = key === null ? null : aesGcmSeal(key, nonce, aad, inner);
  p.sequence = p.sequence + toI64(1);
  const none: u8[] = [];
  return join([aad, sealed === null ? none : sealed]);
};

/** The bytes of an ASCII string. */
export const ascii = (text: string): u8[] => {
  const out: u8[] = [];
  for (let k: i32 = 0; k < toI32(text.length); k++) {
    out.push(toU8(text.charCodeAt(k)));
  }
  return out;
};

/** A KeyUpdate message (RFC 8446 §4.6.3) asking `request`: 0 or 1, or anything else for a refusal. */
export const keyUpdateMessage = (request: i32): u8[] => [toU8(24), toU8(0), toU8(0), toU8(1), toU8(request)];

/** `n` bytes, each `value`. */
export const filled = (n: i32, value: i32): u8[] => {
  const out: u8[] = [];
  for (let k: i32 = 0; k < n; k++) {
    out.push(toU8(value));
  }
  return out;
};

/** `n` bytes that repeat only every 251, so a copy shifted by a word or a block reads differently. */
export const varied = (n: i32): u8[] => variedFrom(n, 7);

/** As `varied`, from the value `first`, 0 to 250: two records that start apart hold different bytes at every place. */
export const variedFrom = (n: i32, first: i32): u8[] => {
  const out: u8[] = [];
  let value: i32 = first;
  for (let k: i32 = 0; k < n; k++) {
    out.push(toU8(value));
    value = (value + 31) % 251;
  }
  return out;
};

/** The record `p` seals for `type` and `data` with `padding`, or an empty array when it refuses. */
export const sealOne = (p: TlsRecordProtection, type: i32, data: u8[], padding: i32): u8[] => {
  const out: u8[] = new Array<u8>(TLS_MAX_RECORD);
  const n: i32 = p.seal(type, data, ZERO, toI32(data.length), padding, out, ZERO);
  return n < 0 ? [] : range(out, ZERO, n);
};

/** What `open` made of one record: the content and its type, or the alert. */
export class Opened {
  alert: i32 = 0;
  type: i32 = 0;
  content: u8[];

  constructor() {
    this.content = [];
  }
}

/** `p` opening the whole record `record`. */
export const openOne = (p: TlsRecordProtection, record: u8[]): Opened => {
  const out: u8[] = new Array<u8>(TLS_MAX_RECORD);
  const n: i32 = p.open(record, ZERO, toI32(record.length), out, ZERO);
  const opened = new Opened();
  if (n < 0) {
    opened.alert = -n;
    return opened;
  }
  opened.type = p.contentType;
  opened.content = range(out, ZERO, n);
  return opened;
};

/** A protection installed for `suite` under `secret`. */
export const protectionFor = (suite: i32, secret: u8[]): TlsRecordProtection => {
  const p = new TlsRecordProtection();
  p.install(suite, secret);
  return p;
};

/** Everything `conn` has to send, taken out of it as a socket that took it all would. */
export const drain = (conn: TlsRecordServer): u8[] => {
  const out: u8[] = range(conn.output, conn.outputStart, conn.outputEnd);
  conn.consume(toI32(out.length));
  return out;
};

/** Hands `conn` every byte of `data`, as one call. */
export const feed = (conn: TlsRecordServer, data: u8[]): i32 => conn.receive(data, ZERO, toI32(data.length));

/** Every application byte `conn` holds, read out. */
export const readAll = (conn: TlsRecordServer): u8[] => {
  const buf: u8[] = new Array<u8>(1024);
  const out: u8[] = [];
  let n: i32 = conn.read(buf, ZERO, toI32(buf.length));
  while (n > 0) {
    for (let k: i32 = 0; k < n && k < toI32(buf.length); k++) {
      out.push(buf[k]);
    }
    n = conn.read(buf, ZERO, toI32(buf.length));
  }
  return out;
};

/** Whether every byte of `bytes` is zero (an empty array counts). */
export const allZero = (bytes: u8[]): boolean => {
  for (const b of bytes) {
    if (toI32(b) !== 0) {
      return false;
    }
  }
  return true;
};

/**
 * `plain` after `held` bytes from `start` move to its front and `then` lands
 * behind them, a byte at a time and lowest first: what a connection's buffer
 * must hold after it makes room for a record, every byte past that included.
 */
export const movedToFront = (plain: u8[], start: i32, held: i32, then: u8[]): u8[] => {
  const out: u8[] = range(plain, ZERO, toI32(plain.length));
  for (let k: i32 = 0; k < held && k < toI32(out.length); k++) {
    const from: i32 = start + k;
    if (from >= 0 && from < toI32(out.length)) {
      out[k] = out[from];
    }
  }
  for (let k: i32 = 0; k < toI32(then.length); k++) {
    const to: i32 = held + k;
    if (to >= 0 && to < toI32(out.length)) {
      out[to] = then[k];
    }
  }
  return out;
};

/** Whether `a` and `b` hold the same bytes. */
export const same = (a: u8[], b: u8[]): boolean => {
  let differ: i32 = a.length === b.length ? 0 : 1;
  for (let k: i32 = 0; k < toI32(a.length) && k < toI32(b.length); k++) {
    differ = a[k] === b[k] ? differ : 1;
  }
  return differ === 0;
};

/** A deterministic stream of numbers for the split tests: xorshift32 from a seed. */
export class Splitter {
  state: u32 = 0;

  constructor(seed: u32) {
    this.state = seed;
  }

  /** The next number in `[1, bound]`. */
  next(bound: i32): i32 {
    let x: u32 = this.state;
    x = x ^ (x << toU32(13));
    x = x ^ (x >> toU32(17));
    x = x ^ (x << toU32(5));
    this.state = x;
    return toI32(x % toU32(bound)) + 1;
  }
}
