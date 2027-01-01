// Reads a JSON table by hand, from the layout docs/json-views.md gives, and
// writes it as text. `objects.ts` writes the objects `jsonDecode` fills the
// same way, so the two agree when the two decoders do.
import { JsonLimits, JsonTokenizer } from "nish/json-tokenizer";

/** The header's words, as docs/json-views.md numbers them. */
export const AT_HASH: i32 = 3;
export const AT_ROOT: i32 = 8;
export const AT_CODE: i32 = 9;
export const AT_ERROR: i32 = 10;
export const AT_STOPPED: i32 = 11;
export const AT_REPAIRS: i32 = 12;
export const AT_LOG: i32 = 13;
export const AT_FIRST_ROW: i32 = 14;

const LENGTH_MASK: i32 = 0x1fffffff;
const HAS_ESCAPE: i32 = 0x20000000;

/** The UTF-8 bytes of `s`. */
export const bytes = (s: string): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < toI32(s.length); i += 1) {
    out.push(toU8(s.charCodeAt(i)));
  }
  return out;
};

/** `s` between quotes, its length first, so no text runs into the next. */
export const quoted = (s: string): string => `${s.length}"${s}"`;

const sameBytes = (a: u8[], b: u8[]): boolean => {
  if (a.length !== b.length) {
    return false;
  }
  for (let i: i32 = 0; i < toI32(a.length); i += 1) {
    if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
};

const rotate = (x: u64, by: i32): u64 => (x << toU64(by)) | (x >> toU64(64 - by));

/** SipHash-1-3, written from its paper so the reader shares no code with the decoder. */
class Sip {
  a: u64;
  b: u64;
  c: u64;
  d: u64;

  constructor(key0: u64, key1: u64) {
    this.a = key0 ^ 0x736f6d6570736575;
    this.b = key1 ^ 0x646f72616e646f6d;
    this.c = key0 ^ 0x6c7967656e657261;
    this.d = key1 ^ 0x7465646279746573;
  }

  round(): void {
    this.a = this.a + this.b;
    this.b = rotate(this.b, 13) ^ this.a;
    this.a = rotate(this.a, 32);
    this.c = this.c + this.d;
    this.d = rotate(this.d, 16) ^ this.c;
    this.a = this.a + this.d;
    this.d = rotate(this.d, 21) ^ this.a;
    this.c = this.c + this.b;
    this.b = rotate(this.b, 17) ^ this.c;
    this.c = rotate(this.c, 32);
  }

  take(word: u64): void {
    this.d = this.d ^ word;
    this.round();
    this.a = this.a ^ word;
  }

  finish(): u64 {
    this.c = this.c ^ toU64(255);
    this.round();
    this.round();
    this.round();
    return this.a ^ this.b ^ this.c ^ this.d;
  }
}

/** What a table decoded from `source` holds, read word by word. */
export class View {
  readonly words: i32[];
  readonly used: i32;
  readonly source: u8[];
  /** The side array's first texts: the defaults the root class numbers. */
  readonly texts: string[];

  constructor(words: i32[], used: i32, source: u8[], texts: string[]) {
    this.words = words;
    this.used = used;
    this.source = source;
    this.texts = texts;
  }

  word(at: i32): i32 {
    const words = this.words;
    if (at < 0 || at >= this.used || at >= toI32(words.length)) {
      panic(`word ${at} is outside the table`);
    }
    return words[at];
  }

  flag(at: i32, bit: i32): boolean {
    return ((this.word(at) >> bit) & 1) === 1;
  }

  u32(at: i32): u32 {
    return toU32(this.word(at));
  }

  u64(at: i32): u64 {
    return toU64(toU32(this.word(at))) | (toU64(toU32(this.word(at + 1))) << toU64(32));
  }

  i64(at: i32): i64 {
    return toI64(this.u64(at));
  }

  f64(at: i32): f64 {
    return bitsToF64(this.i64(at));
  }

  /** The UTF-8 bytes of a string slot that points into the JSON, unescaped. */
  bytes(at: i32): u8[] {
    const from = this.word(at);
    const length = this.word(at + 1);
    const size = length & LENGTH_MASK;
    const out: u8[] = [];
    if ((length & HAS_ESCAPE) === 0) {
      for (let i: i32 = 0; i < size; i += 1) {
        out.push(this.source[from + i]);
      }
      return out;
    }
    const t = new JsonTokenizer(this.source, from - 1, size + 2, new JsonLimits());
    t.next();
    const room = new Array<u8>(size);
    const count = t.stringInto(room, 0);
    for (let i: i32 = 0; i < count; i += 1) {
      out.push(room[i]);
    }
    return out;
  }

  /** The text of a string slot that is not `null`. */
  string(at: i32): string {
    if (this.word(at + 1) === -1) {
      return this.texts[this.word(at)];
    }
    const bytes = this.bytes(at);
    return String.fromBytes(bytes, 0, toI32(bytes.length));
  }

  /**
   * Looks `key` up through the hash index of the map at `row`, whose entries
   * take `width` words, and answers its entry, or -1 when the map has none.
   */
  find(row: i32, width: i32, key: u8[]): i32 {
    const size = this.word(row + 1);
    const index = row + 2 + this.word(row) * width;
    let at = this.hash(key) & (size - 1);
    for (let tries: i32 = 0; tries < size; tries += 1) {
      const entry = this.word(index + at);
      if (entry === 0) {
        return -1;
      }
      if (sameBytes(this.bytes(row + 2 + (entry - 1) * width), key)) {
        return entry - 1;
      }
      at = (at + 1) & (size - 1);
    }
    return -1;
  }

  /** How many keys of the map at `row` the map's own index does not lead back to. */
  lost(row: i32, width: i32): i32 {
    let missed: i32 = 0;
    for (let i: i32 = 0; this.word(row + 1) > 0 && i < this.word(row); i += 1) {
      missed += this.find(row, width, this.bytes(row + 2 + i * width)) === i ? 0 : 1;
    }
    return missed;
  }

  /** SipHash-1-3 of `key` under the key in the header, its halves XORed, 0 moved to 1. */
  hash(key: u8[]): i32 {
    const s = new Sip(this.u64(4), this.u64(6));
    const n = toI32(key.length);
    let word = toU64(0);
    for (let i: i32 = 0; i < n; i += 1) {
      word = word | (toU64(key[i]) << toU64((i & 7) * 8));
      if ((i & 7) === 7) {
        s.take(word);
        word = toU64(0);
      }
    }
    s.take(word | (toU64(n & 255) << toU64(56)));
    const h = s.finish();
    const folded = toI32(toU32(h ^ (h >> toU64(32))));
    return folded === 0 ? 1 : folded;
  }

  quoted(at: i32): string {
    return quoted(this.string(at));
  }

  nullable(at: i32): string {
    return this.word(at) === 0 && this.word(at + 1) === 0 ? "null" : this.quoted(at);
  }
}
