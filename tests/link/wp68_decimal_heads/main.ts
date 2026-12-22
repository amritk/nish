// The `Content-Length` that `nish/net/http1-codec` and
// `nish/net/http1-client-codec` write through `nish/bytes`' `putDecimalI32`
// and `putDecimalI64`: every digit count, each beside the text `toString`
// gives, in a buffer the head fits exactly (at an offset, so the bytes on
// either side are checked too) and in one a byte short, which stays untouched.
import { http1WriteRequestHead } from "nish/net/http1-client-codec";
import { HTTP1_NO_ROOM, http1WriteResponseHead } from "nish/net/http1-codec";
import { Suite } from "nish/testing";

/** What every byte a head does not own must still hold. */
const FILL: u8 = 35;

/** Where in the buffer each head starts. */
const AT: i32 = 3;

const ascii = (text: string): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    out.push(toU8(text.charCodeAt(i)));
  }
  return out;
};

const filled = (length: i32): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < length; i++) {
    out.push(FILL);
  }
  return out;
};

/** Whether `out` is `want` at `AT` and `FILL` everywhere else. */
const holds = (out: u8[], want: string): boolean => {
  const end: i32 = AT + toI32(want.length);
  for (let i: i32 = 0; i < toI32(out.length); i++) {
    const byte: u8 = i >= AT && i < end ? toU8(want.charCodeAt(i - AT)) : FILL;
    if (out[i] !== byte) {
      return false;
    }
  }
  return true;
};

/**
 * What is wrong with the head `write` puts in a buffer, or `""` when it is
 * `want`: with exactly the room, with two bytes past it, and a byte short.
 */
const fault = (want: string, write: (out: u8[]) => i32): string => {
  const end: i32 = AT + toI32(want.length);
  for (const spare of [0, 2]) {
    const out: u8[] = filled(end + spare);
    if (write(out) !== end) {
      return `${spare} to spare: the end`;
    }
    if (!holds(out, want)) {
      return `${spare} to spare: the bytes`;
    }
  }
  const short: u8[] = filled(end - 1);
  if (write(short) !== HTTP1_NO_ROOM) {
    return "a byte short: the answer";
  }
  return holds(short, "") ? "" : "a byte short: written to";
};

const checkResponse = (t: Suite, length: i32): void => {
  const want = `HTTP/1.1 200 OK\r\na: b\r\nContent-Length: ${length}\r\nConnection: close\r\n\r\n`;
  const names: u8[][] = [ascii("a")];
  const values: u8[][] = [ascii("b")];
  const date: u8[] = [];
  const found = fault(want, (out: u8[]): i32 =>
    http1WriteResponseHead(out, AT, 200, "OK", names, values, length, "close", date),
  );
  t.eqStr(`response ${length}`, found, "");
};

const checkRequest = (t: Suite, length: i64): void => {
  const want = `PUT /x HTTP/1.1\r\nHost: h\r\nContent-Length: ${length}\r\n\r\n`;
  const found = fault(want, (out: u8[]): i32 =>
    http1WriteRequestHead(out, AT, "PUT", "/x", ["Host"], ["h"], length),
  );
  t.eqStr(`request ${length}`, found, "");
};

export const main = (): i32 => {
  const t = new Suite("wp68 decimal heads");
  checkRequest(t, 0);
  checkResponse(t, 0);
  // Each digit count's least and greatest value: 10^k and 10^(k+1) - 1.
  let least: i64 = 1;
  for (let digits: i32 = 1; digits <= 19; digits++) {
    const greatest: i64 = digits === 19 ? 9223372036854775807 : least * 10 - 1;
    checkRequest(t, least);
    checkRequest(t, greatest);
    if (digits <= 10) {
      checkResponse(t, toI32(least));
      checkResponse(t, digits === 10 ? 2147483647 : toI32(greatest));
    }
    if (digits < 19) {
      least = least * 10;
    }
  }
  return t.done();
};
