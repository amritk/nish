// The arrays `nish/net/hpack`'s `HpackDecoder` answers its fields in are reused from one block to the
// next, and one the next block does not take again is emptied before `decode` returns
// (`docs/security/http2.md`, H2-1). What these pin is that a field never shows an octet of an earlier
// one, and that a reference kept past its block reads nothing of its own block: each block's fields are
// filled with that block's own letter, and their lengths grow and shrink inside one size class, to
// nothing and across classes.
//
// The checks live here so that `tests/link/net_hpack_field_reuse_f64` runs every one again under
// `--number-mode f64`.
import {
  HPACK_INDEX_INCREMENTAL,
  HPACK_INDEX_NEVER,
  HPACK_INDEX_WITHOUT,
  HPACK_ERR_WINDOW,
  HPACK_LIST_TOO_LARGE,
  HPACK_OK,
  HpackDecoder,
  HpackEncoder,
  HpackWork,
} from "nish/net/hpack";
import { Suite } from "nish/testing";

/** The default table and a list limit no block here reaches. */
const TABLE: i32 = 4096;
const LIST: i32 = 65536;

/** `n` octets of the letter block `b` is written in. */
const run = (b: i32, n: i32): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < n; i++) {
    out.push(toU8((b % 26) + 97));
  }
  return out;
};

/** Whether `got` is exactly `want`. */
const same = (got: u8[], want: u8[]): boolean => {
  if (got.length !== want.length) {
    return false;
  }
  for (let i: i32 = 0; i < toI32(got.length) && i < toI32(want.length); i++) {
    if (got[i] !== want[i]) {
      return false;
    }
  }
  return true;
};

/** The length of the `f`th string of block `b`: each class's ends and middle, in an order that changes. */
const lengthOf = (b: i32, f: i32): i32 => {
  const lengths: i32[] = [0, 1, 2, 3, 4, 5, 7, 8, 9, 15, 16, 17, 24, 31, 32, 33, 48, 63, 64, 100, 127, 128];
  const at: i32 = (b * 7 + f * 5) % toI32(lengths.length);
  return at >= 0 && at < toI32(lengths.length) ? lengths[at] : 0;
};

/** What is wrong with the fields of `dec` after block `b`, or "" when each is exactly what was written. */
const wrong = (dec: HpackDecoder, names: u8[][], values: u8[][], b: i32): string => {
  if (dec.names.length !== names.length || dec.values.length !== values.length || names.length !== values.length) {
    return `block ${b}: ${dec.names.length} fields of ${names.length}`;
  }
  for (let i: i32 = 0; i < toI32(names.length) && i < toI32(values.length); i++) {
    if (!same(dec.names[i], names[i]) || !same(dec.values[i], values[i])) {
      return `block ${b}: field ${i}`;
    }
  }
  return "";
};

/** Decodes `blocks` blocks written with `indexing` on `dec`, each holding six literals; "" when all are exact. */
const literals = (dec: HpackDecoder, enc: HpackEncoder, indexing: i32, huffman: boolean, blocks: i32): string => {
  for (let b: i32 = 0; b < blocks; b++) {
    const block: u8[] = [];
    const names: u8[][] = [];
    const values: u8[][] = [];
    for (let f: i32 = 0; f < 6; f++) {
      const name: u8[] = run(b, lengthOf(b, f) + 1);
      const value: u8[] = run(b + 1, lengthOf(b + 3, f));
      enc.encodeField(block, name, value, indexing, huffman);
      names.push(name);
      values.push(value);
    }
    const status: i32 = dec.decode(block, 0, toI32(block.length));
    const bad: string = status === HPACK_OK ? wrong(dec, names, values, b) : `block ${b}: status ${status}`;
    if (bad !== "") {
      return bad;
    }
  }
  return "";
};

/** Every way of writing a literal, on one decoder; "" when every field of every block is exact. */
const allLiterals = (dec: HpackDecoder, enc: HpackEncoder): string => {
  const kinds: i32[] = [HPACK_INDEX_INCREMENTAL, HPACK_INDEX_WITHOUT, HPACK_INDEX_NEVER];
  for (const kind of kinds) {
    for (const huffman of [false, true]) {
      const bad: string = literals(dec, enc, kind, huffman, 200);
      if (bad !== "") {
        return `kind ${kind}, huffman ${huffman}, ${bad}`;
      }
    }
  }
  return "";
};

