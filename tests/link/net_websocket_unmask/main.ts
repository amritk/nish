// `nish/net/websocket` unmasks a payload sixteen bytes at a time, then four,
// then one, and each arrival of a split frame starts at its own place in the
// mask key. So every check here takes each length on both sides of those
// switches, most of them at every cut of the arrival, against frames this file
// masks itself, one byte at a time.
//
// A copy that saw only ASCII also answers the UTF-8 check, so a byte that is not
// ASCII is put at every place: one that is valid must arrive, one that is not
// must still be refused with 1007, and so must a character left open at the end
// of an arrival or a fragment with only ASCII after it, as soon as that ASCII
// arrives: the byte it waited for may come later and would close it.
import {
  WS_CLOSE_INVALID_DATA,
  WS_ERROR,
  WS_MESSAGE,
  WS_NEED_MORE,
  WS_OP_BINARY,
  WS_OP_CONTINUATION,
  WS_OP_TEXT,
  WsDecoder,
  websocketWriteFrame,
} from "nish/net/websocket";

const LONGEST: i32 = 54;

/** Four different bytes, some with the top bit set, so that a key byte out of place shows. */
const KEY: readonly u8[] = [0x12, 0x9a, 0x56, 0xfe];

const WRONG_BYTE: i32 = 0xff;
const LEAD_BYTE: i32 = 0xc3;
const AFTER_LEAD: i32 = 0xa9;

class Tally {
  cases: i32 = 0;
  wrong: i32 = 0;

  constructor() {}

  count(right: boolean): void {
    this.cases += 1;
    if (!right) {
      this.wrong += 1;
    }
  }

  report(name: string): void {
    console.log(`${name}: ${this.cases} cases, ${this.wrong} wrong`);
  }
}

const ascii = (size: i32): u8[] => {
  const out: u8[] = new Array<u8>(size);
  for (let i: i32 = 0; i < out.length; i += 1) {
    out[i] = toU8(97 + (i % 26));
  }
  return out;
};

const everyByte = (size: i32): u8[] => {
  const out: u8[] = new Array<u8>(size);
  for (let i: i32 = 0; i < out.length; i += 1) {
    out[i] = toU8((i * 37 + 129) & 255);
  }
  return out;
};

/** ASCII of `size` bytes with `value` at `at`. */
const withByte = (size: i32, at: i32, value: i32): u8[] => {
  const out: u8[] = ascii(size);
  if (at >= 0 && at < out.length) {
    out[at] = toU8(value);
  }
  return out;
};

/** ASCII of `size` bytes with the two bytes of `é` from `at`. */
const withAccent = (size: i32, at: i32): u8[] => {
  const out: u8[] = withByte(size, at, LEAD_BYTE);
  if (at >= 0 && at < out.length - 1) {
    out[at + 1] = toU8(AFTER_LEAD);
  }
  return out;
};

/** A short client frame, masked here one byte at a time and not by the module. */
const masked = (fin: boolean, opcode: i32, payload: u8[]): u8[] => {
  const out: u8[] = [toU8((fin ? 128 : 0) + opcode), toU8(128 + toI32(payload.length))];
  for (const key of KEY) {
    out.push(key);
  }
  let i: i32 = 0;
  for (const byte of payload) {
    out.push(byte ^ KEY[i & 3]);
    i += 1;
  }
  return out;
};

const sameBytes = (got: u8[], count: i32, want: u8[]): boolean => {
  if (count !== toI32(want.length) || count > toI32(got.length)) {
    return false;
  }
  for (let i: i32 = 0; i < want.length && i < got.length; i += 1) {
    if (got[i] !== want[i]) {
      return false;
    }
  }
  return true;
};

/** The first event of `frame` fed as its bytes before `cut` and then the rest. */
const arrive = (decoder: WsDecoder, frame: u8[], cut: i32): i32 => {
  decoder.feed(frame, 0, cut);
  const first: i32 = decoder.next();
  if (first !== WS_NEED_MORE) {
    return first;
  }
  decoder.feed(frame, cut, toI32(frame.length) - cut);
  return decoder.next();
};

/** Whether `payload` arrives as it was sent, at every cut of its frame. */
const arrives = (tally: Tally, opcode: i32, payload: u8[]): void => {
  const frame: u8[] = masked(true, opcode, payload);
  for (let cut: i32 = 0; cut <= frame.length; cut += 1) {
    const decoder = new WsDecoder(true, 1024);
    const event: i32 = arrive(decoder, frame, cut);
    tally.count(event === WS_MESSAGE && sameBytes(decoder.data, decoder.dataLen, payload));
  }
};

/** Whether the text `payload` is refused with 1007, at every cut of its frame. */
const refused = (tally: Tally, payload: u8[]): void => {
  const frame: u8[] = masked(true, WS_OP_TEXT, payload);
  for (let cut: i32 = 0; cut <= frame.length; cut += 1) {
    const decoder = new WsDecoder(true, 1024);
    const event: i32 = arrive(decoder, frame, cut);
    tally.count(event === WS_ERROR && decoder.closeCode === WS_CLOSE_INVALID_DATA);
  }
};

/** Two fragments of a text message: how the message they make is answered. */
const fragments = (decoder: WsDecoder, first: u8[], second: u8[]): i32 => {
  const head: u8[] = masked(false, WS_OP_TEXT, first);
  const tail: u8[] = masked(true, WS_OP_CONTINUATION, second);
  decoder.feed(head, 0, toI32(head.length));
  const event: i32 = decoder.next();
  if (event !== WS_NEED_MORE) {
    return event;
  }
  decoder.feed(tail, 0, toI32(tail.length));
  return decoder.next();
};

