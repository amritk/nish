// A reader `withRecord` is handed as a value, here `peek`'s own parameter
// `fn`, has a body the check cannot see where `withRecord` is called, so it is
// refused there, whatever the arrow `peek` is later given does with the view.
// (Its own file: the checker reaches a generic instance's body only in a file
// with no earlier errors.)
import { OPEN_CREATE, OPEN_READWRITE, Cursor, openDatabase } from "nish/sqlite";

class Keep {
  bytes: readonly u8[] = [];
}

/** Forwards its own reader, whose body the check cannot see from here. */
function peek<R>(c: Cursor, fn: (record: readonly u8[]) => R): Result<R, i32> {
  return c.withRecord(fn);
}

export const main = (): i32 => {
  const db = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE).expect("open");
  const cur = db.openCursor("sqlite_master", "name").expect("open");
  const keep = new Keep();
  // The arrow stores the view: without the refusal it would outlive the lend.
  const r = peek(cur, (record: readonly u8[]): i32 => {
    keep.bytes = record;
    return 0;
  });
  return r.isOk() ? keep.bytes.length : -1;
};