/**
 * Fields answered from the tables by index. Each round adds two entries, then names the newer and the
 * older by index alone, with a static field between, then the older's name and a static name by index
 * with a value of their own.
 */
const indexed = (dec: HpackDecoder, rounds: i32): string => {
  const enc = new HpackEncoder(TABLE);
  for (let b: i32 = 0; b < rounds; b++) {
    const first: u8[] = run(b, lengthOf(b, 0) + 1);
    const second: u8[] = run(b + 5, lengthOf(b, 1) + 1);
    const a: u8[] = run(b + 1, lengthOf(b, 2));
    const z: u8[] = run(b + 2, lengthOf(b, 3));
    const fresh: u8[] = run(b + 3, lengthOf(b, 4) % 100);
    const block: u8[] = [];
    enc.encodeField(block, first, a, HPACK_INDEX_INCREMENTAL, false);
    enc.encodeField(block, second, z, HPACK_INDEX_INCREMENTAL, false);
    const status: i32 = dec.decode(block, 0, toI32(block.length));
    if (status !== HPACK_OK) {
      return `round ${b}: status ${status}`;
    }
    // 62 is the newest entry, 63 the one before, 2 is `:method: GET` (RFC 7541 Appendix A); 0x0f 0x30
    // is a literal without indexing whose name is index 63.
    const again: u8[] = [toU8(128 + 62), toU8(128 + 2), toU8(128 + 63), toU8(15), toU8(48), toU8(fresh.length)];
    for (const x of fresh) {
      again.push(x);
    }
    // And one with incremental indexing that takes its name, `cookie`, from the static table.
    const cookie: u8[] = [99, 111, 111, 107, 105, 101];
    enc.encodeField(again, cookie, a, HPACK_INDEX_INCREMENTAL, false);
    const next: i32 = dec.decode(again, 0, toI32(again.length));
    if (next !== HPACK_OK) {
      return `round ${b}: status ${next}`;
    }
    const method: u8[] = [58, 109, 101, 116, 104, 111, 100];
    const get: u8[] = [71, 69, 84];
    const bad: string = wrong(dec, [second, method, first, first, cookie], [z, get, a, fresh, a], b);
    if (bad !== "") {
      return bad;
    }
  }
  return "";
};

/** Whether `octets` is exactly the octets of one of `dec`'s fields. */
const current = (dec: HpackDecoder, octets: u8[]): boolean => {
  for (const name of dec.names) {
    if (same(octets, name)) {
      return true;
    }
  }
  for (const value of dec.values) {
    if (same(octets, value)) {
      return true;
    }
  }
  return false;
};

/** How many of `kept` hold octets that are no field of `dec`'s last block: what a kept reference leaks. */
const stale = (dec: HpackDecoder, kept: u8[][]): i32 => {
  let count: i32 = 0;
  for (const octets of kept) {
    if (octets.length > 0 && !current(dec, octets)) {
      count += 1;
    }
  }
  return count;
};

/** Every array `dec` answers its last block in. */
const keep = (dec: HpackDecoder): u8[][] => {
  const kept: u8[][] = [];
  for (const name of dec.names) {
    kept.push(name);
  }
  for (const value of dec.values) {
    kept.push(value);
  }
  return kept;
};

/** The ways a block can follow the one a reference was kept from. */
const AFTER_SHORT: i32 = 0;
const AFTER_EMPTY: i32 = 1;
const AFTER_FAILED: i32 = 2;
const AFTER_WINDOW: i32 = 3;
const AFTER_SPENT: i32 = 4;

/** What `dec` answers a block of the kind `after`, whose fields are in letters of their own. */
const follow = (dec: HpackDecoder, enc: HpackEncoder, after: i32): i32 => {
  const block: u8[] = [];
  if (after === AFTER_EMPTY) {
    return dec.decode(block, 0, 0);
  }
  enc.encodeField(block, run(24, 20), run(25, 3), HPACK_INDEX_WITHOUT, false);
  if (after === AFTER_WINDOW) {
    return dec.decode(block, 0, toI32(block.length) + 1);
  }
  if (after !== AFTER_SHORT) {
    // An index past both tables, after the field above is decoded.
    block.push(254);
  }
  const status: i32 = dec.decode(block, 0, toI32(block.length));
  return after === AFTER_SPENT ? dec.decode(block, 0, toI32(block.length)) : status;
};

