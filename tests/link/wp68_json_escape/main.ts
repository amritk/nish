// `nish/molecules/json-escape` and the string writers of `nish/json`, which
// call it or keep a copy of its tests, beside the byte loop they each carried
// before it, kept here with its own escapes: every byte value at every place a
// word-at-a-time step can put it, windows on both sides of the 16 bytes where
// `putJsonBytes` turns to runs, and every buffer from no room to enough.
import { equalBytes } from "nish/bytes";
import { JSON_WRITE_FULL, JsonWriter, jsonPutString, jsonStringifyString } from "nish/json";
import { putJsonBytes, putJsonEscape } from "nish/molecules/json-escape";
import { Suite } from "nish/testing";

const letterOf = (code: i32): i32 => {
  if (code === 34 || code === 92) {
    return code;
  }
  if (code === 10) {
    return 110;
  }
  if (code === 9) {
    return 116;
  }
  if (code === 13) {
    return 114;
  }
  if (code === 8) {
    return 98;
  }
  return code === 12 ? 102 : 0;
};

const digitOf = (nibble: i32): i32 => (nibble < 10 ? 48 + nibble : 87 + nibble);

/** The old loop: `src` quoted, as the bytes it writes when nothing is too long. */
const oldQuote = (src: u8[]): u8[] => {
  const out: u8[] = [34];
  for (const byte of src) {
    const code: i32 = toI32(byte);
    const letter: i32 = letterOf(code);
    if (letter !== 0) {
      out.push(92);
      out.push(toU8(letter));
    } else if (code < 32) {
      out.push(92);
      out.push(117);
      out.push(48);
      out.push(48);
      out.push(toU8(digitOf(code >> 4)));
      out.push(toU8(digitOf(code & 15)));
    } else {
      out.push(byte);
    }
  }
  out.push(34);
  return out;
};

/** Whether `got[0 .. end)` is `want`. */
const same = (got: u8[], end: i32, want: u8[]): boolean =>
  end === toI32(want.length) && equalBytes(got, 0, want, 0, end);

/** Whether `w`, given a buffer of `room` bytes for `need`, wrote it all or refused and moved nothing. */
const settled = (w: JsonWriter, room: i32, want: u8[]): boolean =>
  room >= toI32(want.length)
    ? w.failed === 0 && same(w.buf, w.end, want)
    : w.failed === JSON_WRITE_FULL && w.end === 0;

/** `src` with `pad` quotes before it and after it: a window read from the wrong place, or too long, writes one of them. */
const between = (src: u8[], pad: i32): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < pad; i++) {
    out.push(34);
  }
  for (const byte of src) {
    out.push(byte);
  }
  for (let i: i32 = 0; i < pad; i++) {
    out.push(34);
  }
  return out;
};

/**
 * Whether every writer spells `src` as the old loop does, in a buffer of `room`
 * bytes, and the three that take a window also when it lies inside more bytes.
 */
const agree = (src: u8[], want: u8[], room: i32): boolean =>
  agreeIn(src, src, 0, want, room) && agreeIn(src, between(src, 3), 3, want, room);

/** `agree` with `src` read from `all`, where it starts at `off`. */
const agreeIn = (src: u8[], all: u8[], off: i32, want: u8[], room: i32): boolean => {
  const n: i32 = toI32(src.length);
  const text: string = String.fromBytes(src, 0, n);
  const byString = new JsonWriter(new Array<u8>(room), 0);
  byString.string(text);
  const byBytes = new JsonWriter(new Array<u8>(room), 0);
  byBytes.stringBytes(all, off, n);
  const put: u8[] = new Array<u8>(room);
  const end: i32 = jsonPutString(put, 0, all, off, n);
  const shared: u8[] = new Array<u8>(room);
  const sharedEnd: i32 = putJsonBytes(shared, 0, all, off, n);
  const fits: boolean = room >= toI32(want.length);
  return (
    settled(byString, room, want) &&
    settled(byBytes, room, want) &&
    (fits ? same(put, end, want) : end === -1) &&
    (fits ? same(shared, sharedEnd, want) : sharedEnd === -1)
  );
};

/** `n` letters with `code` at `place`, and a second one three on when `twice`. */
const sample = (n: i32, place: i32, code: i32, twice: boolean): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < n; i++) {
    out.push(i === place || (twice && i === place + 3) ? toU8(code) : toU8(97 + (i % 26)));
  }
  return out;
};

const LENGTHS: readonly i32[] = [1, 3, 4, 7, 8, 13, 15, 16, 17, 31, 32, 33, 64];

/** The first byte value some writer spells another way in a string of `n` bytes, or -1. */
const wrongByte = (n: i32): i32 => {
  for (let code: i32 = 0; code < 256; code++) {
    for (let place: i32 = 0; place < n; place++) {
      const src: u8[] = sample(n, place, code, (place & 1) === 1);
      const want: u8[] = oldQuote(src);
      if (!agree(src, want, toI32(want.length) + 8)) {
        return code;
      }
    }
  }
  return -1;
};

/** The first buffer size at which some writer disagrees on `src`, or -1. */
const wrongRoom = (src: u8[]): i32 => {
  const want: u8[] = oldQuote(src);
  for (let room: i32 = 0; room < toI32(want.length) + 8; room++) {
    if (!agree(src, want, room)) {
      return room;
    }
  }
  return -1;
};

export const main = (): i32 => {
  const t = new Suite("wp68 json escape");

  t.eqBool("an empty string", agree([], [34, 34], 8), true);
  for (const n of LENGTHS) {
    t.eqI32(`no byte value differs in ${n} bytes`, wrongByte(n), -1);
  }

  // A full buffer: a short escape, a long one, both next to the end, and none.
  for (const n of [0, 7, 15, 16, 33]) {
    t.eqI32(`no room differs over ${n} plain bytes`, wrongRoom(sample(n, -1, 0, false)), -1);
    t.eqI32(`no room differs over ${n} bytes and a newline`, wrongRoom(sample(n, n - 1, 10, false)), -1);
    t.eqI32(`no room differs over ${n} bytes and a 0x1f`, wrongRoom(sample(n, n - 1, 31, false)), -1);
    t.eqI32(`no room differs over ${n} bytes with two quotes`, wrongRoom(sample(n, n - 5, 34, true)), -1);
  }

  let textWrong: i32 = -1;
  for (let code: i32 = 0; code < 256; code++) {
    const src: u8[] = [97, toU8(code), 98];
    const want: u8[] = oldQuote(src);
    if (jsonStringifyString(String.fromBytes(src, 0, 3)) !== String.fromBytes(want, 0, toI32(want.length))) {
      textWrong = code;
    }
  }
  t.eqI32("no byte jsonStringifyString spells otherwise", textWrong, -1);

  const small: u8[] = new Array<u8>(8);
  t.eqI32("a short escape that ends at the end", putJsonEscape(small, 6, 10), 8);
  t.eqI32("a short escape one byte past it", putJsonEscape(small, 7, 10), -1);
  t.eqI32("a long escape that ends at the end", putJsonEscape(small, 2, 1), 8);
  t.eqI32("a long escape one byte past it", putJsonEscape(small, 3, 1), -1);
  t.eqI32("a short escape from before the start", putJsonEscape(small, -1, 10), -1);
  t.eqI32("a long escape from before the start", putJsonEscape(small, -1, 1), -1);
  t.eqI32("a string from before the start", putJsonBytes(small, -1, [97], 0, 1), -1);
  return t.done();
};