const wholePayloads = (): void => {
  const text = new Tally();
  const binary = new Tally();
  for (let size: i32 = 0; size <= LONGEST; size += 1) {
    arrives(text, WS_OP_TEXT, ascii(size));
    arrives(binary, WS_OP_BINARY, everyByte(size));
  }
  text.report("ASCII text at every cut");
  binary.report("binary at every cut");
};

/**
 * Two binary fragments fed together, so that the second starts at every place
 * from 0 to 33 of the message and as many places of the input.
 */
const everyPlace = (): void => {
  const places = new Tally();
  for (let before: i32 = 0; before <= 33; before += 1) {
    for (let size: i32 = 0; size <= LONGEST; size += 1) {
      const whole: u8[] = everyByte(before + size);
      const first: u8[] = [];
      const second: u8[] = [];
      for (const byte of whole) {
        if (first.length < before) {
          first.push(byte);
        } else {
          second.push(byte);
        }
      }
      const both: u8[] = masked(false, WS_OP_BINARY, first);
      for (const byte of masked(true, WS_OP_CONTINUATION, second)) {
        both.push(byte);
      }
      const decoder = new WsDecoder(true, 1024);
      decoder.feed(both, 0, toI32(both.length));
      places.count(decoder.next() === WS_MESSAGE && sameBytes(decoder.data, decoder.dataLen, whole));
    }
  }
  places.report("binary at every length and place");
};

const oneCharacter = (): void => {
  const accent = new Tally();
  const bad = new Tally();
  const open = new Tally();
  for (let size: i32 = 1; size <= 40; size += 3) {
    for (let at: i32 = 0; at < size; at += 1) {
      if (at < size - 1) {
        arrives(accent, WS_OP_TEXT, withAccent(size, at));
      }
      refused(bad, withByte(size, at, WRONG_BYTE));
      refused(open, withByte(size, at, LEAD_BYTE));
    }
  }
  accent.report("a two-byte character at every place and cut");
  bad.report("a byte no character has, at every place and cut");
  open.report("a lead byte with ASCII or nothing after it, at every place and cut");
};

const acrossFragments = (): void => {
  const whole = new Tally();
  const open = new Tally();
  const late = new Tally();
  for (let size: i32 = 1; size <= 40; size += 1) {
    const first: u8[] = withByte(size, size - 1, LEAD_BYTE);
    const rest: u8[] = withByte(size, 0, AFTER_LEAD);
    const decoder = new WsDecoder(true, 1024);
    const joined: u8[] = [];
    for (const byte of first) {
      joined.push(byte);
    }
    for (const byte of rest) {
      joined.push(byte);
    }
    const event: i32 = fragments(decoder, first, rest);
    whole.count(event === WS_MESSAGE && sameBytes(decoder.data, decoder.dataLen, joined));

    const second = new WsDecoder(true, 1024);
    const answer: i32 = fragments(second, first, ascii(size));
    open.count(answer === WS_ERROR && second.closeCode === WS_CLOSE_INVALID_DATA);

    // One frame in three arrivals: a lead byte, `size` bytes of ASCII, and the byte it waited for.
    const text: u8[] = [toU8(LEAD_BYTE)];
    for (const byte of ascii(size)) {
      text.push(byte);
    }
    text.push(toU8(AFTER_LEAD));
    const frame: u8[] = masked(true, WS_OP_TEXT, text);
    const third = new WsDecoder(true, 1024);
    third.feed(frame, 0, 7);
    const waiting: i32 = third.next();
    third.feed(frame, 7, size);
    const early: i32 = third.next();
    late.count(waiting === WS_NEED_MORE && early === WS_ERROR && third.closeCode === WS_CLOSE_INVALID_DATA);
  }
  whole.report("a character across two fragments");
  open.report("a character left open by a fragment with ASCII after it");
  late.report("ASCII in the middle of a character, in an arrival of its own");
};

const writtenFrames = (): void => {
  const apart = new Tally();
  const inPlace = new Tally();
  const key: u8[] = [KEY[0], KEY[1], KEY[2], KEY[3]];
  for (let size: i32 = 0; size <= LONGEST; size += 1) {
    const payload: u8[] = everyByte(size);
    const want: u8[] = masked(true, WS_OP_BINARY, payload);
    const out: u8[] = new Array<u8>(size + 32);
    const end: i32 = websocketWriteFrame(out, 0, true, WS_OP_BINARY, payload, 0, size, key);
    apart.count(sameBytes(out, end, want));

    // The payload already sits where the frame puts it, after 2 header bytes and the key.
    const room: u8[] = new Array<u8>(size + 32);
    for (let i: i32 = 0; i < payload.length && i + 6 < room.length; i += 1) {
      room[i + 6] = payload[i];
    }
    const stop: i32 = websocketWriteFrame(room, 0, true, WS_OP_BINARY, room, 6, size, key);
    inPlace.count(sameBytes(room, stop, want));
  }
  apart.report("frames written from another array");
  inPlace.report("frames masked where the payload is");
};

export const main = (): i32 => {
  wholePayloads();
  everyPlace();
  oneCharacter();
  acrossFragments();
  writtenFrames();
  return 0;
};