/**
 * Keeps every field of `blocks` blocks on a fresh decoder, then decodes one of the kind `after`. How
 * many kept fields still hold octets of their own, after any block; -1 when a block's status is wrong.
 */
const keptPast = (after: i32, blocks: i32): i32 => {
  let count: i32 = 0;
  const dec = new HpackDecoder(TABLE, LIST);
  const enc = new HpackEncoder(TABLE);
  const kept: u8[][] = [];
  for (let b: i32 = 0; b < blocks; b++) {
    const block: u8[] = [];
    for (let f: i32 = 0; f <= (b * 5) % 7; f++) {
      enc.encodeField(block, run(b, lengthOf(b, f) + 1), run(b, lengthOf(b + 3, f)), HPACK_INDEX_INCREMENTAL, f % 2 === 0);
    }
    if (dec.decode(block, 0, toI32(block.length)) !== HPACK_OK) {
      return -1;
    }
    count += stale(dec, kept);
    for (const octets of keep(dec)) {
      kept.push(octets);
    }
  }
  const status: i32 = follow(dec, enc, after);
  const answered: boolean = after === AFTER_SHORT || after === AFTER_EMPTY;
  if (answered !== (status === HPACK_OK) || (after === AFTER_WINDOW) !== (status === HPACK_ERR_WINDOW)) {
    return -1;
  }
  return count + stale(dec, kept);
};

/**
 * How many lengths `HpackWork.classOf` answers a class for other than the first whose 2^j is past the
 * length, at most 23: each power of two, one below it and one above, 0, a negative and the largest.
 */
const wrongClasses = (): i32 => {
  const work = new HpackWork();
  const lengths: i32[] = [0, -1, -2147483648, 2147483647];
  for (let bit: i32 = 0; bit < 31; bit++) {
    const power: i32 = 1 << bit;
    lengths.push(power - 1);
    lengths.push(power);
    lengths.push(power + 1);
  }
  let bad: i32 = 0;
  for (const length of lengths) {
    let want: i32 = 0;
    while (want < 23 && 1 << want <= length) {
      want += 1;
    }
    bad += work.classOf(length) === want ? 0 : 1;
  }
  return bad;
};

/**
 * Decodes, as a block, the name or the value of the decoder's own last block, each of which would be a
 * valid block by itself; what it answered, or -100 when that left a field or spent the decoder.
 */
const ownField = (value: boolean, len: i32): i32 => {
  const dec = new HpackDecoder(TABLE, LIST);
  const enc = new HpackEncoder(TABLE);
  // `:method: GET` and `:path: /`, by index.
  const inner: u8[] = [130, 132];
  const block: u8[] = [];
  enc.encodeField(block, inner, inner, HPACK_INDEX_WITHOUT, false);
  const first: i32 = dec.decode(block, 0, toI32(block.length));
  if (first !== HPACK_OK || dec.names.length < 1 || dec.values.length < 1) {
    return -100;
  }
  const own: u8[] = value ? dec.values[0] : dec.names[0];
  const status: i32 = dec.decode(own, 0, len);
  const left: i32 = toI32(dec.names.length) + toI32(dec.values.length) + toI32(own.length);
  const after: i32 = dec.decode(block, 0, toI32(block.length));
  return left === 0 && after === HPACK_OK && wrong(dec, [inner], [inner], 0) === "" ? status : -100;
};

