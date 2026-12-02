// The routes to a record view that `tests/link/reject_with_record_view` does
// not take: a reader named through a `const` alias or imported from another
// module, a capture in the reader's own nested arrow, an assignment to an
// outer variable, a push onto an outer array, and a method of another module
// that keeps the view. Each is refused.
import { OPEN_CREATE, OPEN_READWRITE, Cursor, openDatabase } from "nish/sqlite";
import { Hoard, kept } from "./readers";

function same(record: readonly u8[]): readonly u8[] {
  return record;
}

const viaAlias = (cur: Cursor): boolean => {
  const f = same;
  return cur.withRecord(f).isOk();
};

const imported = (cur: Cursor): boolean => cur.withRecord(kept).isOk();

const nested = (cur: Cursor): boolean =>
  cur
    .withRecord((record: readonly u8[]): i32 => {
      const at: i32[] = [0];
      return at.map((i: i32): i32 => toI32(record[i]))[0];
    })
    .isOk();

const outer = (cur: Cursor): i32 => {
  let last: readonly u8[] = [];
  const ok = cur
    .withRecord((record: readonly u8[]): void => {
      last = record;
    })
    .isOk();
  return ok ? last.length : 0;
};

const pushes = (cur: Cursor): i32 => {
  const all: (readonly u8[])[] = [];
  const ok = cur
    .withRecord((record: readonly u8[]): void => {
      all.push(record);
    })
    .isOk();
  return ok ? all.length : 0;
};

const otherModule = (cur: Cursor, hoard: Hoard): boolean =>
  cur.withRecord((record: readonly u8[]): void => hoard.take(record)).isOk();

export const main = (): i32 => {
  const db = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE).expect("open");
  const cur = db.openCursor("sqlite_master", "name").expect("open");
  let n = outer(cur) + pushes(cur);
  if (viaAlias(cur) && imported(cur) && nested(cur)) n = n + 1;
  if (otherModule(cur, new Hoard())) n = n + 1;
  return n;
};
