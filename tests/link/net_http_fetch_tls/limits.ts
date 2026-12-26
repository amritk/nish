// One response for both of `net_http_fetch_tls`'s https sites to send, so that
// every limit a fetch has is asked of HTTP/1.1 and HTTP/2 with the same bytes.
//
// `/limits-F-V-T-W-I-C-R` asks for a head of F fields named `x` with values of
// V bytes, the first of them `transfer-encoding: chunked` over HTTP/1.1 and a
// field of as many bytes over HTTP/2, the body `body`, a trailer section of T
// fields of W bytes, and I interim responses with the head's fields first. The
// last two are HTTP/2's alone: C is how many bytes of a header block each
// HEADERS or CONTINUATION frame holds, 0 for 16384, and an R of 1 sends the
// first of its `x` fields into the compression table and names it there for the
// rest. With a V of 0, C is how many empty CONTINUATION frames end the head.

import { netClose, pollCreate, pollWait } from "nish:net";
import { monotonicNanos } from "nish:process";
import { TLS_RECORD_AGAIN } from "nish/net/tls/record-server";
import { TlsTcpServer } from "nish/net/tls-tcp";

const LIMITS_NUMBERS: i32 = 7;

/** How long `sendAll` waits for a client that reads nothing. */
const SEND_NANOS: i64 = toI64(2000000000) * toI64(5);

export class Limits {
  fields: i32 = 0;
  value: i32 = 0;
  trailers: i32 = 0;
  trailerValue: i32 = 0;
  interims: i32 = 0;
  fragment: i32 = 0;
  repeat: boolean = false;
}

/** What the path after `/limits` asks for, up to its end or a space. */
export const limitsOf = (path: string): Limits => {
  const numbers: i32[] = [];
  let n: i32 = 0;
  for (let i: i32 = 8; i < toI32(path.length) && path.charCodeAt(i) !== 32; i++) {
    const c: i32 = path.charCodeAt(i);
    if (c === 45) {
      numbers.push(n);
      n = 0;
    } else {
      n = (n * 10 + c - 48) % 10000000;
    }
  }
  numbers.push(n);
  while (toI32(numbers.length) < LIMITS_NUMBERS) {
    numbers.push(0);
  }
  const l: Limits = new Limits();
  l.fields = numbers[0];
  l.value = numbers[1];
  l.trailers = numbers[2];
  l.trailerValue = numbers[3];
  l.interims = numbers[4];
  l.fragment = numbers[5];
  l.repeat = numbers[6] === 1;
  return l;
};

const append = (out: u8[], s: string): void => {
  for (let i: i32 = 0; i < toI32(s.length); i++) {
    out.push(toU8(s.charCodeAt(i)));
  }
};

const fill = (out: u8[], n: i32): void => {
  for (let i: i32 = 0; i < n; i++) {
    out.push(97);
  }
};

const lines = (out: u8[], count: i32, value: i32): void => {
  for (let i: i32 = 0; i < count; i++) {
    append(out, "x: ");
    fill(out, value);
    append(out, "\r\n");
  }
};

/** The response as HTTP/1.1 has it. */
export const limitsHttp1 = (l: Limits): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < l.interims; i++) {
    append(out, "HTTP/1.1 103 Early Hints\r\n");
    lines(out, l.fields, l.value);
    append(out, "\r\n");
  }
  append(out, "HTTP/1.1 200 OK\r\n");
  // The framing field is one of the head's, and `Http1ResponseParser` counts it.
  append(out, "transfer-encoding: chunked\r\n");
  lines(out, l.fields - 1, l.value);
  append(out, "\r\n4\r\nbody\r\n0\r\n");
  lines(out, l.trailers, l.trailerValue);
  append(out, "\r\n");
  return out;
};

/** An HPACK string without Huffman coding (RFC 7541 §5.2) of `n` bytes, up to its first one. */
const hpackLength = (out: u8[], n: i32): void => {
  if (n < 127) {
    out.push(toU8(n));
    return;
  }
  out.push(127);
  let rest: i32 = n - 127;
  while (rest >= 128) {
    out.push(toU8(rest % 128 + 128));
    rest = rest / 128;
  }
  out.push(toU8(rest));
};