/** Runs every check and answers the suite's exit status. */
export const fieldReuseChecks = (): i32 => {
  const t = new Suite("nish/net/hpack: a field never shows an octet of an earlier one");

  const dec = new HpackDecoder(TABLE, LIST);
  const enc = new HpackEncoder(TABLE);
  t.eqStr("literals of every kind, raw and Huffman-coded, in lengths that grow and shrink", allLiterals(dec, enc), "");
  const byIndex = new HpackDecoder(TABLE, LIST);
  t.eqStr("fields and names by index", indexed(byIndex, 400), "");

  // What `Http2Connection.restart` does for the next client of its slot: the table is emptied and the
  // decoder, with the arrays the last client's fields were in, stays.
  const secret: u8[] = [];
  const old = new HpackEncoder(TABLE);
  old.encodeField(secret, run(2, 20), run(18, 60), HPACK_INDEX_NEVER, false);
  const shared = new HpackDecoder(TABLE, LIST);
  t.eqI32("a block of one client", shared.decode(secret, 0, toI32(secret.length)), HPACK_OK);
  t.ok("whose field is as it was written", wrong(shared, [run(2, 20)], [run(18, 60)], 0) === "");
  shared.table.resize(0);
  shared.table.resize(TABLE);
  const next: u8[] = [];
  const other = new HpackEncoder(TABLE);
  other.encodeField(next, run(23, 17), run(24, 33), HPACK_INDEX_NEVER, false);
  other.encodeField(next, run(23, 1), run(24, 0), HPACK_INDEX_NEVER, false);
  t.eqI32("and one of the next client, its table emptied", shared.decode(next, 0, toI32(next.length)), HPACK_OK);
  t.eqStr("shows its own octets and no more", wrong(shared, [run(23, 17), run(23, 1)], [run(24, 33), run(24, 0)], 0), "");

  // A block that fails, or is past the list limit, leaves arrays of its own behind.
  const small = new HpackDecoder(TABLE, 200);
  const long: u8[] = [];
  const e = new HpackEncoder(TABLE);
  e.encodeField(long, run(3, 30), run(4, 30), HPACK_INDEX_WITHOUT, false);
  e.encodeField(long, run(5, 90), run(6, 90), HPACK_INDEX_WITHOUT, false);
  t.eqI32("a list past the limit", small.decode(long, 0, toI32(long.length)), HPACK_LIST_TOO_LARGE);
  const short: u8[] = [];
  e.encodeField(short, run(7, 18), run(8, 29), HPACK_INDEX_WITHOUT, false);
  t.eqI32("then a short one", small.decode(short, 0, toI32(short.length)), HPACK_OK);
  t.eqStr("is exact", wrong(small, [run(7, 18)], [run(8, 29)], 0), "");

  // A reference kept past its block, which a program is told not to do: it reads nothing, or a field of
  // the block that took its array again, and never the octets it was kept with.
  t.eqI32("a reference kept past a shorter block reads nothing of its own", keptPast(AFTER_SHORT, 24), 0);
  t.eqI32("nor past an empty block", keptPast(AFTER_EMPTY, 24), 0);
  t.eqI32("nor past one that fails", keptPast(AFTER_FAILED, 24), 0);
  t.eqI32("nor past a window outside its block", keptPast(AFTER_WINDOW, 24), 0);
  t.eqI32("nor once the decoder is spent", keptPast(AFTER_SPENT, 24), 0);

  // The block may itself be one of the last block's fields, whose array the new fields may take.
  t.eqI32("a field's name given back as the next block is an empty one", ownField(false, 2), HPACK_ERR_WINDOW);
  t.eqI32("and so is its value", ownField(true, 2), HPACK_ERR_WINDOW);
  t.eqI32("which an empty window lies in", ownField(true, 0), HPACK_OK);
  t.eqI32("the size class of each length is the first with room past it", wrongClasses(), 0);

  // Once each class has grown to what the blocks ask for, the same lengths in another order take nothing.
  const warm: string = allLiterals(dec, enc) + indexed(byIndex, 400);
  const scratch: HpackEncoder = new HpackEncoder(TABLE);
  const blocks: u8[][] = [];
  for (let b: i32 = 0; b < 44; b++) {
    const one: u8[] = [];
    scratch.encodeField(one, run(b, lengthOf(b, 0) + 1), run(b, lengthOf(b, 1)), HPACK_INDEX_WITHOUT, b % 2 === 0);
    blocks.push(one);
  }
  const before: i64 = Arena.used();
  let bad: i32 = 0;
  for (let round: i32 = 0; round < 50; round++) {
    for (const one of blocks) {
      bad += dec.decode(one, 0, toI32(one.length)) === HPACK_OK && toI32(dec.names.length) === 1 ? 0 : 1;
    }
  }
  const moved: i64 = Arena.used() - before;
  t.ok("2,200 more blocks are decoded", warm === "" && bad === 0);
  t.ok("and leave nothing in the arena", moved === 0);

  return t.done();
};
