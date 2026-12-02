// `Cursor.withRecord` lends its reader the row's record in place and empties
// the view when the reader returns, so a reader may only read the view there:
// each reader below but `reads` and `readsNamed` lets it go further, and is refused
// at its parameter, or at the top-level function a call names (`same`).
// A reader passed on as a value is `reject_with_record_forward`.
import { OPEN_CREATE, OPEN_READWRITE, Cursor, openDatabase } from "nish/sqlite";

class Keep {
  bytes: readonly u8[] = [];
}

/** Lets its parameter go: it stores it in `keep`. */
const stash = (keep: Keep, record: readonly u8[]): void => {
  keep.bytes = record;
};

/** Reads its parameter only, so lending the view on to it is accepted. */
const first = (record: readonly u8[]): i32 => (record.length > 0 ? toI32(record[0]) : -1);

/** Lets its parameter go: an arrow inside it captures it. */
const late = (record: readonly u8[]): i32 => {
  const at: i32[] = [0];
  return at.map((i: i32): i32 => toI32(record[i]))[0];
};

class Decoder {
  seen: i32 = 0;
  last: readonly u8[] = [];
  /** Lets `record` go: it stores it in a field. */
  hold(record: readonly u8[]): void {
    this.last = record;
  }
  /** Reads `record` only. */
  decode(record: readonly u8[]): i32 {
    this.seen = this.seen + record.length;
    return first(record);
  }
}

/** Binds the view to a local. */
const binds = (cur: Cursor): boolean =>
  cur
    .withRecord((record: readonly u8[]): i32 => {
      const alias = record;
      return alias.length;
    })
    .isOk();

/** Returns the view. */
const returns = (cur: Cursor): boolean =>
  cur.withRecord((record: readonly u8[]): readonly u8[] => record).isOk();

/** Stores the view in a field. */
const stores = (cur: Cursor, keep: Keep): boolean =>
  cur
    .withRecord((record: readonly u8[]): void => {
      keep.bytes = record;
    })
    .isOk();

/** Lends the view on to a function whose nested arrow captures it. */
const captures = (cur: Cursor): boolean =>
  cur.withRecord((record: readonly u8[]): i32 => late(record)).isOk();

/** Lends the view on to a function that stores it. */
const passes = (cur: Cursor, keep: Keep): boolean =>
  cur.withRecord((record: readonly u8[]): void => stash(keep, record)).isOk();

/** Lends the view on to a method that stores it. */
const holds = (cur: Cursor, dec: Decoder): boolean =>
  cur.withRecord((record: readonly u8[]): void => dec.hold(record)).isOk();

/** Lends the view on to a method and a function that only read it: accepted. */
const reads = (cur: Cursor, dec: Decoder): boolean =>
  cur.withRecord((record: readonly u8[]): i32 => dec.decode(record) + first(record)).isOk();

/** Answers its parameter, so as a named reader it keeps the view. */
function same(record: readonly u8[]): readonly u8[] {
  return record;
}

/** Names a top-level reader that keeps the view. */
const named = (cur: Cursor): boolean => cur.withRecord(same).isOk();

/** Names a top-level reader that only reads the view: accepted. */
const readsNamed = (cur: Cursor): boolean => cur.withRecord(first).isOk();

const readers = (cur: Cursor, keep: Keep): i32 => {
  let n = 0;
  if (binds(cur) && returns(cur) && stores(cur, keep)) n = n + 1;
  if (captures(cur) && passes(cur, keep) && reads(cur, new Decoder())) n = n + 1;
  if (holds(cur, new Decoder())) n = n + 1;
  if (named(cur) && readsNamed(cur)) n = n + 1;
  return n;
};

export const main = (): i32 => {
  const db = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE).expect("open");
  return readers(db.openCursor("sqlite_master", "name").expect("open"), new Keep());
};