const hpackFields = (out: u8[], count: i32, value: i32, repeat: boolean): void => {
  for (let i: i32 = 0; i < count; i++) {
    if (repeat && i > 0) {
      // The newest entry of the dynamic table, name and value.
      out.push(190);
      continue;
    }
    out.push(repeat ? 64 : 0);
    out.push(1);
    append(out, "x");
    hpackLength(out, value);
    fill(out, value);
  }
};

/** One HTTP/2 frame (RFC 9113 §4.1) on `stream` with the bytes `[at, at + n)` of `payload`. */
const h2Frame = (out: u8[], kind: i32, flags: i32, stream: i32, payload: u8[], at: i32, n: i32): void => {
  out.push(toU8(n / 65536));
  out.push(toU8(n / 256 % 256));
  out.push(toU8(n % 256));
  out.push(toU8(kind));
  out.push(toU8(flags));
  out.push(0);
  out.push(toU8(stream / 65536 % 256));
  out.push(toU8(stream / 256 % 256));
  out.push(toU8(stream % 256));
  for (let i: i32 = 0; i < n; i++) {
    out.push(payload[at + i]);
  }
};

/** A header block in frames of `size` bytes, then `empty` CONTINUATION frames of none. */
const h2Block = (out: u8[], stream: i32, block: u8[], size: i32, empty: i32, end: boolean): void => {
  const length: i32 = toI32(block.length);
  let at: i32 = 0;
  while (at === 0 || at < length) {
    const n: i32 = length - at < size ? length - at : size;
    const last: boolean = at + n >= length && empty === 0;
    h2Frame(out, at === 0 ? 1 : 9, (last ? 4 : 0) + (at === 0 && end ? 1 : 0), stream, block, at, n);
    at += n;
  }
  for (let i: i32 = 1; i <= empty; i++) {
    h2Frame(out, 9, i === empty ? 4 : 0, stream, block, 0, 0);
  }
};

/** The response as frames of HTTP/2 on `stream`. */
export const limitsHttp2 = (l: Limits, stream: i32): u8[] => {
  const out: u8[] = [];
  const size: i32 = l.fragment > 0 ? l.fragment : 16384;
  for (let i: i32 = 0; i < l.interims; i++) {
    // `:status` by the name of the static table, 103.
    const early: u8[] = [8, 3, 49, 48, 51];
    hpackFields(early, l.fields, l.value, false);
    h2Block(out, stream, early, size, 0, false);
  }
  // `:status: 200`, whole in the static table.
  const head: u8[] = [136];
  if (l.value === 0 && l.fragment > 0) {
    hpackFields(head, l.fields, 1, false);
    h2Block(out, stream, head, 16384, l.fragment, false);
  } else {
    // As many bytes as `transfer-encoding: chunked`.
    hpackFields(head, 1, 23, false);
    hpackFields(head, l.fields - 1, l.value, l.repeat);
    h2Block(out, stream, head, size, 0, false);
  }
  const body: u8[] = [];
  append(body, "body");
  h2Frame(out, 0, l.trailers === 0 ? 1 : 0, stream, body, 0, 4);
  if (l.trailers > 0) {
    const after: u8[] = [];
    hpackFields(after, l.trailers, l.trailerValue, false);
    h2Block(out, stream, after, size, 0, true);
  }
  return out;
};

/**
 * Seals and sends all of `bytes` on a slot, waiting while the client does not
 * read; the client is another process. Ends early once the connection is gone.
 */
export const sendAll = (server: TlsTcpServer, slot: i32, bytes: u8[]): void => {
  const until: i64 = monotonicNanos() + SEND_NANOS;
  const loop: i32 = pollCreate();
  const ready: i32[] = new Array<i32>(2);
  let at: i32 = 0;
  while (at < toI32(bytes.length) && server.holds(slot) && monotonicNanos() < until) {
    const n: i32 = server.write(slot, bytes, at, toI32(bytes.length) - at);
    if (n > 0) {
      at += n;
    } else if (n === TLS_RECORD_AGAIN) {
      pollWait(loop, ready, 1);
    } else {
      break;
    }
    server.flush(slot);
  }
  netClose(loop);
};
